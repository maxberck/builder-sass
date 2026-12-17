# Prompt master : landing « traversée » v6 (une seule scène fixe, rien ne défile)

<task>
Modifie la page d'accueil `src/app/page.tsx` (route `/`), version v5 « pixels qui volent » décrite dans `.claude/rules/landing.md`. L'idée centrale : de la fin de « Ce que nous faisons » jusqu'au contact, le visiteur ne voit jamais la page défiler ni un fond bouger. Tout se passe sur un même écran fixe, et chaque changement de section est fait par des pixels.

Il y a sept changements, dans l'ordre du parcours :
1. Le grain (`.home::after`, `public/grain.png`) disparaît de toute la page. Il ne reste que sur « La méthode » (`.noise-field` et `.ink-grain`).
2. À la fin de « Ce que nous faisons » (`#produit`), aucune transition de défilement : les pixels de `#produit` volent et se déposent pour former le bento des exemples (`#exemples`), carte par carte. Pendant ce temps, le titre et le texte des exemples s'écrivent comme tapés au clavier.
3. Les pixels du bento se dispersent, toujours sans que la page bouge. Le fond de « La méthode » apparaît en pixels, puis les trois cartes arrivent par la droite. Le fond ne bouge jamais.
4. Les pixels de la Méthode repeignent l'écran avec le fond de « Questions ». Le titre et les questions apparaissent directement au centre de l'écran, avec l'animation de lettres qui cherchent la bonne. Ils ne glissent pas depuis le bas.
5. Après Questions, une vague de pixels noirs envahit l'écran depuis les deux côtés, gauche et droite, et non plus depuis le bas.
6. Sur ce noir, d'autres pixels construisent le contenu du contact (« Parlons de votre établissement », texte, boutons, coordonnées), avec à nouveau l'animation des lettres. Ce contenu est centré dans l'écran.
7. C'est seulement quand on scrolle ensuite vers le bas que l'animation du bas (`CharRain`, la pluie de caractères vers le footer) démarre. Elle est pilotée par le scroll et plus étirée qu'aujourd'hui.

Tout le reste de la v5 reste en place :
- l'intro ;
- le header ;
- le hero avec `FakePage` ;
- le zoom et le slogan de `Journey`, avec le plongeon dans le cobalt qui mène à `#produit` ;
- l'intérieur de `#produit` (texte qui se transforme, diagramme dont les pixels volent) ;
- le design des cartes de la Méthode (référence dither × ASCII, grain mesuré) ;
- `ScrollRail` ;
- le footer avec le nom en pixels.

La tâche est terminée quand la page tourne sur http://localhost:3100 et passe `npm run verify`, `npx tsx e2e/looks.e2e.tsx` et l'audit `anti-slop-ui-auditor`. Les constats qui contredisent ce prompt (scène fixe, cartes qui entrent par la droite) sont notés comme voulus, sans être corrigés.
</task>

