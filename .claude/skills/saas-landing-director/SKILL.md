---
name: saas-landing-director
description: Designs and builds non-restaurant SaaS, agency, or commercial landing pages in src/app/page.tsx, src/app/demos/page.tsx, and src/components/landing/ with LANDING_CONTENT isolation, spatial thesis, and W3C WCAG 2.2, APCA, OKLCH, MDN, and Core Web Vitals compliance. Restaurant demos under prisma/restaurants/ and Puck restaurant sites belong to restaurant-design-pipeline instead.
when_to_use: Use for commercial or SaaS landing pages outside prisma/restaurants/, such as src/app/page.tsx, src/app/demos/page.tsx, src/components/landing/ or a non-restaurant client landing route. Edits to prisma/restaurants/ or restaurant Puck demos go to restaurant-design-pipeline, whose specs and gates differ.
argument-hint: "[aesthetic-movement] [target-route]"
paths:
  - "src/app/page.tsx"
  - "src/app/demos/page.tsx"
  - "src/components/landing/**"
arguments:
  - movement
  - route
allowed-tools:
  - Read
  - Grep
  - Glob
  - Skill
---

> **Périmètre :** si `$route` ou la demande concerne un restaurant ou un fichier sous `prisma/restaurants/`, passer à `restaurant-design-pipeline` : ses specs et ses tests (`restaurants.test.ts`, `themes.test.ts`) ne s'appliquent pas ici, et inversement.

## Passe 1 — Thèse spatiale, stratégie chromatique et contrat anti-clonage (avant tout JSX)

Lire `.claude/rules/landing.md`, `references/design-standards.md`, `src/components/landing/ui.tsx` et `src/app/globals.css`. Pour la thèse spatiale, lire aussi `../uxplanet-style-architect/references/layout.md` ; pour la couleur, `../brand-color-typography-director/references/colorize.md` (les règles propres aux tests Puck n'y concernent pas la landing).

Rédiger un contrat concis couvrant ces 6 décisions :
1. **Thèse spatiale :**
   - Chemin de lecture ou tâche principal.
   - Ce qui va ensemble par proximité vs ce qui doit se séparer (avant d'ajouter des boîtes).
   - Élément leader (validable au squint test) et éléments supports.
   - Mode d'usage (`Persuade` / `Experience` pour vitrine, `Operate` / `Read` pour aperçus/docs) et rythme contrasté d'espacement (base 4 unités).
   - Comportement structurel à `390px` (ne pas retomber dans une pile verticale uniforme).
2. **Stratégie chromatique & polices (`globals.css`) :**
   - Température, polarité claire/sombre justifiée par la scène d'usage (ne pas répliquer un papier clair par défaut), tokens OKLCH + vérification APCA (`Lc >= 75` colonnes, `Lc >= 60` hors bloc, `Lc >= 45` grands titres) et WCAG `4.5:1` / `3:1`.
   - Paire issue uniquement de `src/app/fonts.ts` (jamais `next/font/google`).
   - **Obligatoire si `.site-theme` est utilisé :** définir explicitement `--site-heading`, `--site-body` et `--site-word` en style inline sur le conteneur racine de la page afin que `globals.css` n'écrase pas la typographie vers `Instrument Sans`.
3. **Matrice de différenciation par zone (viser < 60 % de similarité structurelle sur chaque zone) :**
   - **Ouverture à `390px` :** le repère visuel ou typographique signature doit être visible dans le premier écran mobile (`< 600px`), jamais repoussé sous le pli par un empilement `titre -> texte -> 2 boutons`. Alterner entre ouverture 100 % typographique, visuel/fenêtre placé en tête ou côte à côte via grille intrinsèque, ou démonstration interactive directe.
   - **Sections du corps (`Every Layout` / Shadeed) :** varier les topologies entre sections (`grid-cols-[auto_1fr]`, rail horizontal manuel `Reel`, split asymétrique `1fr 2fr`, tableau à filets `1px`, `subgrid` / `:has()`).
   - **Boutons & CTAs (`NN/g`) :** hiérarchie primaire/secondaire/tertiaire distincte ; ne pas empiler deux boutons identiques par défaut ; varier rayon (`0px` vs pilule vs souligné) et ancrage.
   - **Formulaires (`NN/g`) :** une colonne verticale, labels externes persistants, regroupement par proximité ; varier l'environnement (notes latérales, bandeau supérieur, filets ou encadré).
   - **Footer (`NN/g`) :** <= 2 niveaux hiérarchiques, jamais en accordéon ; choisir explicitement une géométrie distincte (`colophon` étroit centré, `wordmark` pleine largeur sur 1 ligne, `ledger` 2 colonnes à filets, ou `split-asym`).
4. **Médias réels :** utiliser de vraies images ou captures locales (jamais de blocs colorés vides en guise de visuel).
5. **Look IA le plus proche :** nommer celui des cinq looks par défaut (`../uxplanet-style-architect/references/craft-floor.md` : crème/terracotta, dark acide/vermillon, journal broadsheet, kit de cartes SaaS uniforme, chrome générique) dont la page se rapproche le plus, et ce qui l'en éloigne.
6. **Séparation métier :** isoler tous les textes, offres et métriques temporaires dans un objet `LANDING_CONTENT` en tête de fichier (en laissant `BRAND` dans `src/components/landing/ui.tsx`).

## Garde-fous contre les signatures IA 2026

**Generic Template Chrome :** éviter les eyebrows en capitales espacées, les métadonnées à points médians décoratifs (`A · B · C`), les labels artificiels (`MOT — fragment`), les micro-labels monospace sans fonction, les flèches décoratives accolées aux boutons et la mise en italique ou en couleur systématique d'un seul mot dans chaque titre.

**Règle Chanel :** concentrer l'audace sur un élément fort ; avant livraison, retirer l'accessoire décoratif le moins utile.

**Micro-copy :** employer le vocabulaire actif et concret de l'utilisateur final, pas des slogans interchangeables.

## Passe 2 — Revue critique contre le brief, puis contrôle `craft-floor`

0. Avant d'écrire le JSX, relire le contrat contre la demande : chaque objectif de la page a-t-il une zone, et le contrat s'éloigne-t-il vraiment du look IA nommé ? Corriger le contrat d'abord.

1. Vérifier les interdits de `references/design-standards.md` §6 (`0` eyebrow/kicker au-dessus des titres, `0` marqueur `01/02/03` non séquentiel, `0` carte imbriquée, `0` texte en dégradé, `0` glassmorphisme décoratif, `0` texte gris neutre sur fond coloré, `0` flèche collée au libellé d'un bouton, `0` puce médiane ` · ` décorative).
2. Vérifier le mouvement selon Kowalski (`ease-out` personnalisé, jamais `ease-in`, <= `300ms`, `scale >= 0.9`, `transform-origin` sur déclencheur, `@media (prefers-reduced-motion: reduce)`) et les cibles tactiles (`>= 44x44px` sur mobile) ; parcourir la page au clavier (Tab) : focus visible >= 3:1 sur chaque contrôle.
3. Utiliser les skills projet disponibles : `brand-color-typography-director` pour le système visuel et `anti-slop-ui-auditor` pour la critique du rendu et l'accessibilité. Le plugin `design` est désactivé dans ce dépôt afin d'éviter les collisions de routage. Auditer à `390x844` et `1440x900` via Playwright MCP (silhouette, similarité par zone, test « logos masqués »).
