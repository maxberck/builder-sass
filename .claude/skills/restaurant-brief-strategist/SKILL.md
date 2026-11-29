---
name: restaurant-brief-strategist
description: Use when starting a restaurant (or food business) website in this repo — a new demo site under prisma/restaurants/, a client restaurant site, or rewriting one's copy — before any color, font or layout decision. Produces the BriefSpec that brand-color-typography-director consumes.
---

# Restaurant Brief Strategist → `BriefSpec`

Step 1 of 4 (`.claude/rules/design-pipeline.md`). Decides **who the place is, what it serves, at what price, how it talks**, and supplies the raw facts every later block is built from. Nothing visual here. Vague facts here become uniform cards later: a card grid is what a designer reaches for when the content has no shape.

Input: a description of the restaurant, or an existing `prisma/restaurants/<slug>.ts`.

## The brief, section by section
| Key | Rule | Good | Slop |
|---|---|---|---|
| `concept` | one routing row of **uxplanet-style-architect** §1b: `counter`, `cellar`, `bakery`, `late-night`, `tasting` | "bakery: pâtisserie, entremets sur commande" | "restaurant" |
| `closing` | the fact that closes the home page before the footer, with its role (`when`, `plan`, `rule`, `loyalty`, `statement`); never the footer's hours again | "plan: entremets 48 h à l'avance, pas de commande le lundi" | "Venez nous voir !" |
| `positioning` | cuisine + place + one checkable fact | "Izakaya à Saint-Gilles, yakitori au binchōtan, comptoir de 12 places" | "une adresse incontournable" |
| `service` | facts a guest can check: how to order, hours, meal length, booking policy | "Un seul service à 19 h 30" | "un moment convivial" |
| `menu` | real dish names of that cuisine, 1-line ingredients/technique, `€` in band (bistro mains 18–28, tasting 85–160, bakery 2–6, cocktails 11–16, dim sum 4–8 a basket, lunch tiffin 10–16, croque counter 8–10, late-night grill skewers 8–12, Japanese bakery 2,60–5,50, natural wine 7–9 a glass / 32–46 a bottle, soup counter 5,50–6,50 a bowl, stand-up espresso 1,80–2,80, Portuguese pastelaria 1,80–2,60 a piece, gua bao 5,50–6,50, Georgian khinkali 12 € the five, cider 4,50–6 a glass / 14–22 a bottle, late-night Thai 12–18, tasting room 85–95 for 5–7 courses, market buvette plat du jour 18–23, mill bakery 2–6 a piece / 4,80–5,60 the kilo, Iranian stews 19–23, coast tavern shrimp croquettes 16 / moules 24, stone-oven fish & chips 11–14, dairy counter 2,40–5,60, station counter 2–6,50, estate wine 8–12 a glass / 17–29 a bottle), EU allergens in French | "Negima · 6 € · soja, gluten" | invented fusion |
| `pages` | `/`, `/carte`, `/histoire`, `/contact`: one purpose + one action each | `/contact`: "réserver le comptoir" | "découvrir" |
| `voice` | 3 adjectives + 2 sample sentences, as the owner says them | "On commande petit, on recommande souvent." | |
| `localFlavour` | one recurring, checkable detail only this place has → the signature block | oven-out times, catch board, tea index | "le sourire du chef" |
| `timeFacts` | ≥ 1 time-bound fact for the first screen + one lead time per order/booking action | "prêt en 10 minutes", "48 h à l'avance" | |
| `doors` | two venues/businesses → name both, each with its purpose and action | La Cave / La Table | one merged hero |
| `practical` | 3–5 **shaped** facts for info sections (see below) | "1924 — ouverture par Jean Vasseur" | "Qualité · Service · Passion" |
| `contact` | what is booked or ordered, by whom, with which lead time (3 items) + the house sign-off line | "Bourriches · prêtes en 2 h" | "Réponse rapide" |
| `footer` | address, one hours line, one house line (a rule, a date, a joke) | "Lundi : fermé (on change l'huile)" | "Tous droits réservés" only |

**Shape every `practical` item** so the layout step can stage it without cards. Tag each list with its natural form: `dates` (years → chronology), `steps` (ordered → numbered index), `rules` (house rules/bans → ruled list), `facts` (label/value → fact sheet), `lead` (one big item + small ones → feature + list). A list with no natural form is cut, not boxed.

