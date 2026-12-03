// Form input checks for names and site metadata. No server import: also used by client forms.
type Checked<T> = { value: T } | { error: string };

const NAME = /^[\p{L}\p{M}'’.-]+(?: [\p{L}\p{M}'’.-]+)*$/u;
const CONTROL = /[\p{Cc}\p{Cf}]/u;

/** First or last name: NFC, spaces collapsed, 0 to 60 chars of letters, spaces, apostrophes, dots and hyphens. */
export function cleanName(raw: unknown): Checked<string> {
  if (typeof raw !== "string") return { error: "Nom invalide." };
  const value = raw.normalize("NFC").replace(/ +/g, " ").trim();
  if (value === "") return { value };
  if (value.length > 60 || !NAME.test(value)) return { error: "Nom invalide (lettres, espaces, apostrophes et tirets, 60 caractères max)." };
  return { value };
}

export function cleanSiteName(raw: unknown): Checked<string> {
  const value = typeof raw === "string" ? raw.normalize("NFC").replace(/ +/g, " ").trim() : "";
  if (!value || value.length > 80 || CONTROL.test(value)) return { error: "Nom du site requis (80 caractères max)." };
  return { value };
}

/** `<input type="datetime-local">` value (server local time), between 2000-01-01 and now. */
export function parseCreatedAt(raw: unknown, now = new Date()): Checked<Date> {
  const error = { error: "Date invalide (entre 2000 et aujourd’hui)." };
  const m = typeof raw === "string" ? /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(raw) : null;
  if (!m) return error;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const value = new Date(y, mo - 1, d, h, mi);
  if (value.getMonth() !== mo - 1 || value.getDate() !== d || value.getHours() !== h) return error; // 2024-02-30 rolls over
  if (value < new Date(2000, 0, 1) || value > now) return error;
  return { value };
}

export function displayName(u: { firstName: string; lastName: string; email: string }): string {
  return `${u.firstName} ${u.lastName}`.trim() || u.email;
}

/** Value for `<input type="datetime-local">` in this process's local time, the one parseCreatedAt reads. */
export function toDateTimeLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
