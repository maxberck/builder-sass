import "server-only"; // callers run requireSiteAccess() first (editor and proposition actions)
import { createHash } from "node:crypto";
import type { Data } from "@measured/puck";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { displayName } from "@/lib/people";
import { checkPage, pageUpsert } from "@/app/editor/[siteId]/pages";
import { BLOCK_TYPES } from "@/config/slots";
import { validateSlotTree } from "@/lib/slot-tree";
import { unsafeUrl } from "@/app/editor/[siteId]/slug";

/** Per slug: the proposed page and the hash of the live page it was based on ("" = no live page then). */
export type ProposalPages = Record<string, { data: Data; base: string }>;
export type ProposalStatus = "PENDING" | "ACCEPTED" | "REJECTED";

/** sha256 of a stored puckData. Postgres jsonb returns keys in a canonical order, so equal pages hash equal. */
export const pageHash = (puckData: unknown) =>
  puckData == null ? "" : createHash("sha256").update(JSON.stringify(puckData)).digest("hex");

/** An admin's edits of a client-owned site become a proposal; everything else publishes directly. */
export async function proposalMode(siteId: string, role: "ADMIN" | "CLIENT") {
  if (role !== "ADMIN") return false;
  const site = await prisma.site.findUnique({ where: { id: siteId }, select: { isTrial: true, owner: { select: { role: true } } } });
  return site?.owner?.role === "CLIENT" && !site.isTrial; // a trial is the client's sandbox: the admin never proposes on it
}

const lockSite = (tx: Prisma.TransactionClient, siteId: string) => tx.$queryRaw`SELECT id FROM "Site" WHERE id = ${siteId} FOR UPDATE`;

/** Adds or replaces one page of the site's pending proposal. Never writes Page nor the public cache. */
export async function saveProposalPage(siteId: string, slug: string, data: Data, authorId: string) {
  const { stored } = await checkPage(siteId, slug, data);
  await prisma.$transaction(async (tx) => {
    await lockSite(tx, siteId); // two admin tabs saving different pages must not drop each other's page
    // Owner re-read under the lock: a site moved to an admin or unlinked since proposalMode() gets no proposal.
    const site = await tx.site.findUnique({ where: { id: siteId }, select: { isTrial: true, owner: { select: { role: true } } } });
    if (site?.owner?.role !== "CLIENT" || site.isTrial) throw new Error("Le propriétaire du site a changé : rechargez l’éditeur.");
    const row = await tx.siteProposal.findUnique({ where: { siteId } });
    const pages: ProposalPages = row?.status === "PENDING" ? (row.pages as unknown as ProposalPages) : {};
    // The base of a page already in the proposal is kept: a resave must not hide a live change made since.
    pages[slug] = { data, base: pages[slug]?.base ?? pageHash(stored) };
    const json = pages as unknown as Prisma.InputJsonValue;
    const fresh = { pages: json, authorId, status: "PENDING", decidedAt: null, ...(row?.status === "PENDING" ? {} : { createdAt: new Date() }) };
    await tx.siteProposal.upsert({ where: { siteId }, update: fresh, create: { siteId, ...fresh } });
  });
}

export async function loadProposal(siteId: string) {
  const row = await prisma.siteProposal.findUnique({
    where: { siteId },
    include: { author: { select: { firstName: true, lastName: true, email: true } } },
  });
  if (!row) return null;
  const pages = row.pages as unknown as ProposalPages;
  let stale: string[] = [];
  if (row.status === "PENDING") {
    const live = await prisma.page.findMany({ where: { siteId, slug: { in: Object.keys(pages) } }, select: { slug: true, puckData: true } });
    stale = Object.keys(pages).filter((slug) => pageHash(live.find((p) => p.slug === slug)?.puckData) !== pages[slug].base).sort();
  }
  return {
    status: row.status as ProposalStatus,
    pages,
    stale,
    authorName: row.author ? displayName(row.author) : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    decidedAt: row.decidedAt,
  };
}

/** Publishes every page of the pending proposal, or nothing when one live page changed since (stale) or the proposal changed
 *  after the client looked at it (`seenAt` = the `updatedAt` it was shown, in ms): the client only accepts what it saw. */
export async function acceptProposal(
  siteId: string,
  seenAt: number,
): Promise<{ ok: true; domains: string[]; slugs: string[] } | { ok: false; reason: "none" | "stale" | "changed" }> {
  return prisma.$transaction(async (tx) => {
    await lockSite(tx, siteId);
    // A client publish (savePage upsert) waits on these row locks until the decision is committed.
    await tx.$queryRaw`SELECT id FROM "Page" WHERE "siteId" = ${siteId} FOR UPDATE`;
    const row = await tx.siteProposal.findUnique({ where: { siteId } });
    if (row?.status !== "PENDING") return { ok: false, reason: "none" } as const;
    if (row.updatedAt.getTime() !== seenAt) return { ok: false, reason: "changed" } as const;
    const pages = row.pages as unknown as ProposalPages;
    const slugs = Object.keys(pages).sort();
    const live = await tx.page.findMany({ where: { siteId, slug: { in: slugs } }, select: { slug: true, puckData: true } });
    if (!slugs.length || slugs.some((s) => pageHash(live.find((p) => p.slug === s)?.puckData) !== pages[s].base))
      return { ok: false, reason: "stale" } as const;
    // Structure was checked at save time against this very base; URLs are checked again (defence in depth).
    for (const s of slugs) validateSlotTree(pages[s].data, BLOCK_TYPES);
    if (slugs.some((s) => unsafeUrl(pages[s].data) !== null)) throw new Error("Lien non autorisé (javascript:, data:…)");
    for (const s of slugs) await tx.page.upsert(pageUpsert(siteId, s, pages[s].data, true));
    await tx.siteProposal.update({ where: { siteId }, data: { status: "ACCEPTED", decidedAt: new Date() } });
    const domains = await tx.customDomain.findMany({ where: { siteId }, select: { domain: true } });
    return { ok: true, domains: domains.map((d) => d.domain), slugs } as const;
  });
}

/** Closes the pending proposal without touching the site. False when there is none. */
export async function rejectProposal(siteId: string) {
  const { count } = await prisma.siteProposal.updateMany({ where: { siteId, status: "PENDING" }, data: { status: "REJECTED", decidedAt: new Date() } });
  return count > 0;
}

export async function discardProposal(siteId: string) {
  await prisma.siteProposal.deleteMany({ where: { siteId } });
}
