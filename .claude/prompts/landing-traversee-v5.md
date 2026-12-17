# Prompt master : landing « traversée » v5 (Méthode façon dither × ASCII, pixels qui volent)

<task>
Modifie la page d'accueil `src/app/page.tsx` (route `/`), version v4 « traversée » décrite dans `.claude/rules/landing.md`. Il y a cinq changements, dans l'ordre du parcours :
1. « Ce que nous faisons » (`#produit`) : plus de recouvrement entre les panneaux. Le texte change avec l'animation de recherche de lettre. Les zones graphiques se dépixelisent et se repixelisent : on voit les pixels voler sur la page vers leur nouvelle place.
2. `#produit` → « Cinq sites » (`#exemples`) : `#produit` est pixelisé par des pixels de sa propre couleur de fond. D'autres pixels construisent ensuite le bento des sites, carte par carte.
3. `#exemples` → « La méthode » (`#methode`) : la zone se repixelise pour créer la Méthode.
4. `#methode` : la section ne défile pas, elle reste fixe pendant le scroll. Les cartes arrivent par la droite et se placent l'une après l'autre. Les cartes et le fond reprennent le design de la référence `Collé 13-12-2026 à 18.11.30.png`. Le grain moucheté reste réservé à cette section, mais refait pour ressembler à la référence.
5. `#methode` → « Questions » (`#questions`) : la zone se repixelise vers le fond de Questions. Les textes de Questions (titre et intitulés) apparaissent avec l'animation de lettres qui cherchent la bonne. Cette animation suit le scroll, pas un minuteur.

Tout le reste de la v4 reste en place :
- l'intro ;
- le header ;
- le hero avec `FakePage` ;
- le zoom et le slogan de `Journey` ;
- `ScrollRail` ;
- le passage FAQ → contact (`CoverOut`) ;
- le contact et le footer avec `CharRain`.

La tâche est terminée quand la page tourne sur http://localhost:3100 et passe `npm run verify`, `npx tsx e2e/looks.e2e.tsx` et l'audit `anti-slop-ui-auditor`.
</task>

