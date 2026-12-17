# Prompt master — Refonte de la landing « intro pixel »

<task>
Refais la page d'accueil `src/app/page.tsx` (route `/`) : une intro animée en plein écran (mains → fenêtre → œil qui cligne → pixels qui recouvrent puis dissolvent l'écran), puis une landing rhabillée en esthétique « pixel / dither / mono » qui présente ce que fait le produit (création de sites web personnalisés que le client modifie lui-même), 5 sites exemples en grille bento, des cartes d'information et un footer pixel. État final : la page tourne sur http://localhost:3100, passe `npm run verify`, `npx tsx e2e/looks.e2e.tsx` et l'audit `anti-slop-ui-auditor`.
</task>

<context>
Références visuelles (dossier hors dépôt, à OUVRIR et regarder avant de coder) : `/Users/maxence/Desktop/refs-pinterest/landing/`
- `two-hands.jpg` : deux mains en dither blanc sur fond noir (geste de la Création), une fenêtre rétro « PROJECT.EXE » (barre de titre + boutons _ □ ×) entre les doigts.
- `eye_window.jpg` : fenêtre type Windows 95 (« My Computer », menu File/Edit/View/Help, barre d'état « 1 object(s) ») contenant un œil en dither noir et blanc.
- `website-apparistion.jpg` : grille de petits carreaux bleus (cobalt) qui couvre la page puis se retire par blocs en escalier, laissant apparaître des zones blanches avec le texte.
- `style-head-page.jpg` : header/hero clair gris très pâle, logo pixel à gauche, nav en mono (`Features · How It Works …`), titre géant en police pixel bitmap, sous-titre mono, bouton noir plein + lien « › », visuel en lignes de balayage horizontales (scanlines).
- `type-grid-card.jpg` : grille bento de cartes à coins arrondis, alternance cobalt plein / noir / bleu pâle / motif pixel, texte en police matricielle, petites mentions mono en bas des cartes.
- `style-card-2.jpg` : bordures de blocs en escalier de pixels (marches carrées) entre image et aplat de couleur.
- `sytle-text.jpg` : alphabet matriciel à points (LED) — direction pour la police d'affichage.
- `type-footer.jpg` : footer clair, haut du footer qui se désagrège en caractères/pixels mono qui tombent, puis colonnes sobres en mono majuscules, ligne fine, `© 2026 …` à gauche.
- `style_contactForm.jpg` : fiche « DN25 creative playground » : cartouches bleu marine plein + texte mono majuscules, listes `//TOOLS`, damiers de pixels, règle pointillée, grain papier.

Code existant à RÉUTILISER (ne pas réécrire ce qui marche) :
- `src/app/page.tsx` : `LANDING_CONTENT` (toute la copy temporaire reste dans cet objet), sections actuelles.
- `src/components/landing/motion.tsx` : `PixelDisplayText` (texte canvas dont les pixels fuient le pointeur — À GARDER tel quel pour le slogan et le nom du footer), `ScrollRail` (la barre latérale — À GARDER), `Raster`, `Reveal`/`RevealItem`, `StickyHeader`, `ArrivingFooter`.
- `src/components/landing/ui.tsx` : `BRAND` (nom « Socle » : même nom partout, header et footer), `chip`, `btnDark`, `btnLine`, `SectionTitle`.
- `src/components/landing/DemoCard.tsx` + seeds `prisma/restaurants/` pour les sites exemples.
- Token `--accent-cobalt` dans `src/app/globals.css` (jamais le hex en dur).
- Règles : `.claude/rules/landing.md`, skill `saas-landing-director` puis `anti-slop-ui-auditor`.

Route locale : http://localhost:3100/
</context>

<spec>
## 1. Intro (overlay plein écran, client component dédié, ex. `src/components/landing/Intro.tsx`)
Séquence, ~4 à 5 s au total, toujours passable :
1. **Mains** (0 → 1,2 s) : fond noir, deux mains en dither blanc entrent depuis les bords gauche/droite et s'approchent ; la fenêtre rétro (barre de titre mono « SOCLE.EXE », boutons _ □ ×) se dessine trait par trait entre les doigts.
2. **Zoom** (1,2 → 2,2 s) : caméra qui plonge dans la fenêtre (scale + translate centrés sur la fenêtre, easing expo-in-out) ; les mains sortent du cadre, la fenêtre remplit l'écran et devient la fenêtre façon Windows 95 de `eye_window.jpg` (barre de titre cobalt, menu Fichier/Édition/Affichage/Aide, barre d'état « 1 objet(s) »).
3. **Œil** (2,2 → 3,0 s) : l'œil en dither apparaît dans la fenêtre, la pupille suit légèrement le pointeur, puis l'œil **cligne** une fois (paupières en dither qui se ferment/rouvrent).
4. **Pixellisation** (3,0 → 3,6 s) : au clignement, l'écran se remplit de carreaux cobalt (grille de `website-apparistion.jpg`), propagation depuis l'œil.
5. **Apparition** (3,6 → 4,6 s) : la grille se retire **par blocs en escalier** (pas un fondu), révélant la landing ; le header arrive en dernier.

