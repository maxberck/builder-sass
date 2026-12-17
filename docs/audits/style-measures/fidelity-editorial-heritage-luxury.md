# Fidélité au style : famille 2.2 Editorial, Heritage & Luxury

Audit en lecture seule, 2026-12-12. Source : `docs/audits/style-measures/sites/<clé>.json` (4 pages x 2 viewports, accueil 1440/390 + pages internes), grammaire `style-grammar-50.md` §2.2, `oklch-style-palettes.md`, `faces.md`, presets de `src/components/puck-blocks/tokens/themes.ts`. Les « non mesurables » = photos, mise en page, ornements, cartes, états, mouvement (absents des JSON). Les mesures `button` sont celles du premier bouton de chaque page ; `nav`/`footer` = l'élément racine seulement (un filet enfant n'apparaît pas).

## 1. Sites avec grammaire mesurée

| Site | Style | Respectées | Écarts | Non mesurables |
|---|---|---|---|---|
| maison-marais | Art Deco (grammaire « Covered ») | 6 | 6 (2 block, 4 minor) | 9 |
| vermeil | Luxury Typography (« Covered ») | 8 | 5 (2 block, 3 minor) | 7 |
| le-cabinet | Light Academia (« Partial », règles déclarées non mesurées) | 5 | 2 (0 block, 2 minor) | 2 |
| kuro-izakaya | Tenebrism (« Covered ») | 8 | 3 (1 block, 2 minor) | 6 |

### maison-marais (Art Deco, preset `brasserie`)

Respectées :
- Aucune ombre floue, toutes pages et viewports (`boxShadow: none`).
- Pas de capitales tracées sur les paragraphes (p : ls 0, casse normale, 16-18 px).
- Corps en sans (`instrument`, grotesque), casse normale, 16-18 px.
- h2 en serif poids 400, casse normale, `letter-spacing` 0, 48 px à 1440 (forme « serif léger », 36→58 px).
- Étiquettes /contact : h2 DM Serif en capitales ls 4.32 px à 36 px (0,12 em), bouton 16 px caps ls 3.2 px (0,2 em) : dans 0,09-0,28 em.
- Rayon des cartes/blocs à 0 (nav, footer, sections : `borderRadius` 0).

Écarts (attendu → mesuré) :
1. Marqueur 2, rayon CTA : ≤ 2 px → **4 px** (bouton, `/` 1440 et 390). /contact : 0 px (respecté). Cause : preset `brasserie` `--radius: 0.25rem`.
2. Marqueur 2, étiquette CTA : capitales tracées → bouton `/` 16 px/500, ls 0, casse normale (1440 et 390). /contact conforme.
3. Palette, accent : or métallique L 0,56-0,84 / C 0,07-0,14 / H 82-91 (ou marine L 0,27 H 253) → accent mesuré **vert bouteille** `#1f3b2d` (L 0,325 C 0,043 H 161), bouton et bande /contact ; aucun or mesuré (le seul or est un texte crème pâle `#efe3c2`, L 0,917 C 0,045 H 90, sur la bande verte).
4. Palette, fond clair : crème L 0,92-0,94 → `#f4efe3` L 0,953 (accueil) ; pierre `#e8e0cc` L 0,908 (hors plage basse). Écart léger.
5. Typo, nav : capitales tracées 11-16 px à 0,09-0,28 em (5/5) → nav 16 px/400, ls 0, casse normale (toutes pages).
6. Typo, h1 accueil : soit capitales 0,12-0,18 em, soit casse normale ls normal → `uppercase` ls 2.1 px (0,025 em) à 84 px : ni l'un ni l'autre.
7. Garde Didone (`faces.md`, `dm-serif` ≥ 40 px) : 38,4 px (h1 accueil 390), 32,76 px (h2 accueil 390, h1 histoire/contact 390), 36 px (h1 carte 390, h2 carte et contact 1440), 30 px (h2 carte 390).

