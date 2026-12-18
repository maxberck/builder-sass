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
  const { email, ...profile } = await prisma.user.findUniqueOrThrow({
    where: { id: session.uid },
    select: { email: true, firstName: true, lastName: true, restaurantName: true, companyName: true, legalForm: true, vatNumber: true, phone: true },
  });
  return (
    <AppShell role={session.role} current="/dashboard/profil" heading="Profil" tail="Vos coordonnées et celles de votre restaurant.">
      <ProfileForm profile={profile} email={email} />
    </AppShell>
  );
}
