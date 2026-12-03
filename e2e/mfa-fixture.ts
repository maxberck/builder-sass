import { randomUUID } from "node:crypto";
import type { Prisma } from "../src/generated/prisma/client";
import { encryptSecret, mfaKey, newTotpSecret } from "../src/lib/totp";

// An ADMIN row with MFA already enrolled; `secret` (base32) lets the test compute valid codes.
export function enrolledAdmin(email: string, passwordHash = "x"): { data: Prisma.UserCreateInput; secret: string } {
  const id = randomUUID();
  const secret = newTotpSecret();
  return {
    secret,
    data: {
      id,
      email,
      passwordHash,
      role: "ADMIN",
      mustChangePassword: false,
      totpSecretEnc: encryptSecret(secret, id, mfaKey(process.env)),
      totpEnabledAt: new Date(),
    },
  };
}
