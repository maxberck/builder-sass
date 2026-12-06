# Spec 1 — Conteneurs composables (slots) et garde-fous serveur récursifs — design

Date : 2026-12-05. Statut : **approuvée le 2026-12-05**. Paquet : `@measured/puck` 0.20.2 (inchangé). Specs suivantes : 2 (cadrages + bouton `ghost`), 3 (bornes des 85 champs `array`, scrims, `rounded-full`).

## Intention
Deux sites ne doivent plus pouvoir se ressembler parce qu'ils empilent les mêmes sections figées. On ajoute une grammaire de mise en page (bandeau, grille asymétrique, split/sidebar, switcher) dont les cases reçoivent de petits blocs « feuilles ». Les règles d'imbrication sont strictes et le serveur les fait respecter. La composition s'écrit **dans le code** (`prisma/restaurants/`, `buildPage`). Dans l'éditeur, `LOCKED_LAYOUT` reste actif pour tous les rôles (option A). Le serveur est découpé pour permettre plus tard l'option B (l'admin compose dans l'éditeur) sans rien jeter.

Réussite :
- une démo peut exprimer « grande photo 2fr collante + texte 1fr » ou « trois chiffres côte à côte qui passent en 2 colonnes à 390 px », sans nouveau bloc de section ;
- les 260 pages des 65 démos rendent un HTML identique à l'octet près ;
- aucune sauvegarde ne peut insérer, déplacer ou supprimer un bloc, à aucune profondeur.

## Objectifs / non-objectifs / anti-objectifs
- **Objectifs**
  1. `validateSlotTree` : types connus, grammaire `allow`, bornes, profondeur, nombre de nœuds, clés interdites, forme JSON.
  2. `sameStructure` récursif sur les slots.
  3. Quatre conteneurs : `Band`, `Grid`, `Split`, `Switcher`.
  4. Quatre feuilles en `inline: true` + `puck.dragRef` : `Prose`, `Media`, `Quote`, `Fact`.
  5. Un comportement mobile réglable par conteneur.
  6. Un golden d'octets des démos, et un script de contrôle en lecture seule des pages stockées.
- **Non-objectifs**
  - insertion ou réordonnancement dans l'éditeur, quel que soit le rôle (option B) ;
  - migration vers `@puckeditor/core` ;
  - sections existantes (Menu, Story…) placées dans un slot ;
  - styles de carrousel (`variant`/`layout`) pour les nouveaux blocs ;
  - adoption dans une démo existante (passe par `restaurant-design-pipeline`, hors spec) ;
  - cadrages et `ghost` (Spec 2) ;
  - bornes des champs `array` existants (Spec 3).
- **Anti-objectifs (échec même si « ça marche »)**
  - une page stockée qui rend autrement ;
  - une page stockée (démo, clone, `SiteProposal`) que le nouveau validateur refuse : le client ne pourrait plus publier ;
  - un bloc injecté dans un slot qui passe le serveur ;
  - une règle d'imbrication écrite à deux endroits qui divergent ;
  - une assertion de gate affaiblie.

## Ce que montrent les vraies données (inspecté, lecture seule)
- `Page.puckData` : `Json @default("{}")`. Forme = `{ root: { props }, content: [{ type, props: { id, ... } }] }`, `zones` absent. `SiteProposal.pages` : `{ "<slug>": { data: Data, base: sha256 } }`. La clé est un slug canonique (regex `editorSlug` : commence par `/`), donc jamais `__proto__`.
- Démos (`RESTAURANTS`, mesuré par script) :
  - 65 sites, 260 pages ;
  - au plus **9** blocs par page ;
  - profondeur JSON max **7** ;
  - au plus 6 967 octets de `content` par page ;
  - **aucune** clé `__proto__`/`constructor`/`prototype`.
