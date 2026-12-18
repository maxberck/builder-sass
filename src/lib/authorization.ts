import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { adminNeedsMfa, canAccessSite, getSession, isSessionCurrent, type Challenge, type Session } from "@/lib/auth";
import { readChallenge, type MfaUser } from "@/lib/mfa";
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
    select: { role: true, mustChangePassword: true, sessionVersion: true, totpEnabledAt: true },
  });
  if (!isSessionCurrent(s, user) || adminNeedsMfa(user)) return null; // an admin without TOTP has no session until enrolled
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

/** Pending MFA step (verify or enroll) from the signed challenge cookie, else /login. Guard for the MFA server actions. */
export async function requireMfaChallenge(purpose: "verify" | "enroll" | "email"): Promise<{ user: MfaUser; challenge: Challenge }> {
  const c = await readChallenge(purpose);
  if (!c) redirect("/login");
  if (purpose === "enroll" && c.user.mustChangePassword) redirect("/change-password");
  return c;
}

/** Logged-in user allowed on this site, else 404 (doesn't reveal whether the site exists). */
export async function requireSiteAccess(siteId: string) {
  const session = await requireUser();
  const site = await prisma.site.findUnique({ where: { id: siteId }, select: { id: true, ownerId: true } });
  if (!site || !canAccessSite(session, site.ownerId)) notFound();
  return { session, site };
}
