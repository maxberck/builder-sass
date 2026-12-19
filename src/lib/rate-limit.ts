import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

/** "<scope>:<sha256(value)>": the table never holds raw emails or IPs. */
export const rateKey = (scope: string, value: string) => `${scope}:${createHash("sha256").update(value).digest("hex")}`;

/**
 * Counts one attempt against `key` and returns true while the fixed window allows it.
 * One atomic statement: increment, window reset and read can't race between concurrent requests.
 */
// shortcut: expired rows are reused on the next hit but never swept; add a periodic DELETE WHERE "resetAt" < now() if the table grows large.
export async function hit(key: string, limit: number, windowS: number) {
  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, now() + make_interval(secs => ${windowS}::float8))
    ON CONFLICT ("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  return row.count <= limit;
}

/** Every check is counted (no short-circuit), allowed only if all pass. */
export async function allow(checks: Check[]) {
  const results = await Promise.all(checks.map((c) => hit(...c)));
  return results.every(Boolean);
}

// Last x-forwarded-for hop: the one our edge proxy appended (nginx, Cloudflare) or wrote alone (Vercel); hops before it come from the client.
// shortcut: sound behind exactly one trusted proxy; with none (next start exposed) or two (CDN + nginx) set the rule for that host. Email/uid keys hold anyway.
/** null when no proxy header is present: callers skip IP buckets instead of sharing one global "unknown" bucket. */
export function clientIp(h: Headers): string | null {
  const hops = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return hops?.at(-1) || h.get("x-real-ip")?.trim() || null;
}

export type Check = [key: string, limit: number, windowS: number];
const ipCheck = (scope: string, ip: string | null, limit: number, windowS: number): Check[] =>
  ip ? [[rateKey(scope, ip), limit, windowS]] : [];

/**
 * Tight bucket per (email, IP) so an attacker can't lock a known account (e.g. the seeded admin) out for its owner;
 * a loose per-email ceiling still caps distributed password spraying.
 */
export const loginChecks = (email: string, ip: string | null): Check[] => [
  [rateKey("login:email-ip", `${email}|${ip ?? "-"}`), 10, 15 * 60],
  [rateKey("login:email", email), 100, 15 * 60],
  ...ipCheck("login:ip", ip, 30, 15 * 60),
];

export const signupChecks = (email: string, ip: string | null): Check[] => [
  [rateKey("signup:email", email), 3, 60 * 60],
  ...ipCheck("signup:ip", ip, 5, 60 * 60),
];

/** Forgot-password requests (counted before any lookup) and reset-form submissions. */
export const resetChecks = (email: string, ip: string | null): Check[] => [
  [rateKey("reset:email", email), 3, 60 * 60],
  ...ipCheck("reset:ip", ip, 10, 60 * 60),
];
export const resetSubmitChecks = (ip: string | null): Check[] => ipCheck("resetsubmit:ip", ip, 10, 15 * 60);

/**
 * Public contact form. Per (site, email) stops one sender spamming an inbox; per site caps floods from rotating IPs
 * (a determined attacker can fill it and block one site's form for an hour, accepted to protect the DB).
 */
export const contactChecks = (siteId: string, email: string, ip: string | null): Check[] => [
  [rateKey("contact:site-email", `${siteId}|${email}`), 3, 60 * 60],
  [rateKey("contact:site", siteId), 200, 60 * 60],
  ...ipCheck("contact:ip", ip, 5, 10 * 60),
];

/**
 * Notification e-mails of the contact form (no sender yet). Separate from storage: past the cap a message is stored but not
 * mailed, so a bot can't drain the send quota nor burn the sending domain's reputation.
 */
export const NOTIFY_PER_DAY = 50;
export const notifyChecks = (siteId: string): Check[] => [[rateKey("notify:site-day", siteId), NOTIFY_PER_DAY, 24 * 60 * 60]];

/** Per (uid, IP) 5 tries, plus per-account ceilings against distributed guessing (±1 step = 3 valid codes in 10^6). */
export const mfaChecks = (uid: string, ip: string | null): Check[] => [
  [rateKey("mfa:uid-ip", `${uid}|${ip ?? "-"}`), 5, 15 * 60],
  [rateKey("mfa:uid", uid), 20, 15 * 60],
  [rateKey("mfa:uid-day", uid), 50, 24 * 60 * 60],
];

/** Login code e-mails (resend button) per account; tries per e-mail challenge. */
export const emailSendChecks = (uid: string): Check[] => [[rateKey("emailsend:uid", uid), 5, 60 * 60]];
export const emailCodeKey = (nonce: string) => rateKey("emailcode:nonce", nonce);

/** Uploads: per user against one account flooding storage, per site per day against several owners/admins together. */
export const mediaChecks = (uid: string, siteId: string): Check[] => [
  [rateKey("media:uid", uid), 30, 60 * 60],
  [rateKey("media:site-day", siteId), 200, 24 * 60 * 60],
];

/** Orders: signed upload URLs per user per hour, order submissions per user per day (counted by the actions). */
export const orderUploadChecks = (uid: string): Check[] => [
  [rateKey("orderupload:uid", uid), 30, 60 * 60],
  [rateKey("orderupload:uid-day", uid), 40, 24 * 60 * 60],
];
export const orderSubmitChecks = (uid: string): Check[] => [[rateKey("ordersubmit:uid", uid), 3, 24 * 60 * 60]];