Non mesurables : double filet (box-shadow `inset` des éléments échantillonnés = none, l'encadré hero n'est pas échantillonné), axe vertical et centrage, géométrie rayonnante (`[data-ornament]`), cartes (rayon 0/ratio/3-up), carrousels, filets de pied de page, formulaire contact, composants/états, mode sombre, mouvement.

### vermeil (Luxury Typography, preset `vermeil`)

Respectées :
- Marqueur 1 sur l'accueil : plus grand élément de la première vue = h1 88 px à 1440 (≥ 80) et 44 px à 390 (≥ 36) ; /carte 96 px.
- Marqueur 2 : 2 familles seulement (`cormorant` titres, `instrument` reste).
- Marqueur 3 : `boxShadow: none` partout ; `borderRadius` 0 sur tous les éléments et boutons.
- Surfaces nues par bandes tonales : `#6b1f2a` / `#f4f0e7` / `#e7e0d2`.
- Fond ivoire `#f4f0e7` (L 0,96, C 0,01, H 87) = palette de référence (`#f5f1ea`, 0,96 / 0,010 / 80) ; bordeaux = polarité nommée dans la grammaire (« the warm ivory, bordeaux and cormorant polarity stays vermeil »), écart toléré.
- Nav 16 px casse normale (forme agence) ; texte courant sans tracking, casse normale.
- Aucun texte de pied de page à contraste bas mesuré, aucune ombre de texte mesurable.

Écarts :
1. NEVER « capitales tracées large » : bouton accueil 14 px/600, `uppercase`, ls 4.2 px (0,30 em) (1440 et 390) ; attendu : étiquettes 12-14 px en capitales **non tracées** (poids 800).
2. Garde Didone `cormorant` ≥ 40 px (`faces.md`) : h2 /histoire **24 px** (1440 et 390) ; en mobile 32,76 px (h2 et h1 accueil/histoire/contact), 35,1 px (h1 carte), 30 px (h2 contact).
3. Marqueur 1 sur pages internes : h1 /histoire 72 px et /contact 48 px à 1440 (< 80) ; 390 : 32,76 px (histoire, contact) et 35,1 px (carte) < 36.
4. h1 accueil `uppercase` ls 2.2 px (0,025 em) à 88 px : attendu tracking nul ou négatif.
5. Filets : `footer.borderWidth` 2 px à l'accueil (hairlines attendus à 1 px).

Non mesurables : portrait 14 % entre deux mots, italique serif ≥ 40 px, cartes sans cadre à 0 (aucune carte échantillonnée), pied de page noir/or, contact (chooser), navigation dock, mouvement, mode sombre, bandeau givré.

### le-cabinet (Light Academia, preset `cabinet`)

Règles déclarées uniquement (statut Partial), donc écarts classés minor.

Respectées :
- Fond lin L 0,94 (plage 0,93-0,96), H 83, C 0,02.
- Encre sépia/espresso `#2b2119` (L 0,26, H 60).
- Serif de livre : `ebGaramond` (titres) + `lora` (corps) = rangée `faces.md`.
- Pas de bordures brutalistes (borderWidth 0, aucune ombre) ni de rose pastel.
- Pas de ton dominant sombre (3 bandes claires + 1 bande marine).

Écarts :
1. Accent : vert botanique/forêt (palette de référence `#295a2c`, H ≈ 142) → **bleu encre** `#2c4766` (L 0,39 C 0,06 H 253), bouton et bande ; le preset le déclare volontairement (« faded ink blue »).
2. NEVER « fonds sombres » : une bande `#2c4766` L 0,39 sur l'accueil (non noire, mais sombre).

Non mesurables : vraies italiques et petites capitales, notes de marge `Features:margin`, citations `Story:quote`, filets d'index.

### kuro-izakaya (Tenebrism, preset `izakaya`)