<context>
- **Code v5 à réutiliser** (ne pas réécrire ce qui marche) :
  - `src/components/landing/Scenes.tsx` :
    - `rasterize` : zones du DOM converties en cellules de 2 px (fonds, bordures, texte, photos CORS décodées à l'avance) ;
    - `useFlight` : un canvas de vol par scène ;
    - `usePlans` : plans construits à l'avance pendant les temps morts, avec un compteur de génération ;
    - `usePinned` : une seule image par `requestAnimationFrame` ;
    - `Traverse` (`#produit`) et `Scene` (`build="gather"` / `"slide"`).
  - `src/components/landing/pixel.ts` : `planMorph`, `planScatter`, `planGather`, `flyInto`, `morphText`, `passAt`, testés dans `pixel.test.ts`.
  - `src/components/landing/ScrambleText.tsx` : `Sc`, `setSc`, `scText`, `ScrollScramble`.
  - `src/components/landing/Dissolve.tsx` : `useDissolve` (couverture de 2 px avec un ordre de cellules), `CoverOut` (FAQ → contact, actuellement depuis le bas).
  - `src/components/landing/CharRain.tsx` : pluie de caractères, aujourd'hui pilotée par un minuteur.
  - `motion.tsx` : `ArrivingFooter`.
  - `globals.css` : `.home::after`, `.noise-field`, `.ink-grain`, `--color-night`.
- **Faits mesurés en v5, à garder en tête** :
  - Le fond réel derrière `#produit` et `#questions` est le blanc du `body` (`PAGE` dans `page.tsx`). `.home --background` ne peint rien.
  - La fluidité tient à 60 images/s (p99 < 20 ms à 1440×900) uniquement parce qu'aucun plan n'est construit dans une image de scroll. Une photo non décodée dessinée pour la première fois fait perdre une image.
  - Turbopack ne recharge pas `globals.css` à chaud ici. Après une modification du CSS, relance `npm run dev` après `rm -rf .next/dev`, et force le rechargement des PNG dans le navigateur (`fetch(url, { cache: "reload" })`).
- **Pourquoi la page défile encore entre deux sections** : chaque section est aujourd'hui sa propre scène fixe. Entre deux sections, la première se décroche et remonte pendant que la suivante arrive par le bas. C'est exactement ce que le visiteur ne doit plus voir.
- **Règles** :
  - `.claude/rules/landing.md` ;
  - skill `saas-landing-director`, puis `anti-slop-ui-auditor` ;
  - toute la copy reste dans `LANDING_CONTENT` ;
  - ne jamais écrire « glisser-déposer ».
</context>

<spec>
## 1. Grain
- Supprime `.home::after` et sa tuile `public/grain.png`, ainsi que le mode `page` de `scripts/grain.py`, s'il ne sert plus nulle part. Vérifie d'abord avec `grep`.
- `.noise-field` (fond de la Méthode) et `.ink-grain` (encre des cartouches) restent tels quels. Leurs mesures v5 ont été faites avec le grain global par-dessus. Refais l'analyse au pixel de la v5 (script `sharp`, comparaison à la référence `Collé 13-12-2026 à 18.11.30.png`) et réajuste `grain.py dense` / `ink` pour rester dans les tolérances : moins de 2 points sur les mouchetures, moins de 6 par canal sur les médianes, moins de 0,15 sur l'autocorrélation.
- Les contrastes APCA, recalculés sans le grain, doivent rester au moins aussi bons.

## 2. Une seule scène fixe de `#produit` jusqu'au contact
- Fusionne `#produit`, `#exemples`, `#methode` et `#questions`, ainsi que l'entrée du contact (§5 et §6), dans une seule scène fixe. Elle a un seul écran (`sticky`, `h-svh`), une seule ligne de temps pilotée par le scroll et une seule pile de canvas.
- Chaque section garde sa propre `<section id aria-labelledby>`, avec son contenu dans le DOM et dans l'arbre d'accessibilité. Les ancres du header, de `ScrollRail` et du footer (`#produit`, `#exemples`, `#methode`, `#questions`, `#contact`) mènent au moment où cette section est en place. Une section qui n'est pas à l'écran est masquée avec `opacity`/`inert`, sans `display: none`.
- Le fond de l'écran fixe est repeint par les pixels à chaque transition : blanc pour Exemples et Questions, papier moucheté pour la Méthode, noir pour le contact. Un fond n'est jamais translaté.
- Le passage de `#produit` (qui arrive sur le cobalt du plongeon de `Journey`) vers les sections suivantes se fait sans décrochage : la scène ne se libère qu'à la fin du §6.
- Pour la fluidité, garde le principe v5 : tous les plans de la ligne de temps sont construits pendant les temps morts dès que la scène approche, un par rappel, et jamais pendant une image de scroll.

## 3. `#produit` → Exemples : le bento se dépose, le texte se tape
- La sortie de `#produit` ne fait plus de couverture unie. Ses pixels (titre, panneau, diagramme) volent directement vers les cellules du bento, avec `planMorph` : on voit la matière de « Ce que nous faisons » devenir les cartes, carte par carte.
- Les cartes se déposent l'une après l'autre. Ce que `#produit` n'a pas assez de pixels pour remplir est complété par des pixels venus des bords de l'écran (`planGather`).
- **Titre « Cinq sites, cinq maisons » et texte d'introduction** : ils s'écrivent comme tapés au clavier, une lettre après l'autre, avec un curseur bloc qui avance et clignote en pause. Ce n'est pas la recherche de lettre. Ajoute à `pixel.ts` une fonction pure `typeText(text, t)`, avec un test. Le rythme suit le scroll, et revenir en arrière efface.
- Le fond blanc de `#produit` reste le même pour les exemples : seuls les pixels bougent.

## 4. Exemples → Méthode → Questions
- **Bento** : il se disperse en pixels. Pendant la dispersion, le fond de la Méthode (papier `#f5f5f5` avec le grain `.noise-field`) apparaît en pixels de 2 px sur tout l'écran.
- **Méthode** : le titre arrive avec la recherche de lettre. Les trois cartes entrent par la droite l'une après l'autre (`build="slide"` actuel, en pas de 6 px). Le fond, lui, ne bouge pas.
- **Méthode → Questions** : les pixels des cartes se dispersent, et l'écran est repeint en pixels avec le fond des Questions, blanc et sans grain.
- **Questions** : le titre et les quatre questions sont déjà centrés dans l'écran, à la verticale comme à l'horizontale, dans la largeur `max-w-6xl` actuelle. Ils apparaissent avec la recherche de lettre (`morphText`), une ligne après l'autre, pilotée par le scroll. Ils ne glissent pas.
- **Accordéons** : ils restent des `<details>` natifs, utilisables à la souris et au clavier pendant que la scène est fixe. Si une réponse ouverte ne tient plus dans l'écran, le bloc reste centré et défile à l'intérieur (`overflow-y: auto` sur le bloc Questions seulement), jamais la page.

## 5. Questions → contact : une vague noire venue des côtés
- Remplace la couverture de `CoverOut` (du bas vers le haut) par une vague de pixels noirs de 2 px venue des deux bords latéraux. Elle avance vers le centre, avec un front irrégulier : un ordre des cellules selon la distance au bord le plus proche, plus du bruit et quelques « langues » qui avancent plus vite. Les deux fronts se rejoignent au milieu.
- Ajoute la fonction d'ordre à `pixel.ts` (`sideWave(cols, rows)` ou une option d'ordre de `useDissolve`), avec un test : les cellules des bords sont couvertes avant celles du centre, et tout est couvert à `f = 1`.

