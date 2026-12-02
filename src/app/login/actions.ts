"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { allow, clientIp, hit, loginChecks, rateKey, signupChecks } from "@/lib/rate-limit";
import { clearSession, credentialsError, dummyHash, hashPassword, homePath, needsRehash, safeNext, setSession, verifyPassword } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const nextQs = next ? `&next=${encodeURIComponent(next)}` : "";

  // Counted before any scrypt work, so throttled requests also stay cheap.
  if (!(await allow(loginChecks(email, clientIp(await headers()))))) redirect(`/login?error=rate${nextQs}`);

  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  // Same message for unknown email and wrong password: don't reveal which accounts exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !ok) {
    redirect(`/login?error=1${nextQs}`);
  }
  // Upgrade hashes stored with older scrypt parameters while the plain password is at hand (no session change).
  if (needsRehash(user.passwordHash)) await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } });

  const role = user.role === "ADMIN" ? "ADMIN" : "CLIENT";
  await setSession({ uid: user.id, role, mcp: user.mustChangePassword, sv: user.sessionVersion });
  redirect(user.mustChangePassword ? "/change-password" : (next ?? homePath(role)));
}

/** Public self-service signup: always a CLIENT, never ADMIN, password chosen by the user so no forced change. */
export async function signupAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const back = (error: string) => redirect(`/login?mode=signup&error=${error}${next ? `&next=${encodeURIComponent(next)}` : ""}`);

  if (!(await allow(signupChecks(email, clientIp(await headers()))))) back("rate");

  const invalid = credentialsError(email, password);
  if (invalid) back(invalid);

  let created: { id: string; sessionVersion: number };
  try {
    created = await prisma.user.create({
      data: { email, passwordHash: await hashPassword(password), role: "CLIENT", mustChangePassword: false },
      select: { id: true, sessionVersion: true },
    });
  } catch (e) {
    // Unique email violation (also covers two concurrent signups with the same address).
    if ((e as { code?: string }).code === "P2002") back("exists");
    throw e;
  }

  await setSession({ uid: created.id, role: "CLIENT", mcp: false, sv: created.sessionVersion });
  redirect(next ?? "/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

const MIN_LENGTH = 10;

export async function changePasswordAction(formData: FormData) {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  // Stops a stolen cookie from brute-forcing the current password.
  if (!(await hit(rateKey("pwchange:uid", session.uid), 5, 15 * 60))) redirect("/change-password?error=rate");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user) {
    await clearSession();
    redirect("/login");
  }
  if (!(await verifyPassword(current, user.passwordHash))) redirect("/change-password?error=current");
  if (next.length < MIN_LENGTH) redirect("/change-password?error=length");
  if (next !== confirm) redirect("/change-password?error=match");
  if (next === current) redirect("/change-password?error=same");

  // Bumping sessionVersion kills every other cookie for this user; this tab gets a fresh one.
  const { sessionVersion } = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next), mustChangePassword: false, sessionVersion: { increment: 1 } },
    select: { sessionVersion: true },
  });
  await setSession({ uid: user.id, role: session.role, mcp: false, sv: sessionVersion });
  redirect(homePath(session.role));
}
