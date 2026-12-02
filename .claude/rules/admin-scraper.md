---
paths:
  - "src/app/admin/scraper/**"
  - "src/app/api/admin/scrape/**"
  - "src/lib/scraper*"
---

# Admin B2B Lead Scraper Specification (100% Free Stack)

## Zero-Cost Discovery & Audit Pipeline
1. **Business Discovery (No Paid API)**:
   - Query **OpenStreetMap Overpass API** (`https://overpass-api.de/api/interpreter`) by business niche + city to extract local businesses (`name`, `website`, `phone`, `email`, `address`) completely free, OR accept a list of target URLs/domains pasted in Admin.
2. **Website Technical Audit (`cheerio` + `playwright`)**:
   - Check HTTPS (`websiteUrl.startsWith("https://")`).
   - Fetch HTML and inspect via `cheerio`: `<meta name="viewport">`, `<title>`, meta description, copyright year, and extract `mailto:` / regex emails from homepage + `/contact` page.
   - Compute a `techScore` (0-100): low score (< 50) = high-priority prospect needing a modern website rebuild.
   - SSRF guard: OSM `website` tags are attacker-editable. `fetchHtml` follows redirects itself (max 5) and refuses any hop that fails `normalizeUrl` or resolves to a private/loopback/link-local/CGNAT/benchmark address or a NAT64/6to4 one (which embeds an IPv4) (`isPrivateAddress`, `node:net` `BlockList`). Residual: DNS rebinding between the check and `fetch` (`shortcut:` comment).
3. **Display**: French labels for statuses and audit notes live in `src/app/admin/scraper/statuses.ts` (`auditNotesFr`); stored values stay English. A new note in `scraper.ts` needs its label there.
4. **Storage**: Upsert results into `Lead` table (deduplicate by `websiteUrl` or `companyName`).
