// Pure rules of an order (fields, uploads, statuses, purge). No server import and no seed data: also used by the client form.
import { cleanSiteName, type Checked } from "./people";

export const ORDER_STATUSES = ["RECEIVED", "IN_PROGRESS", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const ORDER_LABELS: Record<OrderStatus, string> = { RECEIVED: "Reçue", IN_PROGRESS: "En préparation", DELIVERED: "Livrée", CANCELLED: "Annulée" };
export const OPEN_STATUSES: readonly OrderStatus[] = ["RECEIVED", "IN_PROGRESS"];
export const ORDER_MIME: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif", "application/pdf": "pdf",
};
export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_FILES = 10;
/** Objects one form may put in Storage: files removed before sending stay there until the orphan purge. Submit keeps MAX_FILES. */
export const MAX_UPLOAD_OBJECTS = MAX_FILES * 3;
export const PURGE_DAYS = 30;
export const ORPHAN_HOURS = 24;
export const FIELD_LIMITS = { cuisine: 200, clientele: 500, ambiance: 1000, styleWish: 1000, notes: 2000 } as const;

export type OrderFields = { cuisine: string; clientele: string; ambiance: string; styleWish: string; notes: string; restaurantName?: string };
export type FieldError = { error: string; field: keyof OrderFields };
export type OrderFile = { path: string; name: string; size: number; mime: string };
export const fileSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);

export const FIELD_LABELS = { cuisine: "Type de cuisine", clientele: "Clientèle", ambiance: "Ambiance", styleWish: "Style souhaité", notes: "Remarques" } as const;
const MULTILINE = new Set<string>(["ambiance", "styleWish", "notes"]);
const REQUIRED = new Set<string>(["cuisine", "clientele"]);

/** Order fields: NFC, spaces collapsed, trimmed, no control characters (line breaks stay in the long fields). */
export function parseOrderForm(form: FormData | Record<string, unknown>, opts: { otherStyle: boolean; needsName: boolean }): { value: OrderFields } | FieldError {
  const get = (k: string) => (form instanceof FormData ? form.get(k) : form[k]);
  const value: Partial<OrderFields> = {};
  for (const k of Object.keys(FIELD_LIMITS) as (keyof typeof FIELD_LIMITS)[]) {
    const multi = MULTILINE.has(k);
    const raw = get(k);
    const label = FIELD_LABELS[k];
    const tooLong = { error: `${label} : ${FIELD_LIMITS[k]} caractères maximum.`, field: k };
    // Before the clean-up, whose patterns are quadratic on long runs of spaces. Twice the limit: browsers send a line break as CRLF.
    if (typeof raw === "string" && raw.length > FIELD_LIMITS[k] * 2) return tooLong;
    let v = typeof raw === "string" ? raw.normalize("NFC") : "";
    if (multi) v = v.replace(/\r\n?/g, "\n").replace(/ *\n */g, "\n");
    v = v.replace(/ +/g, " ").trim();
    if (multi ? /[^\P{C}\n\u200C\u200D]/u.test(v) : /[^\P{C}\u200C\u200D]/u.test(v)) return { error: `${label} : caractères non autorisés.`, field: k };
    if (v.length > FIELD_LIMITS[k]) return tooLong;
    if (v === "" && (REQUIRED.has(k) || (k === "styleWish" && opts.otherStyle))) return { error: `${label} : champ requis.`, field: k };
    value[k] = v;
  }
  if (opts.needsName) {
    const name = cleanSiteName(get("restaurantName"));
    if ("error" in name) return { error: "Nom du restaurant requis (80 caractères max).", field: "restaurantName" };
    value.restaurantName = name.value;
  }
  return { value: value as OrderFields };
}

/** One file to attach: allowed type, 1 byte to 20 MiB, at most MAX_FILES per order (`already` = files kept so far). */
export function checkUpload(f: { name: unknown; size: unknown; type: unknown }, already: number): Checked<{ ext: string }> {
  const label = typeof f.name === "string" && f.name ? `« ${f.name.slice(0, 80)} » : ` : "";
  const ext = typeof f.type === "string" && Object.hasOwn(ORDER_MIME, f.type) ? ORDER_MIME[f.type] : null;
  if (already >= MAX_FILES) return { error: `${label}${MAX_FILES} fichiers maximum.` };
  if (!ext) return { error: `${label}type de fichier non accepté (JPG, PNG, WebP, HEIC ou PDF).` };
  if (typeof f.size !== "number" || !Number.isFinite(f.size) || f.size <= 0) return { error: `${label}fichier vide.` };
  if (f.size > MAX_FILE_BYTES) return { error: `${label}fichier trop lourd (20 Mo maximum).` };
  return { value: { ext } };
}

/** A Storage path is the caller's own only if it is exactly `<uid>/<uploadId>/<name>.<ext>`. */
export function ownsPath(path: string, uid: string, uploadId: string): boolean {
  const parts = path.split("/");
  return parts.length === 3 && parts[0] === uid && parts[1] === uploadId && /^[A-Za-z0-9_-]+\.(jpg|png|webp|heic|heif|pdf)$/.test(parts[2]);
}

const MOVES: Record<string, readonly string[]> = { RECEIVED: ["IN_PROGRESS", "CANCELLED"], IN_PROGRESS: ["DELIVERED", "CANCELLED"] };
export function canMoveTo(from: string, to: string): boolean {
  return Object.hasOwn(MOVES, from) && MOVES[from].includes(to);
}

/** Files are purged PURGE_DAYS after an order is closed (delivered or cancelled), once. */
export function purgeDue(o: { status: string; statusAt: Date; filesPurgedAt: Date | null }, now: Date): boolean {
  return (o.status === "DELIVERED" || o.status === "CANCELLED") && o.filesPurgedAt === null && +now - +o.statusAt >= PURGE_DAYS * 86_400_000;
}
