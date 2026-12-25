import * as cheerio from "cheerio";
import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";
import { readCapped } from "./media";

const UA = "Mozilla/5.0 (compatible; LeadAudit/1.0)";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
// overpass-api.de answers 406 to browser-like agents ("Mozilla/5.0 ..."): it wants a plain tool name.
const OVERPASS_UA = "LeadAudit/1.0";

export type Business = {
  companyName: string;
  websiteUrl: string | null;
  phone: string | null;
  email: string | null;
  city: string;
  address?: string | null;
  cuisine?: string | null;
  osmUrl?: string | null;
};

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
/** "saint-gilles" → "Saint-Gilles": OSM names are capitalised and the area lookup is an exact, indexed match. */
const capitalise = (s: string) => s.replace(/(^|[\s-])\p{Ll}/gu, (m) => m.toUpperCase());

export const MAX_RESULTS = 200; // sites audited per run
const MAX_FETCH = 5000; // OSM objects listed per run (tags only, cheap): room to skip the ones already saved

/**
 * Areas whose name, name:fr, name:nl, name:en or name:de is `city` ("Bruxelles" finds "Bruxelles - Brussel"), restricted
 * to `country` (ISO 3166-1 alpha-2) so a same-named town abroad does not leak in. Exact tags, not a key regex: the regex
 * scans every area on the planet (~100 s on overpass-api.de).
 */
export function overpassQuery(niche: string, city: string, country: string, limit: number) {
  const cc = q(country).toUpperCase().slice(0, 2);
  const names = [...new Set([q(city), capitalise(q(city))])];
  const areas = names.flatMap((n) => ["name", "name:fr", "name:nl", "name:en", "name:de"].map((k) => `area["${k}"="${n}"]["boundary"="administrative"];`));
  return `[out:json][timeout:90];
area["ISO3166-1"="${cc}"]["boundary"="administrative"]->.c;
(${areas.join("")})->.a;
nwr["name"][~"^(shop|amenity|craft|office|healthcare)$"~"${q(niche)}",i](area.a)(area.c);
out tags center ${Math.min(Math.max(1, Math.floor(limit)), MAX_FETCH)};`;
}