- Aucun bloc actuel n'a de champ `slot`, aucun `DropZone`. Ajouter des composants à slots ne change donc ni la config ni le rendu des blocs existants. Le golden le prouve, au lieu de le supposer.
- Les clones clients et les propositions stockés en base n'ont pas été lus (aucun accès DB dans cette phase). Ils sont couverts par le script en lecture seule ci-dessous, que **l'utilisateur** lance.
- 0.20.2 expose tout ce qu'il faut (vérifié dans `node_modules/@measured/puck/dist/*.d.ts`) :
  - `SlotField { type: "slot"; allow?; disallow? }` ;
  - `inline?: boolean` ;
  - `puck.dragRef` ;
  - `resolvePermissions` ;
  - `walkTree(data, config, cb)`.

  Seul `getParentById` manque, et on n'en a pas besoin.
- Le seul `sticky` actuel (`SplitScene.tsx:32`) a déjà `self-start`. Il n'y a aucun `overflow-x: hidden` dans `src/`.

## Approches
- **Parcours serveur — retenu : un parcours maison piloté par une table de règles.** `walkTree` de Puck a été écarté :
  - il suit la config sans valider la forme (un slot non-tableau ou un nœud bancal est ignoré, pas refusé) ;
  - il ne donne ni la profondeur ni le compte de nœuds ;
  - il reconstruit l'arbre, ce qui est inutile pour un contrôle.

  `walkTree` reste utilisable côté builder et seed.
- **Source des règles — retenu : un seul module `src/config/slots.ts`, sans React** (`SLOT_RULES`). Il est lu par les définitions de champs (`allow: SLOT_RULES.Grid.items.allow`) et par le serveur. La variante écartée : relire `puckConfig` côté serveur, qui ferait entrer React et tous les blocs dans `slug.ts`. Un test vérifie que `SLOT_RULES` et les champs `slot` de `puckConfig` concordent.
- **Enfants des slots — retenu (proposition, à valider) : quatre feuilles nouvelles, et aucune section existante dans un slot.** Une section possède déjà sa `<section>`, son padding et sa largeur max : dans une colonne 1fr, elle casse. L'adapter ferait un mode « compact » sur 78 blocs × leurs variantes. Les feuilles sont petites, en `inline`, et faites pour la grille.

## Grammaire (une seule source : `SLOT_RULES`)

| Parent → slot | `allow` | min–max enfants |
|---|---|---|
| `content` racine de la page | blocs existants + `Band` (jamais `Grid`/`Split`/`Switcher`/feuilles) | — |
| `Band.content` | `Grid`, `Split`, `Switcher`, `Prose`, `Media`, `Quote`, `Fact` | 1–4 |
| `Grid.items` | feuilles | 1–6 |
| `Switcher.items` | feuilles | 2–4 |
| `Split.main`, `Split.aside` | feuilles | 1–3 chacun |

- Uniquement des listes `allow` (liste blanche) : un futur bloc est refusé tant qu'il n'est pas listé. `Navbar`, `Footer`, `Band` et les sections n'entrent jamais dans un slot. Les conteneurs n'entrent pas dans un conteneur, sauf `Band → Grid/Split/Switcher`.
- La profondeur maximale découle de la grammaire : `Band`(0) → `Grid`(1) → feuille(2). `MAX_SLOT_DEPTH = 2` en est la clôture redondante. Proposition : 2 et non 3, parce que 3 ne se déclencherait jamais.
- `MAX_PAGE_NODES = 120` nœuds au total (aujourd'hui, 9 au plus). `MAX_JSON_DEPTH = 32`, vérifié en itératif sur tout `data` (aujourd'hui, 7 au plus). Ce dernier passe **avant** `unsafeUrl`, qui est récursif et pourrait déborder la pile sur un payload profond.

## Serveur

