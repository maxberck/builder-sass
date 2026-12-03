import { getCurrentSession } from "@/lib/authorization";
import { MAX_BYTES } from "@/lib/media";
import { sameOrigin, storeMedia } from "@/lib/media-store";

// Upload endpoint (admin and client editors, same origin). Origin and session are checked before the body is parsed
// (anonymous requests never make the server buffer one); storeMedia repeats them and does the rest.
// shortcut: a chunked body without content-length is still parsed whole before the size check; cap the body at the reverse proxy in production.
export async function POST(req: Request) {
  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (!sameOrigin(origin, host)) return Response.json({ ok: false, error: "origin" }, { status: 403 });
  const session = await getCurrentSession();
  if (!session) return Response.json({ ok: false, error: "auth" }, { status: 401 });
  if (Number(req.headers.get("content-length")) > MAX_BYTES + 65536) return Response.json({ ok: false, error: "too-big" }, { status: 413 });
  const form = await req.formData().catch(() => null);
  if (!form) return Response.json({ ok: false, error: "type" }, { status: 400 });
  const r = await storeMedia({ session, origin, host, siteId: form.get("siteId"), file: form.get("file") });
  return Response.json(r.body, { status: r.status });
}
