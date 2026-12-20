import "server-only"; // operator tool (scripts/atelier.ts): run locally by the admin, never imported by a route
import type { Data } from "@measured/puck";
import { pageUpsert } from "@/app/editor/[siteId]/pages";
import { editorSlug, unsafeUrl } from "@/app/editor/[siteId]/slug";
import { BLOCK_TYPES } from "@/config/slots";
import { Prisma } from "@/generated/prisma/client";
import { setSiteOwner } from "@/lib/accounts";
import { PREVIEW_DAYS, previewMessage } from "@/lib/catalog";
import { appUrl, sendMail, type Mail } from "@/lib/mail";
import { esc, setOrderStatus } from "@/lib/order-store";
import { OPEN_STATUSES } from "@/lib/orders";
import type { Checked } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { pageHash } from "@/lib/proposals";
import { cloneSite, issuePreviewToken, revokePreviewToken } from "@/lib/site-admin";
import { validateSlotTree } from "@/lib/slot-tree";

type Tx = Prisma.TransactionClient;
/** A refusal inside a transaction: thrown to roll back, returned as `{ error }`. */
class Refused extends Error {}

async function guarded<T>(body: (tx: Tx) => Promise<T>): Promise<Checked<T>> {
  try {
    return { value: await prisma.$transaction(body) };
  } catch (e) {
    if (e instanceof Refused) return { error: e.message };
    throw e;
  }
}

