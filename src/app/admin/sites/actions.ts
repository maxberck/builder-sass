"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/authorization";
import { trialOf } from "@/lib/trial";
import { cloneSite, issuePreviewToken, revokePreviewToken, setSiteTags, type CloneOwner, type CloneResult } from "@/lib/site-admin";

// Every export here is a public endpoint: each one starts with requireAdmin() (catalog.test.ts checks it).

const done = () => {
  revalidatePath("/admin/sites");
  revalidatePath("/admin/clients");
  revalidatePath("/dashboard");
};

export async function updateSiteTagsAction(siteId: string, tags: string) {
  await requireAdmin();
  const saved = await setSiteTags(siteId, tags);
  revalidatePath("/admin/sites");
  return saved.tags;
}

export async function cloneSiteForClientAction(_: CloneResult | null, form: FormData): Promise<CloneResult> {
  await requireAdmin();
  const mode = String(form.get("owner") ?? "none");
  const owner: CloneOwner =
    mode === "existing" ? { kind: "existing", userId: String(form.get("userId") ?? "") }
    : mode === "new" ? { kind: "new", email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") }
    : { kind: "none" };
  const result = await cloneSite(String(form.get("sourceId") ?? ""), String(form.get("name") ?? ""), owner);
  if (result.ok) done();
  return result;
}

export async function issuePreviewAction(siteId: string) {
  await requireAdmin();
  if (await trialOf(siteId)) notFound(); // a trial is never shared
  const t = await issuePreviewToken(siteId);
  revalidatePath("/admin/sites");
  return t;
}

export async function revokePreviewAction(siteId: string) {
  await requireAdmin();
  await revokePreviewToken(siteId);
  revalidatePath("/admin/sites");
}
