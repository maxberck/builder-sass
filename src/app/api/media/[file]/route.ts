import { readMedia } from "@/lib/media-store";

// Public read. Exact type + nosniff + sandbox CSP are the defence against a JPEG/HTML polyglot.
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const m = await readMedia((await params).file);
  if (!m) return new Response(null, { status: 404 });
  return new Response(m.bytes as BodyInit, {
    headers: {
      "Content-Type": m.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Disposition": "inline",
      "Cross-Origin-Resource-Policy": "same-site",
    },
  });
}