/** Copies a template for an order: no owner (the client sees nothing), linked to the order, which moves to IN_PROGRESS. All or nothing. */
export async function createOrderSite(orderId: string, templateId: string): Promise<Checked<{ siteId: string }>> {
  return guarded(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${orderId} FOR UPDATE`; // two runs can't both copy
    const order = await tx.order.findUnique({ where: { id: orderId }, select: { status: true, siteId: true, user: { select: { restaurantName: true } } } });
    if (!order) throw new Refused("Commande introuvable.");
    if (!(OPEN_STATUSES as readonly string[]).includes(order.status)) throw new Refused("Cette commande est close.");
    if (order.siteId) throw new Refused("Cette commande a déjà un site.");
    if (!(await tx.site.count({ where: { id: templateId, isTemplate: true } }))) throw new Refused("Modèle introuvable.");
    const copy = await cloneSite(templateId, order.user.restaurantName || `Site de commande ${orderId}`, { kind: "none" }, { tx });
    if (!copy.ok) throw new Refused(copy.error);
    await tx.order.update({ where: { id: orderId }, data: { siteId: copy.siteId, ...(order.status === "RECEIVED" && { status: "IN_PROGRESS", statusAt: new Date() }) } });
    return { siteId: copy.siteId };
  });
}

/** Locks the order's site and page, and refuses a site the terminal must not write or a page changed since it was read (`base`, "" = no page then). */
async function lockPage(tx: Tx, orderId: string, slug: string, base: string): Promise<{ siteId: string; name: string }> {
  const order = await tx.order.findUnique({ where: { id: orderId }, select: { siteId: true } });
  if (!order) throw new Refused("Commande introuvable.");
  if (!order.siteId) throw new Refused("Cette commande n'a aucun site.");
  const siteId = order.siteId;
  await tx.$queryRaw`SELECT id FROM "Site" WHERE id = ${siteId} FOR UPDATE`;
  await tx.$queryRaw`SELECT id FROM "Page" WHERE "siteId" = ${siteId} AND slug = ${slug} FOR UPDATE`; // an editor save waits for us
  const site = await tx.site.findUniqueOrThrow({
    where: { id: siteId },
    select: { name: true, isTemplate: true, isTrial: true, ownerId: true, _count: { select: { domains: true } }, pages: { where: { slug }, select: { puckData: true } } },
  });
  if (site.isTemplate) throw new Refused("Ce site est un modèle : il ne se modifie pas d'ici.");
  if (site.isTrial) throw new Refused("Ce site est un site d'essai.");
  if (site.ownerId) throw new Refused("Ce site appartient déjà à un client : passez par l'éditeur (proposition).");
  if (site._count.domains) throw new Refused("Ce site a un domaine : il est peut-être en ligne, passez par l'éditeur.");
  if (pageHash(site.pages[0]?.puckData) !== base) throw new Refused(`La page ${slug} a changé depuis sa lecture : relisez le site.`);
  return { siteId, name: site.name };
}

/** Saves one page with the editor's checks, minus its locked structure. Returns the hash the next write starts from. */
export async function writeOrderPage(orderId: string, slug: string, data: Data, base: string): Promise<Checked<{ base: string }>> {
  if (editorSlug(slug) !== slug) return { error: `Adresse de page invalide : ${slug}` };
  try {
    validateSlotTree(data, BLOCK_TYPES);
  } catch (e) {
    return { error: (e as Error).message };
  }
  const bad = unsafeUrl(data);
  if (bad !== null) return { error: `Lien non autorisé : ${bad}` };
  try {
    return await guarded(async (tx) => {
      const { siteId, name } = await lockPage(tx, orderId, slug, base);
      const { where, create, update } = pageUpsert(siteId, slug, data, true);
      const root = data.root?.props?.title;
      const title = typeof root === "string" && root.trim() ? root : name; // the editor leaves Page.title alone: here it still holds the demo's
      const saved = base ? await tx.page.update({ where, data: { ...update, title } }) : await tx.page.create({ data: { ...create, title } });
      return { base: pageHash(saved.puckData) };
    });
  } catch (e) {
    // Created by the editor between our read and our insert.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: `La page ${slug} a changé depuis sa lecture : relisez le site.` };
    throw e;
  }
}

/** Deletes a page the client has no use for (never the home page). */
export async function removeOrderPage(orderId: string, slug: string, base: string): Promise<Checked<null>> {
  if (slug === "/") return { error: "La page d'accueil ne se retire pas." };
  if (!base) return { error: `Page inconnue : ${slug}` };
  return guarded(async (tx) => {
    const { siteId } = await lockPage(tx, orderId, slug, base);
    await tx.page.delete({ where: { siteId_slug: { siteId, slug } } });
    return null;
  });
}

/** Read-only link of the order's site (a live one is kept, so a link already sent still works) and the e-mail that would carry it. */
export async function orderPreview(orderId: string, env = process.env): Promise<Checked<{ siteId: string; url: string; mail: Mail }>> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { status: true, user: { select: { email: true } }, site: { select: { id: true, name: true, previewToken: true, previewExpiresAt: true } } },
  });
  if (!order) return { error: "Commande introuvable." };
  if (!(OPEN_STATUSES as readonly string[]).includes(order.status)) return { error: "Cette commande est close." };
  const { site } = order;
  if (!site) return { error: "Cette commande n'a aucun site." };
  const live = site.previewToken && site.previewExpiresAt && site.previewExpiresAt > new Date();
  const url = appUrl(`/preview/${live ? site.previewToken : (await issuePreviewToken(site.id)).previewToken}`, env);
  const { subject, body } = previewMessage({ siteName: site.name, url });
  const html = `<p>${esc(body).replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>").replace(esc(url), `<a href="${esc(url)}">${esc(url)}</a>`)}</p>`;
  return { value: { siteId: site.id, url, mail: { to: order.user.email, subject, text: body, html, replyTo: env.MAIL_REPLY_TO?.trim() } } };
}

/** Why a real e-mail cannot leave, or null. sendMail answers "sent" without a key outside production: checked here first. */
export function sendBlocker(env = process.env): string | null {
  const host = (env.NEXT_PUBLIC_APP_DOMAIN ?? "").trim().replace(/:\d+$/, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host))
    return "NEXT_PUBLIC_APP_DOMAIN doit être le domaine public de l'application : le client ne peut pas ouvrir un lien local.";
  const missing = ["RESEND_API_KEY", "MAIL_FROM", "MAIL_REPLY_TO"].find((k) => !env[k]?.trim());
  return missing ? `${missing} manque : l'e-mail ne peut pas partir.` : null;
}

/** Sends the preview link to the client, valid 30 days from now. */
export async function sendPreview(orderId: string, env = process.env, send: (m: Mail) => Promise<boolean> = (m) => sendMail(m, env)): Promise<Checked<{ url: string }>> {
  const blocked = sendBlocker(env);
  if (blocked) return { error: blocked };
  const preview = await orderPreview(orderId, env);
  if ("error" in preview) return preview;
  const { siteId, url, mail } = preview.value;
  await prisma.site.update({ where: { id: siteId }, data: { previewExpiresAt: new Date(Date.now() + PREVIEW_DAYS * 86_400_000) } });
  return (await send(mail)) ? { value: { url } } : { error: "L'e-mail n'est pas parti : Resend a refusé ou n'a pas répondu." };
}

/** Puts the site in the client's account and closes the order. The status comes last, so a run stopped half-way can be repeated. */
export async function deliverOrder(orderId: string): Promise<Checked<null>> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { status: true, userId: true, site: { select: { id: true, ownerId: true } } } });
  if (!order) return { error: "Commande introuvable." };
  if (order.status !== "IN_PROGRESS") return { error: "Cette commande n'est pas en préparation." };
  if (!order.site) return { error: "Cette commande n'a aucun site." };
  if (order.site.ownerId && order.site.ownerId !== order.userId) return { error: "Le site appartient à un autre compte." };
  const owned = await setSiteOwner(order.site.id, order.userId);
  if ("error" in owned) return { error: owned.error ?? "Attribution impossible." };
  await revokePreviewToken(order.site.id);
  return setOrderStatus(orderId, "IN_PROGRESS", "DELIVERED");
}
