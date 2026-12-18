import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { EMAIL_RE } from "./contact";

export const SESSION_COOKIE = "session";
const SESSION_TTL_S = 60 * 60 * 24 * 7;

// sv = User.sessionVersion at issue time; bumping it in the DB revokes every older cookie.
export type Session = { uid: string; role: "ADMIN" | "CLIENT"; mcp: boolean; sv: number; exp: number };

// Placeholders that must never sign production cookies (.env.example value, dev fallback, obvious words).
const WEAK_SECRET = /change-me|dev-only|^(secret|password|changeme)$/i;

/** Error message when `s` is not a usable production secret (unset, < 32 chars, placeholder), else null. */
export function authSecretProblem(s: string | undefined): string | null {
  if (!s) return "AUTH_SECRET is not set";
  if (s.length < 32) return "AUTH_SECRET must be at least 32 characters (openssl rand -base64 32)";
  if (WEAK_SECRET.test(s)) return "AUTH_SECRET is a placeholder value";
  return null;
}

// Lazy so `next build` (NODE_ENV=production) doesn't need the secret at import time.
function secret() {
  const s = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production") {
    const problem = authSecretProblem(s);
    if (problem) throw new Error(problem);
  }
  // shortcut: fixed dev-only secret when .env lacks AUTH_SECRET; production refuses weak or missing ones.
  return s || "dev-only-insecure-auth-secret";
}

// ---- Passwords: scrypt with a per-user random salt ----

type Cost = { logN: number; r: number; p: number };
// OWASP scrypt option with the same 16 MiB per hash as before (N=2^17 would take 128 MiB per concurrent login).
const COST: Cost = { logN: 14, r: 8, p: 5 };
// Rows written as "scrypt$<salt>$<hash>" used Node's defaults; loginAction rehashes them on the next successful login.
const LEGACY: Cost = { logN: 14, r: 8, p: 1 };
const PREFIX = `scrypt$${COST.logN}$${COST.r}$${COST.p}$`;

// Async: runs on the libuv pool, so a burst of logins no longer blocks every other request.
const derive = (password: string, salt: Buffer, length: number, c: Cost) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, length, { N: 2 ** c.logN, r: c.r, p: c.p }, (e, key) => (e ? reject(e) : resolve(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${PREFIX}${salt.toString("hex")}$${(await derive(password, salt, 64, COST)).toString("hex")}`;
}

function parse(stored: string): (Cost & { salt: string; hash: string }) | null {
  const f = stored.split("$");
  if (f[0] !== "scrypt") return null;
  if (f.length === 3) return { ...LEGACY, salt: f[1], hash: f[2] };
  const [logN, r, p] = f.slice(1, 4).map(Number);
  if (f.length !== 6 || ![logN, r, p].every(Number.isInteger) || logN < 10 || logN > 20 || r < 1 || r > 32 || p < 1 || p > 16) return null;
  return { logN, r, p, salt: f[4], hash: f[5] };
}

export async function verifyPassword(password: string, stored: string) {
  const s = parse(stored);
  if (!s?.salt || !s.hash) return false;
  const expected = Buffer.from(s.hash, "hex");
  if (expected.length < 32) return false; // non-hex or truncated hash: an empty key would match any password
  try {
    return timingSafeEqual(await derive(password, Buffer.from(s.salt, "hex"), expected.length, s), expected);
  } catch {
    return false; // malformed stored hash
  }
}

/** Stored with older parameters: replace it after a successful login. */
export const needsRehash = (stored: string) => !stored.startsWith(PREFIX);

// ---- Signed session token: base64url(json).base64url(hmac) ----

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

export function encodeSession(s: Omit<Session, "exp">, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ ...s, exp: Math.floor(now / 1000) + SESSION_TTL_S })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function decodeSession(token: string | undefined, now = Date.now()): Session | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString()) as Session;
    return s.exp * 1000 > now ? s : null;
  } catch {
    return null;
  }
}

// ---- MFA challenge: short-lived proof that the password step passed ----

export const MFA_COOKIE = "mfa_challenge";
export type Challenge = { uid: string; sv: number; nonce: string; purpose: "verify" | "enroll" | "email"; next: string | null; exp: number };
export const challengeTtl = (purpose: Challenge["purpose"]) => ({ verify: 300, enroll: 900, email: 600 })[purpose];

// Signed over "mfa." + body so a session signature can never validate a challenge, and vice versa.
export function encodeChallenge(c: Omit<Challenge, "exp">, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ ...c, exp: Math.floor(now / 1000) + challengeTtl(c.purpose) })).toString("base64url");
  return `${body}.${sign(`mfa.${body}`)}`;
}

export function decodeChallenge(token: string | undefined, now = Date.now()): Challenge | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(`mfa.${body}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const c = JSON.parse(Buffer.from(body, "base64url").toString()) as Challenge;
    return (c.purpose === "verify" || c.purpose === "enroll" || c.purpose === "email") && c.exp * 1000 > now ? c : null;
  } catch {
    return null;
  }
}

