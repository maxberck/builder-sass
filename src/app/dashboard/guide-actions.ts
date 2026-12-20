"use server";

import { requireUser } from "@/lib/authorization";
import { clampStep } from "@/lib/guide";
import { prisma } from "@/lib/prisma";

/** Own progress only (session id, never an argument); the guide exists for clients, an admin call is a no-op. */
export async function setGuideStepAction(step: number): Promise<void> {
  const session = await requireUser();
  const n = clampStep(step);
  if (session.role !== "CLIENT" || n === null) return;
  await prisma.user.update({ where: { id: session.uid }, data: { guideStep: n } });
}

export async function restartGuideAction(): Promise<void> {
  const session = await requireUser();
  if (session.role !== "CLIENT") return;
  await prisma.user.update({ where: { id: session.uid }, data: { guideStep: 0 } });
}
