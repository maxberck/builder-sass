# Conteneurs composables (slots) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter quatre conteneurs à slots (`Band`, `Grid`, `Split`, `Switcher`) et quatre feuilles (`Prose`, `Media`, `Quote`, `Fact`), derrière un contrôle serveur récursif et strict, sans changer un octet du rendu des 260 pages de démo.

**Architecture:** Une table de règles sans React (`src/config/slots.ts`) est la seule source de la grammaire. Les champs `slot` de Puck la lisent, ainsi que `validateSlotTree` (`src/lib/slot-tree.ts`, une passe, arrêt immédiat) et `sameStructure` (récursif, `slug.ts`). Le contrôle est branché dans `checkPage`, `validatePage` et `acceptProposal`. Les blocs ne viennent qu'après les contrôles, et un golden de hashes verrouille le rendu des démos dès le premier commit.

**Tech Stack:** Next.js 16.4.6, React 19.3, `@measured/puck` 0.20.2 (`@measured/puck/rsc` pour `Render`), Prisma 7, Tailwind 4, tests `tsx` + `node:assert/strict`.

**Spec:** `docs/superpowers/specs/2026-12-05-slots-composables-design.md` (approuvée). Lire les deux documents.

## Global Constraints
- Paquet : `@measured/puck` 0.20.2, sans mise à jour ni ajout de dépendance.
- **Aucune écriture en base, ni `prisma db push`, ni `seed:restaurants`.** `npm run verify:db` écrit dans la base de test : seul l'utilisateur le lance. L'agent lance `npm run verify:unit`, `npx tsc --noEmit` et `npm run lint`.
- Ne jamais contourner `.claude/hooks/guard-bash.sh` ni `scripts/nosemgrep-check.mjs`. Pas de `nosemgrep` nu.
- Ne jamais retirer ni affaiblir une assertion existante de `slug.test.ts`, `editing.test.ts`, `variants.test.ts`, `themes.test.ts`, `restaurants.test.ts`, `boundaries.test.ts`, `styles.test.ts`, `puck-builder.test.ts`, `security.e2e.ts` ou `.semgrep/`. On ne fait qu'ajouter.
- Constantes : `MAX_SLOT_DEPTH = 2`, `MAX_PAGE_NODES = 120` (Navbar et Footer compris), `MAX_JSON_DEPTH = 32`, `MAX_ID_LENGTH = 100`.
- Clés interdites partout : `__proto__`, `constructor`, `prototype`. Lecture par `Object.keys` / `Object.hasOwn`, jamais `in`. Aucun merge profond.
- Grammaire, en liste blanche `allow` seulement :
  - `Band.content` = `Grid` | `Split` | `Switcher` | feuilles, 1–4 enfants ;
  - `Grid.items` = feuilles, 1–6 ;
  - `Switcher.items` = feuilles, 2–4 ;
  - `Split.main` / `Split.aside` = feuilles, 1–3 chacun ;
  - à la racine, ni `Grid`, ni `Split`, ni `Switcher`, ni feuille. `Band` seulement entre `Navbar` (premier) et `Footer` (dernier).
- Messages d'erreur existants conservés : « Type de bloc inconnu : X », « id manquant ou dupliqué : X », « zones doit être vide », « content doit être un tableau », « La structure de la page est verrouillée », « Invalid page payload », « Lien non autorisé (javascript:, data:…) ».
- Nouveaux blocs :
  - Server Components, sans `"use client"` ni hook d'état ;
  - tokens de thème seulement, aucun mouvement au survol, aucun `overflow` sauf `clip` ;
  - libellés de champs en français ;
  - `permissions: { drag: false, delete: false, duplicate: false, insert: false }` ;
  - catégorie `Composition`, absente de `CLIENT_CATEGORIES` ;
  - aucun `resolveData`, `resolveFields` ni `resolvePermissions`.
- Feuilles :
  - `inline: true`, racine `ref={puck.dragRef}` ;
  - textes en `contentEditable`, garde `typeof x === "string"` partout où un texte sert de chaîne ;
  - jamais de `h1` ;
  - enregistrées **hors** de `withFonts` : son `div[data-font]` deviendrait l'élément de grille et casserait `inline`.
- `Media` : `<img>` natif, ratios `1/1` | `4/5` | `3/2` | `16/9` (sans `auto`). `loading` vaut `lazy` par défaut ; `eager` ajoute `fetchPriority="high"`.
- Lancer un test : `npx tsx "<chemin>"`. Chaque nouveau fichier de test est ajouté à la fin de `verify:unit` dans `package.json`.

