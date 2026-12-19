import "server-only"; // callers run requireUser() first
import { FEATURED_DEMO_IDS, isFeaturedDemo } from "@/lib/demo";
import { openOrder } from "@/lib/order-store";
import { displayName } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { cloneSite } from "@/lib/site-admin";

/** True for a trial site: the guards (domains, media, preview, proposals) refuse it. */
export async function trialOf(siteId: string): Promise<boolean> {
  return !!(await prisma.site.findUnique({ where: { id: siteId }, select: { isTrial: true } }))?.isTrial;
}

/**
 * One transaction under a lock on the User row (two tabs can't both create or replace): null when the user owns a real site,
 * else the trial is deleted when `replace`, kept when not, and cloned from `demoId` when absent.
 */
async function trialFor(userId: string, demoId: string, replace: boolean): Promise<{ id: string } | null> {
  const demo = isFeaturedDemo(demoId) ? demoId : FEATURED_DEMO_IDS[0];
  return prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
    if (locked.length === 0) return null;
    if ((await tx.site.count({ where: { ownerId: userId, isTrial: false } })) > 0) return null;
    const existing = await tx.site.findFirst({ where: { ownerId: userId, isTrial: true }, select: { id: true } });
    if (existing && !replace) return existing;
    if (existing) await tx.site.delete({ where: { id: existing.id } });
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { email: true, firstName: true, lastName: true, restaurantName: true } });
    const name = `Essai — ${user.restaurantName || displayName(user)}`;
    const r = await cloneSite(demo, name, { kind: "existing", userId }, { trial: true, tx });
    return r.ok ? { id: r.siteId } : null;
  });
}

/** The client's trial, created from the open order's featured model (else the first featured demo); null when they own a real site. */
export async function ensureTrial(userId: string) {
  return trialFor(userId, (await openOrder(userId))?.demoId ?? FEATURED_DEMO_IDS[0], false);
}

/** Swaps the trial for a clone of `demoId` (anything outside the featured five gives the default); null when they own a real site. */
export const replaceTrial = (userId: string, demoId: string) => trialFor(userId, demoId, true);
