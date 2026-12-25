// Dependency-free (imported by the client ContactForm and by auth.ts): validation for public ContactForm submissions (POST /api/contact).
export const CONTACT_LIMITS = { name: 100, email: 254, phone: 30, message: 5000, path: 200 } as const;

export type ContactInput = { senderName: string; senderEmail: string; phone: string | null; message: string; sourcePath: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Length first: the pattern is quadratic, a 60 000-character address froze the server for 6 s. */
export const isEmail = (s: string) => s.length <= CONTACT_LIMITS.email && EMAIL_RE.test(s);
const PHONE_RE = /^[0-9+().\s-]+$/;

/** Field accessor: undefined when missing, null when present but not a string (rejects the whole body). */
const str = (b: Record<string, unknown>, k: string) => (b[k] === undefined ? "" : typeof b[k] === "string" ? b[k].trim() : null);

/** Trimmed, normalized submission, or null when any field is invalid. */
export function parseContact(body: unknown): ContactInput | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  const name = str(b, "name"), email = str(b, "email")?.toLowerCase(), phone = str(b, "phone"), message = str(b, "message");
  if (name == null || email == null || phone == null || message == null) return null;
  if (!name || name.length > CONTACT_LIMITS.name) return null;
  if (!isEmail(email)) return null;
  if (phone && (phone.length > CONTACT_LIMITS.phone || !PHONE_RE.test(phone))) return null;
  if (!message || message.length > CONTACT_LIMITS.message) return null;
  const p = b.sourcePath;
  const sourcePath = typeof p === "string" && p.startsWith("/") && !p.startsWith("//") && p.length <= CONTACT_LIMITS.path ? p : "/";
  return { senderName: name, senderEmail: email, phone: phone || null, message, sourcePath };
}

/** Honeypot: the hidden `website` field is only ever filled by bots. */
export const isBot = (body: unknown) =>
  !!body && typeof body === "object" && typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website !== "";

/** Caps the raw body well above every field limit combined. */
export const MAX_BODY = 16_384;

/** Parsed JSON body, or undefined when oversized or malformed (handled as "invalid"). */
export function readJson(text: string): unknown {
  if (text.length > MAX_BODY) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
