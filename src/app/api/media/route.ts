import { getCurrentSession } from "@/lib/authorization";
import { MAX_BYTES, readCapped } from "@/lib/media";
import { sameOrigin, storeMedia } from "@/lib/media-store";

// Upload endpoint (admin and client editors, same origin). Origin and session are checked before the body is parsed
// (anonymous requests never make the server buffer one); storeMedia repeats them and does the rest.
// The body is read with a cap (readCapped) before parsing, so even a chunked body without content-length stops at the limit.
export async function POST(req: Request) {
  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (!sameOrigin(origin, host)) return Response.json({ ok: false, error: "origin" }, { status: 403 });
  const session = await getCurrentSession();
  if (!session || session.mcp) return Response.json({ ok: false, error: "auth" }, { status: 401 });
  const tooBig = Response.json({ ok: false, error: "too-big" }, { status: 413 });
  if (Number(req.headers.get("content-length")) > MAX_BYTES + 65536) return tooBig;
  const body = await readCapped(req.body, MAX_BYTES + 65536); // + multipart envelope
  if (!body) return tooBig;
  const form = await new Response(body as BodyInit, { headers: { "content-type": req.headers.get("content-type") ?? "" } }).formData().catch(() => null);
  if (!form) return Response.json({ ok: false, error: "type" }, { status: 400 });
  const r = await storeMedia({ session, origin, host, siteId: form.get("siteId"), file: form.get("file") });
  return Response.json(r.body, { status: r.status });
}