## Review Focus
1. **Une page stockée (clone ou proposition) refusée par le nouveau contrôle strict** : le client ne peut plus publier. Couvert par la Tâche 5 (script, passage obligé) et par le test des 260 démos de la Tâche 2.
2. **Puck charge une page dont un slot est absent et sauvegarde `[]`** : il faut l'accepter comme « même structure ». Tâche 3, assertion `missing slot equals []`.
3. **Payload `JSON.parse` avec une clé propre `__proto__` dans `root.props` ou une prop profonde** : refus. Tâche 2, assertions `proto in root` et `constructor deep`.
4. **Enfant déplacé d'un slot à l'autre du même parent (`main` → `aside`), longueurs égales** : refus. Tâche 3, assertion `moved across slots`.
5. **Clic sur l'image d'une `Media` dans un slot** : « Appliquer » doit modifier cette feuille, et elle seule. Tâche 6 (`findImageProp` sur les props de la feuille) et Tâche 10 (navigateur).

---

### Task 1: Golden d'octets des 260 pages de démo

**Files:**
- Create: `src/components/puck-blocks/golden.test.ts`, `src/components/puck-blocks/golden.json`
- Modify: `package.json` (`verify:unit`)

**Interfaces:**
- Produces: `golden.json` = `Record<"<siteId><slug>", sha256hex>`. `UPDATE_GOLDEN=1` le réécrit. Sans ce drapeau, le test compare.

- [ ] **Step 1 : écrire le test.** Il fige l'horloge **avant** l'import dynamique de la config, parce que `Footer.defaultProps.text` lit l'année à l'import :
```ts
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a: []) { super(...(a.length ? a : [Date.UTC(2026, 0, 1)]) as []); } static now() { return Date.UTC(2026, 0, 1); } } as DateConstructor;
const { puckConfig } = await import("@/config/puck.config");
// data built exactly as editing.test.ts:77 does; html = renderToStaticMarkup(createElement(Render, { config: puckConfig, data }))
// key = site.id + page.slug ; hash = createHash("sha256").update(html).digest("hex")
assert.equal(Object.keys(golden).length, 260, "260 demo pages");
for (const [k, h] of Object.entries(actual)) assert.equal(h, golden[k], `${k}: public HTML changed`);
```
- [ ] **Step 2 :** `UPDATE_GOLDEN=1 npx tsx src/components/puck-blocks/golden.test.ts` crée `golden.json`. Relancer sans le drapeau. Attendu : PASS, 260 clés.
- [ ] **Step 3 : vérifier que le test mord.** Modifier temporairement une classe d'un bloc et relancer. Attendu : FAIL `…: public HTML changed`. Annuler la modification.
- [ ] **Step 4 :** ajouter le test à `verify:unit`, puis commit `test(golden): pin public HTML of the 260 demo pages`.

### Task 2: `SLOT_RULES` + `validateSlotTree` (TDD)

**Files:**
- Create: `src/config/slots.ts`, `src/lib/slot-tree.ts`, `src/lib/slot-tree.test.ts`
- Modify: `package.json`

**Interfaces:**
- Produces (`src/config/slots.ts`, sans import React) :
```ts
export type SlotRule = { allow: readonly string[]; min: number; max: number };
export const LEAVES = ["Prose", "Media", "Quote", "Fact"] as const;
export const SLOT_RULES: Readonly<Record<string, Readonly<Record<string, SlotRule>>>>; // Band.content, Grid.items, Switcher.items, Split.main, Split.aside (values: Global Constraints)
export const SLOT_ONLY: readonly string[]; // Grid, Split, Switcher + LEAVES: never at root
export const MAX_SLOT_DEPTH = 2, MAX_PAGE_NODES = 120, MAX_JSON_DEPTH = 32, MAX_ID_LENGTH = 100;
export const slotRulesOf = (type: string) => (Object.hasOwn(SLOT_RULES, type) ? SLOT_RULES[type] : undefined);
```
- Produces (`src/lib/slot-tree.ts`) : `validateSlotTree(data: unknown, types: readonly string[], rules = SLOT_RULES): void`. Lève une `Error` au message français.