## 6. Le contact se construit sur le noir
- Une fois l'écran noir, des pixels blancs (et les couleurs des boutons) volent depuis tout l'écran pour construire le contenu du contact (`planGather`) :
  - le titre « Parlons de votre établissement » et sa suite ;
  - le texte ;
  - les deux boutons ;
  - les coordonnées.
- En même temps, les textes passent par la recherche de lettre.
- Ce contenu est centré dans l'écran, à la verticale et à l'horizontale, avec le texte centré. Il remplace la mise en page en haut à gauche de la bande contact actuelle. La copy ne change pas.
- Le titre reste l'unique `h2` `#contact-title`. Les liens (`mailto:`, `tel:`, `/demos`) restent de vrais liens, utilisables dès qu'ils sont construits. Le focus clavier sur l'un d'eux amène au moment où le contact est en place.

## 7. Après le contact : la pluie de caractères, au scroll et plus étirée
- La scène fixe se libère seulement ici. La bande contact, toujours centrée, laisse alors la page défiler normalement vers le footer.
- `CharRain` ne démarre plus avec un minuteur quand elle devient visible. Elle est pilotée par le scroll : rien ne tombe tant qu'on ne scrolle pas vers le bas après le contact, et remonter fait remonter les caractères.
- Elle est plus étirée : une bande plus haute (environ 1,5 à 2 fois la hauteur actuelle `h-40 sm:h-52`), des chutes plus longues et une course de scroll plus longue (environ 60 à 80 svh). La taille des caractères ne change pas : la v4 avait été refusée parce qu'ils étaient trop gros.
- Le footer en papier, ses colonnes et le nom en pixels restent tels quels.
</spec>

