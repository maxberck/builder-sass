import "server-only"; // order DB + Storage logic; callers run requireUser() (client) or requireAdmin() first
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { modelName } from "@/lib/demo";
import { appUrl, sendMail } from "@/lib/mail";
import { supabaseStorage, type OrderStorage, type StoredObject } from "@/lib/order-storage";
import type { Checked } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import {
  canMoveTo, checkUpload, FIELD_LABELS, fileSize, MAX_FILE_BYTES, MAX_FILES, MAX_UPLOAD_OBJECTS, OPEN_STATUSES, ORDER_MIME, ORPHAN_HOURS, ownsPath, purgeDue,
  type OrderFields, type OrderFile, type OrderStatus,
} from "./orders";

const UPLOAD_ID = /^[A-Za-z0-9_-]{22}$/;
const H = 3_600_000;
// Submit refuses files the orphan purge (ORPHAN_HOURS) could be deleting: a 1 h margin covers a purge run racing a submit.
const SUBMIT_MAX_MS = (ORPHAN_HOURS - 1) * H;
const fresh = (o: StoredObject, now = Date.now()) => now - +o.createdAt < SUBMIT_MAX_MS;
const DOWNLOAD_S = 5 * 60;

/** Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`; a missing or short secret refuses everything. SHA-256 first so the lengths match. */
export function cronAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!header || !secret || secret.length < 32) return false;
  const h = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(h(header), h(`Bearer ${secret}`));
}

export const newUploadId = () => randomBytes(16).toString("base64url");

/** Signed PUT URL for one more file of the form `uploadId`; the path is built here, never taken from the client. */
export async function prepareUpload(
  uid: string, uploadId: string, f: { name: unknown; size: unknown; type: unknown }, storage: OrderStorage = supabaseStorage(),
): Promise<Checked<{ url: string; path: string }>> {
  if (!UPLOAD_ID.test(uploadId)) return { error: "Formulaire expiré : rechargez la page." };
  const already = (await storage.list(`${uid}/${uploadId}/`)).filter((o) => fresh(o)).length;
  // The form's own count (files kept) is checked in the browser and at submit; here only an abuse bound.
  if (already >= MAX_UPLOAD_OBJECTS) return { error: `${MAX_UPLOAD_OBJECTS} fichiers envoyés au maximum pour une commande.` };
  const ok = checkUpload(f, 0);
  if ("error" in ok) return ok;
  const path = `${uid}/${uploadId}/${randomBytes(16).toString("base64url")}.${ok.value.ext}`;
  return { value: { url: await storage.signUpload(path), path } };
}

/** Files already sent for this form (page reloaded mid-way); stale ones are left to the orphan purge. */
export async function uploadedFiles(uid: string, uploadId: string, storage: OrderStorage = supabaseStorage()): Promise<StoredObject[]> {
  if (!UPLOAD_ID.test(uploadId)) return [];
  return (await storage.list(`${uid}/${uploadId}/`)).filter((o) => fresh(o) && ownsPath(o.path, uid, uploadId));
}

/** Original file name for display and download: NFC, no slash, backslash or control character, ≤ 120 chars. */
function cleanFileName(raw: unknown): string {
  const s = typeof raw === "string" ? raw.normalize("NFC").replace(/[/\\\p{Cc}\p{Cf}]/gu, "").replace(/\s+/g, " ").trim() : "";
  return Array.from(s).slice(0, 120).join("").trim() || "fichier";
}

/**
 * Records the order: files checked against Storage (own prefix, present, allowed type and size read from Storage, never
 * from the client), then one transaction locking the User row so two submissions can't both pass the "no open order" check.
 * `fields` and `demoId` come already parsed by the action (parseOrderForm, modelFromKey).
 */
