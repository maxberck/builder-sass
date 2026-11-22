---
name: restaurant-brief-strategist
description: Use when starting a restaurant (or food business) website in this repo — a new demo site under prisma/restaurants/, a client restaurant site, or rewriting one's copy — before any color, font or layout decision. Produces the BriefSpec that brand-color-typography-director consumes.
---

# Restaurant Brief Strategist → `BriefSpec`

Step 1 of 4 in the design pipeline (`.claude/rules/design-pipeline.md`). Nothing visual is decided here: this skill fixes **who the place is, what it serves, at what price, and how it talks**. Every later skill reads this spec; vague input here becomes generic output everywhere.

## Inputs
A description of the restaurant (real or imagined) or an existing seed file in `prisma/restaurants/<slug>.ts`.

## Checklist
1. **Positioning in one sentence, with a fact.** Cuisine + place + one verifiable specific (cooking method, origin, owner's background, seat count). "Izakaya à Saint-Gilles, yakitori au binchōtan, comptoir de 12 places" — not "une adresse incontournable".
2. **Service & atmosphere as observable facts.** How you order, when it opens, how long a meal lasts, noise level, reservation policy. Facts a guest could check on site.
3. **Menu: authentic and priced like a real French/Belgian restaurant.** Real dish names of that cuisine (no invented fusion unless the brief is fusion), 1-line descriptions naming ingredients/technique, prices in `€` matching the price band (bistro mains 18–28 €, fine dining menus 85–160 €, bakery items 2–6 €). Allergens listed with the 14 EU allergen names in French.
4. **Page architecture.** The 4 seeded pages are fixed (`/`, `/carte`, `/histoire`, `/contact`); give each a single purpose and the one action a visitor should take there.
5. **Voice: 3 adjectives + 2 sample sentences** in the house voice (French), written as the owner would say them.
6. **Local flavour module (one per site).** A recurring, checkable detail only this place has, which later becomes the site's signature content: market list of the morning, oven-out times, producers and their villages, the hours of the day, counter seats. One Page Love's best food sites all carry one (Madie's weather report, TAB's rooms named one by one).
7. **Texture, not adjectives.** Name producers (fictional but plausible: first name + village/market), the season, the weight or the hour ("sortie du four à 7 h 10", "le cabillaud arrive le mardi de Boulogne"). Mix sentence lengths; allow one dry joke or house rule per page. A paragraph a guest could not quote back is cut.
7b. **Lead times and states are copy.** Le Petit Bleu writes "prêt en 15 minutes", "48 h à l'avance"; the best sites state what is open *now*, what is sold out, when the next batch lands. Put at least one time-bound fact in the first screen (tide, batch, service hours) and one lead time per order/booking action.
7c. **Two venues = two doors.** When a place has two rooms or two businesses (cave + table, bar + dining room, shop + counter), the brief names both and gives each its own purpose and action (The Devonshire: Public House / Restaurant).
8. **Pacing.** Home tells who cooks before showing the full menu (story → menu), and ends with a second, concrete call to action before the footer (Madie: hero CTA → biography → menu → CTA → footer).
9. **Anti-slop copy rules.** Copy the banned list below into `bannedPhrases` and add any cliché specific to the cuisine ("comme chez la nonna", "zen"…). Every claim needs a concrete noun: a product, a number, a name, a place.

## Banned phrases (always, case-insensitive)
`voyage culinaire`, `symphonie de saveurs`, `expérience unique`, `laissez-vous tenter`, `au cœur de`, `écrin`, `savoureux mélange`, `passion`, `explosion de saveurs`, `fait maison avec amour`, `incontournable`, `sublimer`, `niché`, `véritable institution`, `ambiance chaleureuse`, `produits frais et de saison`, `cadre idyllique`, `pour les papilles`, `pépite`. This list is mirrored in `prisma/restaurants/restaurants.test.ts` (`BANNED`): change both together.

## Output — a fenced YAML block, all keys required
```yaml
BriefSpec:
  slug: kuro-izakaya            # = domain without .localhost
  name: Kuro Izakaya
  city: Saint-Gilles, Bruxelles
  positioning: "Izakaya du soir : yakitori au binchōtan, 40 sakés, comptoir de 12 places."
  service: ["Le soir seulement, jusqu'à 1 h", "Assiettes à partager, 3-4 par personne", "Comptoir sur réservation, tables hautes libres"]
  priceBand: "25-45 € par personne"
  menu:
    - { section: "Yakitori · binchōtan", name: "Negima", price: "6 €", allergens: "soja, gluten" }
  pages:
    - { slug: "/", purpose: "donner envie de venir ce soir", action: "Réserver le comptoir" }
  localFlavour: "40 sakés notés à la craie, le comptoir de 12 places"   # becomes the signature content
  voice: { adjectives: [direct, nocturne, précis], samples: ["On commande petit, on recommande souvent."] }
  bannedPhrases: [voyage culinaire, symphonie de saveurs, ...]
```

## Refuse / send back when
- Positioning has no concrete fact, or a price is missing/implausible for the band.
- Any banned phrase appears anywhere in the brief.

## Designer ↔ engineer handoff
- Designer owns `positioning`, `voice`, `menu` wording. Engineer owns mapping `menu` to `Menu` block items (`section`, `name`, `description`, `price`, `allergens`, `pairing`, `image`) and `pages` to `sitePages()` in `prisma/restaurants/kit.ts`.
- Next: hand the BriefSpec to **brand-color-typography-director**.
