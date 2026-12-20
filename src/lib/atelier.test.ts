// Run: npx tsx --conditions=react-server --env-file=.env src/lib/atelier.test.ts  (real database, temporary users and sites; no e-mail is sent)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Data } from "@measured/puck";
import type { Mail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { pageHash } from "@/lib/proposals";
import { findPreviewPage } from "@/lib/site-admin";
import { createOrderSite, deliverOrder, orderPreview, removeOrderPage, sendBlocker, sendPreview, writeOrderPage } from "./atelier";

const run = randomUUID().slice(0, 8);
const userIds: string[] = [];
const TEMPLATE = "demo-resto-kuro";
const DAY = 86_400_000;

async function order(restaurantName = `e2e-${run}`, status = "RECEIVED") {
  const u = await prisma.user.create({ data: { email: `atelier-${run}-${userIds.length}@test.invalid`, passwordHash: "x", role: "CLIENT", restaurantName } });
  userIds.push(u.id);
  return prisma.order.create({ data: { userId: u.id, cuisine: "Belge", clientele: "Familles", status } });
}
const reload = (id: string) => prisma.order.findUniqueOrThrow({ where: { id }, include: { site: { include: { pages: true } } } });
const copy = (v: unknown) => JSON.parse(JSON.stringify(v)) as Data;
const fails = (r: object, re: RegExp, what: string) => assert.match((r as { error?: string }).error ?? "no error", re, what);
const settings = { NEXT_PUBLIC_APP_DOMAIN: "app.example.be", RESEND_API_KEY: "re_x", MAIL_FROM: "a@example.be", MAIL_REPLY_TO: "studio@example.be" } as unknown as NodeJS.ProcessEnv;

async function main() {
  // createOrderSite: a copy without owner, linked, in preparation
  const o = await order();
  fails(await createOrderSite("missing", TEMPLATE), /Commande introuvable/, "unknown order");
  fails(await createOrderSite(o.id, "missing"), /modèle/i, "unknown template");
  assert.equal((await reload(o.id)).status, "RECEIVED", "nothing changed on refusal");
  const made = await createOrderSite(o.id, TEMPLATE);
  assert.ok("value" in made, JSON.stringify(made));
  let row = await reload(o.id);
  const site = row.site!;
  assert.deepEqual([row.status, row.siteId, site.ownerId, site.sourceSiteId, site.name], ["IN_PROGRESS", made.value.siteId, null, TEMPLATE, `e2e-${run}`]);
  assert.ok(row.statusAt > o.statusAt);
  fails(await createOrderSite(o.id, TEMPLATE), /déjà un site/, "second site");

  // two creations at once: one site
  const twin = await order();
  fails(await createOrderSite(twin.id, site.id), /modèle/i, "a client site is not a template");
  const both = await Promise.all([createOrderSite(twin.id, TEMPLATE), createOrderSite(twin.id, TEMPLATE)]);
  assert.equal(both.filter((r) => "value" in r).length, 1, JSON.stringify(both));
  assert.equal(await prisma.site.count({ where: { name: `e2e-${run}`, ownerId: null } }), 2, "no stray copy");

  // no restaurant name: never the e-mail; cancelled order: refused
  const nameless = await order("");
  assert.ok("value" in (await createOrderSite(nameless.id, TEMPLATE)));
  assert.equal((await reload(nameless.id)).site!.name, `Site de commande ${nameless.id}`);
  fails(await createOrderSite((await order(undefined, "CANCELLED")).id, TEMPLATE), /close/, "cancelled order");

  // writeOrderPage: same checks as the editor, but the structure is free
  const home = site.pages.find((p) => p.slug === "/")!;
  const base = pageHash(home.puckData);
  const next = copy(home.puckData);
  next.content.splice(1, 0, { type: "Band", props: { id: `new-${run}`, content: [{ type: "Prose", props: { id: `new-${run}-content-0`, heading: "Titre", body: "Texte" } }] } });
  next.root = { ...next.root, props: { ...next.root?.props, title: "Chez Léa" } };
  const wrote = await writeOrderPage(o.id, "/", next, base);
  assert.ok("value" in wrote, JSON.stringify(wrote));
  const saved = (await reload(o.id)).site!.pages.find((p) => p.slug === "/")!;
  assert.equal((saved.puckData as unknown as Data).content.length, (home.puckData as unknown as Data).content.length + 1, "a block can be added");
  assert.deepEqual(saved.delivered, saved.puckData, "what the client will receive");
  assert.equal(saved.title, "Chez Léa", "no demo title left");
  assert.equal(wrote.value.base, pageHash(saved.puckData), "ready for the next write");
  fails(await writeOrderPage(o.id, "/", next, base), /a changé/, "page changed since it was read");
  const at = wrote.value.base;
  const bad = (f: (d: Data) => void) => { const d = copy(saved.puckData); f(d); return writeOrderPage(o.id, "/", d, at); };
  fails(await bad((d) => { d.content[0].props.image = "javascript:alert(1)"; }), /Lien non autorisé/, "unsafe URL");
  fails(await bad((d) => { d.content[1].type = "Inconnu"; }), /Inconnu/, "unknown block");
  fails(await writeOrderPage(o.id, "/Pas Canonique", next, ""), /Adresse de page/, "slug");
  fails(await writeOrderPage("missing", "/", next, at), /Commande introuvable/, "unknown order");
  assert.equal(pageHash((await reload(o.id)).site!.pages.find((p) => p.slug === "/")!.puckData), at, "refusals write nothing");

  // an emptied title falls back to the site's name, never to the demo's
  const untitled = copy(saved.puckData);
  untitled.root = { props: { ...untitled.root?.props, title: "" } };
  const renamed = await writeOrderPage(o.id, "/", untitled, at);
  assert.ok("value" in renamed);
  assert.equal((await reload(o.id)).site!.pages.find((p) => p.slug === "/")!.title, `e2e-${run}`, "site name as the title");
  assert.ok("value" in (await writeOrderPage(o.id, "/", saved.puckData as unknown as Data, renamed.value.base)));

  // a new page is created; not over one that appeared meanwhile; removal keeps the home page
  const added = await writeOrderPage(o.id, "/traiteur", next, "");
  assert.ok("value" in added, JSON.stringify(added));
  fails(await writeOrderPage(o.id, "/traiteur", next, ""), /a changé/, "page appeared meanwhile");
  fails(await removeOrderPage(o.id, "/", at), /accueil/, "home page");
  fails(await removeOrderPage(o.id, "/traiteur", "autre"), /a changé/, "changed page");
  assert.ok("value" in (await removeOrderPage(o.id, "/traiteur", added.value.base)));
  assert.equal(await prisma.page.count({ where: { siteId: site.id, slug: "/traiteur" } }), 0);

  // sites the terminal never writes: with a domain, a trial, a template, a client's
  const refused = async (data: object, undo: object, re: RegExp, what: string) => {
    await prisma.site.update({ where: { id: site.id }, data });
    fails(await writeOrderPage(o.id, "/", next, at), re, what);
    await prisma.site.update({ where: { id: site.id }, data: undo });
  };
  await refused({ domains: { create: { domain: `www.e2e-${run}.example` } } }, { domains: { deleteMany: {} } }, /domaine/, "domain");
  await refused({ isTrial: true }, { isTrial: false }, /essai/, "trial");
  await refused({ isTemplate: true }, { isTemplate: false }, /modèle/, "template");
  await refused({ ownerId: o.userId }, { ownerId: null }, /client/, "client's site");

  // preview: the live link is kept, an expired one replaced
  const p1 = await orderPreview(o.id, settings), p2 = await orderPreview(o.id, settings);
  assert.ok("value" in p1 && "value" in p2);
  assert.equal(p1.value.url, p2.value.url);
  assert.match(p1.value.url, /^https:\/\/app\.example\.be\/preview\/[\w-]{43}$/);
  assert.ok(p1.value.mail.text.includes(p1.value.url) && p1.value.mail.html.includes(`href="${p1.value.url}"`));
  assert.equal(p1.value.mail.replyTo, "studio@example.be");
  assert.ok(!/mot de passe/i.test(p1.value.mail.text), "no account sentence");
  await prisma.site.update({ where: { id: site.id }, data: { previewExpiresAt: new Date(0) } });
  const p3 = await orderPreview(o.id, settings);
  assert.ok("value" in p3 && p3.value.url !== p1.value.url);

  // sendPreview: never pretends
  assert.equal(sendBlocker(settings), null);
  for (const [k, v] of [["NEXT_PUBLIC_APP_DOMAIN", "localhost:3100"], ["NEXT_PUBLIC_APP_DOMAIN", ""], ["RESEND_API_KEY", ""], ["MAIL_FROM", ""], ["MAIL_REPLY_TO", ""]])
    assert.ok(sendBlocker({ ...settings, [k]: v }), `${k}=${v}`);
  const sent: Mail[] = [];
  const send = (ok: boolean) => async (m: Mail) => { sent.push(m); return ok; };
  fails(await sendPreview(o.id, { ...settings, RESEND_API_KEY: "" }, send(true)), /RESEND_API_KEY/, "missing key");
  assert.equal(sent.length, 0);
  fails(await sendPreview(o.id, settings, send(false)), /pas parti/, "Resend failure");
  await prisma.site.update({ where: { id: site.id }, data: { previewExpiresAt: new Date(Date.now() + DAY) } });
  assert.ok("value" in (await sendPreview(o.id, settings, send(true))));
  assert.equal(sent.at(-1)!.to, (await prisma.user.findUniqueOrThrow({ where: { id: o.userId } })).email);
  assert.ok(sent.at(-1)!.text.includes(p3.value.url), "same link");
  const expires = (await prisma.site.findUniqueOrThrow({ where: { id: site.id } })).previewExpiresAt!;
  assert.ok(+expires > Date.now() + 29 * DAY, "a sent link lasts 30 days");

  // deliverOrder
  fails(await deliverOrder((await order()).id), /pas en préparation/, "not started");
  const token = p3.value.url.split("/").at(-1)!;
  assert.ok(await findPreviewPage(token, "/"));
  const trial = await prisma.site.create({ data: { name: `e2e-${run}-essai`, isTrial: true, ownerId: o.userId } });
  await prisma.site.update({ where: { id: site.id }, data: { ownerId: o.userId } }); // a first run stopped half-way
  assert.ok("value" in (await deliverOrder(o.id)));
  row = await reload(o.id);
  assert.deepEqual([row.status, row.site!.ownerId], ["DELIVERED", o.userId]);
  assert.equal(await findPreviewPage(token, "/"), null, "preview link closed");
  assert.equal(await prisma.site.count({ where: { id: trial.id } }), 0, "trial deleted");
  fails(await deliverOrder(o.id), /pas en préparation/, "twice");
  // a closed order has no preview any more: no new public link, no e-mail
  const mails = sent.length;
  fails(await orderPreview(o.id, settings), /close/, "preview after delivery");
  fails(await sendPreview(o.id, settings, send(true)), /close/, "e-mail after delivery");
  assert.equal((await reload(o.id)).site!.previewToken, null);
  assert.equal(sent.length, mails);
  // the site went to somebody else meanwhile
  await prisma.site.update({ where: { id: (await reload(twin.id)).siteId! }, data: { ownerId: o.userId } });
  fails(await deliverOrder(twin.id), /autre compte/, "another owner");
  // site deleted: the order can get a new one, and that one is delivered from no owner
  await prisma.site.delete({ where: { id: (await reload(nameless.id)).siteId! } });
  fails(await deliverOrder(nameless.id), /aucun site/i, "no site");
  assert.ok("value" in (await createOrderSite(nameless.id, TEMPLATE)), "new site after a deletion");
  assert.ok("value" in (await deliverOrder(nameless.id)));
  assert.equal((await reload(nameless.id)).site!.ownerId, nameless.userId);
}

main()
  .then(() => console.log("atelier: ok"))
  .finally(async () => {
    const linked = await prisma.order.findMany({ where: { userId: { in: userIds } }, select: { siteId: true } });
    await prisma.site.deleteMany({ where: { OR: [{ id: { in: linked.flatMap((x) => x.siteId ?? []) } }, { name: { startsWith: `e2e-${run}` } }] } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect();
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
