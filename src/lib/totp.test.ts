import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  base32Decode,
  base32Encode,
  decryptSecret,
  encryptSecret,
  hashBackupCode,
  hotp,
  matchTotp,
  mfaKey,
  mfaKeyProblem,
  newBackupCodes,
  newTotpSecret,
  otpauthUri,
  totpStep,
} from "./totp";

// RFC 4648 §10
assert.equal(base32Encode(Buffer.from("foobar")), "MZXW6YTBOI");
assert.deepEqual(base32Decode("MZXW6YTBOI"), Buffer.from("foobar"));
assert.throws(() => base32Decode("MZXW6YTB0I")); // '0' not in the alphabet
// RFC 4226 Appendix D (secret "12345678901234567890")
const k = Buffer.from("12345678901234567890");
assert.deepEqual([0, 1, 2, 9].map((c) => hotp(k, c)), ["755224", "287082", "359152", "520489"]);
// RFC 6238 Appendix B, SHA1, 8 digits
for (const [t, code] of [[59, "94287082"], [1111111109, "07081804"], [1111111111, "14050471"], [1234567890, "89005924"], [2000000000, "69279037"], [20000000000, "65353130"]] as const)
  assert.equal(hotp(k, totpStep(t * 1000), 8), code, `t=${t}`);
// window ±1, not ±2; format
const s = base32Encode(k), now = 1111111111_000, step = totpStep(now);
for (const d of [-1, 0, 1]) assert.equal(matchTotp(s, hotp(k, step + d), now), step + d);
for (const d of [-2, 2]) assert.equal(matchTotp(s, hotp(k, step + d), now), null);
for (const bad of ["", "12345", "1234567", "12a456", " 123456"]) assert.equal(matchTotp(s, bad, now), null);
assert.equal(base32Decode(newTotpSecret()).length, 20);
assert.match(otpauthUri(s, "a@b.test"), /^otpauth:\/\/totp\/Mon%20Builder:a%40b\.test\?secret=[A-Z2-7]+&issuer=Mon%20Builder&algorithm=SHA1&digits=6&period=30$/);
// key
const key = randomBytes(32);
assert.throws(() => mfaKey({}), /MFA_ENCRYPTION_KEY/);
assert.throws(() => mfaKey({ MFA_ENCRYPTION_KEY: randomBytes(16).toString("base64") }));
assert.throws(() => mfaKey({ MFA_ENCRYPTION_KEY: "change-me-openssl-rand-base64-32" }));
assert.deepEqual(mfaKey({ MFA_ENCRYPTION_KEY: key.toString("base64") }), key);
assert.equal(mfaKeyProblem({ MFA_ENCRYPTION_KEY: key.toString("base64") }), null);
for (const v of [undefined, "", randomBytes(16).toString("base64"), "change-me-openssl-rand-base64-32"])
  assert.match(mfaKeyProblem({ MFA_ENCRYPTION_KEY: v }) ?? "", /MFA_ENCRYPTION_KEY/);
// AES-GCM
const blob = encryptSecret(s, "u1", key);
assert.match(blob, /^v1\./);
assert.notEqual(blob, encryptSecret(s, "u1", key), "random IV");
assert.equal(decryptSecret(blob, "u1", key), s);
assert.throws(() => decryptSecret(blob, "u2", key), Error, "AAD binds the user");
assert.throws(() => decryptSecret(blob, "u1", randomBytes(32)));
const parts = blob.split("."); parts[3] = Buffer.from("x").toString("base64url");
assert.throws(() => decryptSecret(parts.join("."), "u1", key), Error, "tamper");
const short = blob.split("."); short[2] = Buffer.from(short[2], "base64url").subarray(0, 12).toString("base64url");
assert.throws(() => decryptSecret(short.join("."), "u1", key), Error, "truncated tag");
const bent = blob.split("."); bent[2] = Buffer.alloc(16).toString("base64url");
assert.throws(() => decryptSecret(bent.join("."), "u1", key), Error, "tampered tag");
const badIv = blob.split("."); badIv[1] = Buffer.alloc(16).toString("base64url");
assert.throws(() => decryptSecret(badIv.join("."), "u1", key), Error, "bad IV length");
assert.throws(() => decryptSecret("garbage", "u1", key));
// backup codes
const codes = newBackupCodes();
assert.equal(codes.length, 10); assert.equal(new Set(codes).size, 10);
for (const c of codes) assert.match(c, /^[A-Z2-7]{4}(-[A-Z2-7]{4}){3}$/);
assert.equal(hashBackupCode(codes[0]), hashBackupCode(codes[0].toLowerCase().replaceAll("-", " ")));
assert.match(hashBackupCode(codes[0]), /^[0-9a-f]{64}$/);
console.log("totp ok");
