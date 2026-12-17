// Run: npx tsx src/lib/db-tls.test.ts
import assert from "node:assert/strict";
import { X509Certificate } from "node:crypto";
import { readFileSync } from "node:fs";
import { SUPABASE_CA, pgConfig } from "./db-tls";

const url = (q: string) => `postgresql://u:p%40ss@db.example.test:6543/postgres${q}`;
// Every URL TLS parameter is dropped (pg 8 would let it override `ssl`), the others are kept.
for (const q of ["", "?sslmode=disable", "?uselibpqcompat=true&sslmode=require", "?sslmode=verify-full&sslrootcert=/x.crt", "?sslmode=require&sslcert=../certs/a.crt&sslaccept=strict"]) {
  const c = pgConfig(url(`${q}${q ? "&" : "?"}pgbouncer=true`), "CA");
  assert.equal(c.connectionString, url("?pgbouncer=true"), q);
  assert.deepEqual(c.ssl, { ca: "CA", rejectUnauthorized: true }, q);
}
assert.deepEqual(pgConfig(undefined, "CA"), { ssl: { ca: "CA", rejectUnauthorized: true } });

// The committed CA is the Supabase root and still valid.
const ca = new X509Certificate(readFileSync(SUPABASE_CA));
assert.match(ca.subject, /CN=Supabase Root 2021 CA/);
assert.ok(new Date(ca.validTo) > new Date(), `CA expired ${ca.validTo}`);
console.log("db-tls tests passed");
