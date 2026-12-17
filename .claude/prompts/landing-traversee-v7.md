# Prompt master : landing « traversée » v7 (finitions de la scène fixe)

<task>
Modifie la page d'accueil `src/app/page.tsx` (route `/`), version v6 « une seule scène fixe » décrite dans `.claude/rules/landing.md`. La v6 marche et reste la base : on ne réécrit rien, on corrige sept moments du parcours, dans l'ordre :
1. Le slogan « Fait pour vous. Modifié par vous. » (`Journey`) : ses pixels gardent le relief quand ils se dispersent, ils arrivent en vol pour former le texte, puis repartent de la même façon pendant que la caméra plonge dans un seul pixel.
2. L'écran cobalt du plongeon dure moins longtemps.
3. `#produit` → Exemples : tout explose d'abord, texte compris, puis les pixels se reposent sur le bento. Le titre et le texte des exemples sont visibles, et le lien « tous les sites » disparaît de ce bento.
4. Exemples → Méthode : les pixels du bento qui se dispersent restent visibles et deviennent le grain du papier. Plus d'écran blanc, plus de grain qui surgit d'un coup, et ce grain fait des points, pas des traits.
5. Les cartes de la Méthode : plus de contour noir, le cartouche du titre a la même hauteur que celui du numéro, et les carrés qui terminent le numéro ont du grain.
6. Méthode → Questions : les pixels des cartes dessinent les filets des Questions et les « + » cobalt, puis le texte apparaît comme aujourd'hui.
7. Questions → contact : quand la vague noire ne laisse plus que 5 % de blanc, ce blanc éclate sous la pression du noir, et ce sont ces pixels-là qui construisent tout le contact, d'un seul coup et non en deux temps.

La tâche est terminée quand la page tourne sur http://localhost:3100 et passe `npm run verify`, `npx tsx e2e/looks.e2e.tsx` et l'audit `anti-slop-ui-auditor`. Les constats qui contredisent ce prompt (grain en points, cartes sans contour, explosion avant le dépôt) sont notés comme voulus, sans être corrigés.
</task>

<context>
- **Code v6 à réutiliser** (ne pas réécrire ce qui marche) :
  - `src/components/landing/Journey.tsx` : zoom dans le pixel noir du titre, slogan en `PixelDisplayText` (points cobalt `DOT`, extrusion bleu foncé `DEPTH`/`SIDE`, blanc sous la souris), plongeon dans le pixel cobalt le plus proche du centre, aplat `flood`.
  - `src/components/landing/Scenes.tsx` : `Stage`, `timeline()` (`UNIT`, `OUT`, `WAVE`, bornes `E0…END`), `find()` (`data-scene`, `data-head`, `data-body`, `data-card`, `data-cards > li`, `data-piece`, `data-sc`), plans `m{k}`, `d{j}`, `xe`, `xm`, `c{j}`, caches cobalt / papier / blanc / noir.
  - `src/components/landing/pixel.ts` : `planMorph`, `planScatter`, `planGather`, `planDeposit`, `flyInto`, `morphText`, `typeText`, `sideWave`, `passAt`, testés dans `pixel.test.ts`.
  - `src/components/landing/Dissolve.tsx` : `useDissolve(color, bias, wave?)`.
  - `scripts/grain.py` (`dense`, `ink`), `public/grain-dense.png`, `.noise-field`, `.ink-grain` dans `globals.css`.
  - `page.tsx` : `Dither`, `Checker`, cartes `#methode`, `<details>` des Questions, contact `data-piece`, `Fill`.
- **Faits mesurés en v6, à garder en tête** :
  - La fluidité (médiane 16,7 ms, p99 17,7 ms) tient parce qu'aucun plan n'est construit pendant une image de scroll. Une photo non décodée dessinée pour la première fois fait perdre une image.
  - L'aplat cobalt du plongeon dure environ 1130 px de scroll à 1440×900.
  - Le grain papier v6 a 11 % de mouchetures sombres et une autocorrélation horizontale de 0,18, d'où l'effet de traits.
  - Turbopack ne recharge pas `globals.css` à chaud : après une modification du CSS, `rm -rf .next/dev`, relance `npm run dev`, et recharge les PNG avec `fetch(url, { cache: "reload" })` dans un contexte de navigateur neuf.
  - Lancer `npm run verify` deux fois de suite déclenche le 429 de `contact-messages.test.ts` (5 envois / 10 min par IP) : attendre la fenêtre.
- **Règles** :
  - `.claude/rules/landing.md` ;
  - skill `saas-landing-director`, puis `anti-slop-ui-auditor` ;
  - toute la copy reste dans `LANDING_CONTENT` ;
  - ne jamais écrire « glisser-déposer ».
</context>