<context>
- **Code à modifier** :
  - `src/components/landing/Dissolve.tsx` : `useDissolve` (couverture de 2 px), `Traverse` (`#produit`), `PixelScene` (`#exemples` et `#methode`, `itemRanks` pour l'ordre carte par carte), `CoverOut` ;
  - `src/components/landing/ScrambleText.tsx` et `scrambleFrame` dans `src/components/landing/pixel.ts` : la recherche de lettre ;
  - `src/app/page.tsx` : les sections `#produit` (`Diagram`), `#exemples`, `#methode` (`StepBlock`), `#questions` ;
  - `src/app/globals.css` : `.noise-field` et `public/grain-dense.png` ;
  - `scripts/grain.py` : la commande `python3 scripts/grain.py dense` génère la tuile ;
  - `pixel.test.ts`, lancé par `verify:unit`.
- **Référence** : `/Users/maxence/Desktop/refs-pinterest/landing/Collé 13-12-2026 à 18.11.30.png` (677×654 px). OUVRE-LA avant de coder. Mesures déjà relevées au pixel (script `sharp`, voir <spec> §4) :
  - **Papier** : médiane `#f5f5f5`. Environ 5 à 6 % de mouchetures sombres, de 1 à 3 px, isolées, avec une luminance qui descend jusqu'à environ 45. Elles sont légèrement étirées à l'horizontale : autocorrélation de 0,17 à 0,38 sur x+1, contre environ 0 sur y+1. Il n'y a pas de mouchetures claires sur le papier.
  - **Encre** : bleu nuit, `#171837` en aplat. On y trouve de 8 à 19 % de mouchetures claires, ce qui donne l'aspect d'une encre imprimée sur un papier rugueux. Ce n'est pas le cobalt `--accent-cobalt` : c'est le token `navy` existant, ou un nouveau token `--color-ink-navy` s'il est trop loin de `#171837`.
  - **Cadre** : filet de 2 px en bleu nuit. Le titre est dans une bande pleine bleu nuit, en police pixel blanche (`font-pixel`). Un bloc de droite est séparé par un filet vertical.
  - **Texte** : listes en mono, en capitales, avec un interlignage large (`//TOOLS`, puis une ligne par élément).
  - **Damier** : motifs en X faits de carrés d'environ 18 px, sur une grille de 18 px.
  - **Séparateur** : une ligne pleine de 3 px, puis à environ 9 px dessous une ligne de points de 2 à 3 px, espacés d'environ 9 px.
  - **Bloc dither** : un aplat bleu nuit dont le bord droit se casse en carrés d'environ 14 px, de plus en plus épars.
- **Règles** :
  - `.claude/rules/landing.md` ;
  - skill `saas-landing-director`, puis `anti-slop-ui-auditor` ;
  - toute la copy reste dans `LANDING_CONTENT` ;
  - ne copie aucun texte de la référence (« DN », « Creative playground », « Bucket seats ») : reprends sa grammaire visuelle, pas son contenu ;
  - ne jamais écrire « glisser-déposer ».
</context>

<spec>
## 1. `#produit` : panneaux sans recouvrement, pixels qui volent
- Supprime le recouvrement de 2 px entre les panneaux de `Traverse`. La scène reste fixe et les panneaux se succèdent au scroll.
- **Texte** : au changement de panneau, le titre, le corps et les lignes du `Diagram` passent du texte A au texte B lettre par lettre. Chaque lettre défile entre des glyphes au hasard avant de tomber sur la bonne (`scrambleFrame`). La progression suit le scroll : si on remonte, l'animation repart en arrière. Le vrai texte reste dans le DOM. Le texte du panneau actif est le seul exposé, avec `aria-hidden` sur les autres.
- **Zones graphiques** (le `Diagram`, ses lignes pleines) : échantillonne les pixels de la zone A et ceux de la zone B sur une grille de 2 px. Au scroll, chaque pixel de A se détache, vole en ligne courbe et légèrement décalée dans le temps, puis se pose sur un pixel de B. Les pixels en trop apparaissent ou disparaissent sur place. On doit voir le trajet, pas un fondu. Tout se dessine sur un seul canvas `aria-hidden` qui couvre la scène.
- Ajoute à `pixel.ts` une fonction pure qui apparie les pixels de A et de B et donne leur position à un instant `t`, avec un test.

## 2. `#produit` → `#exemples`
- À la fin de `#produit`, la scène se couvre de pixels de 2 px de la couleur de fond calculée de `#produit` (lis la valeur calculée, ne la recopie pas à la main). Le contenu disparaît sous une couleur unie.
- Ensuite, `#exemples` se construit comme aujourd'hui avec `PixelScene stagger` : le titre, puis la carte 1, puis la 2, et ainsi de suite. La différence est que les pixels qui construisent les cartes viennent d'ailleurs (ils volent jusqu'à leur place, avec la même mécanique qu'au §1) au lieu d'apparaître sur place.

## 3. `#exemples` → `#methode`
- La zone se repixelise : les pixels des cartes du bento se détachent et volent pour former le fond et le cadre des cartes de la Méthode. Ce ne doit pas être une couverture unie de plus.

## 4. `#methode` : design de la référence, cartes qui arrivent par la droite
- **Scène** : elle est fixe (sticky, `h-svh`) tant que les cartes arrivent. Le fond ne bouge pas.
- **Arrivée des cartes** : chaque carte entre depuis le bord droit de l'écran et glisse jusqu'à sa colonne, l'une après l'autre, au rythme du scroll. Elle se pose avec un léger tassement en pas de pixels, sans rebond élastique. Au retour en arrière, elle repart vers la droite.
- **Fond** : papier de la référence, sur cette section seulement. Refais `public/grain-dense.png` avec `scripts/grain.py dense` en suivant les mesures de <context> :
  - fond `#f5f5f5` ;
  - environ 5,5 % de mouchetures sombres de 1 à 3 px, étirées à l'horizontale ;
  - une tuile qui se répète sans raccord visible ;
  - une moucheture = 1 pixel CSS, rendue nette, sans être agrandie en gros pixels.
  Sur les aplats bleu nuit, ajoute des mouchetures claires, de 8 à 19 %.
- **Cartes** :
  - cadre de 2 px bleu nuit ;
  - bande de titre pleine en bleu nuit, avec le titre en `font-pixel` blanc et « Étape n/3 » dans un bloc séparé par un filet ;
  - corps en mono capitales ;
  - un motif graphique par carte, pris dans la grammaire de la référence : damier en X, bloc dither qui se casse en carrés, séparateur ligne pleine + ligne de points. C'est le motif qui remplace le grand chiffre pixel actuel, ou bien il l'accueille.
- **Analyse au pixel, obligatoire** : écris un script dans le scratchpad (Node + `sharp`, déjà installé). Il calcule sur la référence puis sur une capture Playwright de `#methode` en 1440×900 :
  - la médiane du papier et de l'encre ;
  - le pourcentage de mouchetures sombres et claires ;
  - l'autocorrélation en x et en y ;
  - la taille des carrés du damier et du dither.
  Itère jusqu'à des écarts de moins de 2 points de pourcentage sur les mouchetures, de moins de 6 unités par canal sur les médianes et de moins de 0,15 sur l'autocorrélation. Mets le tableau référence / rendu dans le bilan.

## 5. `#methode` → `#questions`
- À la fin de `#methode`, la zone se repixelise (les pixels des cartes repartent) vers la couleur de fond de `#questions`.
- **Titre et questions** : ils apparaissent avec la recherche de lettre du §1, pilotée par le scroll pendant l'entrée de la section. Ils sont lisibles et figés une fois la section en place.
- Les accordéons restent des `<details>` natifs, utilisables au clavier pendant et après l'animation.
</spec>

<constraints>
- Pas de nouvelle dépendance npm.
- Pas de `dangerouslySetInnerHTML`.
- Une seule balise `h1`.
- Pas de débordement horizontal à 390 px.
- Aucun pixel de transition ne dépasse 2 px CSS, sauf les carrés du damier et du dither, qui font partie du design et non de la transition.
- Animations au canvas : `requestAnimationFrame`, une seule boucle par scène, rien quand la scène est hors écran. Pas de lecture de mise en page à chaque frame. Le scroll doit rester fluide en 1440×900.
- `prefers-reduced-motion` et les écrans de moins de 560 px de haut (`canPin()`) : pas de scène fixe, pas de vol de pixels, pas de recherche de lettre. Le contenu est visible tout de suite, dans le flux normal.
- Tout ce qui est animé au canvas est `aria-hidden` et doublé par du vrai texte. Les contrastes respectent WCAG AA, notamment le blanc sur bleu nuit avec les mouchetures.
- Mets à jour les e2e ou `src/lib/demo.test.ts` seulement si un ancrage change, et dis-le.
</constraints>

<verification>
1. Lance `npm run verify` et `npx tsx e2e/looks.e2e.tsx`. Les deux doivent passer.
2. Avec Playwright sur :3100, en 1440×900, fais une capture à chaque étape :
   - `#produit` au milieu d'un changement de panneau (lettres en recherche, pixels en vol), puis figé ;
   - la couverture de fin de `#produit` ;
   - le bento à mi-construction ;
   - le passage vers `#methode` ;
   - chaque carte de la Méthode en cours d'arrivée, puis toutes posées, à côté de la référence ;
   - le passage vers `#questions` avec les lettres en recherche, puis figé.
3. Lance le script d'analyse au pixel du §4 et montre son tableau.
4. En 390×844 : le flux est normal, sans débordement, et la console n'a pas d'erreur.
5. Avec `prefers-reduced-motion: reduce`, rien ne bouge et tout est visible.
6. Lance l'audit `anti-slop-ui-auditor` et corrige tout constat bloquant.
</verification>

<delivery>
Commence le bilan par le résultat concret :
- les fichiers modifiés ou créés ;
- les vérifications qui passent ;
- le tableau référence / rendu ;
- les échecs ;
- ce qui n'a pas été testé.

Mets ensuite à jour `.claude/rules/landing.md` : vol de pixels, recherche de lettre au scroll, Méthode façon référence avec son grain, transitions v5. Termine en rappelant de lancer `/graphify` puis `/clear`.
</delivery>