### `validateSlotTree(data, rules = SLOT_RULES): void` — `src/lib/slot-tree.ts`
Fonction pure, sans Prisma ni React. Elle lève une `Error` au message français court et ne renvoie pas de détail interne. **Une seule passe linéaire** : parcours itératif avec une pile explicite sur tout `data`, sans clonage ni `walkTree`. Les contrôles de nœud s'appliquent quand le parcours atteint une position de nœud (`content[i]`, ou l'enfant d'un slot déclaré). **Arrêt immédiat** au premier dépassement : profondeur JSON ou de slot, 121e nœud, clé interdite. Ids vus dans un `Set`. `unsafeUrl` (existant, inchangé) ne tourne qu'**après**, sur un arbre dont la profondeur est déjà bornée. Contrôles :
1. `data` est un objet ordinaire et `content` un tableau. `zones` est absent ou `{}`.
2. **Forme JSON, en itératif** : profondeur ≤ `MAX_JSON_DEPTH`. Une clé propre `__proto__`, `constructor` ou `prototype` est refusée partout, `root.props` compris. Le parcours utilise `Object.keys` et `Object.hasOwn`, jamais `in` ni une lecture de prototype.
3. **Chaque nœud** :
   - objet ordinaire, aux seules clés `type`, `props` et (optionnelle) `readOnly` ;
   - `type` est une clé propre de la liste des composants (passée en paramètre, ce qui évite d'importer `puckConfig`) ;
   - `props` est un objet ordinaire ;
   - `props.id` est une chaîne non vide, ≤ 100 caractères, **unique dans toute la page**.
4. **Slots** : pour chaque slot que `rules[type]` déclare, la valeur est absente ou un tableau. Chaque enfant figure dans `allow` et le nombre d'enfants respecte min/max (pour une page validée ; une valeur absente compte comme `[]`, et le min s'applique). On descend récursivement en contrôlant la profondeur et le compteur global de nœuds.
5. **Racine** : aucun type réservé aux slots (`Grid`, `Split`, `Switcher`, feuilles) dans `content`.
6. **Clés de props non déclarées** : non contrôlées. Le contrat actuel n'a pas de validation par prop, et les props renommés « lisent les deux noms ». Les refuser bloquerait des pages stockées. Le danger ne vient que des slots, et ils sont contrôlés.

### `sameStructure(before, after, zones?, slots = SLOT_RULES)` — `src/app/editor/[siteId]/slug.ts`
- Signature rétrocompatible : les appels et assertions existants de `slug.test.ts` restent tels quels. La valeur par défaut est la vraie table, donc un appel qui l'oublie reste **fermé**.
- Mêmes règles qu'aujourd'hui au premier niveau (chaînes exactes, longueur, ordre, `zones` vides). Ensuite, pour chaque slot du type dans `slots`, on compare récursivement le squelette `type` + `id`, avec la règle « absent = `[]` ». Puck remplit les slots absents par `[]` au chargement, ce qui ne doit pas être lu comme un changement.
- Les props hors slots restent libres : c'est l'édition de contenu.

### Où ça tourne (zéro confiance au client)
- `checkPage` (`pages.ts`), qui couvre `savePage` **et** `saveProposalPage`. Ordre : slug, puis `validateSlotTree`, puis `unsafeUrl`, puis lecture de la base, puis `sameStructure`.
- `validatePage` (`puck-builder.ts`) : sa boucle actuelle est remplacée par `validateSlotTree`. Les messages déjà testés dans `puck-builder.test.ts` sont conservés (« Type de bloc inconnu », « id manquant ou dupliqué », « zones doit être vide »).
- `acceptProposal` : `validateSlotTree` est ajouté à côté du `unsafeUrl` existant (défense en profondeur, même logique).
- Inchangé et à revérifier : `requireSiteAccess` reste la première instruction de `savePageAction` ; `updateTag(sitePageTag(...))` après écriture ; aucune donnée de session dans un `"use cache"`.
- `buildPage` :
  - fusionne les `defaultProps` par spread superficiel `{ ...defaults, ...overrides }`, qui crée une propriété propre et ne touche pas au prototype ;
  - aucun merge profond sur un payload utilisateur (le builder le vérifie par grep) ;
  - les slots y sont écrits explicitement.
