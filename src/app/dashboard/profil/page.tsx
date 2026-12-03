import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Profil" };

// Per-request user data: render on demand instead of prerendering.
export const instant = false;

export default async function ProfilePage() {
  const session = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.uid }, select: { firstName: true, lastName: true, email: true } });
  return (
    <AppShell role={session.role} current="/dashboard/profil" heading="Profil" tail="Votre nom, tel qu’il s’affiche dans votre espace.">
      <ProfileForm {...user} />
    </AppShell>
  );
}