<constraints>
- Pas de nouvelle dépendance npm.
- Pas de `dangerouslySetInnerHTML`.
- Une seule balise `h1`.
- Pas de débordement horizontal à 390 px.
- Aucun pixel de transition ne dépasse 2 px CSS.
- Pendant toute la scène fixe, aucun fond ni contenu ne se translate verticalement à l'écran. Les seuls déplacements autorisés sont les pixels en vol et les cartes de la Méthode qui arrivent par la droite.
- **Fluidité** : une seule boucle d'image (`requestAnimationFrame`), aucun plan ni rastérisation pendant une image de scroll, aucune lecture de mise en page par image. Mesure-la sur un passage continu de 900 pas, du début de `#produit` jusqu'au footer, à 1440×900 : médiane ≈ 16,7 ms, p99 < 20 ms, aucune image au-dessus de 33 ms en dehors du premier passage. Mets ces chiffres dans le bilan.
- **Accessibilité** :
  - avec `prefers-reduced-motion`, sur un écran de moins de 560 px de haut, ou quand le contenu d'une section dépasse l'écran : pas de scène fixe, sections à plat dans l'ordre, tout le contenu visible ;
  - le focus clavier n'arrive jamais sur un élément caché ni sous le header ;
  - le contraste reste au niveau WCAG AA et APCA, recalculé sans le grain.
- Tout ce qui est dessiné au canvas est `aria-hidden` et doublé par du vrai texte.
- Mets à jour les e2e ou `src/lib/demo.test.ts` seulement si un ancrage change, et dis-le.
</constraints>

<verification>
1. Lance `npm run verify` et `npx tsx e2e/looks.e2e.tsx`. Les deux doivent passer.
2. Avec Playwright sur :3100, en 1440×900, fais les captures suivantes. Pour chacune, vérifie avec `getBoundingClientRect` que l'écran fixe est toujours à `top = 0` :
   - fin de `#produit`, quand les pixels volent vers le bento ;
   - bento à mi-dépôt, avec le titre en cours de frappe et le curseur visible ;
   - dispersion du bento et fond de la Méthode en train d'apparaître ;
   - Méthode : une carte en train d'arriver, puis toutes posées ;
   - Questions : en cours d'apparition, puis figées et centrées (mesure l'écart entre le centre du bloc et le centre de l'écran) ;
   - vague noire à mi-course, venue des deux côtés ;
   - contact à mi-construction, puis construit et centré ;
   - `CharRain` avant scroll (rien ne tombe), à mi-course, puis complète.
3. Ouvre puis ferme un accordéon des Questions au clavier pendant que la scène est fixe.
4. Clique sur chaque ancre du header et de `ScrollRail` : la bonne section doit être en place.
5. Refais l'analyse du grain de la Méthode sans le grain global, et montre le tableau référence / rendu.
6. En 390×844 et 844×390 : le flux est correct, sans débordement, et la console n'a pas d'erreur. Avec `prefers-reduced-motion: reduce`, rien ne bouge et tout est visible.
7. Lance l'audit `anti-slop-ui-auditor`. La landing n'a pas de specs : précise-le, et liste comme voulus les constats qui contredisent ce prompt.
</verification>

<delivery>
Commence le bilan par le résultat concret :
- les fichiers modifiés ou créés ;
- les vérifications qui passent ;
- les chiffres de fluidité ;
- le tableau du grain ;
- les constats de l'audit corrigés, et ceux laissés comme voulus ;
- les échecs ;
- ce qui n'a pas été testé.

Mets ensuite à jour `.claude/rules/landing.md` : scène fixe unique, grain réservé à la Méthode, frappe clavier, vague latérale, contact centré, `CharRain` au scroll. Termine en rappelant de lancer `/graphify` puis `/clear`.
</delivery>
