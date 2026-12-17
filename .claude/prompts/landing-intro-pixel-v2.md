# Prompt master : corrections de la landing « intro pixel » (v2)

<task>
Corrige la page d'accueil `src/app/page.tsx` (route `/`) livrée par `.claude/prompts/landing-intro-pixel.md`. Il y a six changements :
1. Des mains fidèles à la référence.
2. Une grille d'exemples plus petite.
3. « Ce que nous faisons » repasse à l'ancien design noir, avec une animation de lettres.
4. Une construction en pixels plus longue et plus fine, carte par carte.
5. « Méthode » et « Parlons de votre établissement » reprennent leurs anciens designs et leurs anciennes animations.
6. Un visuel de blocs déplaçables à côté de « Votre site, sur mesure. ».

Tout le reste de la v1 reste en place :
- l'intro (zoom, œil, pixels, escalier) ;
- le header ;
- le slogan `PixelDisplayText` ;
- la barre latérale `ScrollRail` ;
- les Questions ;
- le footer `type-footer` avec `CharRain` et le nom animé.

La tâche est terminée quand la page tourne sur http://localhost:3100 et passe `npm run verify`, `npx tsx e2e/looks.e2e.tsx` et l'audit `anti-slop-ui-auditor`.
</task>

<context>
- **Ancien design** : il se trouve dans `git show HEAD:src/app/page.tsx` (lignes ~296–356 et ~424–470). Il sert de source pour :
  - les piliers avec `Diagram`, des lignes `RevealItem kind="wipe"` dont la ligne forte est en `bg-foreground text-background` (le « noir ») ;
  - la Méthode avec `ol` en 3 colonnes bordées, `Reveal stagger`, numéros mono `01 02 03` ;
  - le contact sombre `bg-foreground text-background` arrivant via `ArrivingFooter`, avec `SectionTitle invert`.
- **Code v1 à modifier** :
  - `src/components/landing/Intro.tsx` (`drawHand`, phase `hands`) ;
  - `PixelBuild.tsx` (`CELL = 14`, offset `["start end", "start 0.25"]`) ;
  - `DemoCard.tsx` (tableau `BENTO`, prop `bento`) ;
  - `page.tsx` (`InfoCard`, sections `#produit`, `#exemples`, `#methode`, contact) ;
  - `pixel.ts` / `pixel.test.ts` ;
  - `globals.css` (bloc `.home`).
- **Références** : `/Users/maxence/Desktop/refs-pinterest/landing/`, en particulier `two-hands.jpg`, à OUVRIR avant de coder.
- **Règles** :
  - `.claude/rules/landing.md` ;
  - skill `saas-landing-director`, puis `anti-slop-ui-auditor` ;
  - toute la copy reste dans `LANDING_CONTENT` ;
  - le nom `BRAND` vient de `ui.tsx` ;
  - le cobalt passe par le token `--accent-cobalt` ;
  - ne jamais écrire « glisser-déposer ».
</context>

<spec>
## 1. Mains de l'intro, fidèles à `two-hands.jpg`
Les mains dessinées par code (capsules et ellipses) ne ressemblent pas à la référence : supprime `drawHand`. La cible est la composition de `two-hands.jpg` :
- **Forme** : deux avant-bras horizontaux, à mi-hauteur, qui entrent par les bords gauche et droit.
  - À gauche, la main d'Adam : poignet relâché, doigts qui pendent vers le bas et la droite, index légèrement tendu.
  - À droite, la main de Dieu : index tendu vers la gauche, les autres doigts repliés dessous.
  - Un vide de quelques pixels sépare les deux index, au centre de la fenêtre « SOCLE.EXE ».
  - La fenêtre fait environ 30 % de la largeur et chevauche les doigts des deux mains (les mains passent dessus et dessous).
- **Rendu** : points blancs carrés sur noir.
  - La densité suit la lumière : plein sur les zones éclairées (dos de la main, avant-bras), clairsemé dans les ombres et sur les contours.
  - Un point mesure environ 3 à 4 px sur un écran de 1080 px, avec un grain visible.
  - Pas de contour au trait.
