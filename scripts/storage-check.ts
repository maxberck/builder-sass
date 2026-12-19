// Run: npx tsx --conditions=react-server --env-file=.env scripts/storage-check.ts
// Real round trip against SUPABASE_URL (any origin, http://localhost:<port> included) on a throwaway check-<random>/ prefix,
// cleaned up even on failure. Exit 1 at the first deviation.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { supabaseStorage } from "../src/lib/order-storage";

const ORIGIN = "http://localhost:3100"; // the app origin a browser would send
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");

async function main() {
  const storage = supabaseStorage();
  const prefix = `check-${randomBytes(6).toString("hex")}/`;
  try {
    const png = `${prefix}a.png`;
    const up = await storage.signUpload(png);
    // nosemgrep: server-fetch-dynamic-url -- operator script, URL signed by our own SUPABASE_URL Storage
    const put = await fetch(up, { method: "PUT", headers: { Origin: ORIGIN, "Content-Type": "image/png" }, body: PNG, signal: AbortSignal.timeout(8000) });
    assert.ok(put.ok, `PUT png: HTTP ${put.status}`);
    const allow = put.headers.get("access-control-allow-origin");
    assert.ok(allow === "*" || allow === ORIGIN, `CORS allow-origin for ${ORIGIN}: ${allow}`);

    const found = await storage.list(prefix);
    assert.equal(found.length, 1, "list finds one object");
    assert.deepEqual([found[0].path, found[0].size, found[0].mime], [png, PNG.length, "image/png"], "list returns path, size, mime");

    const htmlUp = await storage.signUpload(`${prefix}b.html`);
    // nosemgrep: server-fetch-dynamic-url -- operator script, URL signed by our own SUPABASE_URL Storage
    const html = await fetch(htmlUp, { method: "PUT", headers: { Origin: ORIGIN, "Content-Type": "text/html" }, body: "<script>1</script>", signal: AbortSignal.timeout(8000) });
    assert.ok(!html.ok, `text/html must be refused, got HTTP ${html.status}`);
    assert.equal((await storage.list(prefix)).length, 1, "refused html left no object");

    // nosemgrep: server-fetch-dynamic-url -- operator script, URL signed by our own SUPABASE_URL Storage
    const dl = await fetch(await storage.signDownload(png, "menu été.png", 60), { signal: AbortSignal.timeout(8000) });
    assert.ok(dl.ok, `download: HTTP ${dl.status}`);
    assert.match(dl.headers.get("content-disposition") ?? "", /^attachment/i, "forced download");
    assert.equal(Buffer.from(await dl.arrayBuffer()).equals(PNG), true, "downloaded bytes match");

    await storage.remove([png]);
    assert.equal((await storage.list(prefix)).length, 0, "list empty after remove");
    console.log("OK storage: upload, list, refus html, download attachment, remove");
  } finally {
    const left = await storage.list(prefix).catch(() => []);
    if (left.length) await storage.remove(left.map((o) => o.path)).catch(() => {});
  }
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : "failed");
  process.exit(1);
});
