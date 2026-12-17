import "server-only";
import { createHash } from "node:crypto";
import { resolveTxt } from "node:dns/promises";

/** TXT record name the client creates to prove they control `domain`. */
export const txtName = (domain: string) => `_socle-verification.${domain}`;

/** Value of that record. Derived from site + domain (no secret needed: only the domain's DNS owner can publish it),
 *  so a re-claim by the same site keeps the same value and a rival claim can never reuse it. */
export const domainToken = (siteId: string, domain: string) =>
  "socle-site=" + createHash("sha256").update(`${siteId}:${domain}`).digest("hex").slice(0, 32);

/** resolveTxt returns each record as chunks of ≤255 chars: join them before comparing. */
export const hasToken = (records: string[][], token: string) => records.some((chunks) => chunks.join("") === token);

/** True when the domain's TXT record carries this site's token. DNS errors (no record yet, timeout) count as not verified. */
export async function dnsProvesOwnership(siteId: string, domain: string) {
  try {
    return hasToken(await resolveTxt(txtName(domain)), domainToken(siteId, domain));
  } catch {
    return false;
  }
}