export async function submitOrder(
  uid: string,
  input: { uploadId: string; demoId: string | null; fields: OrderFields; files: { path: string; name: string }[] },
  storage: OrderStorage = supabaseStorage(),
): Promise<{ value: { id: string } } | { error: string; field?: string }> {
  const { uploadId, demoId, fields } = input;
  if (!UPLOAD_ID.test(uploadId)) return { error: "Formulaire expiré : rechargez la page." };
  const sent = Array.isArray(input.files) ? input.files : [];
  if (sent.length > MAX_FILES) return { error: `${MAX_FILES} fichiers maximum.`, field: "files" };
  if (new Set(sent.map((f) => f?.path)).size !== sent.length) return { error: "Un fichier est en double.", field: "files" };
  if (!sent.every((f) => typeof f?.path === "string" && ownsPath(f.path, uid, uploadId))) return { error: "Fichier invalide.", field: "files" };
  const stored = sent.length ? new Map((await storage.list(`${uid}/${uploadId}/`)).map((o) => [o.path, o])) : new Map<string, StoredObject>();
  const files: OrderFile[] = [];
  for (const f of sent) {
    const o = stored.get(f.path);
    if (!o) return { error: "Un fichier n'est pas arrivé jusqu'au serveur : retirez-le et renvoyez-le.", field: "files" };
    if (!Object.hasOwn(ORDER_MIME, o.mime) || o.size <= 0 || o.size > MAX_FILE_BYTES) return { error: "Un fichier a un type ou une taille non accepté.", field: "files" };
    if (!fresh(o)) return { error: `Un fichier envoyé il y a plus de ${ORPHAN_HOURS - 1} h a expiré : retirez-le et renvoyez-le.`, field: "files" };
    files.push({ path: o.path, name: cleanFileName(f.name), size: o.size, mime: o.mime });
  }
  return prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "User" WHERE id = ${uid} FOR UPDATE`;
    if (locked.length === 0) return { error: "Compte introuvable." };
    const open = await tx.order.findFirst({ where: { userId: uid, status: { in: [...OPEN_STATUSES] } }, select: { id: true } });
    if (open) return { error: "Vous avez une commande déjà en cours." };
    const { restaurantName, ...rest } = fields;
    const order = await tx.order.create({ data: { userId: uid, demoId, ...rest, files }, select: { id: true } });
    if (restaurantName) await tx.user.update({ where: { id: uid }, data: { restaurantName } });
    return { value: { id: order.id } };
  });
}

export async function openOrder(uid: string): Promise<{ id: string; demoId: string | null; status: OrderStatus; createdAt: Date } | null> {
  const o = await prisma.order.findFirst({
    where: { userId: uid, status: { in: [...OPEN_STATUSES] } },
    select: { id: true, demoId: true, status: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return o ? { ...o, status: o.status as OrderStatus } : null;
}

/** Admin status change. One conditional update: two admins moving the same order can't both win. */
export async function setOrderStatus(orderId: string, from: OrderStatus, to: OrderStatus): Promise<Checked<null>> {
  if (!canMoveTo(from, to)) return { error: "Changement de statut impossible." };
  if (to === "DELIVERED") {
    // Count, status change and trial deletion are one unit; the trial goes only when this call really moved the order.
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId }, select: { userId: true, siteId: true } });
      if (!order) return { error: "Commande introuvable." };
      // An order with its own site (atelier) needs that very site, not just any site of the client.
      if ((await tx.site.count({ where: { ownerId: order.userId, isTrial: false, ...(order.siteId && { id: order.siteId }) } })) === 0) return { error: "Attribuez d'abord un site à ce client." };
      const r = await tx.order.updateMany({ where: { id: orderId, status: from }, data: { status: to, statusAt: new Date() } });
      if (r.count !== 1) return { error: "La commande a changé entre-temps : rechargez la page." };
      await tx.site.deleteMany({ where: { ownerId: order.userId, isTrial: true } });
      return { value: null };
    });
  }
  const { count } = await prisma.order.updateMany({ where: { id: orderId, status: from }, data: { status: to, statusAt: new Date() } });
  return count === 1 ? { value: null } : { error: "La commande a changé entre-temps : rechargez la page." };
}

/** Short-lived forced-download URL, only for a path recorded in this order and not yet purged. */
export async function orderDownloadUrl(orderId: string, path: string, storage: OrderStorage = supabaseStorage()): Promise<string | null> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { files: true, filesPurgedAt: true } });
  const file = order && !order.filesPurgedAt ? (order.files as OrderFile[]).find((f) => f.path === path) : undefined;
  return file ? storage.signDownload(file.path, file.name, DOWNLOAD_S) : null;
}

/**
 * Daily purge: files of orders closed PURGE_DAYS ago, then orphans (abandoned forms, deleted users' folders) older than
 * ORPHAN_HOURS that no unpurged order references. Storage is listed before orders are read, so an order committed in
 * between is still protected; submitOrder refuses files that old anyway.
 */
// shortcut: lists the whole bucket and every unpurged order's files in memory; page both if orders reach the tens of thousands.
export async function purgeOrders(now: Date, storage: OrderStorage = supabaseStorage()): Promise<{ orders: number; orphans: number }> {
  const objects = await storage.list("");
  const closed = await prisma.order.findMany({
    where: { status: { in: ["DELIVERED", "CANCELLED"] }, filesPurgedAt: null },
    select: { id: true, status: true, statusAt: true, filesPurgedAt: true, files: true },
  });
  let orders = 0;
  for (const o of closed.filter((o) => purgeDue(o, now))) {
    const paths = (o.files as OrderFile[]).map((f) => f.path);
    if (paths.length) await storage.remove(paths);
    orders += (await prisma.order.updateMany({ where: { id: o.id, filesPurgedAt: null }, data: { filesPurgedAt: now } })).count;
  }
  const kept = new Set(
    (await prisma.order.findMany({ where: { filesPurgedAt: null }, select: { files: true } })).flatMap((o) => (o.files as OrderFile[]).map((f) => f.path)),
  );
  const orphans = objects.filter((o) => +now - +o.createdAt >= ORPHAN_HOURS * H && !kept.has(o.path)).map((o) => o.path);
  if (orphans.length) await storage.remove(orphans);
  return { orders, orphans: orphans.length };
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type MailOrder = {
  userId: string; demoId: string | null; cuisine: string; clientele: string; ambiance: string; styleWish: string; notes: string; files: unknown;
  user: { email: string; firstName: string; lastName: string; phone: string; restaurantName: string };
};

/** The whole order for the admins. Files are listed, never attached nor linked: downloading stays behind the admin login. */
export function orderMail(order: MailOrder) {
  const { user } = order;
  const name = user.restaurantName || user.email;
  const link = appUrl(`/admin/clients/${order.userId}`);
  const files = order.files as OrderFile[];
  const rows = [
    ["Contact", [`${user.firstName} ${user.lastName}`.trim(), user.email, user.phone].filter(Boolean).join(" · ")],
    ["Modèle", modelName(order.demoId)],
    ...(Object.keys(FIELD_LABELS) as (keyof typeof FIELD_LABELS)[]).map((k) => [FIELD_LABELS[k], order[k]]),
    ["Fichiers", files.map((f) => `${f.name} (${fileSize(f.size)})`).join("\n")],
  ].filter(([, value]) => value);
  return {
    subject: `Nouvelle commande — ${name}`,
    text: [`Nouvelle commande de ${name}.`, ...rows.map(([label, value]) => `${label} :${value.includes("\n") ? "\n" : " "}${value}`), `Fiche client : ${link}`].join("\n\n"),
    html: `<p>Nouvelle commande de ${esc(name)}.</p>${rows.map(([label, value]) => `<p><strong>${label}</strong><br>${esc(value).replace(/\n/g, "<br>")}</p>`).join("")}<p><a href="${esc(link)}">Fiche client</a></p>`,
  };
}

/** One e-mail per admin for a new order; called in after(), so it logs instead of throwing. */
export async function notifyAdmins(orderId: string): Promise<void> {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: { select: { email: true, firstName: true, lastName: true, phone: true, restaurantName: true } } },
    });
    if (!order) return;
    const mail = orderMail(order);
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { email: true } });
    for (const a of admins) await sendMail({ to: a.email, ...mail });
  } catch {
    console.error("[order] admin notification failed");
  }
}