- [ ] **Step 1 : écrire `slot-tree.test.ts`.** Construire les fixtures avec un helper `n(type, props = {}, id)` et une page `page(...content)`, encadrée par `Navbar` et `Footer`. `types` = `Object.keys(puckConfig.components)` + `["Band","Grid","Split","Switcher","Prose","Media","Quote","Fact"]` (les blocs n'existent pas encore). Assertions :
```ts
ok(page(n("Band",{content:[n("Grid",{items:[n("Media"),n("Prose")]})]})), "Band > Grid > leaves");
for (const site of RESTAURANTS) for (const p of site.pages) ok({ root:{props:{}}, content:p.content }, `${site.id}${p.slug}`);
ok(buildPage("t", { slug:"/", title:"T", theme:"nope" }, []).data, "buildPage output (zones {}, theme undefined)");
bad(page(n("Band",{content:[n("Navbar")]})), /interdit/, "Navbar in slot");
bad(page(n("Band",{content:[n("Band",{content:[n("Prose")]})]})), /interdit/, "Band in Band");
bad(page(n("Grid",{items:[n("Prose")]})), /racine/, "Grid at root");
bad(page(n("Prose")), /racine/, "leaf at root");
bad(page(n("Band",{content:"x"})), /slot/, "slot not an array");
bad(page(n("Band",{content:[]})), /slot/, "below min");
bad(page(n("Band",{content:[n("Grid",{items:Array.from({length:7},()=>n("Prose"))})]})), /slot/, "above max");
bad(page(n("Band",{content:[n("Grid",{items:[n("Band")]})]})), /interdit|profondeur/, "depth 3");
bad({ root:{props:{}}, content: Array.from({length:121},(_, i)=>n("Hero",{},`h${i}`)) }, /trop de blocs/, "121 nodes");
bad(page(n("Hero",{},"dup"), n("Band",{content:[n("Prose",{},"dup")]})), /dupliqué/, "dup id root vs slot");
bad(page(n("Hero",{},"x".repeat(101))), /id/, "id too long");
bad(JSON.parse('{"root":{"props":{"__proto__":{"x":1}}},"content":[]}'), /clé interdite/, "proto in root");
bad(page(n("Hero",{deep:JSON.parse('{"a":{"constructor":1}}')})), /clé interdite/, "constructor deep");
bad(page({ type:"Hero", props:{id:"h"}, extra:1 }), /clé/, "unknown node key");
bad(page(n("Nope")), /inconnu/, "unknown type");
bad(page(n("constructor")), /inconnu/, "prototype-named type");
bad({ root:{props:{}}, content:[], zones:{ "a:b":[] } }, /zones/, "zones");
let deep: unknown = "x"; for (let i = 0; i < 40; i++) deep = [deep];
bad(page(n("Hero",{deep})), /profond/, "json depth 40");
bad({ root:{props:{}}, content:"x" }, /content/, "content not array");
bad({ root:{props:{}}, content:[n("Band",{content:[n("Prose")]}), n("Navbar"), n("Footer")] }, /position/, "Band first");
bad({ root:{props:{}}, content:[n("Navbar"), n("Footer"), n("Band",{content:[n("Prose")]})] }, /position/, "Band last");
```
Ici, `ok(d, m)` = `assert.doesNotThrow(() => validateSlotTree(d, types), m)` et `bad(d, re, m)` = `assert.throws(...)`.
- [ ] **Step 2 :** `npx tsx src/lib/slot-tree.test.ts`. Attendu : FAIL (module absent).
- [ ] **Step 3 : écrire `slots.ts` puis `validateSlotTree`.** Une seule passe itérative, avec une pile de `{ value, jsonDepth, node?: { slotDepth, parentRule?: SlotRule } }`. Les ids vont dans un `Set`, et un compteur de nœuds lève l'erreur dès 121. Messages :
  - « Type de bloc inconnu : X » ;
  - « id manquant ou dupliqué : X » ;
  - « zones doit être vide » ;
  - « content doit être un tableau » ;
  - « Bloc interdit dans ce slot : X » ;
  - « Bloc réservé aux slots à la racine : X » ;
  - « slot invalide : X.y » ;
  - « trop de blocs » ;
  - « profondeur de slot dépassée » ;
  - « JSON trop profond » ;
  - « clé interdite : k » ;
  - « clé de bloc non autorisée : k » (les clés autorisées sont `type`, `props`, `readOnly`) ;
  - « position de Band invalide » (`Band` ni premier ni dernier dans `content` ; seul `Band` est contrôlé, pour ne refuser aucune page stockée existante).
- [ ] **Step 4 :** relancer. Attendu : PASS. Ajouter au `verify:unit`, puis commit `feat(slots): validateSlotTree, one-pass strict tree gate`.

### Task 3: `sameStructure` récursif (TDD)

**Files:**
- Modify: `src/app/editor/[siteId]/slug.ts:31-43`, `src/app/editor/[siteId]/slug.test.ts` (ajouts seulement, après la ligne 49)

**Interfaces:**
- Consumes: `SLOT_RULES`, `slotRulesOf` (Task 2).
- Produces: `sameStructure(before: Block[], after: unknown, zones?: unknown, slots = SLOT_RULES): boolean`. La signature existante est conservée.

- [ ] **Step 1 : ajouter les assertions.** Avec `B = { type:"Band", props:{ id:"b", content:[{type:"Grid",props:{id:"g",items:[{type:"Prose",props:{id:"p1"}},{type:"Media",props:{id:"m1"}}]}}] } }`, `S = { type:"Split", props:{ id:"s", main:[{type:"Prose",props:{id:"a"}}], aside:[{type:"Quote",props:{id:"q"}}] } }` et `bandOf(x)` qui place `x` seul dans `B.props.content` :
```ts
const tree = [page[0], B, page[2]];
assert.ok(sameStructure(tree, structuredClone(tree)), "same tree");
assert.ok(sameStructure(tree, edit(tree, "p1", { body: "neuf" })), "content edit inside slot");
assert.ok(!sameStructure(tree, insertInGrid(tree, { type:"Prose", props:{ id:"x" } })), "inserted in slot");
assert.ok(!sameStructure(tree, dropFromGrid(tree, "m1")), "deleted in slot");
assert.ok(!sameStructure(tree, swapInGrid(tree)), "reordered in slot");
assert.ok(!sameStructure(tree, retype(tree, "m1", "Quote")), "type swapped in slot");
assert.ok(!sameStructure([page[0], bandOf(S), page[2]], [page[0], bandOf({ ...S, props:{ ...S.props, main:S.props.aside, aside:S.props.main } }), page[2]]), "moved across slots");
assert.ok(sameStructure([page[0], bandOf({ type:"Grid", props:{ id:"g" } }), page[2]], [page[0], bandOf({ type:"Grid", props:{ id:"g", items:[] } }), page[2]]), "missing slot equals []");
assert.ok(!sameStructure(tree, setSlot(tree, "g", "items", "nope")), "slot not an array");
```
Les helpers sont locaux au test et immuables.
- [ ] **Step 2 :** `npx tsx "src/app/editor/[siteId]/slug.test.ts"`. Attendu : FAIL sur `inserted in slot`.
- [ ] **Step 3 : implémenter.** Le premier niveau reste tel quel (comparaison exacte des chaînes). Pour chaque nœud `before[i]`, pour chaque slot de `slotRulesOf(type)`, comparer récursivement `before.props[slot] ?? []` et `after.props[slot] ?? []`. `after` doit être un tableau, sinon on renvoie `false`. Pas de clone, et `false` dès le premier écart.
- [ ] **Step 4 :** relancer. Attendu : PASS, avec toutes les assertions historiques vertes. Commit `feat(slots): recursive sameStructure`.

### Task 4: Brancher le contrôle strict (`checkPage`, `validatePage`, `acceptProposal`)

**Files:**
- Modify: `src/app/editor/[siteId]/pages.ts:24-38`, `src/lib/puck-builder.ts:50-63`, `src/lib/proposals.ts:86-87`, `src/lib/puck-builder.test.ts` (ajouts), `src/app/editor/[siteId]/pages.test.ts` et `src/lib/proposals.test.ts` (ajouts ; DB, lancés par l'utilisateur)

**Interfaces:**
- Consumes: `validateSlotTree` (Task 2), `sameStructure` (Task 3).
- Produces: `checkPage` dans cet ordre :
  1. slug et `content` tableau (« Invalid page payload ») ;
  2. `validateSlotTree(data, Object.keys(puckConfig.components))` ;
  3. `unsafeUrl` ;
  4. lecture DB ;
  5. `sameStructure`.

  `validatePage` = slug + `validateSlotTree` + `unsafeUrl`. `acceptProposal` appelle `validateSlotTree` pour chaque page avant `unsafeUrl`.

- [ ] **Step 1 : ajouter à `puck-builder.test.ts`.**
```ts
assert.throws(() => validatePage("/", withBlock(ok, { type:"Prose", props:{ id:"p" } })), /racine/, "leaf at root");
assert.throws(() => validatePage("/", JSON.parse(JSON.stringify(ok).replace('"props":{', '"props":{"__proto__":{"a":1},'))), /clé interdite/, "proto key");
```
Ajouter à `pages.test.ts` (DB) : `await assert.rejects(savePage(site.id, "/", injectBand(home)), /interdit|racine|verrouillée/, "injection via slot")`. Ajouter à `proposals.test.ts` : `saveProposalPage` avec une feuille à la racine, qui doit être rejeté.
- [ ] **Step 2 :** `npx tsx src/lib/puck-builder.test.ts`. Attendu : FAIL sur `leaf at root`. Les nouveaux blocs ne sont pas encore enregistrés : `Prose` est donc rejeté comme « inconnu ». Utiliser `/racine|inconnu/` jusqu'à la Tâche 7, puis resserrer en `/racine/` dans la Tâche 7.
- [ ] **Step 3 : implémenter le branchement.** `validatePage` délègue à `validateSlotTree` (sa boucle est supprimée) ; les messages historiques sont conservés.
- [ ] **Step 4 :** `npx tsx src/lib/puck-builder.test.ts` et `npx tsx "src/app/editor/[siteId]/slug.test.ts"`. Attendu : PASS. Relire `actions.ts` : `requireSiteAccess` doit rester la première instruction, et `updateTag` doit suivre l'écriture (inchangé). Commit `feat(slots): strict tree gate on every save path`.
- [ ] **Step 5 : point utilisateur.** Lui demander de lancer `npm run verify:db`. Attendu : PASS.

### Task 5: `scripts/check-stored-pages.ts` (lecture seule, passage obligé)

**Files:**
- Create: `scripts/check-stored-pages.ts`, `scripts/check-stored-pages.test.ts`
- Modify: `package.json` (`verify:unit`)

**Interfaces:**
- Produces: `auditStored(pages: { siteId: string; slug: string; puckData: unknown }[], proposals: { siteId: string; pages: unknown }[], types: readonly string[]): string[]`. Chaque entrée vaut `"<siteId><slug>: <message>"` ou `"proposal <siteId><slug>: <message>"`. Le `main` (exécuté seulement si `import.meta.url` est le fichier lancé) fait deux `findMany` en `select`, et **aucune autre requête Prisma**. Il imprime `OK: <n> pages, <m> proposal pages`, ou la liste suivie d'un `exit 1`. Pour chaque page : `validateSlotTree` + `sameStructure(content, content)`. Seules les propositions `PENDING` sont contrôlées.

- [ ] **Step 1 : test.** `auditStored` sur les 260 démos doit renvoyer `[]`. Sur une page avec `{ type:"Nope" }`, il renvoie une entrée qui contient `inconnu`. Sur une proposition avec `__proto__`, une entrée qui commence par `proposal `.
- [ ] **Step 2 :** lancer. Attendu : FAIL. **Step 3 :** implémenter. **Step 4 :** PASS. `grep -nE "create|update|upsert|delete|execute|\\$queryRaw" scripts/check-stored-pages.ts` ne doit rien renvoyer.
- [ ] **Step 5 :** commit `chore(slots): read-only audit of stored pages`. **Point utilisateur bloquant avant fusion :** `npx tsx --env-file=.env scripts/check-stored-pages.ts` doit afficher `OK`. Un refus se traite au cas par cas avec l'utilisateur, sans jamais assouplir le contrôle.

### Task 6: Feuilles `Prose`, `Quote`, `Fact`, `Media`

**Files:**
- Create: `src/components/puck-blocks/leaf/{Prose,Quote,Fact,Media}.tsx`, `src/components/puck-blocks/leaf/cell.ts`, `src/components/puck-blocks/composition.test.ts`
- Modify: `src/config/puck.config.tsx` (types `BlockProps`, enregistrement **hors** `withFonts`, catégorie `Composition`), `src/app/editor/[siteId]/styleNames.ts` seulement si `styles.test.ts` l'exige, `package.json`

**Interfaces:**
- Produces:
  - `type Cell = { span?: "" | "1" | "2" | "full"; align?: "" | "start" | "center" | "end"; sticky?: boolean }` ;
  - `cellClass(cell: Cell | undefined): string` (vide quand rien n'est choisi) ;
  - `cellField` (objet Puck).
- Props :
  - `Prose` : `{ eyebrow, heading, level: "h2"|"h3", body, cta?: { label, href, style?: ButtonStyle }, cell? }` ;
  - `Quote` : `{ quote, cite, cell? }` ;
  - `Fact` : `{ value, label, cell? }` ;
  - `Media` : `{ image, alt, ratio: "1/1"|"4/5"|"3/2"|"16/9", caption, loading: "lazy"|"eager", cell? }`.

- [ ] **Step 1 : `composition.test.ts`.** Rendre chaque feuille seule, avec `renderToStaticMarkup` de son `render` et `puck = { isEditing:false, dragRef:null }` :
```ts
assert.doesNotMatch(html(Prose, { ...defaults, level: "h1" as never }), /<h1/, "never h1");
assert.match(html(Media, { ...m, loading: "eager" }), /loading="eager"[^>]*fetchPriority="high"|fetchPriority="high"[^>]*loading="eager"/i);
assert.match(html(Media, m), /loading="lazy"/); assert.doesNotMatch(html(Media, m), /fetchpriority/i);
assert.match(html(Media, { ...m, ratio: "auto" as never }), /aspect-/, "unknown ratio falls back to a reserved one");
for (const L of [Prose, Quote, Fact]) assert.doesNotMatch(html(L, withInlineNodes(L)), /\[object Object\]/, "inline nodes render");
assert.deepEqual(findImageProp(mediaProps, mediaProps.image)?.path, ["image"]);
assert.match(cellClass({ span: "full", sticky: true }), /col-span-full.*sticky|sticky.*col-span-full/);
for (const f of globSync("src/components/puck-blocks/{leaf,layout}/*.tsx")) assert.doesNotMatch(readFileSync(f, "utf8"), /^["']use client["']/m, `${f}: Server Component`);
```
`withInlineNodes` remplace chaque texte `contentEditable` par `createElement("span", null, "x")`.
- [ ] **Step 2 :** lancer. Attendu : FAIL (fichiers absents).
- [ ] **Step 3 : implémenter les quatre feuilles et les enregistrer.**
  - `inline: true`, racine `ref={puck.dragRef}`, `permissions` structurelles à `false` ;
  - `Prose` réutilise `buttonField` / `ctaClass` ;
  - `Media` : `alt` et `image` ne sont pas inline, `<img>` dans une boîte `aspect-[…]` en `object-cover` ;
  - les tokens viennent de `themes.ts`.

  Resserrer l'assertion `/racine|inconnu/` de la Tâche 4 en `/racine/`.
- [ ] **Step 4 :** `npx tsx src/components/puck-blocks/composition.test.ts`, puis `editing.test.ts` (son contrôle « aucune permission structurelle à `true` » couvre déjà les nouveaux blocs), `styles.test.ts`, `golden.test.ts` et `npx tsc --noEmit`. Attendu : PASS. Le golden doit rester **inchangé**. Commit `feat(slots): Prose, Quote, Fact, Media leaves`.

### Task 7: Conteneurs `Grid`, `Split`, `Switcher` + concordance avec `SLOT_RULES`

**Files:**
- Create: `src/components/puck-blocks/layout/{Grid,Split,Switcher}.tsx`
- Modify: `src/config/puck.config.tsx` (enregistrés via `withFonts`, catégorie `Composition`), `composition.test.ts`, `editing.test.ts` (ajouts)

**Interfaces:**
- Consumes: `SLOT_RULES` (Task 2), feuilles (Task 6).
- Props :
  - `Grid` : `{ ratio: "1-1"|"1-2"|"2-1"|"1-2-1"|"3-2", align: "start"|"center"|"stretch", gap: "sm"|"md"|"lg", mobile: "stack"|"reverse"|"two", items: Slot }` ;
  - `Split` : `{ side: "left"|"right", asideWidth: "narrow"|"half", stickyAside: boolean, mobile: "main-first"|"aside-first", main: Slot, aside: Slot }` ;
  - `Switcher` : `{ threshold: "sm"|"md"|"lg", items: Slot }`.
- Champs `slot` : `{ type: "slot", allow: [...SLOT_RULES.X.y.allow] }`. `defaultProps` : `[]` pour chaque slot.

- [ ] **Step 1 : tests.** Dans `composition.test.ts` : pour chaque composant de `puckConfig` qui a des champs `slot`, les noms et les `allow` doivent être exactement ceux de `SLOT_RULES[type]`. Inversement, chaque entrée de `SLOT_RULES` doit avoir un composant correspondant (sauf `Band`, ajouté à la Tâche 8). Rendus via `<Render>` dans un `Band` minimal, ou dans une donnée de test qui place directement le conteneur dans `content` (`Render` n'applique pas `validateSlotTree`) :
  - `Grid ratio="1-2"` donne `lg:grid-cols-[1fr_2fr]` ;
  - `mobile="reverse"` donne un ordre inversé sous `lg` (classe `flex-col-reverse` ou `order-`) ;
  - `mobile="two"` donne `grid-cols-2` ;
  - `Split stickyAside` donne `lg:sticky` et `lg:self-start` ;
  - `mobile="aside-first"` place l'aside en premier sous `lg` ;
  - `Switcher` donne `container-type` / `@container` et aucun `<script>` ;
  - les enfants sont les enfants directs de l'élément de mise en page : aucune `div` entre la grille et la racine de la feuille.

  Dans `editing.test.ts` (ajout) : une page de test `Navbar, Band? (Tâche 8) | Grid, Footer` avec des feuilles **à props inline (nœuds React)**, rendue via `<Render>`. On vérifie l'absence de `[object Object]` et l'absence de `contenteditable` en rendu public.
- [ ] **Step 2 :** lancer. Attendu : FAIL. **Step 3 :** implémenter (slot rendu en `<Items as="div" className=… />`, classes Tailwind de tokens, `overflow-x: clip` seulement si besoin). **Step 4 :** `composition`, `editing`, `styles`, `golden` (inchangé) et `tsc` doivent passer. Commit `feat(slots): Grid, Split, Switcher containers`.

### Task 8: `Band` + carrousel de styles

**Files:**
- Create: `src/components/puck-blocks/layout/Band.tsx`
- Modify: `src/config/puck.config.tsx`, `src/app/editor/[siteId]/StyleCarousel.tsx` (vignette), `src/app/editor/[siteId]/styles.test.ts` et `composition.test.ts` (ajouts)

**Interfaces:**
- Props : `Band` = `{ as: "section"|"aside"|"div", tone: Tone (toneField), space: "sm"|"md"|"lg", width: "content"|"wide"|"full", content: Slot }`.
- Produces: `BAND_PREVIEW_CHILDREN` (une `Prose` courte, statique, sans id), utilisé par la vignette.

- [ ] **Step 1 : tests.**
  - `composition.test.ts` : `Band as="aside"` donne `<aside` ; `tone` utilise les paires mesurées par `themes.test.ts` ; aucun `overflow-hidden`.
  - Concordance `SLOT_RULES` complète (l'exception de la Tâche 7 est retirée).
  - `styles.test.ts` : la vignette « Couleur » de `Band` se rend sans exception pour les 3 tons, et contient le texte de `BAND_PREVIEW_CHILDREN`.
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter `Band`. Dans la vignette, `previewable()` reçoit les enfants statiques via `<Render>` (aucune donnée Puck n'est touchée ; règle « Preview never touches Puck's data »). **Step 4 :** `composition`, `styles`, `editing`, `golden` (inchangé) et `tsc` passent. Commit `feat(slots): Band and its carousel thumbnail`.

### Task 9: `buildPage` avec enfants imbriqués

**Files:**
- Modify: `src/lib/puck-builder.ts:9-35`, `src/lib/puck-builder.test.ts` (ajouts)

**Interfaces:**
- Produces: dans `BlockSpec`, une prop slot peut être `BlockSpec[]`. `buildPage` remplace chaque slot (selon `slotRulesOf(type)`) par des nœuds d'id `<parentId>-<slot>-<j>`, en récursif. Fusion superficielle `{ ...defaultProps, ...props }` seulement.

- [ ] **Step 1 : test.**
```ts
const p = buildPage("x", { slug: "/", title: "T" }, [["Band", { content: [["Grid", { items: [["Media", {}], ["Prose", {}]] }]] }]]);
const band = p.data.content[1];
assert.equal(band.props.id, "x-Band-1");
assert.equal(band.props.content[0].props.id, "x-Band-1-content-0");
assert.equal(band.props.content[0].props.items[1].props.id, "x-Band-1-content-0-items-1");
assert.doesNotThrow(() => validatePage("/", p.data));
assert.deepEqual(buildPage("x", { slug: "/", title: "T" }, [["Band", { content: [["Grid", { items: [["Media", {}], ["Prose", {}]] }]] }]]), p, "stable ids");
```
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter. **Step 4 :** `puck-builder.test.ts`, `golden` et `tsc` passent. Commit `feat(slots): nested specs in buildPage`.

### Task 10: Vérification navigateur bloquante + docs

**Files:**
- Create: `scripts/slot-fixture.ts` (**écrit en base : lancé par l'utilisateur seulement**), `e2e/slots.e2e.ts`
- Modify: `.claude/rules/puck-components.md`, `.claude/rules/editor-permissions.md`, `.claude/rules/components-astryx.md`, `.claude/rules/puck-block-invariants.md`

**Interfaces:**
- `slot-fixture.ts` :
  - écrit **une** `Page` `slug: "/composition"` sur un site d'admin désigné par `--site <id>`, via `buildPage` + `validatePage` + `prisma.page.upsert` + un message `updateTag` (ou redémarrage de `next dev`) ;
  - refuse de tourner sans `--site` ;
  - refuse si l'hôte de `DATABASE_URL` contient `prod` comme segment ;
  - affiche l'hôte avant d'écrire.
- `slots.e2e.ts` lit `SLOT_SITE` (id), et se lance avec `npx tsx --conditions=react-server --env-file=.env e2e/slots.e2e.ts`.

- [ ] **Step 1 : écrire `slots.e2e.ts`**, sur le modèle de `e2e/responsive.e2e.ts` (connexion admin via `enrolledAdmin`). Assertions **bloquantes** dans l'éditeur, sur `/editor/<SLOT_SITE>?slug=/composition` :
  - glisser une feuille vers l'autre slot : la structure ne bouge pas (ordre des `data-puck-component` identique) ;
  - aucune zone de dépôt active ;
  - aucun bouton de suppression ou de duplication sur une feuille ;
  - « Publier » sans modification reste « Aucune modification » ;
  - clic sur l'image d'une `Media` : « Changer l'image » s'ouvre, « Appliquer » change cette image seulement, et une seule entrée d'historique est créée (annuler la rétablit) ;
  - outil « Texte » : le caret entre dans le `heading` d'une `Prose` du slot ;
  - aux 4 tailles (390×844, 844×390, 768, 1440×900), aucun débordement horizontal ;
  - à 390 px, `Split mobile="aside-first"` affiche l'aside au-dessus.
  - **requête serveur falsifiée** : `page.route` intercepte le POST de « Publier » (en-tête `next-action`) et réécrit son corps pour injecter une `Prose` dans `Grid.items`. Attendu : le statut affiche « La page n’a pas été publiée. Réessayez. », et un rechargement montre la structure d'origine. Même chose avec un `Navbar` injecté dans `Band.content`.
- [ ] **Step 2 : mettre à jour les quatre règles** (aucune nouvelle). Dans `puck-components.md` :
  - les slots sont dans les props ;
  - `zones` reste vide ;
  - le contrôle strict s'applique sur tous les chemins ;
  - les constantes.

  Dans `editor-permissions.md` : `sameStructure` récursif. Dans `components-astryx.md` : le catalogue Composition. Dans `puck-block-invariants.md` : feuilles `inline` + `dragRef` hors `withFonts`, `overflow: clip` seulement.
- [ ] **Step 3 : vérifications de l'agent.** `npm run verify:unit`, `npx tsc --noEmit`, `npm run lint` et `npm run security` doivent passer. Si l'app tourne sur :3100, lancer aussi `npx tsx e2e/looks.e2e.tsx`. Commit `test(slots): blocking editor check, docs`.
- [ ] **Step 4 : points utilisateur bloquants avant fusion.**
  1. `npm run verify:db` ;
  2. `npx tsx --env-file=.env scripts/check-stored-pages.ts`, qui doit afficher `OK` ;
  3. `npx tsx --env-file=.env scripts/slot-fixture.ts --site <id>`, puis `SLOT_SITE=<id> npx tsx --conditions=react-server --env-file=.env e2e/slots.e2e.ts`, qui doit passer.

  Si le glisser-déposer reste possible dans un slot, **on ne fusionne pas** : la catégorie `Composition` et les blocs restent non exposés jusqu'à correction.
- [ ] **Step 4b :** `npm run verify:unit`, `npm run security`, puis le skill `ponytail:ponytail-review` sur la branche. **Pas de fusion automatique.**
- [ ] **Step 5 :** rappeler à l'utilisateur de lancer `/graphify` puis `/clear` (nouveaux modules et changements de structure).
