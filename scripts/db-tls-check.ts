// Proves the app's DB connections use verified TLS before turning on "Enforce SSL" in Supabase (and after it).
// Run: npx tsx --env-file=.env scripts/db-tls-check.ts   (Vercel preview values: `vercel env pull` into another env file, pass it instead)
// Exit 1 if pgConfig's socket is not encrypted + authorized, or if a connection that skips the Supabase CA is NOT refused.
// Both URLs point at Supavisor (*.pooler.supabase.com): TLS ends there, so pg_stat_ssl (pooler -> Postgres hop) says
// nothing about our hop. The Node socket is the proof.
import type { TLSSocket } from "node:tls";
import { Client, type ClientConfig } from "pg";
import { pgConfig } from "../src/lib/db-tls";

async function tryConnect(config: ClientConfig) {
  const client = new Client(config);
  try {
    await client.connect();
    await client.query("select 1");
    // pg swaps its socket for the TLS one after SSLRequest; not in @types/pg. Read it before end() destroys it.
    const s = (client.connection as unknown as { stream: TLSSocket }).stream;
    return {
      ok: true as const,
      tls: { encrypted: s.encrypted === true, authorized: s.authorized === true, protocol: s.getProtocol?.(), subject: s.getPeerCertificate?.()?.subject },
    };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : String(e) };
  } finally {
    await client.end().catch(() => {});
  }
}

async function main() {
  let failed = false;
  for (const name of ["DATABASE_URL", "DIRECT_URL"] as const) {
    const url = process.env[name];
    if (!url) {
      console.log(`${name}: absent, skipped`);
      continue;
    }
    const app = await tryConnect(pgConfig(url));
    if (app.ok) {
      const s = app.tls;
      const ok = s.encrypted && s.authorized;
      console.log(
        `${name} (${new URL(url).hostname.replace(/^[^.]*\./, "*.")}:${new URL(url).port}) ${ok ? "OK" : "FAIL"}: encrypted=${s.encrypted} authorized=${s.authorized} protocol=${s.protocol} subject=${JSON.stringify(s.subject)}`,
      );
      failed ||= !ok;
    } else {
      console.log(`${name} FAIL: ${app.error}`);
      failed = true;
    }
    // Node's default roots don't hold the Supabase CA: success here would mean certificates aren't checked.
    const noCa = await tryConnect({ ...pgConfig(url), ssl: { rejectUnauthorized: true } });
    console.log(`  without the CA: ${noCa.ok ? "ACCEPTED (verification not effective!)" : `refused as expected (${noCa.error})`}`);
    const clear = await tryConnect({ ...pgConfig(url), ssl: false });
    console.log(`  clear text: ${clear.ok ? "accepted (Enforce SSL is off)" : `refused (${clear.error})`}`);
    failed ||= noCa.ok;
  }
  process.exit(failed ? 1 : 0);
}
void main();
