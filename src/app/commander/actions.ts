"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireUser } from "@/lib/authorization";
import { modelFromKey } from "@/lib/demo";
import { notifyAdmins, prepareUpload, submitOrder, uploadedFiles } from "@/lib/order-store";
import { parseOrderForm } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { allow, orderSubmitChecks, orderUploadChecks } from "@/lib/rate-limit";

const NOT_CLIENT = "Les commandes se font depuis un compte client.";
// Named types: catalog.test.ts reads each action's first line past its signature, which must hold no "{".
type FileInfo = { name: string; size: number; type: string };
type Prepared = { url: string; path: string } | { error: string };
type Resumed = { path: string; size: number; mime: string }[];

/** Signed PUT URL for one file of the form `uploadId`; the Storage path is built by the server. */
export async function prepareOrderUploadAction(uploadId: string, f: FileInfo): Promise<Prepared> {
  const session = await requireUser();
  if (session.role !== "CLIENT") return { error: NOT_CLIENT };
  if (!(await allow(orderUploadChecks(session.uid)))) return { error: "Trop de fichiers envoyés : réessayez plus tard." };
  const r = await prepareUpload(session.uid, String(uploadId), { name: f?.name, size: f?.size, type: f?.type });
  return "error" in r ? { error: r.error } : r.value;
}

/** Files already in Storage for this form (tab reloaded mid-way). uploadedFiles refuses anything but a 22-char base64url id. */
export async function resumeUploadsAction(uploadId: string): Promise<Resumed> {
  const session = await requireUser();
  if (session.role !== "CLIENT" || typeof uploadId !== "string") return [];
  return (await uploadedFiles(session.uid, uploadId)).map(({ path, size, mime }) => ({ path, size, mime }));
}

/** `values`: what was typed, sent back so a refusal doesn't empty the form. */
export type OrderState = { error: string | null; field?: string; values?: Record<string, string> };
const KEPT = ["cuisine", "clientele", "ambiance", "styleWish", "notes", "restaurantName"] as const;

const STORAGE_DOWN = "Service de fichiers indisponible, réessayez.";

/** Records the order of the signed-in client; model, name requirement and files are re-derived here, never trusted. */
export async function submitOrderAction(_: OrderState, form: FormData): Promise<OrderState> {
  const session = await requireUser();
  const values = Object.fromEntries(KEPT.map((k) => [k, String(form.get(k) ?? "")]));
  const fail = (error: string, field?: string): OrderState => ({ error, field, values });
  if (session.role !== "CLIENT") return fail(NOT_CLIENT);
  const model = modelFromKey(form.get("modele"));
  const me = await prisma.user.findUnique({ where: { id: session.uid }, select: { restaurantName: true } });
  // Parsed before the rate limit: a typo must not spend one of the day's 3 submissions.
  const fields = parseOrderForm(form, { otherStyle: model === null, needsName: !me?.restaurantName });
  if ("error" in fields) return fail(fields.error, fields.field);
  let files: unknown;
  try {
    files = JSON.parse(String(form.get("files") ?? "[]"));
  } catch {
    return fail("Fichier invalide.", "files");
  }
  if (!Array.isArray(files)) return fail("Fichier invalide.", "files");
  if (!(await allow(orderSubmitChecks(session.uid)))) return fail("Trop d'envois aujourd'hui : réessayez demain.");
  let r: Awaited<ReturnType<typeof submitOrder>>;
  try {
    r = await submitOrder(session.uid, { uploadId: String(form.get("uploadId") ?? ""), demoId: model?.id ?? null, fields: fields.value, files });
  } catch (e) {
    console.error("[order] submit failed:", e instanceof Error ? e.message : "unknown error");
    return fail(STORAGE_DOWN);
  }
  if ("error" in r) return fail(r.error, r.field);
  after(() => notifyAdmins(r.value.id));
  revalidatePath("/dashboard");
  redirect("/commander?envoye=1");
}
