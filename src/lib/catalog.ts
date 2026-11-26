// Pure helpers for the admin site catalog (/admin/sites): tags, search, thumbnails, share message.
// No Prisma here: the client-side filter imports it.

export const MAX_TAGS = 12;
const MAX_TAG_LENGTH = 32;

/** "Bistrot, italien ,, Bistrot" -> ["Bistrot", "italien"]: trimmed, inner spaces collapsed, deduped case-insensitively, capped. */
export function normalizeTags(input: string | string[]): string[] {
  const raw = Array.isArray(input) ? input : input.split(",");
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of raw) {
    const tag = t.replace(/\s+/g, " ").trim().slice(0, MAX_TAG_LENGTH);
    const key = tag.toLocaleLowerCase("fr");
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
  }
  return out.slice(0, MAX_TAGS);
}

export type CatalogKind = "all" | "template" | "client";
export type CatalogSite = { id: string; name: string; tags: string[]; isTemplate: boolean; ownerEmail: string | null; domains: string[] };

/** Case- and accent-insensitive. */
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Every selected tag must be on the site; `q` matches name, id, owner email, domain or tag. */
export function filterSites<T extends CatalogSite>(sites: T[], { q = "", tags = [], kind = "all" }: { q?: string; tags?: string[]; kind?: CatalogKind }): T[] {
  const needle = fold(q.trim());
  const wanted = tags.map(fold);
  return sites.filter((s) => {
    if (kind === "template" && !s.isTemplate) return false;
    if (kind === "client" && s.isTemplate) return false;
    const own = s.tags.map(fold);
    if (!wanted.every((t) => own.includes(t))) return false;
    if (!needle) return true;
    return [s.name, s.id, s.ownerEmail ?? "", ...s.domains, ...s.tags].some((v) => fold(v).includes(needle));
  });
}

/** First https image in a Puck page (hero `images[0].url`, `image`, …), for the catalog thumbnail. */
export function firstImage(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  for (const [k, v] of Object.entries(value)) {
    if (/^(image|imageUrl|url|src)$/i.test(k) && typeof v === "string" && v.startsWith("https://")) return v;
    const hit = firstImage(v);
    if (hit) return hit;
  }
  return null;
}

export const PREVIEW_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes, base64url
export const PREVIEW_DAYS = 30;

/** French e-mail draft for a preview link. Never carries a password: the temporary one is given separately. */
export function previewMessage({ siteName, url, loginUrl, clientEmail }: { siteName: string; url: string; loginUrl?: string; clientEmail?: string | null }) {
  const subject = `Aperçu de votre site : ${siteName}`;
  const lines = [
    "Bonjour,",
    "",
    `Voici l’aperçu du site « ${siteName} » : ${url}`,
    "Le lien s’ouvre sans compte, sur ordinateur comme sur téléphone, et vous pouvez parcourir toutes les pages.",
  ];
  if (clientEmail && loginUrl) {
    lines.push(
      "",
      `Pour modifier les textes et les photos vous-même, connectez-vous sur ${loginUrl} avec l’adresse ${clientEmail}.`,
      "Le mot de passe temporaire vous est communiqué séparément ; il vous sera demandé de le changer à la première connexion.",
    );
  }
  lines.push("", "N’hésitez pas à me répondre avec vos remarques.", "", "Bien à vous,");
  const body = lines.join("\n");
  const mailto = `mailto:${clientEmail ? encodeURIComponent(clientEmail) : ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, mailto };
}
