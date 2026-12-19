"use server";

import { requireUser } from "@/lib/authorization";
import { replaceTrial } from "@/lib/trial";

type Result = { error: string } | { ok: true };

/** Swaps the client's trial site for a clone of `demoId` (anything but a featured model gives the default). */
export async function replaceTrialAction(demoId: string): Promise<Result> {
  const session = await requireUser();
  if (session.role !== "CLIENT") return { error: "L'essai est réservé aux comptes client." };
  try {
    if (!(await replaceTrial(session.uid, typeof demoId === "string" ? demoId : ""))) return { error: "Vous avez déjà un site : il n'y a pas d'essai à changer." };
  } catch {
    return { error: "Le modèle n'a pas pu être chargé. Réessayez dans un instant." };
  }
  return { ok: true };
}
