import { redirect } from "next/navigation";
import { homePath } from "@/lib/auth";
import { requireUser } from "@/lib/authorization";
import { FEATURED_DEMO_IDS, modelFromKey } from "@/lib/demo";
import { replaceTrial } from "@/lib/trial";

// Per-request user data and a write: render on demand instead of prerendering.
export const instant = false;

/** « Essayer ce modèle »: the proxy sends a visitor to sign up first; a client gets a trial of that model, then lands on the dashboard.
 *  A page, not a route handler: the login's `next` is followed by a client-side navigation, which a route handler would leave stuck. */
export default async function TrialEntryPage({ searchParams }: PageProps<"/essai">) {
  const session = await requireUser();
  if (session.role === "ADMIN") redirect(homePath("ADMIN"));
  const { modele } = await searchParams;
  try {
    await replaceTrial(session.uid, modelFromKey(modele)?.id ?? FEATURED_DEMO_IDS[0]);
  } catch {
    // A missing seed: the dashboard shows its own notice.
  }
  redirect(homePath("CLIENT"));
}
