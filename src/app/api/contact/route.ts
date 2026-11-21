import { MAX_BODY, readJson } from "@/lib/contact";
import { submitContact } from "@/lib/contact-messages";
import { clientIp } from "@/lib/rate-limit";

// Public ContactForm endpoint, called from client custom domains (the proxy matcher skips /api, so no rewrite).
// shortcut: a chunked body without content-length is still read whole before the size cap; enforce a body limit at the reverse proxy in production.
export async function POST(req: Request) {
  const tooBig = Number(req.headers.get("content-length")) > MAX_BODY;
  const body = tooBig ? undefined : readJson(await req.text());
  const r = await submitContact(body, req.headers.get("host"), clientIp(req.headers));
  return Response.json(r.body, { status: r.status });
}
