import * as cheerio from "cheerio";
import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

const UA = "Mozilla/5.0 (compatible; LeadAudit/1.0)";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

export type Business = { companyName: string; websiteUrl: string | null; phone: string | null; email: string | null; city: string };

export type PageSignals = {
  hasViewport: boolean;
  title: string | null;
  metaDescription: string | null;
  copyrightYear: number | null;
  emails: string[];
  phones: string[];
};

export type Audit = {
  reachable: boolean;
  hasHttps: boolean;
  isMobileFriendly: boolean;
  emails: string[];
  phones: string[];
  techScore: number;
  auditNotes: string;
};

/** Overpass QL strings are double-quoted; strip anything that could break out of them. */
const q = (s: string) => s.replace(/["\\\n\r]/g, "").trim();

/** Businesses in `city` whose shop/amenity/craft/office/healthcare tag matches `niche` (OSM tag value, e.g. "bakery", "plumber"). */
export async function overpassSearch(niche: string, city: string, limit = 50): Promise<Business[]> {
  const query = `[out:json][timeout:25];
area["name"="${q(city)}"]["boundary"="administrative"]->.a;
nwr["name"][~"^(shop|amenity|craft|office|healthcare)$"~"${q(niche)}",i](area.a);
out tags center ${limit};`;
  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ data: query }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Overpass error ${res.status}`);
  const json = (await res.json()) as { elements: { tags?: Record<string, string> }[] };
  return json.elements.map(({ tags = {} }) => ({
    companyName: tags.name,
    websiteUrl: tags.website ?? tags["contact:website"] ?? null,
    phone: tags.phone ?? tags["contact:phone"] ?? null,
    email: tags.email ?? tags["contact:email"] ?? null,
    city: tags["addr:city"] ?? city,
  }));
}

/** Normalize to an origin (https:// assumed when missing). Rejects non-http(s) and private/local hosts (SSRF guard). */
export function normalizeUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`);
  } catch {
    return null;
  }
  const h = url.hostname.replace(/^\[|\]$/g, "");
  // Literal-host check only; fetchHtml also resolves DNS and re-checks every redirect hop.
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || !h.includes(".") || isIP(h)) return null;
  return url.origin;
}

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const ASSET_RE = /\.(png|jpe?g|gif|svg|webp|css|js)$/i;

export function parsePage(html: string): PageSignals {
  const $ = cheerio.load(html);
  const mailtos = $('a[href^="mailto:"]').map((_, el) => ($(el).attr("href") ?? "").slice(7).split("?")[0]).get();
  const text = $("body").text();
  const emails = [...new Set([...mailtos, ...(text.match(EMAIL_RE) ?? [])].map((e) => e.toLowerCase()))].filter(
    (e) => e && !ASSET_RE.test(e),
  );
  const phones = [...new Set($('a[href^="tel:"]').map((_, el) => ($(el).attr("href") ?? "").slice(4).trim()).get())].filter(Boolean);
  const years = [...text.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(\d{4})/gi)].map((m) => Number(m[1]));
  return {
    hasViewport: $('meta[name="viewport"]').length > 0,
    title: $("title").first().text().trim() || null,
    metaDescription: $('meta[name="description"]').attr("content")?.trim() || null,
    copyrightYear: years.length ? Math.max(...years) : null,
    emails,
    phones,
  };
}

/** 0-100; below 50 = high-priority prospect. */
export function scoreAudit(hasHttps: boolean, s: PageSignals, now = new Date().getFullYear()) {
  const notes: string[] = [];
  let score = 0;
  if (hasHttps) score += 30; else notes.push("No HTTPS");
  if (s.hasViewport) score += 30; else notes.push("No viewport meta (not mobile-friendly)");
  if (s.title) score += 10; else notes.push("Missing <title>");
  if (s.metaDescription) score += 10; else notes.push("Missing meta description");
  if (s.copyrightYear && s.copyrightYear >= now - 1) score += 20;
  else notes.push(s.copyrightYear ? `Outdated copyright (${s.copyrightYear})` : "No copyright year");
  return { techScore: score, notes };
}

// Unspecified, private, CGNAT, loopback, link-local (cloud metadata), IETF/benchmark, multicast/reserved; IPv4-mapped IPv6
// matches these too. NAT64 and 6to4 embed an IPv4 address (64:ff9b::a9fe:a9fe = 169.254.169.254), so both are refused whole.
const PRIVATE = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]] as const) PRIVATE.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [["::", 127], ["64:ff9b::", 96], ["64:ff9b:1::", 48], ["100::", 64], ["2001:db8::", 32], ["2002::", 16], ["fc00::", 7], ["fe80::", 10]] as const) PRIVATE.addSubnet(net, bits, "ipv6");
export const isPrivateAddress = (ip: string) => PRIVATE.check(ip, isIP(ip) === 6 ? "ipv6" : "ipv4");

type Resolve = (host: string) => Promise<{ address: string }[]>;
const resolveAll: Resolve = (host) => lookup(host, { all: true });

/**
 * GET an HTML page. Website URLs come from OpenStreetMap (anyone can edit them), so every hop, redirects included,
 * must pass normalizeUrl and resolve only to public IPs (SSRF guard).
 */
export async function fetchHtml(url: string, resolve = resolveAll, get: typeof fetch = fetch) {
  for (let hop = 0; hop <= 5; hop++) {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol) || !normalizeUrl(url) || (await resolve(u.hostname)).some((a) => isPrivateAddress(a.address))) return null;
    // shortcut: fetch resolves DNS again (rebinding window); pin the checked IP with an undici dispatcher if this runs next to sensitive services.
    const res = await get(url, { headers: { "User-Agent": UA }, redirect: "manual", signal: AbortSignal.timeout(8_000) });
    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      url = new URL(location, url).href;
      continue;
    }
    if (!res.ok || !res.headers.get("content-type")?.includes("html")) return null;
    return { html: await res.text(), finalUrl: url };
  }
  return null;
}

export async function auditSite(origin: string): Promise<Audit> {
  // Try HTTPS first, fall back to HTTP for legacy sites.
  const home =
    (await fetchHtml(origin).catch(() => null)) ??
    (origin.startsWith("https://") ? await fetchHtml(origin.replace("https://", "http://")).catch(() => null) : null);
  if (!home) {
    return { reachable: false, hasHttps: false, isMobileFriendly: false, emails: [], phones: [], techScore: 0, auditNotes: "Site unreachable" };
  }
  const contact = await fetchHtml(new URL("/contact", home.finalUrl).href).catch(() => null);
  const s = parsePage(home.html);
  const c = contact ? parsePage(contact.html) : null;
  const hasHttps = home.finalUrl.startsWith("https://");
  const { techScore, notes } = scoreAudit(hasHttps, s);
  return {
    reachable: true,
    hasHttps,
    isMobileFriendly: s.hasViewport,
    emails: [...new Set([...s.emails, ...(c?.emails ?? [])])],
    phones: [...new Set([...s.phones, ...(c?.phones ?? [])])],
    techScore,
    auditNotes: notes.join(" · ") || "No issues found",
  };
}

/** Run `fn` over `items` with at most `n` in flight. */
export async function mapLimit<T, R>(items: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx]);
      }
    }),
  );
  return out;
}
