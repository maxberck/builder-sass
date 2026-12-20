import { MAX_BODY, readJson } from "@/lib/contact";
import { readCapped } from "@/lib/media";
import { submitContact } from "@/lib/contact-messages";
import { clientIp } from "@/lib/rate-limit";

// Public ContactForm endpoint, called from client custom domains (the proxy matcher skips /api, so no rewrite).
export async function POST(req: Request) {
  // Capped read: a chunked body without content-length stops at the limit too.
  const bytes = Number(req.headers.get("content-length")) > MAX_BODY ? null : await readCapped(req.body, MAX_BODY);
  const body = bytes ? readJson(new TextDecoder().decode(bytes)) : undefined;
  const r = await submitContact(body, req.headers.get("host"), clientIp(req.headers));
  return Response.json(r.body, { status: r.status });
}
