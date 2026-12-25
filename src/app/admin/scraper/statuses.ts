export const LEAD_STATUSES = ["NEW", "CONTACTED", "CONVERTED", "CLOSED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const STATUS_LABELS: Record<LeadStatus, string> = { NEW: "Nouveau", CONTACTED: "Contacté", CONVERTED: "Converti", CLOSED: "Fermé" };

// Display only: stored audit notes stay as src/lib/scraper.ts and the scrape route wrote them. An unknown note shows as is.
const NOTES: Record<string, string> = {
  "No HTTPS": "Pas de HTTPS",
  "No viewport meta (not mobile-friendly)": "Pas adapté au mobile",
  "Missing <title>": "Titre de page absent",
  "Missing meta description": "Description absente",
  "No copyright year": "Année de copyright absente",
  "Site unreachable": "Site injoignable",
  "Page could not be analysed": "Page impossible à analyser",
  "No issues found": "Rien à signaler",
  "No website (prime prospect)": "Pas de site web",
  "Invalid URL": "Adresse invalide",
};
export const auditNotesFr = (notes: string) =>
  notes.split(" · ").map((n) => NOTES[n] ?? n.replace(/^Outdated copyright/, "Copyright ancien")).join(" · ");

// Prospect buckets, most promising first. "Injoignable" sits with "à refaire": the site is down or blocks visitors.
export const PRIORITIES = [
  { key: "none", title: "Sans site web", hint: "À contacter en premier : ils n’ont aucun site." },
  { key: "rebuild", title: "Site à refaire", hint: "Note sous 50 ou site injoignable : pas de HTTPS, pas adapté au mobile, contenu ancien." },
  { key: "refresh", title: "Site à moderniser", hint: "Note de 50 à 79 : site correct mais incomplet ou daté." },
  { key: "ok", title: "Site correct", hint: "Note de 80 ou plus : peu de chances de vente." },
] as const;
export type Priority = (typeof PRIORITIES)[number]["key"];

type Rankable = { websiteUrl: string | null; techScore: number; email: string | null; phone: string | null };
export const priorityOf = (l: Rankable): Priority =>
  !l.websiteUrl ? "none" : l.techScore < 50 ? "rebuild" : l.techScore < 80 ? "refresh" : "ok";
/** Within a bucket: reachable leads (e-mail, then phone) first, then lowest score. */
export const byContact = (a: Rankable, b: Rankable) =>
  Number(!a.email) - Number(!b.email) || Number(!a.phone) - Number(!b.phone) || a.techScore - b.techScore;

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
type Searchable = { companyName: string; address: string | null; city: string | null };
/** Search by name or street: lower = closer (exact name, name start, name, street/city words), null = no match. */
export function searchRank(l: Searchable, query: string): number | null {
  const q = fold(query);
  if (!q) return 0;
  const name = fold(l.companyName);
  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  if (name.includes(q)) return 2;
  const place = fold(`${l.address ?? ""} ${l.city ?? ""}`);
  if (place.includes(q)) return 3;
  const words = q.split(/\s+/);
  return words.every((w) => name.includes(w) || place.includes(w)) ? 4 : null;
}

/** Google Maps search link: name + address, plus the city when the OSM address lacks it. */
export const mapsUrl = (l: Searchable) => {
  const city = l.city && !l.address?.includes(l.city) ? l.city : null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([l.companyName, l.address, city].filter(Boolean).join(", "))}`;
};
