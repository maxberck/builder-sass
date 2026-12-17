---
name: restaurant-brief-strategist
description: Writes the BriefSpec (positioning, service facts, real French menu and prices, page purposes, voice, banned phrases) for a restaurant or food-business site in this repo, before any color, font or layout decision. Use when starting a restaurant (or food business) website in this repo — a new demo site under prisma/restaurants/, a client restaurant site, or rewriting one's copy. Produces the BriefSpec that brand-color-typography-director consumes.
when_to_use: Use when starting or rewriting a restaurant or food-business brief ("créer un site de restaurant", "rédiger le contenu", "menu", "direction photo culinaire").
---

# Restaurant Brief Strategist → `BriefSpec`

Step 1 of 4 (skill `restaurant-design-pipeline`; hard rules: `.claude/rules/design-pipeline.md`). Decides **who the place is, what it serves, at what price, how it talks**, and supplies the raw facts every later block is built from. Nothing visual here. Vague facts here become uniform cards later: a card grid is what a designer reaches for when the content has no shape.

Input: a description of the restaurant, or an existing `prisma/restaurants/<slug>.ts`.

## The brief, section by section
| Key | Rule | Good | Slop |
|---|---|---|---|
| `concept` | one routing row of **uxplanet-style-architect** §1b: `counter`, `cellar`, `bakery`, `late-night`, `tasting` | "bakery: pâtisserie, entremets sur commande" | "restaurant" |
| `closing` | the fact that closes the home page before the footer, with its role (`when`, `plan`, `rule`, `loyalty`, `statement`); never the footer's hours again | "plan: entremets 48 h à l'avance, pas de commande le lundi" | "Venez nous voir !" |
| `positioning` | cuisine + place + one checkable fact | "Izakaya à Saint-Gilles, yakitori au binchōtan, comptoir de 12 places" | "une adresse incontournable" |
| `service` | facts a guest can check: how to order, hours, meal length, booking policy | "Un seul service à 19 h 30" | "un moment convivial" |
| `menu` | real dish names of that cuisine, 1-line ingredients/technique, `€` in band (`references/price-bands.md`), EU allergens in French. Mark `photo: true` on 1-2 dishes that lead the menu: a real photo of that dish exists, with no brand in frame | "Negima · 6 € · soja, gluten · photo" | invented fusion |
| `pages` | `/`, `/carte`, `/histoire`, `/contact`: one purpose + one action each | `/contact`: "réserver le comptoir" | "découvrir" |
| `photoDirection` | one line from `references/culinary-art-direction.md` matching the target style family (lighting, surface, framing) | "Tenebrism: raking side-light, matte dark slate, single dish isolated" | "belles photos appétissantes" |
| `voice` | 3 adjectives + 2 sample sentences, as the owner says them | "On commande petit, on recommande souvent." | |
| `localFlavour` | one recurring, checkable detail only this place has → the signature block | oven-out times, catch board, tea index | "le sourire du chef" |
| `conceptData` | the dataset the signature plots, with units: a schedule (hh:mm), a process (°C, %, h), an index (hl, mm, ml, pH, days). The concept is told by these numbers, real photos and type: never by an object, mascot, shield, pictogram or scene to draw, and the copy never names one that is not in the room | « bokking : 06:10 criée, saumure 8 % 2 h, fumée 30 °C puis 75 °C » | « un hareng souriant », « des bulles dessinées » |
| `timeFacts` | ≥ 1 time-bound fact for the first screen + one lead time per order/booking action | "prêt en 10 minutes", "48 h à l'avance" | |
| `doors` | two venues/businesses → name both, each with its purpose and action | La Cave / La Table | one merged hero |
| `practical` | 3–5 **shaped** facts for info sections (see below) | "1924 — ouverture par Jean Vasseur" | "Qualité · Service · Passion" |
| `contact` | what is booked or ordered, by whom, with which lead time: 0-5 items, only the ones that change what the guest does + the house sign-off line | "Bourriches · prêtes en 2 h" | "Réponse rapide" |
| `footer` | address, one hours line, one house line (a rule, a date, a joke) | "Lundi : fermé (on change l'huile)" | "Tous droits réservés" only |

**Shape every `practical` item** so the layout step can stage it without cards. Tag each list with its natural form: `dates` (years → chronology), `steps` (ordered → numbered index), `rules` (house rules/bans → ruled list), `facts` (label/value → fact sheet), `lead` (one big item + small ones → feature + list). A list with no natural form is cut, not boxed.

