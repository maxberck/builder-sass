# Normes officielles de design web et d'accessibilité

## 1. Contraste et surfaces (W3C WCAG 2.2)
- **SC 1.4.3 Contrast (Minimum) — Niveau AA :** ratio de contraste d'au moins 4.5:1 pour le texte courant (et images de texte), et d'au moins 3:1 pour le texte de grande taille (au moins 18pt / 24px, ou en gras d'au moins 14pt / 18.5px).
- **SC 1.4.11 Non-text Contrast — Niveau AA :** ratio d'au moins 3:1 contre les couleurs adjacentes pour les composants d'interface (bordures, états, indicateurs de focus) et les objets graphiques porteurs d'information.
- **Superposition sur photo :** ne jamais poser de texte brut sur une photographie sans fond dédié garantissant le seuil 4.5:1 (ou 3:1 en grand format).

## 2. Typographie et longueur de ligne (W3C WCAG 2.2 + MDN)
- **SC 1.4.8 Visual Presentation — Niveau AAA :** maintenir une longueur de ligne de 80 caractères ou moins dans les blocs de texte pour préserver la lisibilité lors du redimensionnement (`max-w-[65ch]` à `80ch` avec unités relatives).
- **CSS `text-wrap` (MDN) :** appliquer `text-wrap: balance` sur les titres courts pour équilibrer les longueurs de lignes, et `text-wrap: pretty` sur le texte courant pour limiter les mots orphelins en fin de paragraphe.

## 3. Ergonomie tactile et zones cliquables (W3C WCAG 2.2)
- **SC 2.5.8 Target Size (Minimum) — Niveau AA :** toute cible d'interaction pointeur doit mesurer au moins 24x24 pixels CSS (sauf exceptions d'espacement/inline).
- **SC 2.5.5 Target Size (Enhanced) — Niveau AAA (recommandé sur mobile dans ce dépôt) :** viser au moins 44x44 pixels CSS pour les boutons principaux, le menu burger et les liens de navigation mobile.

## 4. Mouvement et préférences utilisateur (W3C WCAG 2.2 + MDN)
- **SC 2.3.3 Animation from Interactions — Niveau AAA & Technique C39 :** toute animation déclenchée par l'interaction qui n'est pas essentielle à la fonctionnalité doit pouvoir être désactivée via la media query CSS `@media (prefers-reduced-motion: reduce)`.
- Éviter les animations de mise à l'échelle ou de translation ample susceptibles de déclencher des troubles vestibulaires ; sous `prefers-reduced-motion: reduce`, supprimer les transitions et animations non essentielles.

## 5. Performance perçue et stabilité visuelle (Google Core Web Vitals)
- **LCP (Largest Contentful Paint) :** inférieur ou égal à 2.5 secondes au chargement.
- **INP (Interaction to Next Paint) :** inférieur ou égal à 200 millisecondes.
- **CLS (Cumulative Layout Shift) :** inférieur ou égal à 0.1 (réserver systématiquement les ratios d'images et éviter les injections décalant la mise en page).