**Texture**: name producers (first name + village/market), the season, the weight, the hour. Mix sentence lengths; one dry joke or house rule per page. A nearby landmark is given as a checkable distance (« à dix minutes à pied du musée Magritte »), never as « à deux pas ». A paragraph a guest could not quote back is cut. Never name a real third-party brand or shop as a supplier (2026-11-27: a pâtisserie brand slipped into a Bulle intro); invent the producer with a first name + village, or name the street. The same goes for drinks and payment brands in facts and footers (2026-11-28: a Thai beer and a payment app were caught in Sôm and Gua footers): write the kind (« bière thaïe », « sans contact »). Same for farms that really exist near the address (2026-11-28: a university farm was named as the milk supplier for Comptoir du Rail): invent « chez Bernard, à Céroux ». Historical landmarks (an abbey ruin, a crystal works) are places, not suppliers, and may stay.

**Pacing**: home tells who cooks before the full menu (story → menu) and ends on a second concrete CTA before the footer. Give every `practical` list a page and a neighbour: how to order sits next to the form (« Comment ça se passe » on `/contact`), the spice scale next to the menu, the dates next to the story (open-design.ai's restaurant case, 2026-11-29: practical info beside the booking action). The layout step moves blocks between pages to vary page length (`uxplanet-style-architect` §3b), so write each block to stand on its own, with no « ci-dessus » and no reference to the block before it.

**Navigation labels**: 4 links mapped 1:1 to the pages (`/`, `/carte`, `/histoire`, `/contact`), ≤ 18 characters, in the house voice (« Le comptoir », « Au poids », « Commander »); they become both the desktop row and the mobile sheet. The burger reads « Pages » / « Fermer », never « Menu » (the food page is often « Le menu »).

**Headings**: short and concrete (« Place des Brabançons 6 », « Le piment, de 1 à 5 »). Wrapping is solved in CSS (balanced headings): never shorten or reword a heading to fix a line break.

## Banned phrases (always, case-insensitive)
`voyage culinaire`, `symphonie de saveurs`, `expérience unique`, `laissez-vous tenter`, `au cœur de`, `écrin`, `savoureux mélange`, `passion`, `explosion de saveurs`, `fait maison avec amour`, `incontournable`, `sublimer`, `niché`, `véritable institution`, `ambiance chaleureuse`, `produits frais et de saison`, `cadre idyllique`, `pour les papilles`, `pépite`. Mirrored in `BANNED` in `prisma/restaurants/restaurants.test.ts`: change both together. Add cuisine-specific clichés to `bannedPhrases` (Pop Art: no « Wham ! » in running copy, sound effects only in the `sfx` field; Kawaii: no « trop mignon »; Graffiti: no « street » / « urbain » as an adjective; Scrapbook: no « souvenirs inoubliables »; Ethereal: no « féerique » / « magique »; Anthropomorphic: the characters talk in the `line` field only, never « nos amis les légumes » in running copy; Futurism: speed is a measured number (seconds), never « rapide et efficace »; Risograph: no « vintage » / « rétro »; Psychedelia: no drug wordplay (« trip », « planant »); Folk Art: no « authentique » / « d'antan »; Fauvism: no « explosion de couleurs »; Botanical: no « retour aux sources »; Persian Miniature: no « Mille et une nuits », no « orient » / « oriental »; Op Art: no « illusion » in running copy; Cyanotype: no « vintage »; Ukiyo-e: no « zen », no « estampe japonaise authentique »; Linocut: no « artisanal » as a claim; Toile de Jouy: no « bucolique » / « champêtre »; Plakatstil: no « rétro »; Heraldry: no « noble » / « royal » as praise) ("comme chez la nonna", "zen"). Every claim needs a concrete noun: a product, a number, a name, a place.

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
  localFlavour: "40 sakés notés à la craie, le comptoir de 12 places"
  timeFacts: ["Ouvert jusqu'à 1 h le vendredi"]
  doors: []
  practical: { form: rules, items: [{ title: "Comptoir", text: "12 places face au grill, sur réservation." }] }
  contact: { items: [{ title: "Omakase", text: "Groupes de 6 à 10, 55 € par personne." }], signoff: "Kanpai." }
  footer: { address: "Rue de la Victoire 112, 1060 Saint-Gilles", hours: "Mardi – samedi, 18 h – tard", line: "Le grill s'éteint à minuit et demi." }
  voice: { adjectives: [direct, nocturne, précis], samples: ["On commande petit, on recommande souvent."] }
  bannedPhrases: [voyage culinaire, symphonie de saveurs, ...]
```

Send back when: positioning has no fact, a price is missing or out of band, a banned phrase appears, or a `practical` list has no `form`.

Handoff: designer owns positioning, voice and menu wording; engineer maps `menu` to `Menu` items and `pages` to `sitePages()` (`prisma/restaurants/kit.ts`). Next: **brand-color-typography-director**.