Respectées :
- Fonds noirs : `#000000` (hero), `#121112` L 0,18 C 0 (réf. `#101010` L 0,173), `#1f1c1c`, nav `#080808`.
- Texte blanc `#ffffff` et secondaire chaud `#ece6da`.
- Un seul accent : vermillon `#e5533a` (L 0,64 C 0,19 H 32) vs réf. L 0,585 C 0,170 H 36 ; bouton unique, toutes pages.
- Contrôles plats : `borderRadius` 0 (bouton, toutes pages), `boxShadow: none` partout.
- Corps ≥ 16 px (18 px), sans tracking.
- Pied de page sombre `#121112`.
- Vermillon jamais en texte (aucun `color` vermillon mesuré).

Écarts :
1. NEVER « serif display » : une seule famille sans, aucun serif → h1/h2 en **`Hiragino Mincho ProN`** (serif Mincho) sur toutes les pages, corps `instrument` : deux familles dont un serif. Le nom littéral (et non une variable) suggère que `--font-mincho` retombe sur la police système.
2. Titres : capitales grasses 700 non tracées, ou capitales 300 tracées 0,04-0,06 em → casse normale, poids 400 (h2 /contact 300), ls 0.
3. Texte du CTA : blanc gras (4,53:1) → `#140b09` foncé 16 px/500 (contraste suffisant, écart de forme).

Non mesurables : photo plein viewport, dégradé de scrim 0-blur (pas de `backdrop-filter` mesurable), cartes sans bordure/fond, carrousels, formulaire (0 attendu), burger `aria-expanded`.

## 2. Sites rattachés sans grammaire mesurée

Style déclaré entre crochets (champ `style` du JSON). Seul indice de grammaire : la plus proche de la section 2.2, signalée comme indication, jamais comme règle.

