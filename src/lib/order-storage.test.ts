// Run: npx tsx --conditions=react-server src/lib/order-storage.test.ts
// Stubbed fetch: no network.
import assert from "node:assert/strict";
import { supabaseStorage } from "./order-storage";

const env = { SUPABASE_URL: "https://x.supabase.co/rest/v1/", SUPABASE_SECRET_KEY: "sb_secret_test" } as unknown as NodeJS.ProcessEnv;
const calls: string[] = [];
let listRows: unknown[] = [];
globalThis.fetch = (async (url: string | URL) => {
  calls.push(String(url));
  const body = String(url).includes("/object/list/") ? listRows : { url: "/u?token=t", signedURL: "/s?token=t" };
  return new Response(JSON.stringify(body), { status: 200 });
}) as typeof fetch;

async function main() {
  const s = supabaseStorage(env);
  assert.equal(await s.signUpload("o1/a b.png"), "https://x.supabase.co/storage/v1/u?token=t");
  assert.equal(calls[0], "https://x.supabase.co/storage/v1/object/upload/sign/commandes/o1/a%20b.png");
  assert.match(await s.signDownload("o1/a.png", "é.png", 60), /\/s\?token=t&download=%C3%A9\.png$/);

  const before = calls.length;
  for (const bad of ["../other/secret.pdf", "a/../b", "./a", "/a", "a//b", "a/"]) {
    await assert.rejects(s.signDownload(bad, "x", 60), /invalid path/, bad);
    await assert.rejects(s.signUpload(bad), /invalid path/, bad);
  }
  assert.equal(calls.length, before, "no request leaves for a bad path");

  listRows = [{ name: "a.png", id: "1", created_at: null, metadata: { size: 3, mimetype: "image/png" } }];
  const t = Date.now();
  const [o] = await s.list("o1");
  assert.ok(o.createdAt.getTime() >= t, "missing created_at counts as now, never as ancient");
  console.log("order-storage ok");
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
