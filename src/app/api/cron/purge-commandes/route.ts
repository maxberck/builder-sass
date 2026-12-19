import { cronAuthorized, purgeOrders } from "@/lib/order-store";

// No `runtime`/`dynamic` exports: `cacheComponents` refuses them. Node is the default and reading the request headers keeps a GET dynamic.
// Daily Vercel Cron (vercel.json); the proxy matcher skips /api. Vercel sends CRON_SECRET as a Bearer token.
export async function GET(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"), process.env.CRON_SECRET)) return Response.json({ ok: false }, { status: 401 });
  try {
    return Response.json({ ok: true, ...(await purgeOrders(new Date())) });
  } catch (e) {
    console.error("[cron] purge failed", e instanceof Error ? e.message : "unknown");
    return Response.json({ ok: false }, { status: 500 });
  }
}
