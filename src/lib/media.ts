// Pure image validation: no server-only import, the editor client shares MAX_BYTES / mediaUrl.
export type MediaMime = "image/jpeg" | "image/png" | "image/webp" | "image/avif";

export const MAX_BYTES = 3 * 1024 * 1024;
export const SITE_QUOTA = 100 * 1024 * 1024;
export const MEDIA_EXT: Record<MediaMime, "jpg" | "png" | "webp" | "avif"> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const at = (b: Uint8Array, i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));

/** Detects the type from the magic bytes only, never from the client's declared type. */
export function sniffImage(b: Uint8Array): MediaMime | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && at(b, 1, "PNG\r\n\x1a\n")) return "image/png";
  if (at(b, 0, "RIFF") && at(b, 8, "WEBP")) return "image/webp";
  if (at(b, 4, "ftyp")) {
    const size = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
    const end = Math.min(size, b.length);
    if (at(b, 8, "avif") || at(b, 8, "avis")) return "image/avif";
    for (let i = 16; i + 4 <= end; i += 4) if (at(b, i, "avif") || at(b, i, "avis")) return "image/avif";
  }
  return null;
}

/** Drops APP1 (EXIF/XMP), APP13 (IPTC) and COM segments; null when the structure is malformed. */
export function stripJpegMetadata(b: Uint8Array): Uint8Array | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const out: number[] = [0xff, 0xd8];
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) return null;
    if (b[i + 1] === 0xff) { i++; continue; } // fill byte
    const m = b[i + 1];
    if (m === undefined) return null;
    if (m === 0xda) {
      const rest = b.subarray(i);
      const res = new Uint8Array(out.length + rest.length);
      res.set(out);
      res.set(rest, out.length);
      return res;
    }
    if (i + 4 > b.length) return null;
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) return null;
    if (m !== 0xe1 && m !== 0xed && m !== 0xfe) for (let k = i; k < i + 2 + len; k++) out.push(b[k]);
    i += 2 + len;
  }
  return null; // no scan data
}

export const mediaUrl = (id: string, mime: MediaMime) => `/api/media/${id}.${MEDIA_EXT[mime]}`;

export function parseMediaFile(file: string): { id: string; ext: string } | null {
  const m = /^([A-Za-z0-9_-]{43})\.(jpg|png|webp|avif)$/.exec(file);
  return m ? { id: m[1], ext: m[2] } : null;
}

/** Reads a request body, or null as soon as it passes `max` bytes: a chunked body (no content-length) can't make the server buffer more. */
export async function readCapped(body: ReadableStream<Uint8Array> | null, max: number): Promise<Uint8Array | null> {
  const chunks: Uint8Array[] = [];
  let n = 0;
  const reader = body?.getReader();
  for (;;) {
    const r = reader ? await reader.read() : { done: true as const, value: undefined };
    if (r.done) break;
    n += r.value.length;
    if (n > max) {
      await reader!.cancel();
      return null;
    }
    chunks.push(r.value);
  }
  const out = new Uint8Array(n);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}
