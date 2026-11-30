export const LEAD_STATUSES = ["NEW", "CONTACTED", "CONVERTED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const STATUS_LABELS: Record<LeadStatus, string> = { NEW: "Nouveau", CONTACTED: "Contacté", CONVERTED: "Converti" };

// Display only: stored audit notes stay as src/lib/scraper.ts and the scrape route wrote them. An unknown note shows as is.
const NOTES: Record<string, string> = {
  "No HTTPS": "Pas de HTTPS",
  "No viewport meta (not mobile-friendly)": "Pas adapté au mobile",
  "Missing <title>": "Titre de page absent",
  "Missing meta description": "Description absente",
  "No copyright year": "Année de copyright absente",
  "Site unreachable": "Site injoignable",
  "No issues found": "Rien à signaler",
  "No website (prime prospect)": "Pas de site web",
  "Invalid URL": "Adresse invalide",
};
export const auditNotesFr = (notes: string) =>
  notes.split(" · ").map((n) => NOTES[n] ?? n.replace(/^Outdated copyright/, "Copyright ancien")).join(" · ");
