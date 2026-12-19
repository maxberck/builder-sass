// Run: npx tsx --env-file=.env scripts/storage-setup.ts
// Creates (or updates) the private "commandes" bucket. Idempotent; touches no other bucket.
// Origin only: SUPABASE_URL may carry a path such as /rest/v1/.
const url = process.env.SUPABASE_URL?.trim() ? new URL(process.env.SUPABASE_URL.trim()).origin : undefined;
const key = process.env.SUPABASE_SECRET_KEY?.trim();
if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are required");

const config = {
  public: false,
  file_size_limit: 20 * 1024 * 1024,
  allowed_mime_types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"],
};
const send = (method: string, path: string, body?: unknown) =>
  // nosemgrep: server-fetch-dynamic-url -- operator script, base = origin of the operator's SUPABASE_URL, fixed bucket paths
  fetch(`${url}/storage/v1${path}`, {
    method,
    headers: { apikey: key!, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(8000),
    body: body === undefined ? undefined : JSON.stringify(body),
  });

async function main() {
  const exists = (await send("GET", "/bucket/commandes")).ok;
  const res = exists ? await send("PUT", "/bucket/commandes", config) : await send("POST", "/bucket", { id: "commandes", name: "commandes", ...config });
  if (!res.ok) throw new Error(`bucket ${exists ? "update" : "create"}: HTTP ${res.status}`);
  console.log("OK bucket commandes");
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : "failed");
  process.exit(1);
});
