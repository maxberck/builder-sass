---
paths:
  - "src/app/admin/scraper/**"
  - "src/app/api/admin/scrape/**"
  - "src/lib/scraper*"
---

# Admin B2B Lead Scraper Specification (100% Free Stack)

## Zero-Cost Discovery & Audit Pipeline
1. **Business Discovery (No Paid API)**:
   - Query **OpenStreetMap Overpass API** (`https://overpass-api.de/api/interpreter`) by business niche + city + country (ISO code, default `BE`) + limit (≤ `MAX_RESULTS` = 200) to extract local businesses (`name`, `website`, `phone`, `email`, address, cuisine, OSM link) completely free, OR accept a list of target URLs/domains pasted in Admin.
   - `overpassQuery`: the city is matched as an exact-tag union over `name`, `name:fr|nl|en|de` (as typed and capitalised), never a key regex (`area[~"^name..."]` scans every area on the planet, ~100 s). Bilingual Brussels names (`Bruxelles - Brussel`) are found through `name:fr`/`name:nl`.
   - Overpass User-Agent is `LeadAudit/1.0`: overpass-api.de answers 406 to browser-like agents (`Mozilla/5.0 ...`), checked 2026-12-15. Site audits keep the browser-like `UA`. 429/5xx are retried twice (4 s, 10 s).
2. **Website Technical Audit (`cheerio` + `playwright`)**:
   - Check HTTPS (`websiteUrl.startsWith("https://")`).
   - Fetch HTML and inspect via `cheerio`: `<meta name="viewport">`, `<title>`, meta description, copyright year, and extract `mailto:` / regex emails from homepage + `/contact` page.
   - Compute a `techScore` (0-100): low score (< 50) = high-priority prospect needing a modern website rebuild.
   - SSRF guard: OSM `website` tags are attacker-editable. `fetchHtml` follows redirects itself (max 5) and refuses any hop that fails `normalizeUrl` or resolves to a private/loopback/link-local/CGNAT/benchmark address or a NAT64/6to4 one (which embeds an IPv4) (`isPrivateAddress`, `node:net` `BlockList`). Residual: DNS rebinding between the check and `fetch` (`shortcut:` comment).
3. **Display**: leads are grouped by `priorityOf` (`statuses.ts`): no website, score < 50 or unreachable, 50-79, ≥ 80; inside a group `byContact` (e-mail, then phone, then lowest score). `LeadBoard` (`ScraperClient.tsx`) shows them as cards; the card's title button is stretched over it (`h4 button`, exempt from the full-radius check in `dashboards.e2e.ts`) and opens a `Modal` with contact, audit, status and a Google Maps link (`mapsUrl`). The search box (name or street, client-side over the ≤ 2000 loaded leads) replaces the groups by one list ranked by `searchRank` (exact name, name start, name, street/city, all words), accents ignored. Groups and results draw 60 cards at a time (« Afficher plus »); the page loads up to 5000 leads. Status `CLOSED` (« Fermé », closed per Google Maps) is left out of « Tous » and shows only under its own filter. Leads imported on 2026-12-15 from the earlier Google Maps prospecting (`~/Desktop/website/prospects/data/tous.json`) have `city` « Bruxelles », and `osmUrl` null when they only came from Google. `GET /api/admin/leads` (admin session) downloads every lead as JSON.
   **Labels**: French labels for statuses and audit notes live in `src/app/admin/scraper/statuses.ts` (`auditNotesFr`); stored values stay English. A new note in `scraper.ts` needs its label there.
4. **Storage**: a niche run lists up to 5000 OSM objects and, unless `skipKnown: false`, drops those already saved (`notYetSaved`: OSM link, site origin, or name+city) before auditing `limit` of them; the response gives `skipped` and `remaining`. Upsert results into `Lead` table (deduplicate by `websiteUrl` or `companyName`+`city`), `auditedAt` set per run, `status` never overwritten; `address`/`cuisine`/`osmUrl` are only written by an OSM run (a URL-list audit keeps them).