// ---- Trusted device: stateless 30-day proof that this browser passed the e-mail code (clients only; callers exclude admins) ----

export const DEVICE_COOKIE = "device";
export const DEVICE_TTL_S = 30 * 86400;
export type Device = { uid: string; sv: number; exp: number };

// Signed over "device." + body, like the challenge's "mfa." prefix.
export function encodeDevice(d: Omit<Device, "exp">, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ ...d, exp: Math.floor(now / 1000) + DEVICE_TTL_S })).toString("base64url");
  return `${body}.${sign(`device.${body}`)}`;
}

export function decodeDevice(token: string | undefined, now = Date.now()): Device | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(`device.${body}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const d = JSON.parse(Buffer.from(body, "base64url").toString()) as Device;
    return typeof d.uid === "string" && typeof d.sv === "number" && d.exp * 1000 > now ? d : null;
  } catch {
    return null;
  }
}

// ---- Cookie helpers (server components / actions / route handlers) ----

export async function setSession(s: Omit<Session, "exp">) {
  (await cookies()).set(SESSION_COOKIE, encodeSession(s), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_S,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSession() {
  await connection(); // expiry check uses Date.now(): request-time only, never prerendered
  return decodeSession((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function setChallengeCookie(c: Omit<Challenge, "exp">) {
  (await cookies()).set(MFA_COOKIE, encodeChallenge(c), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: challengeTtl(c.purpose),
  });
}

export async function clearChallengeCookie() {
  (await cookies()).delete(MFA_COOKIE);
}

export async function getChallenge() {
  await connection(); // expiry check uses Date.now(): request-time only, never prerendered
  return decodeChallenge((await cookies()).get(MFA_COOKIE)?.value);
}

export async function setDeviceCookie(d: Omit<Device, "exp">) {
  (await cookies()).set(DEVICE_COOKIE, encodeDevice(d), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DEVICE_TTL_S,
  });
}

export async function getDevice() {
  await connection(); // expiry check uses Date.now(): request-time only, never prerendered
  return decodeDevice((await cookies()).get(DEVICE_COOKIE)?.value);
}

/** Admins must hold a TOTP factor; one without it is sent to enrolment after the password step. */
export const adminNeedsMfa = (u: { role: string; totpEnabledAt: Date | null }) => u.role === "ADMIN" && u.totpEnabledAt === null;

/** Cookie still matches the user's current session version (false for deleted users and pre-`sv` cookies). */
export function isSessionCurrent<U extends { sessionVersion: number }>(s: Session, user: U | null): user is U {
  return user !== null && s.sv === user.sessionVersion;
}

/** ADMIN can reach any site; CLIENT only the sites they own (unowned sites are admin-only). */
export function canAccessSite(s: Pick<Session, "uid" | "role">, ownerId: string | null) {
  return s.role === "ADMIN" || (ownerId !== null && ownerId === s.uid);
}

/** Landing view after sign-in and behind the logo: the catalog for admins, their own sites for clients. */
export function homePath(role: Session["role"]) {
  return role === "ADMIN" ? "/admin/sites" : "/dashboard";
}

export const MIN_PASSWORD = 10;

/** Validation for new accounts (signup + admin provisioning). Expects an already lowercased/trimmed email. */
export function credentialsError(email: string, password: string): "invalid" | "length" | null {
  if (!EMAIL_RE.test(email)) return "invalid";
  if (password.length < MIN_PASSWORD) return "length";
  return null;
}

/** New password + its confirmation (signup, reset, password change). */
export function passwordError(password: string, confirm: string): "length" | "confirm" | null {
  if (password.length < MIN_PASSWORD) return "length";
  return password === confirm ? null : "confirm";
}

/** Only allow same-origin relative paths after login (blocks open redirects like //evil.com). */
export function safeNext(next: unknown) {
  // Control chars and backslashes are dropped/normalised by browsers ("/\t/x" -> "//x"), so refuse them outright.
  if (typeof next !== "string" || !next.startsWith("/") || /[\x00-\x1f\x7f\\]/.test(next)) return null;
  try {
    return new URL(next, "http://n").origin === "http://n" ? next : null;
  } catch {
    return null;
  }
}

// Verified against when the email is unknown, so both failure paths cost one scrypt (no timing-based account probing).
// shortcut: a legacy row (p=1) answers faster than the dummy until its owner logs in again; rehash offline if that matters.
let dummy: Promise<string> | undefined;
export const dummyHash = () => (dummy ??= hashPassword(randomBytes(16).toString("hex")));
