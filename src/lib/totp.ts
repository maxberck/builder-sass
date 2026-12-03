import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const ISSUER = "Mon Builder";

export function base32Encode(buf: Buffer): string {
  let bits = 0, value = 0, out = "";
  for (const b of buf) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
    value &= (1 << bits) - 1;
  }
  return bits ? out + ALPHABET[(value << (5 - bits)) & 31] : out;
}

export function base32Decode(s: string): Buffer {
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of s) {
    const i = ALPHABET.indexOf(ch);
    if (i < 0) throw new Error("Invalid base32 character");
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
    value &= (1 << bits) - 1;
  }
  return Buffer.from(out);
}

export function hotp(key: Buffer, counter: number, digits = 6): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = h[19] & 15;
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 10 ** digits).padStart(digits, "0");
}

export const totpStep = (nowMs: number) => Math.floor(nowMs / 30000);

/** The accepted step (step-1..step+1), or null. All three candidates are compared, no early exit. */
export function matchTotp(secretB32: string, code: string, nowMs: number): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const key = base32Decode(secretB32);
  const step = totpStep(nowMs);
  let hit: number | null = null;
  for (const s of [step - 1, step, step + 1]) {
    if (timingSafeEqual(Buffer.from(hotp(key, s)), Buffer.from(code))) hit = s;
  }
  return hit;
}

export const newTotpSecret = () => base32Encode(randomBytes(20));

export function otpauthUri(secretB32: string, email: string): string {
  const issuer = encodeURIComponent(ISSUER);
  return `otpauth://totp/${issuer}:${encodeURIComponent(email)}?secret=${secretB32}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}

/** Null when the key is usable, else why not (lets the admin login fail with a message instead of a 500). */
export function mfaKeyProblem(env: Record<string, string | undefined>): string | null {
  const v = env.MFA_ENCRYPTION_KEY?.trim();
  if (!v) return "MFA_ENCRYPTION_KEY is missing";
  const key = Buffer.from(v, "base64");
  // Re-encoding rejects placeholder text that happens to decode.
  if (key.length !== 32 || key.toString("base64") !== v) return "MFA_ENCRYPTION_KEY must be base64 of exactly 32 bytes";
  return null;
}

/** Read lazily: every environment needs a real 32-byte base64 key. */
export function mfaKey(env: Record<string, string | undefined>): Buffer {
  const problem = mfaKeyProblem(env);
  if (problem) throw new Error(problem);
  return Buffer.from(env.MFA_ENCRYPTION_KEY!.trim(), "base64");
}

export function encryptSecret(plain: string, uid: string, key: Buffer): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  c.setAAD(Buffer.from(uid));
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv, c.getAuthTag(), ct].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function decryptSecret(blob: string, uid: string, key: Buffer): string {
  const [v, iv, tag, ct, extra] = blob.split(".");
  if (v !== "v1" || !iv || !tag || !ct || extra !== undefined) throw new Error("Bad MFA secret format");
  const ivBuf = Buffer.from(iv, "base64url");
  if (ivBuf.length !== 12) throw new Error("Bad MFA secret format");
  const d = createDecipheriv("aes-256-gcm", key, ivBuf, { authTagLength: 16 });
  d.setAAD(Buffer.from(uid));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(ct, "base64url")), d.final()]).toString("utf8");
}

export function newBackupCodes(): string[] {
  return Array.from({ length: 10 }, () => base32Encode(randomBytes(10)).match(/.{4}/g)!.join("-"));
}

export const hashBackupCode = (input: string) =>
  createHash("sha256").update(input.toUpperCase().replace(/[-\s]/g, "")).digest("hex");
