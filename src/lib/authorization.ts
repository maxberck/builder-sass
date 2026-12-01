import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { canAccessSite, getSession, isSessionCurrent, type Session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// DB-backed guards. Kept out of auth.ts, which src/proxy.ts uses for its cookie-only gate (its DB calls, findPreviewPage and hidesSite, are in site-admin.ts).

/**
 * Signed cookie that still matches the user's `sessionVersion`, with `role` / `mcp` refreshed from the DB.
 * Deduped per request so stacked guards cost one query.
 */
export const getCurrentSession = cache(async (): Promise<Session | null> => {
  const s = await getSession();
  if (!s) return null;
  const user = await prisma.user.findUnique({
    where: { id: s.uid },
    select: { role: true, mustChangePassword: true, sessionVersion: true },
  });
  if (!isSessionCurrent(s, user)) return null;
  return { ...s, role: user.role === "ADMIN" ? "ADMIN" : "CLIENT", mcp: user.mustChangePassword };
});

/** Any logged-in user who has already replaced their initial password. */
export async function requireUser() {
  const s = await getCurrentSession();
  if (!s) redirect("/login");
  if (s.mcp) redirect("/change-password");
  return s;
}

export async function requireAdmin() {
  const s = await requireUser();
  if (s.role !== "ADMIN") redirect("/dashboard");
  return s;
}

/** Logged-in user allowed on this site, else 404 (doesn't reveal whether the site exists). */
export async function requireSiteAccess(siteId: string) {
  const session = await requireUser();
  const site = await prisma.site.findUnique({ where: { id: siteId }, select: { id: true, ownerId: true } });
  if (!site || !canAccessSite(session, site.ownerId)) notFound();
  return { session, site };
}