Contraintes intro :
- Mains et œil : **ne pas embarquer les JPG Pinterest** (droits). Les recréer : dither ordonné (Bayer) ou Floyd-Steinberg calculé en canvas à partir d'une source libre (ex. *La Création d'Adam*, domaine public, pour les mains) ou dessinés en SVG/pixel-art. Asset final optimisé dans `public/`.
- Rendu en canvas 2D DPR-aware (même approche que `PixelDisplayText`), pas de lib d'animation nouvelle si `motion` déjà installé suffit.
- La landing est rendue **sous** l'overlay dès le SSR (contenu indexable, LCP non bloqué) ; l'overlay est `aria-hidden`, le focus n'y est jamais piégé.
- Bouton « Passer l'intro » (visible, focusable, `Échap` aussi). L'intro ne joue qu'une fois par session (`sessionStorage`).
- `prefers-reduced-motion` : pas d'intro, landing directe. Sans JS : landing directe.

## 2. Header + hero (style `style-head-page.jpg`)
- Fond gris très pâle, logo pixel + nom `BRAND.name` (« Socle », inchangé) à gauche, nav en mono à droite (ancres des sections ci-dessous, pas de « Tarifs »).
- Titre héros géant en police pixel/matricielle (direction `sytle-text.jpg`) — choisir une police libre adaptée via `brand-color-typography-director` (ex. une bitmap/dot-matrix Google Font) ; sous-titre en mono ; CTA `btnDark` + lien secondaire « Voir comment ça marche › ».
- Visuel droit en scanlines horizontales (un aperçu de site/éditeur rendu en lignes), qui réagit discrètement au pointeur.
- Garder `PixelDisplayText` pour le slogan avec son hover (pixels qui fuient le pointeur).
- Garder `StickyHeader` (le header reste collant après l'intro).

## 3. Contenu : ce que fait le produit (aucun tarif)
Supprimer la section offres/prix et toute mention de prix. Réécrire `LANDING_CONTENT` autour de :
- On crée un site web **sur mesure** pour chaque client (design propre à son établissement, pas un template recoloré).
- Le client **modifie lui-même** textes, photos, horaires, carte depuis un éditeur simple ; la mise en page reste verrouillée pour que le site ne casse jamais (ne jamais écrire « glisser-déposer »).
- Son **propre nom de domaine** (pas de sous-domaine).
- Des **propositions** : l'équipe peut préparer des modifications que le client valide.
- Ton : concret, européen, B2B, vocabulaire du restaurateur ; aucune métrique inventée.

## 4. Sites exemples — 5 cartes, grille bento (style `type-grid-card.jpg`)
- Exactement **5** démos (issues des seeds), grille bento asymétrique (1 grande carte, tailles variées), cartes à coins arrondis, alternance cobalt / noir / bleu pâle / motif pixel, nom en police matricielle, mentions mono en bas (`voir la démo`, pages).
- Apparition au scroll : la grille est **construite par les pixels** — chaque carte se remplit en carreaux qui se posent (ordre en escalier) **pendant** que la section glisse vers le bas en place. Animation liée au scroll, une seule fois.
- `ScrollRail` (barre latérale) conservée et mise à jour avec les nouvelles sections.

## 5. Cartes d'information (style `style_contactForm.jpg`)
Pour les blocs « comment ça marche », « ce que le client peut modifier », « votre domaine », FAQ courte : cartouches bleu marine/cobalt plein + texte mono majuscules, listes préfixées `//`, damiers de pixels décoratifs, règles pointillées, léger grain papier (CSS/SVG, pas d'image lourde). Bords en escalier de pixels (`style-card-2.jpg`) pour les transitions entre sections.

## 6. Footer (style `type-footer.jpg`)
- Garder le nom `BRAND.name` avec l'animation actuelle (`PixelDisplayText` décoratif, `radius={74}` `push={4.8}`) — l'utilisateur l'aime, ne pas la changer.
- Mise en page : fond clair, colonnes mono majuscules (Produit / Démos / Légal / Contact), ligne fine, `© 2026 Socle` à gauche.
- Arrivée : haut du footer qui se **désagrège en caractères/pixels mono** qui tombent et se recomposent en glissant vers le haut — animation **différente** de celle de la grille (grille = carreaux qui se posent ; footer = caractères qui pleuvent puis se figent). Base : `ArrivingFooter`.

## 7. Garde-fous
- Palette : noir, blanc cassé, gris pâle, `--accent-cobalt`, une teinte bleu pâle et un marine dérivés en OKLCH ; contrastes WCAG AA / APCA vérifiés sur chaque cartouche.
- Responsive 390×844, 844×390, 768×1024, 1440×900 ; sur mobile l'intro est raccourcie (~2,5 s) et la bento passe en une colonne.
- Toutes les animations : `transform`/`opacity`/canvas seulement, 60 fps, pauses quand l'onglet est caché, `prefers-reduced-motion` respecté partout.
- Focus clavier visible, `h1` unique, ordre des titres correct, liens des démos réels.
</spec>

<execution_mode>
Be ambitious : livre une implémentation complète avec une identité visuelle distinctive, une micro-copy naturelle en français dans le vocabulaire du restaurateur, un responsive vérifié sur les viewports du projet, un focus clavier visible, le respect de prefers-reduced-motion et des contrastes WCAG/APCA validés. Suis `saas-landing-director` (remplace brainstorming/writing-plans pour une landing). Réutilise `motion.tsx` et `ui.tsx` avant de créer un composant ; un nouveau composant par effet (Intro, PixelGrid, PixelFooter) dans `src/components/landing/`.
</execution_mode>

<verification>
1. `npm run verify` (ou `npm run verify:unit` sans DB) puis `npx tsx e2e/looks.e2e.tsx` avec l'app sur :3100.
2. Playwright MCP sur http://localhost:3100/ : capture de chaque étape de l'intro, du bouton « Passer », du rendu en reduced-motion, de la grille et du footer aux 4 viewports.
3. `anti-slop-ui-auditor` sur la page rendue ; corrige les causes racines et relance, trois cycles max. Au-delà, rapporte les blocages sans prétendre que c'est fini.
</verification>

<delivery>
Commence le bilan par le résultat concret : fichiers modifiés, vérifications réussies, échecs, éléments non testés. Mets à jour `.claude/rules/landing.md` (section Landing Motion) avec les nouveaux composants. Rappelle de lancer `/graphify` puis `/clear`.
</delivery>