- `next.config.ts` (vérifié, aucun changement) :
  - pas de `serverActions.allowedOrigins`, donc même origine seulement, ce qui est correct puisque l'éditeur est sur le domaine de l'app ;
  - pas de `next/image`, donc pas de `remotePatterns` ;
  - `productionBrowserSourceMaps` à sa valeur par défaut (false) ;
  - limite du corps des Server Actions par défaut (1 Mo). Avec `MAX_PAGE_NODES` et `MAX_JSON_DEPTH`, elle borne le coût d'un contrôle.

### Préparer B sans le faire
B consistera à appeler `validateSlotTree` seul pour l'admin, et `validateSlotTree` + `sameStructure` pour le client, puis à ouvrir les permissions Puck par slot (`resolvePermissions`). Rien de cela n'est livré ici.

## Blocs

Fichiers : `src/components/puck-blocks/layout/{Band,Grid,Split,Switcher}.tsx` et `src/components/puck-blocks/leaf/{Prose,Media,Quote,Fact}.tsx`. Ils sont enregistrés dans `puck.config.tsx` avec tous leurs `fields`, dans une catégorie admin « Composition », absente de `CLIENT_CATEGORIES`.

### Conteneurs
Le slot est rendu comme élément de mise en page : `<Items as="div" className="grid …" />`. Les feuilles en sont les enfants directs, dans l'éditeur (grâce à `inline`) comme en public.
- **`Band`** : bandeau pleine largeur qui porte le rythme vertical.
  - props : `as` (`section` | `aside` | `div`), `tone` (`toneField` existant), `space` (`sm` | `md` | `lg`), `width` (`content` | `wide` | `full`), slot `content` ;
  - jamais d'`overflow` autre que `clip`, pour qu'un `sticky` descendant fonctionne.
- **`Grid`** :
  - `ratio` (`1-1`, `1-2`, `2-1`, `1-2-1`, `3-2`) → `grid-template-columns` dès `lg` ;
  - `align` (`start` | `center` | `stretch`), `gap` (`sm` | `md` | `lg`) ;
  - `mobile` (`stack` = ordre source, `reverse`, `two` = 2 colonnes compactes) ;
  - slot `items`.
- **`Split`** (Sidebar) :
  - `side` (`left` | `right` pour `aside`), `asideWidth` (`narrow` ≈ 1/3 | `half`), `stickyAside` (booléen : `lg:sticky lg:top-0 lg:self-start`) ;
  - `mobile` (`main-first` | `aside-first`) ;
  - slots `main`, `aside`.
- **`Switcher`** :
  - passe de la ligne à la pile selon la largeur du **conteneur** (`container-type: inline-size`, flex-wrap + `flex-basis: calc((seuil - 100%) * 999)`), sans JS ni media query ;
  - `threshold` (`sm` | `md` | `lg`) ;
  - slot `items`.

### Feuilles
Toutes en `inline: true`, racine `ref={puck.dragRef}`. Chacune accepte un prop optionnel `cell` : `span` (`1` | `2` | `full`), `align` (`start` | `center` | `end`), `sticky` (booléen). Il donne accès à `grid-column`, `align-self` et `sticky` sans `div` d'enveloppe.
- **`Prose`** :
  - `eyebrow`, `heading` (niveau `h2` | `h3` ; jamais `h1`, la règle « un `h1` par page » reste au hero), `body` ;
  - `cta` via `buttonField` / `ctaClass` existants.
