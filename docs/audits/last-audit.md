# Last audit — 2026-12-06 (comparative test: maregraphe-roscoff vs delacroix-reliure)

```yaml
AuditVerdict:
  scope: [maregraphe-roscoff, delacroix-reliure]   # 4 pages each, served from seed (/demo) on :3100
  viewports: [390x844, 844x390, 768x1024, 1440x900]
  not_run: [e2e/looks.e2e.tsx, e2e/responsive.e2e.ts, e2e/dashboards.e2e.ts, editor check, focus-ring pass, reduced-motion probe, CHECK_IMAGES=1]
  gates: { restaurants: ok, themes: ok, variants: ok, tsc: ok, verify:unit: ok }
  rendered: "32 page x viewport combos: no overflow, 0 broken images, 1 h1 each, 0 px mid-scroll void"
  status: block
  findings:
    - { severity: block, where: "maregraphe /carte - menu/Menu.tsx:76,79 (Menu:list)", detail: "header and section titles centred (text-center, mx-auto): breaks the 100% flush-left contract" }
    - { severity: block, where: "maregraphe all pages - footer/layouts/sober.tsx:298-317 (Footer:nodes)", detail: "JetBrains Mono + 'N01 ·' numbered labels: breaks sans-only, AI-default #5" }
    - { severity: block, where: "delacroix /contact - contact/layouts/editorial.tsx:176,183 (ContactForm:proof)", detail: "mono tracked 'ÉPREUVE · BON À TIRER' + fake 'c. 36/24/18' markers" }
    - { severity: block, where: "delacroix /carte - Story:quote + delacroix.ts body", detail: "doubled guillemets « « … » »" }
    - { severity: block, where: "delacroix /carte - Menu:gazette", detail: "broadsheet look #3; lead photo is coffee and pastries" }
    - { severity: block, where: "delacroix gallery photos P.bookCafe, P.bookshopBright", detail: "teal/cool photos break zero-blue; 5 of 6 photos show cafés/bookshops, not a bindery" }
    - { severity: warn, where: "maregraphe /contact ContactForm:ash", detail: "right 55% empty at 1440" }
    - { severity: warn, where: "maregraphe Coda:rules / Coda:setlist", detail: "~47/53 text/list split reads close to 50/50" }
    - { severity: warn, where: "maregraphe Coda:setlist CTA + Menu eyebrows", detail: "arrow glued to button; uppercase 0.25em tracked eyebrows" }
    - { severity: warn, where: "delacroix /histoire Features:chronology", detail: "four equal big-numeral columns; category eyebrows ('L'atelier')" }
    - { severity: warn, where: "delacroix /contact HoursAndAddress:address + captions", detail: "address repeated as eyebrow and h2; '50 %' breaks before %" }
    - { severity: info, where: "delacroix Footer:colophon", detail: "tracked uppercase labels, same label-over-value micro-structure as maregraphe footer" }
  reuse: "No type:layout value shared between the two sites. Shared at the system level: same per-page block-type skeleton on /carte, /histoire, /contact; fact-board + big-numeral Features on both /histoire; Gallery hairline frame with numbered captions; default/muted band rhythm, 1px hairlines, 0.125rem radius; label-over-value footers; HoursAndAddress day/time rows; eyebrow above every heading."
```