**Texture**: name producers (first name + village/market), the season, the weight, the hour. Mix sentence lengths; one dry joke or house rule per page. A nearby landmark is given as a checkable distance (« à dix minutes à pied du musée Magritte »), never as « à deux pas ». A paragraph a guest could not quote back is cut. Never name a real third-party brand or shop as a supplier; invent the producer with a first name + village, or name the street. The same goes for drinks and payment brands in facts and footers: write the kind (« bière thaïe », « sans contact »). Same for farms that really exist near the address: invent « chez Bernard, à Céroux ». Historical landmarks (an abbey ruin, a crystal works) are places, not suppliers, and may stay.

**Pacing**: home tells who cooks before the full menu (story → menu) and ends on a second concrete CTA before the footer. Give every `practical` list a page and a neighbour: how to order sits next to the form (« Comment ça se passe » on `/contact`), the spice scale next to the menu, the dates next to the story (open-design.ai's restaurant case, 2026-11-29: practical info beside the booking action). The layout step moves blocks between pages to vary page length (`uxplanet-style-architect` §4), so write each block to stand on its own, with no « ci-dessus » and no reference to the block before it.

**Navigation labels**: 4 links mapped 1:1 to the pages (`/`, `/carte`, `/histoire`, `/contact`), ≤ 18 characters, in the house voice (« Le comptoir », « Au poids », « Commander »); they become both the desktop row and the mobile sheet. The burger reads « Pages » / « Fermer », never « Menu » (the food page is often « Le menu »).

**Concept data**: write `conceptData` before anything else visual: the layout step builds the signature from it, and a concept with no numbers ends up drawn. Every value has a unit and could be checked on a visit (a thermometer, a clock, a scale). Distances say « à N minutes à pied », never « à deux pas ».

**Headings**: short and concrete (« Place des Brabançons 6 », « Le piment, de 1 à 5 »). Wrapping is solved in CSS (balanced headings): never shorten or reword a heading to fix a line break.

## Banned phrases (always, case-insensitive)

No fabricated social proof: never invent ratings (for example « 4,9/5 sur 800 avis »), awards, press quotes, or « Plus de 10 000 clients » badges not supplied by the user brief. Leave a clearly marked placeholder or omit the claim.
`voyage culinaire`, `symphonie de saveurs`, `expérience unique`, `laissez-vous tenter`, `au cœur de`, `écrin`, `savoureux mélange`, `passion`, `explosion de saveurs`, `fait maison avec amour`, `incontournable`, `sublimer`, `niché`, `véritable institution`, `ambiance chaleureuse`, `produits frais et de saison`, `cadre idyllique`, `pour les papilles`, `pépite`. Mirrored in `BANNED` in `prisma/restaurants/restaurants.test.ts`: change both together. Add the style's own clichés to `bannedPhrases`: `references/cliches.md`. Every claim needs a concrete noun: a product, a number, a name, a place.

## Output — fenced YAML, all keys required
```yaml
BriefSpec:
  slug: kuro-izakaya
  name: Kuro Izakaya
  city: Saint-Gilles, Bruxelles
  concept: late-night
  closing: { role: when, text: "Dernière commande au grill à minuit et demi" }
  positioning: "Izakaya du soir : yakitori au binchōtan, 40 sakés, comptoir de 12 places."
  service: ["Le soir seulement, jusqu'à 1 h", "Assiettes à partager, 3-4 par personne"]
  priceBand: "25-45 € par personne"
  menu: [{ section: "Yakitori · binchōtan", name: "Negima", price: "6 €", allergens: "soja, gluten" }]
  pages: [{ slug: "/", purpose: "donner envie de venir ce soir", action: "Réserver le comptoir" }]
  photoDirection: "Tenebrism: raking side-light, matte dark slate, single dish isolated"
  localFlavour: "40 sakés notés à la craie, le comptoir de 12 places"
  conceptData: [{ label: "Binchōtan", value: "800 °C" }, { label: "Dernière commande", value: "0:30" }]
  timeFacts: ["Ouvert jusqu'à 1 h le vendredi"]
  doors: []
  practical: { form: rules, items: [{ title: "Comptoir", text: "12 places face au grill, sur réservation." }] }
  contact: { items: [{ title: "Omakase", text: "Groupes de 6 à 10, 55 € par personne." }], signoff: "Kanpai." }
  footer: { address: "Rue de la Victoire 112, 1060 Saint-Gilles", hours: "Mardi – samedi, 18 h – tard", line: "Le grill s'éteint à minuit et demi." }
  voice: { adjectives: [direct, nocturne, précis], samples: ["On commande petit, on recommande souvent."] }
  bannedPhrases: [voyage culinaire, symphonie de saveurs, ...]
```

Send back when: positioning has no fact, `conceptData` has no units, a price is missing or out of band, a banned phrase appears, or a `practical` list has no `form`.

Handoff: designer owns positioning, voice and menu wording; engineer maps `menu` to `Menu` items and `pages` to `sitePages()` (`prisma/restaurants/kit.ts`). Next: **brand-color-typography-director**.