<spec>
## 1. Slogan : relief, arrivée en vol, sortie par un pixel
- **Relief des pixels dispersés** : chaque pixel du slogan garde son extrusion bleu foncé (`DEPTH`, `SIDE`) quand il vole, pas seulement quand il est posé. Le relief suit le pixel, à la même profondeur et dans la même direction que sur le texte posé.
- **Arrivée** : quand l'écran est devenu noir, les pixels du slogan arrivent depuis tout l'écran et se posent pour former le texte (vol type `planGather`, piloté par le scroll, revenir en arrière les renvoie). Ils remplacent l'écriture actuelle.
- **Sortie** : le texte se défait de la même façon, mais la caméra choisit un pixel cobalt du slogan, le plus proche du centre, et zoome dessus. Pendant ce zoom, tous les autres pixels se dispersent autour de lui et sortent de l'écran. Ce pixel devient l'aplat cobalt sur lequel `#produit` commence.
- Le slogan reste un vrai titre, avec le même texte accessible et le canvas en `aria-hidden`.

## 2. Écran cobalt plus court
- L'aplat cobalt plein écran dure au plus 35 svh de scroll, au lieu d'environ 1130 px, avant que « Ce que nous faisons » commence à se construire.
- Mesure la course avant/après à 1440×900 et donne-la dans le bilan.

## 3. `#produit` → Exemples : explosion, puis dépôt
- Au début de la transition, tous les pixels de `#produit` explosent depuis leur position : titre, texte, panneau, diagramme. Le texte n'est plus épargné. L'explosion part du centre de chaque zone, avec des vitesses irrégulières, et reste dans l'écran.
- Ensuite, ces mêmes pixels se reposent sur les cartes du bento, carte par carte (`planDeposit`). C'est l'ordre « explosion, puis dépôt », jamais un vol direct.
- **Titre et texte des exemples** : ils sont visibles et lisibles à la fin de la frappe (`typeText`, curseur bloc). Trouve pourquoi ils ne le sont pas aujourd'hui (opacité, `inert`, couleur sur fond blanc, ordre de canvas) et corrige la cause.
- **Lien « tous les sites »** (`C.examples.all`) : retire-le du bento des Exemples. Il reste dans le contact et dans le header. Si `e2e/` ou `src/lib/demo.test.ts` le cherchait dans `#exemples`, mets à jour l'ancrage et dis-le.

## 4. Exemples → Méthode : le bento devient le grain
- Les pixels du bento qui se dispersent restent à l'écran et se posent sur le papier : ils deviennent les mouchetures du grain de la Méthode. Le fond passe du blanc au papier `#f5f5f5` par cette pose, sans couverture unie et sans moment où le grain apparaît d'un coup.
- Le grain papier final est le même que la tuile `.noise-field` : les pixels posés atterrissent sur ses mouchetures, puis la tuile CSS prend le relais sans saut visible. Vérifie-le avec une capture juste avant et juste après le relais.
- **Grain en points** : refais `grain.py dense` pour qu'il donne des points isolés et non des traits. Cible une autocorrélation horizontale et verticale ≤ 0,05 et des points carrés de 2 px. Garde la médiane `#f5f5f5` (écart < 6 par canal) et environ 11 % de mouchetures (écart < 2 points). Cela s'écarte volontairement de l'autocorrélation de la référence : note-le dans le tableau.
- `.ink-grain` reste tel quel, sauf si son grain fait aussi des traits ; dans ce cas, même traitement.

## 5. Cartes de la Méthode
- Retire le contour noir des cartes : `border-2 border-night` du `<li>`, le filet sous le titre (`border-b-2`), le séparateur de l'étiquette « Étape n/3 » (`border-l-2`). La structure se lit par les blocs d'encre et l'espacement.
- Le cartouche noir du titre (`h3.ink-grain`) a exactement la même hauteur que le cartouche du numéro (`Dither`, 60 px). Les titres sur deux lignes tiennent dans cette hauteur, au besoin en réduisant leur corps. Vérifie les trois titres à 1440 et 390 px.
- Les carrés qui terminent le numéro (`Dither`, grille 8×5) ont le même grain que l'encre (`ink-grain`), pas un `bg-night` plat.
- Le reste du design des cartes (référence dither × ASCII, `Checker`, filets pointillés) ne change pas. Les cartes entrent toujours par la droite, en pas de 6 px.

## 6. Méthode → Questions : les cartes dessinent les filets
- Les pixels des cartes se dispersent, puis volent pour dessiner les filets des Questions (le `border-t-2` du haut et le `border-b-2` de chaque `<details>`) et les quatre « + » cobalt.
- L'écran est repeint en blanc pendant ce vol, comme en v6.
- Une fois les filets et les « + » posés, le titre et les questions apparaissent comme aujourd'hui (`morphText`, ligne après ligne, centrés). Rien d'autre ne change dans les Questions.

