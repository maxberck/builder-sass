# LayoutSpec delta — clone repair 2026-12-14 (uxplanet-style-architect)

Cluster: cendre, ogive, bombe, table-de-durbuy shared Navbar `overlay`, motion `dramatic` and the same inner-page
headers (`/carte` band, `/histoire` title, `/contact` overlay); similarity.e2e header-carte cendre/ogive/bombe 100 % ink.
cendre and ogive keep their look; bombe and table-de-durbuy change. Brief and palette are unchanged (seed `showcase`
and theme presets `bombe`, `durbuy`).

Spatial thesis (both): inner pages open on a header that states the page's own data (hours, dates, one word), never on
the dark photo stripe of the home; the reading path goes header → page block → footer; header geometry differs from
cendre/ogive at every page so the four sites no longer share a silhouette.

```yaml
LayoutSpec:
  slug: bombe
  style: "Swiss Punk"
  skeletonType: "Swiss"
  navbar: index            # was overlay (7/7); index 6 → 7, neighbours bulle=action, usagi=split
  motion: ink              # was dramatic (13/13); a pale proof takes its ink = spray paint taking; unused by any demo
  headers: { "/carte": title, "/histoire": facts, "/contact": centered }   # was band / title / overlay
  carriers: { "/carte header": "type", "/histoire header": "type + data (repaint calendar)", "/contact header": "type over a night photo" }
  differsFrom: { cendre: [navbar, motion, headers], ogive: [navbar, motion, headers], table-de-durbuy: [navbar, motion, headers] }
  styleFidelityMarkers:
    - "no dark photo stripe opens an inner page"
    - "/histoire header prints the wall's repaint calendar as ruled rows"
    - "0 px blur shadows, no uniform card grid"
---
LayoutSpec:
  slug: table-de-durbuy
  style: "Exaggerated Type"
  skeletonType: "Editorial Style"
  navbar: centered         # was overlay; centered 5 → 6, neighbours cafe-du-matin=ribbon, lamian-forest=stacked
  motion: lift             # was dramatic; a hard edge going up under condensed display type; unused by any demo
  headers: { "/carte": title, "/histoire": editorial, "/contact": split }    # was band / title / overlay; facts on /histoire stuttered with Features:lead (same split + ruled list)
  carriers: { "/carte header": "type", "/histoire header": "photo + type", "/contact header": "photo + type" }
  differsFrom: { cendre: [navbar, motion, headers], ogive: [navbar, motion, headers], bombe: [navbar, motion, headers] }
  styleFidelityMarkers:
    - "condensed display type dominates the home, /carte and the footer wordmark; /histoire and /contact pair one photo with the heading"
    - "/histoire opens on a photo beside a ruled text column"
    - "0 px blur shadows, no uniform card grid"
```

Audit 1 (anti-slop-ui-auditor, block) → cycle 3: bombe and durbuy had both landed on `editorial` for /histoire (clone
between the two repaired sites) and bombe's /histoire opened on a photo against its "type" carrier. bombe moved to /carte
`title`, /histoire `facts` (facts already in the copy). durbuy's marker was amended rather than its layouts: no free
type-only header remained for /histoire and /contact under the caps (title /contact 8/8, facts on /histoire stutters with
Features:lead, centered /contact = neighbour cafe-du-matin).

Rejected: bombe `/contact` title (9 sites > cap 8 on /contact); durbuy `/contact` centered (same as neighbour cafe-du-matin).
