---
name: saas-landing-director
description: Designs and builds non-restaurant SaaS, agency, or commercial landing pages in src/app/page.tsx, src/app/demos/page.tsx, and src/components/landing/ with LANDING_CONTENT isolation and W3C WCAG 2.2, MDN, and Core Web Vitals compliance. Do NOT use for restaurant demos under prisma/restaurants/ or Puck restaurant sites (use restaurant-design-pipeline instead).
when_to_use: Trigger ONLY for commercial/SaaS landing pages outside prisma/restaurants/ (such as src/app/page.tsx, src/app/demos/page.tsx, src/components/landing/, or non-restaurant client landing routes). Never trigger when editing prisma/restaurants/ or restaurant Puck demos.
argument-hint: "[aesthetic-movement] [target-route]"
arguments:
  - movement
  - route
allowed-tools:
  - Read
  - Grep
  - Glob
  - Skill
---

> **Périmètre strict :** Si `$route` ou la demande concerne un restaurant ou un fichier sous `prisma/restaurants/`, arrêter immédiatement et utiliser `restaurant-design-pipeline`.

## Protocole en 2 passes (avant tout code JSX)

### Passe 1 — Cadrage artistique et conformité
1. Lire `.claude/rules/landing.md`, `references/design-standards.md`, `src/components/landing/ui.tsx` et `src/app/globals.css`.
2. Définir un contrat écrit concis :
   - **Mouvement (`$movement`) et grille :** composition asymétrique ou rythmée adaptée à `$route`, sans grille générique à 3 cartes identiques.
   - **Typographie :** paires issues exclusivement des polices auto-hébergées de `src/app/fonts.ts` (jamais `next/font/google`) ; `text-wrap: balance` sur les titres et `text-wrap: pretty` avec mesure <= 80ch sur les paragraphes.
   - **Couleurs et contrastes :** utiliser les jetons CSS de `globals.css` (`--accent-cobalt` sur le socle SaaS), ratio >= 4.5:1 (texte courant) et >= 3:1 (titres >= 24px et composants UI).
   - **Séparation métier :** isoler tous les textes, offres et métriques temporaires dans un objet `LANDING_CONTENT` en tête de fichier (en laissant `BRAND` dans `src/components/landing/ui.tsx`).

### Passe 2 — Contrôle anti-slop et boucle de revue
1. Bannir dégradés violet/rose, ombres floutées/glassmorphism générique, badges ALL-CAPS répétitifs, compteurs `01/02/03` décoratifs et flèches décoratives sur boutons.
2. Vérifier la suppression des animations non essentielles sous `@media (prefers-reduced-motion: reduce)` et des cibles tactiles >= 44x44 px sur mobile.
3. Avant validation finale, appliquer les skills du plugin `design` (`design:design-system`, `design:ux-copy`, `design:design-critique`, `design:accessibility-review`) puis contrôler le rendu aux largeurs 390px et 1440px via Playwright MCP.

- **Variables typographiques obligatoires (`globals.css` l. 324-331) :**
  Ne jamais se contenter de classes Tailwind `font-*` si un conteneur `.site-theme` est actif. Toujours définir explicitement `--site-heading`, `--site-body` et `--site-word` en style inline sur le conteneur racine de la page à partir des variables CSS de `src/app/fonts.ts` (ex. `--site-heading: var(--font-bricolage); --site-body: var(--font-jetbrains);`).

  ### Matrice obligatoire de différenciation par zone (anti-clonage 390px et 1440px)
Avant d'écrire du JSX, choisir une géométrie différente des pages déjà livrées sur **toutes** ces zones :
1. **Ouverture à 390px (sous 844px) :** l'élément visuel ou typographique signature doit être visible dès le premier écran mobile (`< 600px`), jamais repoussé sous le pli par un empilement `titre -> texte -> 2 boutons`. Alterner entre : (a) 100% typographique pleine largeur, (b) média/arche placé *au-dessus* ou en bandeau fractionné à 390px, (c) démonstration interactive compacte en haut de page.
2. **Corps de page & sections produit (`éditeur` / `blocs`) :** interdire de répéter deux fois la même structure entre sections ou entre sites : alterner liste numérotée à 2 colonnes sur mobile (`grid-cols-[auto_1fr]`), rail horizontal manuel (`Reel`), split asymétrique `1fr 2fr` ou tableau tabulaire `1px`.
3. **CTA final & Boutons :** ne jamais empiler deux boutons identiques par défaut ; varier l'alignement (pleine largeur, décalé à droite, intégré dans un encadré latéral, ou action unique + lien texte) et le rayon (`0px` vs pilule vs souligné).
4. **Footer :** choisir explicitement une seule géométrie parmi : `colophon` (1 colonne étroite centrée), `wordmark` (nom géant pleine largeur + 1 ligne), `ledger` (lignes horizontales 2 colonnes label/valeur), ou `split-asym` (note éditoriale gauche + bloc liens droite).
5. **Motion & Ambiance :** définir le couple fond/surface (éviter de tester deux fonds papier clairs identiques) et le profil de transition (ex. sec `180ms cubic-bezier(0.2, 0, 0, 1)` vs organique `280ms ease-out`, toujours coupé sous `prefers-reduced-motion: reduce`).
6. **Médias réels :** utiliser de vraies images ou captures locales (issues de `public/` ou des assets vérifiés du dépôt), jamais de blocs colorés vides en guise de visuel.