## 7. Questions → contact : le blanc éclate, puis construit tout le contact
- La vague noire latérale (`sideWave`) avance comme en v6, jusqu'à ce qu'il ne reste plus que 5 % de cellules blanches.
- À ce seuil, le blanc restant éclate comme sous la pression du noir : ses cellules partent en pixels qui s'éparpillent sur tout l'écran noir. L'écran finit noir.
- Ce sont ces pixels-là, et seulement eux (complétés par `planGather` si le compte manque), qui construisent le contact : titre, suite, texte, deux boutons, coordonnées. Les lettres continuent de chercher la bonne (`morphText`), comme aujourd'hui.
- **Un seul temps** : tous les pixels blancs sont à l'écran dès le début de la construction, y compris ceux de la seconde partie (boutons, coordonnées). Aucun nouveau lot de pixels ne doit apparaître en cours de route. Trouve ce qui crée le second lot aujourd'hui (un plan `c{j}` par pièce qui démarre en retard, par exemple) et fais partir toutes les pièces du même nuage.
- Le contact reste centré, le titre reste l'unique `h2` `#contact-title`, et les liens restent de vrais liens.
</spec>

<constraints>
- Pas de nouvelle dépendance npm. Pas de `dangerouslySetInnerHTML`. Une seule balise `h1`.
- Pas de débordement horizontal à 390 px. Aucun pixel de transition ne dépasse 2 px CSS, sauf ceux du slogan, qui gardent leur taille `DOT` actuelle.
- Pendant la scène fixe, aucun fond ni contenu ne se translate verticalement. Les seuls déplacements autorisés sont les pixels en vol et les cartes de la Méthode qui arrivent par la droite.
- **Fluidité** : une seule boucle `requestAnimationFrame`. Aucun plan ni rastérisation pendant une image de scroll, et aucune lecture de mise en page par image. Les nouveaux plans (explosion, grain posé, filets, éclatement) sont construits pendant les temps morts, comme en v6. Mesure sur 900 pas continus, du hero jusqu'au footer, à 1440×900 : médiane ≈ 16,7 ms, p99 < 20 ms, aucune image au-dessus de 33 ms en dehors du premier passage. Le parcours inclut maintenant le slogan, puisque `Journey` change.
- **Accessibilité** :
  - le mode à plat est inchangé (`prefers-reduced-motion`, écran de moins de 560 px de haut, contenu trop haut) ;
  - le focus clavier n'arrive jamais sur un élément caché ni sous le header ;
  - le contraste reste au niveau WCAG AA et APCA, y compris le cartouche titre redimensionné.
- Tout ce qui est dessiné au canvas est `aria-hidden` et doublé par du vrai texte.
- Ajoute à `pixel.ts` une fonction pure par nouveau plan, avec un test dans `pixel.test.ts`. Elles couvrent l'explosion puis le dépôt, les mouchetures posées et l'éclatement à 5 %.
</constraints>

<verification>
1. Lance `npm run verify` et `npx tsx e2e/looks.e2e.tsx`. Les deux doivent passer.
2. Avec Playwright sur :3100, en 1440×900, fais les captures suivantes. Pour chacune, vérifie avec `getBoundingClientRect` que l'écran fixe est à `top = 0` :
   - slogan : pixels en vol avec leur relief, texte posé, puis zoom sur un seul pixel pendant que les autres se dispersent ;
   - fin de l'aplat cobalt, avec la course mesurée ;
   - `#produit` en pleine explosion, puis bento à mi-dépôt ;
   - titre et texte des exemples lisibles, et aucun lien « tous les sites » dans `#exemples` ;
   - bento dispersé qui se pose en grain, puis le relais avec la tuile, sans saut ;
   - une carte de la Méthode sans contour, avec ses deux cartouches de même hauteur (mesurés) et le grain sur les carrés ;
   - filets et « + » en cours de dessin, puis Questions posées ;
   - vague noire à 95 %, éclatement du blanc, contact à mi-construction (aucun second lot), contact construit et centré.
3. Ouvre puis ferme un accordéon au clavier pendant que la scène est fixe.
4. Clique sur chaque ancre du header, de `ScrollRail` et du footer : la bonne section doit être en place.
5. Refais l'analyse du grain (script `sharp`, référence `Collé 13-12-2026 à 18.11.30.png`) et montre le tableau référence / rendu, avec l'autocorrélation qui s'écarte volontairement.
6. En 390×844 et 844×390 : le flux est correct, sans débordement, et la console n'a pas d'erreur. Avec `prefers-reduced-motion: reduce`, rien ne bouge et tout est visible.
7. Lance l'audit `anti-slop-ui-auditor`. La landing n'a pas de specs : précise-le, et liste comme voulus les constats qui contredisent ce prompt.
</verification>

<delivery>
Commence le bilan par le résultat concret :
- les fichiers modifiés ;
- les vérifications qui passent ;
- les chiffres de fluidité ;
- la course cobalt avant/après ;
- le tableau du grain ;
- la cause trouvée pour le texte invisible des exemples, et celle du second lot du contact ;
- les constats de l'audit corrigés, et ceux laissés comme voulus ;
- les échecs ;
- ce qui n'a pas été testé.

Mets ensuite à jour `.claude/rules/landing.md` (v7) : relief et sortie du slogan, cobalt raccourci, explosion puis dépôt, bento devenu grain, grain en points, cartes sans contour, filets dessinés par les cartes, éclatement à 5 %. Termine en rappelant de lancer `/graphify` puis `/clear`.
</delivery>
