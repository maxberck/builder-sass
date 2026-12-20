import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { randomBytes } from "node:crypto";
import { canAccessSite, type Session } from "@/lib/auth";
import { MAX_BYTES, MEDIA_EXT, SITE_QUOTA, mediaUrl, parseMediaFile, sniffImage, stripJpegMetadata, type MediaMime } from "@/lib/media";
import { prisma } from "@/lib/prisma";
import { allow, mediaChecks } from "@/lib/rate-limit";

export type MediaError = "auth" | "origin" | "not-found" | "rate" | "too-big" | "quota" | "type";
type Result = { status: number; body: { ok: true; url: string } | { ok: false; error: MediaError } };

const fail = (status: number, error: MediaError): Result => ({ status, body: { ok: false, error } });

/** The request's Origin names this host (CSRF gate of POST /api/media). */
export function sameOrigin(origin: string | null, host: string | null) {
  try {
    return !!origin && !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Upload core of POST /api/media; the route only passes the request's values. Check order: see the design spec. */
export async function storeMedia(input: {
  session: Pick<Session, "uid" | "role" | "mcp"> | null;
  origin: string | null;
  host: string | null;
  siteId: unknown;
  file: unknown;
}): Promise<Result> {
  const { session, siteId, file } = input;
  if (!sameOrigin(input.origin, input.host)) return fail(403, "origin");
  if (!session || session.mcp) return fail(401, "auth"); // mcp: temporary password not replaced yet (requireUser refuses it too)
  const site = typeof siteId === "string" ? await prisma.site.findUnique({ where: { id: siteId }, select: { id: true, ownerId: true, isTrial: true } }) : null;
  if (!site || site.isTrial || !canAccessSite(session, site.ownerId)) return fail(404, "not-found");
  if (!(await allow(mediaChecks(session.uid, site.id)))) return fail(429, "rate");
  if (!(file instanceof File) || file.size > MAX_BYTES) return fail(413, "too-big");

  let bytes: Uint8Array | null = new Uint8Array(await file.arrayBuffer());
  const mime = sniffImage(bytes);
  if (mime === "image/jpeg") bytes = stripJpegMetadata(bytes);
  if (!mime || !bytes) return fail(415, "type");

  // shortcut: the 100 MB quota counts every upload ever stored (replaced or abandoned photos included) and nothing deletes media yet; add a media GC (unreferenced by any Page.puckData) before quotas bind real clients.
  // shortcut: two concurrent uploads can each pass the quota check, then exceed it by one file; serialize per site if quotas ever bill.
  const used = await prisma.media.aggregate({ _sum: { size: true }, where: { siteId: site.id } });
  if ((used._sum.size ?? 0) + bytes.length > SITE_QUOTA) return fail(413, "quota");

  const id = randomBytes(32).toString("base64url");
  await prisma.media.create({ data: { id, siteId: site.id, mime, bytes: Buffer.from(bytes), size: bytes.length } });
  return { status: 201, body: { ok: true, url: mediaUrl(id, mime) } };
}

/** Public read by URL name; null (404) for a malformed name, an unknown id or an extension that isn't the stored type. */
export async function readMedia(file: string): Promise<{ mime: MediaMime; bytes: Uint8Array } | null> {
  const parsed = parseMediaFile(file);
  if (!parsed) return null;
  const row = await prisma.media.findUnique({ where: { id: parsed.id }, select: { mime: true, bytes: true } });
  if (!row || MEDIA_EXT[row.mime as MediaMime] !== parsed.ext) return null;
  return { mime: row.mime as MediaMime, bytes: row.bytes };
}
