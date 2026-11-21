"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clearSession, credentialsError, getSession, hashPassword, safeNext, setSession, verifyPassword } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  // Same message for unknown email and wrong password: don't reveal which accounts exist.
  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect(`/login?error=1${next ? `&next=${encodeURIComponent(next)}` : ""}`);
  }

  await setSession({ uid: user.id, role: user.role === "ADMIN" ? "ADMIN" : "CLIENT", mcp: user.mustChangePassword });
  redirect(user.mustChangePassword ? "/change-password" : (next ?? "/dashboard"));
}

/** Public self-service signup: always a CLIENT, never ADMIN, password chosen by the user so no forced change. */
export async function signupAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const back = (error: string) => redirect(`/login?mode=signup&error=${error}${next ? `&next=${encodeURIComponent(next)}` : ""}`);

  const invalid = credentialsError(email, password);
  if (invalid) back(invalid);

  let uid: string;
  try {
    ({ id: uid } = await prisma.user.create({
      data: { email, passwordHash: hashPassword(password), role: "CLIENT", mustChangePassword: false },
      select: { id: true },
    }));
  } catch (e) {
    // Unique email violation (also covers two concurrent signups with the same address).
    if ((e as { code?: string }).code === "P2002") back("exists");
    throw e;
  }

  await setSession({ uid, role: "CLIENT", mcp: false });
  redirect(next ?? "/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

const MIN_LENGTH = 10;

export async function changePasswordAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user) {
    await clearSession();
    redirect("/login");
  }
  if (!verifyPassword(current, user.passwordHash)) redirect("/change-password?error=current");
  if (next.length < MIN_LENGTH) redirect("/change-password?error=length");
  if (next !== confirm) redirect("/change-password?error=match");
  if (next === current) redirect("/change-password?error=same");

  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hashPassword(next), mustChangePassword: false } });
  await setSession({ uid: user.id, role: session.role, mcp: false });
  redirect(session.role === "ADMIN" ? "/admin/scraper" : "/dashboard");
}
