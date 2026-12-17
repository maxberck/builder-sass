# Prompt maître : audit design des sites démo (anti-répétition, robustesse des blocs, rendu)

<task>
Audite toutes les démos de `prisma/restaurants/` (rendu servi sur http://localhost:3100) selon trois axes, puis corrige ce qui bloque :
1. **Fidélité au design** : chaque site respecte ses specs et les références des skills, du `puck-backlog` et des captures Pinterest.
2. **Répétition ≈ 0** : aucune paire de sites n'est trop semblable (structure, palette, typographie, ouverture, en-têtes, formulaire, footer).
3. **Robustesse UI** : changer de bloc, de variante ou de style ne casse jamais la page (aucun chevauchement, débordement, texte coupé ni image déformée), sur les quatre viewports.
L'état final attendu est un rapport par site (OK / bloquant), avec les captures qui prouvent chaque verdict, les paires trop proches corrigées et `npm run verify` au vert.
</task>

<context>
Skills à suivre (lis le SKILL.md, puis seulement les références utiles) :
- `anti-slop-ui-auditor` : @.claude/skills/anti-slop-ui-auditor/SKILL.md, `references/checklist.md` (§2b–2g et « Blocking findings »), `references/editor.md`, `scripts/probes.js`
- `uxplanet-style-architect` : `references/site-assignments.md`, `style-inventory.md`, `style-grammar-50.md`, `craft-floor.md`, `tilda-layout-skeletons.md`, `block-catalog.md`
- `brand-color-typography-director` : `references/faces.md`, `oklch-style-palettes.md`
- `restaurant-brief-strategist` : `references/cliches.md`, `culinary-art-direction.md`
- `puck-component-creation` : `references/puck-editor-resilience.md`
- Règles : `.claude/rules/components-astryx.md`, `.claude/rules/puck-block-invariants.md`, `.claude/rules/design-pipeline.md`

Références de style :
- `.superpowers/style-research/puck-backlog/*.md` : 21 fiches de style (art-deco, brutalism, bauhaus, y2k…). Pour chaque démo, identifie la fiche dont elle se réclame et vérifie qu'elle en applique les marqueurs (pas seulement la palette).
- `/Users/maxence/Desktop/refs-pinterest/landing/` : captures d'exemples de sites. Ouvre chaque image avec Read et note ce qui la rend distinctive : grille, rythme, traitement des titres, formulaire, carte. Ces captures fixent le niveau de qualité visé. Elles ne doivent pas être recopiées : aucune démo ne doit devenir le clone d'une capture.

Outils déjà présents (lance-les avant d'écrire un nouveau script) :
- `npx tsx e2e/similarity.e2e.ts` : similarité par zone entre toutes les paires (gate `ink`, `MAX=0.4` par défaut). Relance-le avec `MAX=0.25` pour repérer les paires presque trop proches.
- `npx tsx e2e/style-measures.e2e.ts` : h1, h2, p, boutons, nav, footer et fonds de section en OKLCH dans `docs/audits/style-measures/`. Sert à repérer les doublons de palette et de couple de polices.
- `npx tsx e2e/looks.e2e.tsx` : chaque look de chaque bloc, avec le contenu d'un autre site (ce que produit un changement de style), sur téléphone et tablette.
- `npx tsx --conditions=react-server --env-file=.env e2e/responsive.e2e.ts`, `e2e/style-carousel.e2e.ts` et `e2e/slots.e2e.ts` (le mode d'emploi est en tête de chaque fichier).
</context>

<execution>
Phase 0 : préparation
- Démarre l'app sur :3100 si elle ne répond pas déjà, puis liste les démos (`RESTAURANTS`, `demoSiteKey`).
- Avant de parcourir un dossier, cherche la zone voulue dans `graphify-out/GRAPH_REPORT.md` avec grep.

Phase 1 : répétition (mesurée)
- Lance `similarity.e2e.ts` et `style-measures.e2e.ts`.
- Dresse une matrice des paires de sites avec ces colonnes : score `ink` par zone, ΔE OKLCH du fond et de l'accent, couple de polices identique ou non, squelette Tilda, variante de footer et de contactForm, preset `motion`.
- Compare aussi zone par zone : **header** (bandeau, logo, CTA), **footer** (variante, composition, faits affichés) et **nav** (variante de Navbar, design du burger et du panneau mobile). La nav pèse moins lourd : une nav identique seule n'est pas bloquante, mais elle compte dans le cumul.
- Une paire est **trop similaire** dans l'un de ces cas : elle dépasse le gate, elle partage au moins 3 attributs parmi {squelette, couple de polices, palette à ΔE < 0.05, header, footer, formulaire, motion} (la nav compte pour un demi-attribut), ou elle ressemble à une capture Pinterest au point de passer pour une copie.
- Objectif : un taux de répétition aussi proche de 0 que possible. Dans chaque paire, modifie le site le moins abouti en passant par le pipeline (`uxplanet-style-architect`, puis `brand-color-typography-director` si la palette ou les polices sont en cause). Ne corrige jamais en bricolant une valeur CSS à la main.

Phase 2 : fidélité au design (par site)
- Pour chaque site, à 1440×900 puis à 390×844 : prends une capture pleine page de `/`, `/carte`, `/histoire` et de la page contact.
- Confronte chaque capture à la checklist anti-slop (§2b à 2g), à la fiche `puck-backlog` du style revendiqué et au `craft-floor`.
- Signale les défauts de templating générique : grille de cartes uniforme, centrage par défaut, clichés de `cliches.md`, hiérarchie plate.

Phase 3 : robustesse au changement de bloc
- Lance `looks.e2e.tsx`, `style-carousel.e2e.ts` et `slots.e2e.ts`.
- Avec le MCP `playwright`, ouvre l'éditeur (`/editor/<siteId>`, en admin) sur une démo de chaque famille de style. Pour chaque bloc, fais défiler toutes ses variantes et layouts, puis applique un autre style via le carrousel.
- Après chaque changement, mesure avec `browser_evaluate` :
  - `scrollWidth > clientWidth` (défilement horizontal) ;
  - les rectangles de blocs frères qui se recouvrent (`getBoundingClientRect`, intersection > 2 px hors overlays voulus) ;
  - le texte coupé (`scrollHeight > clientHeight` sur un parent en `overflow:hidden`) ;
  - les images déformées (ratio naturel ≠ ratio rendu sans `object-fit`) ;
  - les cibles tactiles de moins de 44 px ;
  - les erreurs console ;
  - le burger : **icône seule, aucun texte visible** (`.site-burger` a un `innerText` vide et un `aria-label`), au moins 44×44 ;
  - les galeries et carrousels : **aucune barre de défilement native** et aucun contrôle de diaporama (compteur, flèches, points) ; tout élément `overflow:auto|scroll` qui déborde sans `scrollbar-width:none` est bloquant (checklist « scroller »).
- Avec le MCP `chrome-devtools`, contrôle ce que Playwright ne voit pas :
  - `take_screenshot` sur les cas litigieux ;
  - `get_css_styles` sur un élément qui déborde, pour trouver la règle fautive ;
  - `lighthouse_audit` (accessibilité et bonnes pratiques) sur 3 démos représentatives ;
  - `emulate` en 844×390 pour le paysage.
- Viewports obligatoires : 390×844, 844×390, 768×1024 et 1440×900.

Phase 4 : corrections
- Corrige la cause racine dans le bloc partagé (`src/components/puck-blocks/<family>/`) ou dans le seed du site, jamais par un correctif réservé à une démo.
- Respecte les invariants Puck : champs complets dans `puck.config.tsx`, tokens de thème, édition inline.
- Au-delà de trois cycles de correction et d'audit sur un même problème, arrête-toi et signale-le comme bloquant non résolu.
</execution>

<verification>
1. `npm run verify` (ou `npm run verify:unit` si la base n'est pas disponible, et dis-le).
2. Relance `similarity.e2e.ts`, `looks.e2e.tsx` et l'audit `anti-slop-ui-auditor` sur chaque site modifié : il faut un AuditVerdict `pass`.
3. Range les captures avant/après dans `docs/audits/<date>-demos/` avec des noms `<site>-<page>-<viewport>.png`.
</verification>

<delivery>
Commence par le résultat :
- le nombre de sites audités ;
- les paires trop similaires, avant et après correction ;
- les cassures de bloc trouvées et corrigées ;
- les fichiers modifiés, les commandes lancées et leur sortie ;
- ce qui n'a pas été testé.
Ajoute ensuite le tableau par site (verdict, fiche de style, problèmes, captures). Si des fichiers de structure, de schéma ou de route ont changé, rappelle de lancer `/graphify` puis `/clear`.
</delivery>
