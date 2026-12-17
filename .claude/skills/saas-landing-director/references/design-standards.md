# Normes officielles et seuils vérifiables de design web

Toutes les règles ci-dessous distinguent les **invariants non négociables** (accessibilité, contraste, performance, ergonomie) des **paramètres segmentés par mode de surface** (`Persuade`, `Experience`, `Operate`, `Read`, d'après `impeccable`, Apache-2.0 ; extraits dans `../../uxplanet-style-architect/references/layout.md`, `craft-floor.md` et `../../brand-color-typography-director/references/colorize.md`).

## 1. Contraste, couleur et mode sombre (W3C WCAG 2.2 + APCA + MDN OKLCH + Impeccable)
- **WCAG 2.2 — SC 1.4.3 Contrast (Minimum) [Niveau AA] :** ratio minimal de **4.5:1** pour le texte courant (et images de texte) et de **3:1** pour le grand texte (au moins 18pt / 24px, ou en gras au moins 14pt / 18.5px).
- **WCAG 2.2 — SC 1.4.11 Non-text Contrast [Niveau AA] :** ratio d'au moins **3:1** contre les couleurs adjacentes pour les composants d'interface (bordures, états, indicateurs de focus) et les objets graphiques porteurs d'information.
- **WCAG 2.2 — SC 2.4.7 & 2.4.13 Focus Visible / Appearance :** tout élément focalisable au clavier doit afficher un indicateur visible contrastant d'au moins **3:1** contre les couleurs adjacentes (et en niveau AAA : périmètre équivalent à 2px CSS et changement de contraste >= 3:1 entre état focalisé et non focalisé).
- **APCA (0.98G-4g, calibration Helvetica x-height 0.52) — obligatoire en complément de WCAG 2.x, surtout en mode sombre :**
  - `Lc 90` : cible pour le texte courant fluide (>= 18px/300 ou >= 14px/400 ; ne pas dépasser sur de très grands titres gras > 36px sur fonds saturés).
  - `Lc 75` : plancher minimal pour colonnes de texte courant (>= 24px/300, >= 18px/400, >= 16px/500 ou >= 14px/700).
  - `Lc 60` : plancher pour contenu hors colonne/bloc (>= 36px/300, >= 24px/400 ou >= 16px/700).
  - `Lc 45` : plancher pour grands titres lourds (>= 36px/400 ou >= 24px/700) et icônes filaires fines.
  - `Lc 30` : plancher absolu pour repères secondaires (placeholders, mentions désactivées, copyright) et pictogrammes pleins >= 5.5px.
  - `Lc 15` : plancher absolu pour séparateurs non sémantiques (>= 5px) ; tout élément < `Lc 15` est considéré invisible.
  - *Ajustement police :* une police à petit x-height (ex. Times New Roman à 0.45) exige environ +16 % de taille ; une graisse plus fine équivaut à un palier inférieur.
- **Espace OKLCH & P3 (MDN CSS Color 4 + `colorize.md`) :**
  - Privilégier `oklch(L C H)` avec `L` décimal (`0` à `1`). Réduire la chroma `C` près du blanc et du noir (neutres quasi-blanc/noir autour de `C = 0.01`, teintes sûres sRGB `C = 0.10–0.20`, haute saturation sRGB `0.20–0.32`). Encapsuler le wide-gamut Display P3 (`0.32–0.40+`) sous `@media (color-gamut: p3)`.
  - Utiliser `color-mix(in oklch, ...)` pour les variantes et pastels afin d'éviter la perte de saturation au gris du sRGB.
  - **Règle d'aplat et de teinte secondaire (`craft-floor.md` / `colorize.md`) :** en mode `Persuade` ou `Experience`, la couleur peut occuper de larges régions ; les neutres gris restent valides s'ils servent l'univers visuel. Sur un fond coloré, le texte secondaire doit être **dérivé de la teinte de surface ou du premier plan** (jamais un gris neutre générique).
  - **Mode clair vs sombre :** choisir la polarité selon le contexte physique d'usage (public, lieu, luminosité), jamais par réflexe de catégorie. Concevoir l'élévation du mode sombre explicitement sans inversion mécanique du mode clair ni chaînes de calques translucides.

## 2. Typographie et échelles par mode (W3C WCAG 2.2 + MDN + Utopia + Impeccable)
- **Mode `Persuade` / `Experience` (vitrines, éditorial, portfolios) :** échelle fluide Utopia via `clamp()` (ex. ratio mobile `1.2` à `320–360px` vers desktop `1.25`, `1.333` ou `1.5` à `1140–1500px`, base `16–24px`). Taille display maximale : `6rem`. Plancher d'approche (tracking) : `-0.04em` (optimal `-0.02em` à `-0.03em`).
- **Mode `Operate` / `Read` (tableaux de bord, documentation, outils) :** échelle fixe en `rem` avec ratio serré `1.125–1.2` ; proscrire `clamp()` dans l'UI applicative.
- **Mesure et césures (WCAG 2.2 SC 1.4.8 + MDN + `craft-floor.md`) :**
  - Mesure de ligne : **65–75ch** pour la prose (`<= 80ch` maximum en SC 1.4.8) ; texte de carte : `<= 60ch`.
  - Interlignage minimal de base >= `1.2`.
  - Appliquer `text-wrap: balance` sur les titres courts et `text-wrap: pretty` sur le corps de texte.

## 3. Mise en page, cibles tactiles et composants UX (W3C + NN/g + Every Layout + Inclusive Components + Shadeed)
- **Cibles tactiles (WCAG 2.2) :**
  - Minimum légal **SC 2.5.8 (AA)** : au moins **24x24 pixels CSS** pour chaque cible interactive (hors liens intégrés dans une phrase).
  - Recommandation mobile **SC 2.5.5 (AAA)** dans ce dépôt : au moins **44x44 pixels CSS** pour les boutons principaux, menus burger et liens de navigation mobile.
- **Anti-empilement mobile et grilles intrinsèques (`Every Layout`, Ahmad Shadeed, `impeccable`) :**
  - Échelle d'espacement fondée sur une base de **4 unités**, avec rythme contrasté entre intervalles serrés et généreux (jamais un espacement uniforme partout).
  - Composer avec des primitifs fluides (`Stack`, `Cluster`, `Sidebar`, `Switcher` Holy Albatross, `repeat(auto-fill, minmax(15rem, 1fr))`), `container queries`, `subgrid`, `grid-template-areas` et `:has()` pour éviter l'empilement générique en une colonne sur mobile (`390px`).
  - Rayon de carte : `12–16px` (ou `0px` brutaliste si assumé) ; petits contrôles en pilule (`border-radius`) sauf direction contraire explicite. Jamais de double élévation (bordure `1px` + ombre douce floutée).
- **Cartes (`Inclusive Components`) :** ne pas envelopper toute la carte dans un `<a>`. Placer le lien sur le titre (`<h2><a ...>`) et étendre le clic par `::after` en `position: absolute` (ou proxy JS avec délai `< 200ms` préservant la sélection de texte). Utiliser des cartes uniquement pour des éléments réellement équivalents.
- **Formulaires (`Nielsen Norman Group`) :** une seule colonne verticale (hors champs courts liés comme code postal/ville), étiquettes visibles en permanence hors du champ (jamais de placeholder comme unique label), regroupement par proximité sans boîtes inutiles, boutons radio si 2–3 choix, erreurs multi-indices.
- **Navigation, Carrousels et Footers (`NN/g` + `W3C WAI-ARIA APG` + `Inclusive Components`) :**
  - Ne pas masquer la navigation principale derrière un burger sur desktop (réduit presque de moitié la découvrabilité).
  - Carrousels : aucune rotation automatique sans bouton Pause/Arrêt prioritaire au clavier (WCAG `2.2.2` et APG) ; privilégier un rail horizontal manuel ou une grille statique asymétrique.
  - Footers : maximum 2 niveaux hiérarchiques, libellés explicites, jamais replié en accordéon.
  - Boutons : hiérarchie visuelle nette entre primaire, secondaire et tertiaire ; proximité directe avec l'objet piloté.

## 4. Mouvement et animation (Emil Kowalski + W3C WCAG 2.2 SC 2.3.3 / C39 + MDN + Impeccable)
- **Durées et courbes :** transitions UI <= **300ms** (`150–250ms` en mode `Operate` pour les changements d'état uniquement ; `0ms` sur infobulles enchaînées). Courbes **`ease-out` personnalisées** (`cubic-bezier`) ou physique de ressort (`spring`) selon le caractère du site ; **bannir `ease-in`** sur les entrées/sorties UI.
- **Origine et échelle :** ancrer `transform-origin` sur le déclencheur ; ne jamais démarrer un popover/menu à `scale(0)` (démarrer à `>= 0.9`).
- **Préférences utilisateur (WCAG 2.2 SC 2.3.3 / Technique C39 + MDN) :** sous `@media (prefers-reduced-motion: reduce)`, supprimer les animations de translation/échelle non essentielles (repli sur simple fondu d'opacité `<= 0.2s` ou état instantané).

## 5. Performance perçue (Google web.dev Core Web Vitals)
- **LCP (Largest Contentful Paint) :** <= **2.5 secondes** au chargement.
- **INP (Interaction to Next Paint) :** <= **200 millisecondes**.
- **CLS (Cumulative Layout Shift) :** <= **0.1** (ratios d'images réservés, `min-height` sur zones dynamiques, façades sur intégrations tierces).

## 6. Tolérance zéro anti-slop (`craft-floor.md`)
- **Interdits absolus (cible = 0) :**
  - `0` kicker/eyebrow au-dessus des titres (toujours supprimer).
  - `0` débordement de texte ou débordement horizontal.
  - `0` symbole historique/militaire/suprémaciste utilisé comme ornement décoratif.
- **Refus par défaut (interdits sauf justification explicite du brief ou du monde visuel) :**
  - `0` grille uniforme icône + titre + texte servant de structure de page ; `0` carte imbriquée ; `0` bloc hero-metric générique ; `0` marqueur `01 / 02 / 03` si la séquence n'est pas informative ; `0` modale pour une tâche non interruptive.
  - `0` texte en dégradé ; `0` glassmorphisme/flou décoratif ; `0` barre d'accent latérale sur un côté de boîte arrondie ; `0` halo coloré à décalage nul ; `0` double élévation (`1px` + ombre douce) ; `0` ombre décalée dure (`4px 4px 0`) hors néobrutalisme authentique ; `0` monospace utilisé en déguisement « tech » (réservé au code, données et mesures) ; `0` emoji remplaçant une icône ; `0` SVG croquis / classe `doodle` / grain `feTurbulence` ; `0` rayures `repeating-linear-gradient` ou grille deux axes sans support physique réel (carte, plan, mesure) ; `0` fausse métrique/sparkline décorative ; `0` flèche collée aux libellés de boutons ; `0` puce médiane ` · ` comme séparateur décoratif.
