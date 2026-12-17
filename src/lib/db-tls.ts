// Prisma-free so it can be tested without a database (and imported by seeds and scripts).
import { readFileSync } from "node:fs";
import path from "node:path";

/** Supabase Root 2021 CA (public, Dashboard > Database > SSL). Shipped to Vercel functions by outputFileTracingIncludes. */
export const SUPABASE_CA = path.join(process.cwd(), "certs/prod-ca-2021.crt");

// pg 8 lets these URL parameters overwrite the JS `ssl` object (connection-parameters.js): TLS is set here only.
const URL_TLS_PARAMS = ["sslmode", "sslrootcert", "sslcert", "sslkey", "sslaccept", "sslnegotiation", "uselibpqcompat"];

/** pg Pool config for PrismaPg: always TLS, certificate chain and hostname verified against the Supabase CA. */
export function pgConfig(url: string | undefined, ca = readFileSync(SUPABASE_CA, "utf8")) {
  const ssl = { ca, rejectUnauthorized: true };
  if (!url) return { ssl }; // unit tests import the client without a database; pg fails at the first query
  const u = new URL(url);
  for (const p of URL_TLS_PARAMS) u.searchParams.delete(p);
  return { connectionString: u.toString(), ssl };
}