- **le-peristyle** [Stripped Classicism] : h1 `cinzel` 112 px capitales ls 11,2 px (0,10 em), h2 `cinzel` 48 px casse normale, corps `lora` ; fond `#d3d7d4` (L 0,88 C 0,01 H 154), bouton teal `#23424a` plein, rayon 0, `p` hero 12 px capitales ls 4,2 px. Cohérent avec `faces.md` (cinzel nommé pour Le Péristyle), mais `faces.md` limite cinzel à la marque ou une ligne et renvoie les titres à `baskerville` ; indice Neoclassical : titres à tracking 0 à −0,02 em, fond L 0,95-0,97 ou graphite 0,20-0,25 (ici 0,88, ni l'un ni l'autre), corps 14-16 px (ici 12 px sur le `p` hero).
- **ogive** [Architectural Expressionism] : `grenze` 96/60 px + `alegreya` 18 px = rangée `faces.md` (blackletter lisible h1-h2 seulement) ; fond pierre sombre `#16141a`, accent ambre `#d9963a` (L 0,72 C 0,13 H 71), bouton plein rayon 0, `p` gris `#aba197` ; valeurs identiques au preset `ogive` (polarité « dark stone » citée par la grammaire Gothic). Indice Gothic : pages claires et blackletter jamais en texte vivant, donc le style déclaré s'éloigne du Gothic mesuré ; cohérent avec sa propre ligne `faces.md`.
- **maison-ghislain** [Quiet Luxury] : `imFell` 72/48 px (Fell irrégulier, `faces.md` : factures victoriennes, enseignes gravées, non « quiet ») + `ebGaramond` ; fond brun `#2a1813` (L 0,23 C 0,03 H 36), accent or `#e3b98a` (L 0,81 C 0,08 H 70), bouton plein rayon 2 px ; `p` 14 px/500 en or (sous 16 px). Registre sombre et doré cohérent avec « luxe », mais la police d'affichage décorée et le corps à 14 px s'en écartent.
- **volute** [Luxury Minimal ; commentaire du preset : « Baroque tasting room »] : `caslonDisplay` + `caslonText` (= `faces.md` Volute), fond ivoire `#f4ece0`, hero cramoisi `#8e1b2c` (L 0,42 C 0,15 H 19 ; indice Baroque : L 0,49-0,54 C 0,19-0,22 H 26-30), rayon 0. Le bouton accueil (`#8e1b2c`, bw 0) a le **même fond composé que le hero** : le CTA se confond avec son support. Étiquette JSON et preset divergent (Luxury Minimal vs Baroque).
- **le-gueridon** [Grandmillennial] : `gilda` 72/48 + `crimson` ; fond ivoire `#f7f2ec`, accent vieux rose `#85505f` (L 0,50 C 0,07 H 2) en fond de bouton et en texte de `p` 14 px/500 ; bouton rayon **0 à 1440 et 8 px à 390** (traitement qui varie selon le viewport). Cohérent avec un registre rétro-chic, corps sous 16 px.
- **lierre** [Photos in Custom Shapes] : `federant` (= `faces.md`, Lierre) + `ebGaramond` ; fond crème `#f3eee3`, bouton vert `#3f5e34` plein, rayon 16 px (accueil), pilule (/contact) : rayon incohérent entre pages ; cohérent avec le registre Art Nouveau/vitrail.
- **l-edition** [Editorial Interface] : `notoSerifDisplay` 96 + `libreFranklin` 18 (= `faces.md` L'Édition), fond pêche `#f4d6c2` (L 0,90 C 0,04 H 56), bouton teal `#0b4f5c` plein rayon 2 px, `h1.borderWidth` 4 px et nav 2 px (filets de presse). Cohérent.
- **liboke** [Oversized] : `anton` capitales 72 px (h1) et 60 px (h2) + `atkinson` ; fond `#16130e`, bouton ambre `#e3a72f` plein rayon 2 px. Indice Oversized (grammaire §2.x, titres 115-245 px) : 72 px est le bas de la fourchette ; style « oversized » peu tenu à 1440.
- **table-de-durbuy** [Exaggerated Type] : `leagueGothic` capitales 270 px (h1, fort effet) + `cardo` ; `faces.md` : « caps only, ≥ 48 px » alors que le h2 (48 px) est en casse normale ; fond `#e9e4da`, bouton vert sombre `#2f3b2a` plein rayon 0. Cohérent sauf casse du h2.
- **lamian-forest** [Type Specimen] : `besley` 96 + `commissioner` 16 (= `faces.md`), fond sauge `#e2e8d6` (L 0,92 C 0,03 H 122), bouton vert `#1f5a35` (H 153) plein rayon 2 px ; fond et accent dans la même teinte verte (monochrome).
- **atelier-du-verre** [Cyanotype] : `oldStandard` 96 + `redHat` (= `faces.md`), fond cyanotype `#123660` (L 0,33 C 0,09 H 254), bouton crème `#f3ead6` plein rayon 2 px, h2 24 px. Cohérent.
- **cendre** [Wabi Sabi] : `youngSerif` (= `faces.md`, Cendre) + `instrument`, fond cendre `#1b1917` (L 0,21), accent braise `#d9773a` (L 0,67 C 0,14 H 50), bouton plein rayon 4 px, h1 60 px. Cohérent.

## 3. Candidats `clone-apparence` (accueil 1440)

Critères (6) : h1.fontFamily, p.fontFamily, teinte du fond dominant (< 15°, ou |ΔL| < 0,05 si les deux chromas < 0,03), teinte de l'accent (`button.background`, même règle), famille de rayon du bouton (0 / 1-12 px / ≥ 20 px), traitement du bouton (plein vs contour selon le fond, + `textTransform`). 120 paires évaluées (16 sites, styles tous différents).

**Aucune paire à ≥ 5/6.** Maximum : 4/6.

| Paire | Critères communs | Détail |
|---|---|---|
| maison-marais / lamian-forest | 4/6 | fond (|ΔL| 0,03, chroma < 0,03), accent vert (H 161 / 153), rayon petit (4 / 2 px), bouton plein casse normale ; polices h1 et p différentes |

Paires à 3/6 (à surveiller, polices différentes) : maison-marais / le-cabinet, maison-marais / cendre, vermeil / le-gueridon, le-cabinet / lamian-forest, kuro-izakaya / ogive, kuro-izakaya / cendre, le-peristyle / table-de-durbuy, ogive / liboke, maison-ghislain / liboke, le-gueridon / table-de-durbuy, lierre / table-de-durbuy, liboke / cendre. Aucune ne partage h1.fontFamily, et seul `instrument` est commun côté corps (maison-marais, vermeil, kuro-izakaya, cendre).

## 4. Constats AuditVerdict

```yaml
findings:
  - severity: block
    where: "maison-marais, / (1440 et 390), bouton CTA"
    rule: "style-fidelity: Art Deco marqueur 2, rayon CTA <= 2px et étiquette en capitales tracées (mesuré 4px, 16px/500, ls 0, casse normale)"
    fix: "Régler `--radius` du preset `brasserie` (themes.ts) à 0.125rem, ou `radius: square` sur le CTA ; étiquette du bouton `uppercase` avec tracking 0.12-0.2em (comme le CTA de /contact déjà conforme)."
  - severity: block
    where: "maison-marais, accent bouton et bande /contact (#1f3b2d L 0.325 C 0.043 H 161)"
    rule: "palette: Art Deco, accent or métallique L 0.56-0.84 C 0.07-0.14 H 82-91 (ou marine H 253), vert bouteille hors grammaire"
    fix: "Garder le fond crème du preset `brasserie` et prendre l'or du preset clair (oklch-style-palettes.md, Art Deco) pour filets et fond de CTA à L <= 0.57 avec texte blanc ; ne pas mettre l'or en texte sur le crème."
  - severity: minor
    where: "maison-marais, nav 16px/400 ls 0 casse normale ; h1 accueil uppercase ls 2.1px à 84px"
    rule: "style-fidelity: Art Deco typographie, nav en capitales tracées 0.09-0.28em ; h1 soit capitales 0.12-0.18em, soit casse normale ls normal"
    fix: "Nav en `jost` 600 capitales 12-16px à 0.1em (faces.md marcellus+jost ou cormorant+jost) ; h1 en capitales à 0.14em ou en casse normale ls normal."
  - severity: minor
    where: "maison-marais, `dmSerif` sous 40px (38.4 / 36 / 32.76 / 30px, mobile et h2 carte-contact 1440)"
    rule: "style-fidelity: garde Didone (faces.md), dm-serif display >= 40px"
    fix: "Borner le `clamp()` des titres à 40px minimum, ou passer à `marcellus` + `jost` (faces.md, Art Deco)."
  - severity: minor
    where: "maison-marais, fond crème L 0.953 (réf. 0.92-0.94)"
    rule: "palette: Art Deco fond clair crème L 0.92-0.94"
    fix: "Descendre `--background` du preset `brasserie` à L ~0.94 (ex. #f1ecdf)."
  - severity: block
    where: "vermeil, / (1440 et 390), bouton CTA 14px/600 uppercase ls 4.2px (0.30em)"
    rule: "style-fidelity: Luxury Typography NEVER, capitales tracées large (axe Art Deco) ; étiquettes 12-14px en capitales non tracées"
    fix: "Bouton en capitales 12-14px poids 700-800, `letter-spacing` 0 à 0.02em (ou casse normale 16px/500 comme le CTA de /contact)."
  - severity: block
    where: "vermeil, /histoire h2 `cormorant` 24px (1440 et 390)"
    rule: "style-fidelity: garde Didone (faces.md), cormorant strictement display >= 40px"
    fix: "h2 à 40px minimum, ou passer ces sous-titres à `instrument` 18-24px ; ne pas utiliser `cormorant` sous 40px."
  - severity: minor
    where: "vermeil, h1 /histoire 72px et /contact 48px (1440), 32.76-35.1px (390) ; h2 mobile 30-32.76px"
    rule: "style-fidelity: Luxury Typography marqueur 1, plus grand élément >= 80px à 1440 et >= 36px à 390 (accueil conforme)"
    fix: "h1 pages internes en `clamp(2.25rem, 7vw, 6rem)` (36→96px) ; garder `cormorant` à 40px minimum en h2."
  - severity: minor
    where: "vermeil, h1 accueil uppercase ls 2.2px (0.025em) ; footer.borderWidth 2px"
    rule: "style-fidelity: Luxury Typography, tracking nul ou négatif ; hairlines 1px"
    fix: "h1 `letter-spacing` 0 à -0.03em ; filet de pied de page à 1px."
  - severity: minor
    where: "le-cabinet, accent #2c4766 (L 0.39 C 0.06 H 253) et bande marine"
    rule: "palette: Light Academia (grammaire déclarée) accent vert botanique, pas de fonds sombres"
    fix: "Preset `cabinet` : `--primary` vert forêt (#295a2c, référence Light Academia) et bande en `--muted` lin ; sinon assumer le bleu encre et l'inscrire dans la grammaire."
  - severity: block
    where: "kuro-izakaya, h1/h2 `Hiragino Mincho ProN` sur toutes les pages (+ `instrument` corps)"
    rule: "style-fidelity: Tenebrism NEVER, serif display ; une seule famille sans sur tout le site"
    fix: "Preset `izakaya` : `--site-heading` en sans (ex. `public-sans` 700 capitales non tracées, 44→103px, faces.md Tenebrism) ; vérifier aussi que `--font-mincho` est bien chargée (nom système littéral mesuré)."
  - severity: minor
    where: "kuro-izakaya, titres en casse normale poids 400 ; texte CTA #140b09 foncé"
    rule: "style-fidelity: Tenebrism, titres en capitales (700 non tracées ou 300 tracées 0.04-0.06em), CTA texte blanc gras"
    fix: "Titres `uppercase` poids 700 ; `--primary-foreground` blanc sur vermillon si le contraste >= 4.5:1 est tenu (sinon garder l'encre et l'assumer)."
  - severity: minor
    where: "le-peristyle, h1 `cinzel` 112px uppercase ls 0.10em ; p hero 12px uppercase ls 4.2px ; fond L 0.88"
    rule: "style-fidelity (indication Neoclassical, pas de grammaire propre): faces.md limite cinzel à la marque/une ligne ; Neoclassical = tracking 0 à -0.02em, fond L 0.95-0.97 ou graphite 0.20-0.25, corps 14-16px"
    fix: "h1 en `baskerville` sentence case ou `cinzel` à tracking 0 ; hero p à 14px+ ; fond du preset `peristyle` plus clair."
  - severity: minor
    where: "volute, bouton accueil #8e1b2c sur hero #8e1b2c ; étiquette JSON Luxury Minimal vs preset Baroque"
    rule: "style-fidelity: CTA indistinct de son support ; style déclaré ambigu"
    fix: "Bouton en `--primary-foreground` plein ou contour 1px sur le hero cramoisi ; trancher le style déclaré (Baroque d'après le preset)."
  - severity: minor
    where: "le-gueridon, bouton rayon 0 à 1440 et 8px à 390 ; p 14px/500 en vieux rose"
    rule: "style-fidelity: traitement de bouton stable entre viewports, corps >= 16px"
    fix: "Un seul `--radius` dans le preset `gueridon` ; corps à 16px en `--foreground`."
  - severity: minor
    where: "lierre, bouton rayon 16px (accueil) puis pilule (/contact)"
    rule: "style-fidelity: famille de rayon de bouton stable entre pages"
    fix: "Fixer `radius` des boutons (theme ou pill) pour tout le site."
  - severity: minor
    where: "maison-ghislain (Fell 72px, p 14px/500 or) ; liboke (h1 72px, style Oversized) ; table-de-durbuy (h2 48px casse normale, `league-gothic` capitales seulement)"
    rule: "style-fidelity (indications, sans grammaire): faces.md et ampleur du style déclaré"
    fix: "Ghislain : titres en `eb-garamond` et corps 16px ; Liboke : h1 clamp jusqu'à 115px+ ; Durbuy : h2 en `uppercase`."
```