- **`Media`** : `image`, `alt`, `ratio` (`1/1` | `4/5` | `3/2` | `16/9` ; pas d'`auto`, pour que la place soit toujours réservée), `caption`, `loading` (`lazy` par défaut | `eager` pour une image au-dessus du pli). L'`<img>` occupe sa boîte `aspect-ratio` en `object-cover`. Le clic d'image de l'éditeur (`findImageProp`) doit la trouver.
- **`Quote`** : `quote`, `cite`.
- **`Fact`** : `value`, `label`. Le chiffre est du texte, sans `data-mark`.

Invariants de `puck-block-invariants.md` qui s'appliquent :
- textes en `contentEditable`, sauf `alt`, `image`, les enums et le lien du CTA ;
- garde `typeof x === "string"` pour tout texte qui sert à un `alt` ou un `aria-label` ;
- uniquement les tokens de thème, en paires mesurées ;
- aucun mouvement au survol ;
- lisible dès 320 px.

## Performance (Puck, Next.js 16, Core Web Vitals)
- **Rendu RSC sans JS en trop** : les quatre conteneurs et les quatre feuilles sont des Server Components (aucun `"use client"`, aucun hook d'état). Ils figurent dans `puckConfig`, que `<Render>` (`@measured/puck/rsc`) reçoit côté serveur. Une interaction future irait dans une feuille client séparée, placée dans le slot (interleaving). Le test de bord `boundaries.test.ts` doit rester vert.
- **DOM plat** : feuilles en `inline: true`, racine `ref={puck.dragRef}`, aucune `div` d'enveloppe. Les conteneurs rendent le slot comme élément de mise en page (`<Items as=… className=… />`), sans `div` intermédiaire.
- **Pas de recalcul inutile** : Spec 1 n'introduit aucun `resolveData`, `resolveFields` ni `resolvePermissions` (permissions statiques). Si on en ajoute un plus tard, il doit tester `params.changed` et ne rien recalculer quand les champs concernés n'ont pas changé.
- **Une passe, arrêt immédiat** : voir `validateSlotTree`. `sameStructure` parcourt `before` et `after` ensemble, en une passe, et renvoie `false` dès le premier écart. Ni l'un ni l'autre ne clone l'arbre.
- **Core Web Vitals** :
  - **CLS ≤ 0,1** : ratio réservé sur chaque `Media` (pas d'`auto`), aucune hauteur calculée en JS (`Switcher` en pur CSS) ; polices inchangées, auto-hébergées via `next/font/local` (`src/app/fonts.ts`).
  - **LCP ≤ 2,5 s** : le hero existant reste l'élément LCP ; `Media` a `loading="eager"` quand une composition est au-dessus du pli.
  - **INP ≤ 200 ms** : aucun gestionnaire JS public dans les nouveaux blocs.
- **Cache** : chemin d'écriture inchangé. `updateTag(sitePageTag(domain, slug))` après chaque écriture dans la Server Action ; aucun cookie ni aucune session dans un `"use cache"`. Le builder le revérifie, sans rien modifier.

## Éditeur (verrouillé), à vérifier sans rien ouvrir
- `puckPermissions(LOCKED_LAYOUT)` s'applique aussi aux enfants des slots : pas de glisser, pas de dépôt, pas de suppression. Les slots d'une page validée ne sont jamais vides, donc la zone vide de 128 px ne s'affiche pas.
- `updateProps` / `updateList` (`editing.tsx`) passent par `getSelectorForId(id)`, dont la zone vaut `parentId:slot` pour un enfant. Les feuilles n'ont pas de liste, donc pas d'`ItemActions`, mais « Appliquer » du panneau image sur `Media` doit écrire au bon endroit, en une seule entrée d'historique.
- `StyleCarousel` / `previewable()` : la prop slot (une fonction) doit traverser l'enveloppe sans être perdue. Comme `Band` a un `tone`, son onglet « Couleur » rendra une vignette. **Laissé au builder** : soit la vignette rend les enfants, soit `Band` est exclu de `styleFields`. Dans les deux cas, `styles.test.ts` le couvre et rien ne plante.
- Les outils de canevas (`none` / `select` / `text`), `SelectionFrame` et « Texte » doivent fonctionner sur les feuilles, qui n'ont pas d'enveloppe Puck.

## Rétrocompatibilité — preuves
1. **Golden d'octets (premier commit, avant tout changement)** : un test fait le rendu public (`<Render>` de `@measured/puck/rsc`, sinon le chemin de rendu d'`editing.test.ts`) de chaque page des 65 démos. Il stocke le `sha256` du HTML par `site/slug` dans un fixture versionné. Toute la suite le compare. Une démo qui adopte plus tard des slots met à jour son hash dans un commit dédié et justifié.
2. **Pages stockées (DB)** : `scripts/check-stored-pages.ts`, **lecture seule** (`SELECT` seulement, aucune écriture, aucun `db push` ni seed). Pour chaque `Page.puckData` et chaque page de `SiteProposal.pages` en attente, il vérifie `validateSlotTree` et `sameStructure(content, content)`, puis imprime `OK: <n> pages` ou la liste des refus et sort en 1. **L'utilisateur le lance** : `npx tsx --env-file=.env scripts/check-stored-pages.ts`. Sans `OK`, rien n'est fusionné.
3. `restaurants.test.ts`, `variants.test.ts`, `themes.test.ts`, `editing.test.ts`, `styles.test.ts` et `boundaries.test.ts` restent verts sans modification de leurs assertions.

## TDD et ordre de livraison
1. Golden (vert sur l'existant).
2. RED puis GREEN puis REFACTOR sur `validateSlotTree`, avec des fixtures construites à la main :
   - enfant interdit, `Navbar` dans un slot ;
   - `Band` dans `Band`, feuille à la racine ;
   - slot non-tableau, min/max ;
   - profondeur 3, 121 nœuds ;
   - id dupliqué entre racine et slot ;
   - clés `__proto__` / `constructor` (via `JSON.parse`, qui crée la clé propre) ;
   - JSON trop profond, clé de nœud inconnue ;
   - les 260 pages démo acceptées.
3. RED puis GREEN sur `sameStructure` récursif, avec des assertions **ajoutées** dans `slug.test.ts` :
   - insertion, suppression, déplacement et échange de type dans un slot ;
   - déplacement d'un enfant d'un slot à l'autre (`main` vers `aside`) ;
   - slot absent ou `[]` traités comme égaux ;
   - édition de contenu dans un slot acceptée.
4. Branchement dans `checkPage`, `validatePage` et `acceptProposal` (tests des messages existants intacts).
5. `SLOT_RULES` et le test de concordance avec `puckConfig`.
6. Seulement ensuite : blocs, enregistrement, tests de rendu, vérifications éditeur.

## Modifications de gates à valider (ajouts, aucun affaiblissement)
- `slug.test.ts` : nouvelles assertions récursives. Les existantes ne changent pas.
- `editing.test.ts` rend les blocs en appelant leur `render` avec des props ; un bloc à slot y recevrait un tableau au lieu d'un composant. Il faut **étendre** le harnais : rendre les blocs à slot via `<Render>` avec des enfants. Aucune assertion n'est retirée, et le test « aucune permission structurelle à `true` » s'applique aussi aux nouveaux blocs.
- Nouveaux tests : golden, `slot-tree.test.ts`, concordance `SLOT_RULES`.
- `security.e2e.ts`, `.semgrep/` et `.trivyignore.yaml` : non touchés. L'exception `uuid` reste (le paquet n'a pas changé).

## Docs à mettre à jour (aucune nouvelle règle)
- `puck-components.md` : slots dans `props`, et le nouveau contrôle serveur récursif.
- `editor-permissions.md` : `sameStructure` récursif.
- `components-astryx.md` : catalogue des conteneurs et feuilles.
- `puck-block-invariants.md` : feuilles en `inline` + `dragRef`, `overflow: clip` seulement dans les conteneurs.
- Skill `puck-component-creation` : seulement s'il doit mentionner les slots.

## Vérification
- `npm run verify:unit` et `npm run verify`.
- `npm run security` : gitleaks, semgrep, trivy et `npm audit --omit=dev`.
- `npx tsx e2e/looks.e2e.tsx`, avec l'app sur :3100.
- Playwright MCP sur l'éditeur aux 4 tailles (390×844, 844×390, 768, 1440×900), sur une page composée. Cette page ne peut exister en base qu'après un seed lancé **par l'utilisateur**. Le plan s'arrête avant et le demande.

## Décisions prises après relecture (propositions, corrigeables)
- **Ids des enfants** : `buildPage` / `BlockSpec` acceptent des enfants imbriqués écrits comme des specs (`["Band", { content: [["Grid", { items: [["Media", {...}]] }]] }]`). L'id de chaque enfant vaut `<parentId>-<slot>-<j>` : stable d'un seed à l'autre et unique par construction. Les `defaultProps` des conteneurs donnent `[]` à chaque slot ; les enfants écrits les remplacent.
- **Déterminisme du golden** : seule source variable trouvée, `Footer.defaultProps.text` (`new Date().getFullYear()`). Le test fige l'horloge, sans normaliser le HTML : l'égalité reste exacte à l'octet.
- **Position de `Band`** : seulement entre `Navbar` (premier) et `Footer` (dernier). `MAX_PAGE_NODES` compte tous les nœuds, `Navbar` et `Footer` compris.
- **Éditeur verrouillé** : les huit nouveaux blocs déclarent en plus `permissions: { drag: false, delete: false, duplicate: false, insert: false }`. Le test « aucune permission structurelle à `true` » est respecté. Si Playwright montre qu'on peut glisser ou déposer dans un slot malgré tout, ça bloque l'exposition des blocs : le serveur refuserait la sauvegarde, mais l'éditeur mentirait à l'utilisateur.
- **Contrôle strict partout (décision de l'utilisateur)** : le même `validateSlotTree` s'applique, sans mode souple, à `validatePage`, à `checkPage` (donc `savePage` et `saveProposalPage`) et à `acceptProposal`. C'est un vrai changement de comportement : `checkPage` ne vérifiait jusqu'ici ni les types, ni les ids, ni les clés. **Passage obligé avant toute fusion** : l'utilisateur lance `scripts/check-stored-pages.ts` (lecture seule) et obtient `OK`. Une page ou une proposition refusée se traite avant la fusion, au cas par cas et avec l'accord de l'utilisateur, sans jamais assouplir le contrôle.

## Validations de l'utilisateur (2026-12-05)
- **Feuilles** : seules `Prose`, `Media`, `Quote` et `Fact` sont admises dans les slots.
  - `Media` reste compatible avec `image-props.ts` / `ImagePanel` : le clic sur une image ouvre « Changer l'image » même dans un slot, et « Appliquer » écrit sur la bonne feuille.
  - `<img>` natif (pas de `next/image`). Au-dessus du pli : `loading="eager"` + `fetchPriority="high"`, sinon `loading="lazy"`.
  - `Prose`, `Quote` et `Fact` acceptent les nœuds React inline : garde `typeof x === "string"` partout où un texte sert de chaîne.
- **`editing.test.ts`** : extension approuvée. Les blocs à slot sont rendus via `<Render>`, avec des props inline (nœuds React) dans les feuilles imbriquées. Aucune assertion n'est retirée.
- **`Band` dans le carrousel** : `Band` a un `tone`, donc sa vignette « Couleur » rend `Band` avec des enfants de démonstration statiques et légers (une `Prose` courte, par exemple). `styles.test.ts` garantit 0 crash et 0 régression de l'éditeur. Il ne serait exclu du carrousel que s'il n'avait rien à prévisualiser.
- **Test navigateur bloquant** : Playwright sur une page composée vérifie qu'on ne peut ni glisser, ni déposer, ni supprimer un bloc dans un slot. Un échec bloque l'exposition des blocs.

## Laissé au builder
- Les noms de classes Tailwind exacts et les valeurs `sm`/`md`/`lg` (tokens existants).
- Le chemin de rendu du golden (`Render` rsc ou celui d'`editing.test.ts`).
- Les libellés français des champs.
- La structure interne de `slot-tree.ts` (parcours itératif ou récursif borné).
