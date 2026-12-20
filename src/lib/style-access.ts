import "server-only";
import type { Data } from "@measured/puck";
import { prisma } from "@/lib/prisma";
import { DEFAULT_STYLE_KEYS, FEATURED_STYLE_KEYS } from "@/lib/featured-styles";
import { styleKeys } from "@/lib/style-keys";

/** Styles a client may save on this site: the public demos', the ones the site already carries (stored or delivered), and admin grants. */
export async function allowedStyles(siteId: string, userId: string): Promise<Set<string>> {
  const [pages, grants] = await Promise.all([
    prisma.page.findMany({ where: { siteId }, select: { puckData: true, delivered: true } }),
    prisma.styleGrant.findMany({ where: { OR: [{ userId: null }, { userId }] }, select: { key: true } }),
  ]);
  const allowed = new Set([...FEATURED_STYLE_KEYS, ...DEFAULT_STYLE_KEYS]);
  for (const p of pages) for (const d of [p.puckData, p.delivered]) for (const k of styleKeys(d as Partial<Data> | undefined)) allowed.add(k);
  for (const g of grants) allowed.add(g.key);
  return allowed;
}