- **Source** : *La Création d'Adam* (Michel-Ange, domaine public, Wikimedia Commons).
  - Ne télécharge jamais le JPG Pinterest.
  - Un script `scripts/intro-hands.ts` (avec `sharp`, déjà installé) recadre chaque main, passe en niveaux de gris, monte le contraste, applique un dither Bayer 4×4 (réutilise `lit()` de `pixel.ts`) et exporte deux PNG 1 bit blanc sur transparent : `public/intro/hand-left.png` et `public/intro/hand-right.png`, moins de 60 Ko chacun.
  - Note la source et la licence en commentaire dans le script.
- **Animation** : les deux PNG glissent depuis les bords. Le dither peut « s'allumer » point par point, avec un seuil qui monte de 0 à 1 pendant la phase `hands`. La suite (zoom, Win95, œil, remplissage, escalier) reste inchangée.
- **Mobile** : les mains doivent rester lisibles par rapport à la fenêtre. La v1 les rendait trop petites sur mobile : adapte l'échelle sous 768 px.
- **Validation** : une capture Playwright de la phase `hands`, à côté de `two-hands.jpg`, doit montrer la même lecture : mêmes directions de doigts, même place de la fenêtre, même texture de points.

## 2. Hero : « Votre site, sur mesure. » avec des blocs déplaçables à côté
Remplace la figure scanline de droite par une **petite maquette d'éditeur** : une fenêtre (même style que la v1) qui contient 4 à 5 blocs de page empilés :
- En-tête, Photo, Carte, Horaires, Contact.
- Chaque bloc a un libellé mono et une silhouette de contenu en pixels.

Comportement :
- **Déplacement** : le visiteur peut réordonner les blocs à la souris, au tactile ET au clavier (bloc focusable, flèches haut/bas). Utilise `Reorder` de `motion`, déjà installé, aucune nouvelle lib.
- **Accessibilité** : une zone `aria-live` annonce « Carte déplacée en position 2 ».
- **Mouvement réduit** : avec `prefers-reduced-motion`, les blocs se réordonnent sans animation.
- **Sans interaction** : au repos, la liste fait une démonstration unique, un bloc qui change de place, puis s'arrête.
- **Message, à respecter** : c'est une démonstration de la mise en page faite **par nous**. Le client, lui, modifie textes, photos et horaires, et l'ordre de ses sections reste verrouillé (`.claude/rules/editor-permissions.md`).
  - La légende sous la maquette le dit, par exemple « Nous composons vos blocs. Vous changez leur contenu. ».
  - Aucune phrase ne doit promettre au client qu'il pourra déplacer ses sections.

## 3. « Ce que nous faisons » : retour à l'ancien design noir, avec des lettres animées
- Supprime `InfoCard` dans `#produit`.
- Reprends l'ancienne structure des piliers :
  - articles en 2 colonnes, alternées gauche/droite ;
  - kicker mono, titre cobalt, texte, chip ;
  - le `Diagram` avec ses lignes mono, dont la ligne forte est en noir plein (`bg-foreground text-background` + liseré cobalt).
- Adapte la copy actuelle de `LANDING_CONTENT.product` : sur mesure, modification par le client, propre domaine, propositions. Pas de tarif.
- **Animation de texte** : à l'entrée dans la vue, chaque titre et chaque ligne du diagramme se révèle **lettre par lettre**.
  - Chaque lettre défile d'abord sur 3 à 6 caractères aléatoires (A–Z, 0–9, `/#_`), puis se fige sur la bonne.
  - Les lettres se figent de gauche à droite, à environ 25–35 ms d'écart.
  - Implémente-la comme un composant réutilisable `ScrambleText` dans `src/components/landing/`.
  - Le vrai texte est dans le DOM dès le SSR, pour le SEO et les lecteurs d'écran. L'effet est rendu dans un `span aria-hidden` superposé, avec une largeur fixe (mono ou `ch`) pour éviter le décalage de mise en page.
  - L'effet ne joue qu'une fois. Avec `prefers-reduced-motion`, le texte s'affiche directement.
  - Ajoute un test pur de la fonction de frame (quelle lettre s'affiche à l'instant t) dans `pixel.test.ts`.