/** Businesses in `city` whose shop/amenity/craft/office/healthcare tag matches `niche` (OSM tag value, e.g. "bakery", "plumber"). */
export async function overpassSearch(niche: string, city: string, country = "BE", limit = 50): Promise<Business[]> {
  const body = new URLSearchParams({ data: overpassQuery(niche, city, country, limit) });
  let res: Response | undefined;
  // The public endpoint often answers 429/504 "at capacity": two retries with backoff.
  for (const wait of [0, 4_000, 10_000]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    res = await fetch(OVERPASS_URL, {
      method: "POST",
      headers: { "User-Agent": OVERPASS_UA, "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(100_000),
    });
    if (res.status !== 429 && res.status < 500) break;
  }
  if (!res!.ok) throw new Error(`Overpass error ${res!.status}${res!.status === 429 || res!.status >= 500 ? " (serveur public saturé, réessayez dans une minute)" : ""}`);
  const json = (await res!.json()) as { elements: { type: string; id: number; tags?: Record<string, string> }[] };
  return json.elements.map(({ type, id, tags = {} }) => {
    const street = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ");
    const town = [tags["addr:postcode"], tags["addr:city"]].filter(Boolean).join(" ");
    return {
      companyName: tags.name,
      websiteUrl: tags.website ?? tags["contact:website"] ?? null,
      phone: tags.phone ?? tags["contact:phone"] ?? null,
      email: tags.email ?? tags["contact:email"] ?? null,
      city: tags["addr:city"] ?? capitalise(city.trim()),
      address: [street, town].filter(Boolean).join(", ") || null,
      cuisine: tags.cuisine?.replace(/;/g, ", ") ?? null,
      osmUrl: `https://www.openstreetmap.org/${type}/${id}`,
    };
  });
}

type Known = { osmUrl: string | null; websiteUrl: string | null; companyName: string; city: string | null };
/** Businesses not saved yet: same OSM object, same site origin, or (no site) same name in the same city. */
export function notYetSaved<B extends Business>(found: B[], known: Known[]): B[] {
  const keys = new Set(known.flatMap((k) => [k.osmUrl, k.websiteUrl, `${k.companyName}|${(k.city ?? "").toLowerCase()}`]).filter(Boolean));
  return found.filter((b) => {
    const origin = b.websiteUrl ? normalizeUrl(b.websiteUrl) : null;
    return !keys.has(b.osmUrl ?? "") && !(origin && keys.has(origin)) && !keys.has(`${b.companyName}|${b.city.toLowerCase()}`);
  });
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

// Bounded parts (RFC 5321 lengths): with "+", a page of 80 000 letters without "@" took 10 s.
const EMAIL_RE = /[a-z0-9._%+-]{1,64}@[a-z0-9.-]{1,253}\.[a-z]{2,63}/gi;
const ASSET_RE = /\.(png|jpe?g|gif|svg|webp|css|js)$/i;

const MAX_DEPTH = 512; // same cap as Chrome's parser

/** Throws on a page nested past MAX_DEPTH: domutils 3 is quadratic on deep trees and overflows the stack (CVE-2026-145164/145165). */
export function parsePage(html: string): PageSignals {
  const $ = cheerio.load(html);
  let level = $.root().contents().get();
  for (let depth = 0; level.length; depth++) {
    if (depth > MAX_DEPTH) throw new Error("Page nested too deep");
    level = level.flatMap((n) => ("children" in n ? n.children : []));
  }
  // Attributes read off the nodes: wrapping each one in $(el) is quadratic (12 s on a page full of links).
  const hrefs = (scheme: string) => $(`a[href^="${scheme}"]`).get().map((el) => el.attribs.href.slice(scheme.length));
  const mailtos = hrefs("mailto:").map((h) => h.split("?")[0]);
  const text = $("body").text();
  const emails = [...new Set([...mailtos, ...(text.match(EMAIL_RE) ?? [])].map((e) => e.toLowerCase()))].filter(
    (e) => e && !ASSET_RE.test(e),
  );
  const phones = [...new Set(hrefs("tel:").map((h) => h.trim()))].filter(Boolean);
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

const MAX_PAGE = 2 * 1024 * 1024;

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
    // A hostile site could stream gigabytes: stop at MAX_PAGE instead of buffering it whole.
    const body = await readCapped(res.body, MAX_PAGE);
    return body && { html: new TextDecoder().decode(body), finalUrl: url };
  }
  return null;
}

/** Pages come from third-party sites: one that can't be parsed must not fail the whole run. */
function tryParse(html: string): PageSignals | null {
  try {
    return parsePage(html);
  } catch {
    return null;
  }
}

export async function auditSite(origin: string, load: (url: string) => ReturnType<typeof fetchHtml> = fetchHtml): Promise<Audit> {
  // Try HTTPS first, fall back to HTTP for legacy sites.
  const home =
    (await load(origin).catch(() => null)) ??
    (origin.startsWith("https://") ? await load(origin.replace("https://", "http://")).catch(() => null) : null);
  if (!home) {
    return { reachable: false, hasHttps: false, isMobileFriendly: false, emails: [], phones: [], techScore: 0, auditNotes: "Site unreachable" };
  }
  const s = tryParse(home.html);
  const hasHttps = home.finalUrl.startsWith("https://");
  if (!s) return { reachable: true, hasHttps, isMobileFriendly: false, emails: [], phones: [], techScore: 0, auditNotes: "Page could not be analysed" };
  const contact = await load(new URL("/contact", home.finalUrl).href).catch(() => null);
  const c = contact ? tryParse(contact.html) : null;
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