## 4. « Cinq sites, cinq maisons » : grille plus petite, construction plus longue et plus fine
- **Taille** : les cartes sont beaucoup trop grosses.
  - Plafonne la grille à `max-w-5xl`.
  - Hauteur des cartes : environ 180–260 px sur ordinateur. La grande carte ne dépasse pas 2 rangées de cette taille.
  - Images en ratio fixe, plus petit.
  - Sur mobile, 1 colonne en hauteur courte (environ 160 px d'image).
  - Garde le style bento `type-grid-card` : tons, bord en escalier, nom en `font-pixel`.
- **Pixels plus fins** : `PixelBuild` passe à des cellules d'environ 4–5 px au lieu de 14. Garde une performance correcte :
  - un seul canvas ;
  - redessin limité au front qui bouge ;
  - pas de boucle sur toutes les cellules à chaque frame si ça coûte plus de 4 ms (mesure-le).
- **Construction plus longue** : la construction s'étale sur une plus grande course de scroll, par exemple de `"start end"` à `"center center"`, ou une section un peu plus haute.
- **Carte par carte** : les pixels construisent chaque carte l'une après l'autre (front décalé par index de carte), dans la même logique que la v1 où la grille glisse vers le bas pendant la construction.
- **Vérification** : une fois la section passée, il ne doit rester aucun pixel parasite (canvas vide), comme vérifié en v1.

## 5. « Méthode » : ancien design et anciennes animations
- Reprends à l'identique l'ancienne section `#methode` :
  - bandeau `border-y border-foreground` ;
  - `ol` en 3 colonnes bordées ;
  - `RevealItem` avec `Reveal stagger={0.1}` ;
  - numéros mono `01 02 03`.
- Garde la copy actuelle de `LANDING_CONTENT.steps`.
- Supprime le style ledger de la v1.

## 6. « Parlons de votre établissement » : ancienne animation
- Le bloc contact redevient l'ancien bandeau sombre :
  - `bg-foreground text-background` ;
  - `SectionTitle invert` ;
  - boutons inversés ;
  - `address` mono ;
  - il arrive avec l'ancienne animation d'`ArrivingFooter` (glissement de la bande sombre), pas avec `stair-top grain`.
- Il reste **avant** le footer `type-footer` de la v1, qui est inchangé : `CharRain` au-dessus, colonnes mono, ©, nom en `PixelDisplayText`.
- Vérifie qu'il n'y a ni double animation ni trou entre le bandeau et `CharRain`, le bug déjà rencontré en v1.
</spec>

<constraints>
- Pas de nouvelle dépendance npm.
- Pas de `dangerouslySetInnerHTML`, car semgrep l'interdit.
- Une seule balise h1 sur la page.
- Pas de débordement horizontal à 390 px.
- `prefers-reduced-motion` est respecté partout : intro, lettres, pixels, Reorder.
- Contrastes WCAG AA, en particulier le texte clair sur le noir et le cobalt.
- Tout ce qui est animé au canvas est `aria-hidden` et doublé par du vrai texte.
- Mets à jour `src/lib/demo.test.ts` ou les e2e seulement si un ancrage change, et dis-le.
</constraints>

<verification>
1. Lance `npm run verify` et `npx tsx e2e/looks.e2e.tsx`. Les deux doivent passer.
2. Avec Playwright sur :3100, en 1440×900 puis en 390×844 :
   - capture de la phase des mains, comparée à `two-hands.jpg` ;
   - hero avec un bloc déplacé à la souris puis au clavier ;
   - capture de `#produit` en cours d'animation des lettres, puis figée ;
   - construction de la grille à mi-course, puis canvas vide ;
   - Méthode ;
   - transition contact → footer ;
   - mesure de la hauteur des cartes ;
   - absence de débordement horizontal ;
   - console sans erreur.
3. Avec `prefers-reduced-motion: reduce`, il n'y a ni intro, ni défilement de lettres, ni pixels, et tout le contenu est visible.
4. Lance l'audit `anti-slop-ui-auditor` et corrige tout constat bloquant.
</verification>

<delivery>
Commence le bilan par le résultat concret :
- les fichiers modifiés ou créés ;
- les vérifications qui passent ;
- les échecs ;
- ce qui n'a pas été testé.

Ensuite, mets à jour `.claude/rules/landing.md` (mains en PNG dither + script, `ScrambleText`, Reorder du hero, nouvelle taille de `PixelBuild`, retour des anciennes sections Méthode et contact). Termine en rappelant de lancer `/graphify` puis `/clear`.
</delivery>
