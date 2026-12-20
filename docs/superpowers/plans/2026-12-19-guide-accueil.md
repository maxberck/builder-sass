# Guide d'accueil (projet C) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fermer la base de démos aux 5 mises en avant, limiter les styles des clients (avec déblocages admin), donner à chaque nouveau client un site d'essai et un guide interactif de 10 étapes.

**Architecture:** Un style est une clé `type.prop.value` ; une lib pure calcule les clés d'une page, une lib serveur l'ensemble autorisé d'un site client, utilisé par l'éditeur (filtrage) et par `savePage` (refus). L'essai est un vrai `Site` `isTrial` cloné par `cloneSite`, créé paresseusement depuis `/dashboard`, supprimé à la livraison. Le guide est un composant client fait maison, piloté par `User.guideStep`, qui écoute le store Puck et les contextes existants de l'éditeur.

**Tech Stack:** Next.js (lire `node_modules/next/dist/docs/` avant toute API Next), Prisma 7 / Postgres, `@measured/puck` 0.20.2, tests `tsx` + `node:assert`, e2e Playwright (`e2e/*.e2e.ts`).

**Spec:** `docs/superpowers/specs/2026-12-19-guide-accueil-design.md`

## Global Constraints

- Branche `feat/guide-accueil` depuis `main` **après la fusion de la PR #7** (projet B) ; committer d'abord la spec et ce plan.
- Démos publiques : uniquement `FEATURED_DEMO_IDS` (`src/lib/demo.ts`). Admin connecté : toutes.
- Clé de style : `` `${type}.${prop}.${value}` ``, racine : type `root`, props `theme` / `motion`. Props de bloc : `variant`, `layout`, `tone`.
- Refus serveur d'un style : `throw new Error("Ce style n'est pas disponible.")`.
- Essai : nom `` `Essai — ${restaurant.name}` ``, démo par défaut `FEATURED_DEMO_IDS[0]`, bandeau « Site d'essai — rien n'est mis en ligne ».
- `User.guideStep` : `null` jamais commencé, `0..9` en cours, `10` terminé ou quitté.
- Textes en français, vouvoiement, sentence case, système visuel `src/components/ui/pills.ts` / `card` (`dashboards.md`).
- Toute action serveur : garde en première ligne (`requireAdmin` / `requireUser` / `requireSiteAccess`), vérifiée par `catalog.test.ts`.
- Après `db push` : `npx tsx --env-file=.env scripts/db-lockdown.ts` puis `--check` → `OK: 11 tables, RLS on, 0 grants anon/authenticated`.
- Fin de chaque tâche : `npm run verify:unit` et `tsc --noEmit` ; fin de projet : `npm run verify`.

## Review Focus

1. Deux onglets ouvrent `/dashboard` en même temps pour un client sans site → un seul essai (test en Tâche 5).
2. Un client enregistre via l'action serveur un `variant` d'une démo hors des 5, glissé dans un slot (`Band`/`Grid`) → refusé (test en Tâche 3).
3. Un client dont le site livré vient d'une démo hors des 5 publie sans rien toucher → accepté (test en Tâche 3).
4. Un admin livre une commande alors que le client n'a que son essai → refus « Attribuez d'abord un site » (test en Tâche 5).
5. Le guide pointe un élément absent (écran étroit, barre latérale fermée, page sans `Revenir au design d'origine`) → la bulle reste visible centrée avec « Passer », jamais de blocage (test en Tâche 8).

---

### Task 1: Base fermée

**Files:**
- Modify: `src/app/demo/[site]/[[...slug]]/page.tsx`, `src/lib/demo.ts` (commentaire de `FEATURED_DEMO_IDS`, helper), `src/app/page.tsx:43,92,125`, `src/components/landing/DemoCard.tsx`, `src/components/landing/ui.tsx` (liens `/demos`)
- Delete: `src/app/demos/page.tsx`
- Test: `src/lib/demo.test.ts`, e2e qui lisent `/demos` (`grep -rn "/demos" e2e src`)

**Interfaces:**
- Produces: `isFeaturedDemo(restaurantId: string): boolean` dans `src/lib/demo.ts`.

- [ ] **Step 1: Test** dans `demo.test.ts` : `assert.equal(isFeaturedDemo("demo-resto-kuro"), true)` ; `assert.equal(isFeaturedDemo(RESTAURANTS.find(r => !FEATURED_DEMO_IDS.includes(r.id)).id), false)`.
- [ ] **Step 2: Lancer** `npx tsx src/lib/demo.test.ts` → FAIL (`isFeaturedDemo` absent).
- [ ] **Step 3: Implémenter** `isFeaturedDemo` (réutilise le `Set` `featured` existant). Dans la page démo : si `!isFeaturedDemo(found.restaurant.id)`, lire `getCurrentSession()` et `notFound()` sauf rôle `ADMIN` ; `generateStaticParams` ne génère plus que les 5 (les autres deviennent dynamiques). `generateMetadata` renvoie `{}` pour une démo non mise en avant. Supprimer `/demos`, remplacer les liens : « Exemples » → `#exemples`, retirer « Voir les 65 sites exemples » et « Les 65 sites ». Mettre à jour le commentaire de `FEATURED_DEMO_IDS`.
- [ ] **Step 4: Vérifier** `npx tsx src/lib/demo.test.ts` → PASS ; `grep -rn '"/demos' src e2e` → vide. Vérifier qu'aucun `Site` `isTemplate` n'a de `CustomDomain` (`npx tsx --env-file=.env -e` avec une requête `prisma.customDomain.count({ where: { site: { isTemplate: true } } })` → `0`) et qu'aucune autre route n'appelle `demoData` / `findDemoPage`.
- [ ] **Step 5: Vérifier en live** (app sur :3100) : `curl -so /dev/null -w "%{http_code}" localhost:3100/demo/<clé hors des 5>` → `404` ; une des 5 → `200` ; `/demos` → `404`.
- [ ] **Step 6: Commit** `feat(guide): seules les 5 démos de l'accueil sont publiques`

### Task 2: Schéma

**Files:**
- Modify: `prisma/schema.prisma`, `.claude/rules/architecture.md` (Core Models, compte des tables)

- [ ] **Step 1:** Ajouter `Site.isTrial Boolean @default(false) // site d'essai du client (projet C) : pas de photo, domaine, aperçu ni proposition` ; `User.guideStep Int? // null jamais commencé, 0..9 en cours, 10 terminé/quitté` ; modèle :

```prisma
// Styles débloqués par l'admin (projet C). userId null = pour tous les clients. key = "type.prop.value".
model StyleGrant {
  id        String   @id @default(cuid())
  userId    String?
  user      User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
  key       String
  createdAt DateTime @default(now())

  @@index([userId])
}
```
  (Pas d'unicité : un doublon global est sans effet, la lecture est un ensemble et le retrait fait `deleteMany`.)
- [ ] **Step 2:** `npx prisma db push && npx prisma generate`, puis lockdown + `--check` → `OK: 11 tables, RLS on, 0 grants anon/authenticated`.
- [ ] **Step 3:** `tsc --noEmit` → aucune erreur. Doc : `architecture.md` (11 tables, les trois champs).
- [ ] **Step 4: Commit** `feat(guide): schéma essai, guide et styles débloqués`

### Task 3: Styles autorisés (lib + porte serveur)

**Files:**
- Create: `src/lib/style-keys.ts` (pur), `src/lib/style-keys.test.ts`, `src/lib/style-access.ts` (`server-only`)
- Modify: `src/app/editor/[siteId]/pages.ts` (`savePage`, `checkPage`), `src/app/editor/[siteId]/actions.ts`, `src/app/editor/[siteId]/pages.test.ts`, `package.json` (`verify:unit` += `tsx src/lib/style-keys.test.ts`)

**Interfaces:**
- Produces (pur, `style-keys.ts`) : `STYLE_PROPS = ["variant", "layout", "tone"] as const` ; `ROOT_STYLE_PROPS = ["theme", "motion"] as const` ; `styleKeys(data: Partial<Data> | undefined): Set<string>` (récursif dans les slots, ignore valeur absente) ; `FEATURED_STYLE_KEYS: ReadonlySet<string>` (union de `styleKeys` des pages seed des 5 démos) ; `firstForbidden(data: Data, allowed: ReadonlySet<string>): string | null`.
- Produces (serveur, `style-access.ts`) : `allowedStyles(siteId: string, userId: string): Promise<Set<string>>` = `FEATURED_STYLE_KEYS` ∪ `styleKeys` de `puckData` et `delivered` de toutes les pages du site ∪ clés `StyleGrant` où `userId` est null ou égal.
- Produces : `savePage(siteId, slug, data, delivered = false, allowed?: ReadonlySet<string>)` — `allowed` fourni ⇒ `firstForbidden` non nul lève « Ce style n'est pas disponible. ».

- [ ] **Step 1: Tests purs** (`style-keys.test.ts`) : `styleKeys` d'une page `{ root: { props: { theme: "t" } }, content: [{ type: "Hero", props: { id: "a", variant: "v" } }, { type: "Band", props: { id: "b", items: [{ type: "Menu", props: { id: "c", layout: "l" } }] } }] }` = `{"root.theme.t", "Hero.variant.v", "Menu.layout.l"}` (adapter le nom du slot au vrai `Band`, voir `src/config/slots`) ; `firstForbidden(page, new Set(["root.theme.t","Hero.variant.v"]))` = `"Menu.layout.l"` ; `FEATURED_STYLE_KEYS.size > 0` et contient le `root.motion.*` de chacune des 5 démos.
- [ ] **Step 2:** `npx tsx src/lib/style-keys.test.ts` → FAIL.
- [ ] **Step 3: Implémenter** `style-keys.ts` (parcours des slots via l'utilitaire de `src/lib/slot-tree.ts` s'il en expose un, sinon toute prop tableau d'objets `{type, props}`).
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Tests DB** (`pages.test.ts`) : client, site cloné d'une démo hors des 5 → `savePage(…, false, await allowedStyles(site, uid))` des données livrées telles quelles → OK (Review Focus 3) ; même page avec, dans un slot, une valeur de `variant` présente dans aucune des 5 démos ni dans le site → rejette `/Ce style n'est pas disponible/` (Review Focus 2) ; après `StyleGrant { userId: null, key }` → OK ; `StyleGrant` d'un autre client → toujours refusé ; appel sans `allowed` (admin) → OK.
- [ ] **Step 6: Implémenter** `allowedStyles` et le paramètre de `savePage`. `savePageAction` : `role === "CLIENT"` ⇒ passe `await allowedStyles(siteId, uid)`. `saveProposalPage`, `acceptProposal`, `restoreDelivered` inchangés.
- [ ] **Step 7:** `npm run verify:db` → PASS (DB requise ; sinon le noter).
- [ ] **Step 8: Commit** `feat(guide): styles autorisés des clients, vérifiés à l'enregistrement`

### Task 4: Éditeur filtré + déblocages admin

**Files:**
- Modify: `src/app/editor/[siteId]/styles.ts`, `StyleCarousel.tsx`, `SelectionFrame.tsx`, `EditorClient.tsx`, `page.tsx`, `styles.test.ts`
- Create: `src/app/admin/styles/page.tsx`, `src/app/admin/styles/actions.ts`, `src/components/admin/StyleGrants.tsx` (liste partagée page globale / fiche client)
- Modify: `src/app/admin/clients/[userId]/page.tsx` (section « Styles débloqués »), `src/components/app/AppShell.tsx` (dock admin : `{ href: "/admin/styles", label: "styles" }`), `src/lib/catalog.test.ts` (nouvelles actions)

**Interfaces:**
- Consumes: `allowedStyles`, `styleKeys`, `FEATURED_STYLE_KEYS` (Tâche 3).
- Produces: `styleFields(type: string, allowed?: ReadonlySet<string> | null): StyleField[]` et `pageFields(allowed?): StyleField[]` (remplace l'usage direct de `PAGE_FIELDS` ; une option est gardée si `allowed` est nul ou contient sa clé ; un champ sans option disparaît). Contexte React `AllowedStyles` (`string[] | null`, null = admin) fourni par `EditorClient` depuis la prop `allowedStyles` de la page.
- Produces: `setStyleGrantAction(userId: string | null, key: string, on: boolean): Promise<void>` (`requireAdmin()` d'abord ; `key` doit exister dans `styleFields`/`pageFields` complets, sinon ignoré) ; `styleCatalog(): { type: string; styles: { key: string; name: string; aesthetic?: string }[] }[]`.

- [ ] **Step 1: Test** (`styles.test.ts`) : `styleFields("Hero", new Set(["Hero.variant.<une valeur>"]))[0].options.map(o => o.value)` = `["<cette valeur>"]` ; `styleFields("Hero", null)` = `styleFields("Hero")`.
- [ ] **Step 2:** → FAIL. **Step 3:** implémenter le filtre. Carrousel et `SelectionFrame` lisent le contexte. Barre latérale : `previewable()` reste module-level, le select « Style » est filtré par un override Puck `fieldTypes.select` (ou le `fields` override de `lockedFields`) qui lit le contexte quand `field` porte un des props de style. Le style courant du bloc reste toujours affiché même s'il n'est pas dans l'ensemble (il vient du site, donc il y est déjà ; garde-fou d'affichage). **Step 4:** → PASS.
- [ ] **Step 5: Page admin** : `/admin/styles` (`requireAdmin`, `AppShell`) : `styleCatalog()` groupé par type, chaque style en case à cocher ; « Inclus » (dans `FEATURED_STYLE_KEYS`, désactivé) ; coché = `StyleGrant` global. Fiche client : même composant avec `userId`, les globaux affichés cochés et désactivés avec « Pour tous ». Vignettes : facultatives.
- [ ] **Step 6: Vérifier** `tsx src/lib/catalog.test.ts` → PASS (gardes) ; en live : un client voit dans le carrousel d'un site d'une des 5 démos uniquement les styles des 5 ; cocher un style dans `/admin/styles` le fait apparaître après rechargement ; l'admin voit tout.
- [ ] **Step 7: Commit** `feat(guide): carrousel limité et déblocage de styles par l'admin`

### Task 5: Site d'essai (serveur)

**Files:**
- Create: `src/lib/trial.ts` (`server-only`), `src/lib/trial.test.ts` (DB, ajouté à `verify:db`)
- Modify: `src/lib/site-admin.ts` (`cloneSite` accepte `{ trial?: true }`), `src/lib/media-store.ts` (refus essai → `"not-found"`), `src/app/dashboard/sites/[siteId]/domains/actions.ts` + `page.tsx` (essai → `notFound()`), `src/app/admin/sites/actions.ts` (aperçu : essai refusé), `src/lib/proposals.ts` (`proposalMode` faux et `saveProposalPage` refuse pour un essai), `src/lib/catalog.ts` / `src/app/admin/sites/page.tsx` et la fiche client (`where: { isTrial: false }`), `src/lib/order-store.ts` (`setOrderStatus`)

**Interfaces:**
- Produces: `ensureTrial(userId: string): Promise<{ id: string } | null>` — null si l'utilisateur possède un site non-essai ; sinon renvoie l'essai existant ou le crée (démo = `Order.demoId` de `openOrder` s'il est mis en avant, sinon `FEATURED_DEMO_IDS[0]`).
- Produces: `replaceTrial(userId: string, demoId: string): Promise<{ id: string } | null>` — `demoId` hors des 5 ⇒ défaut ; null si l'utilisateur a un site réel ; supprime l'essai et clone dans une transaction.
- Produces: `trialOf(siteId: string): Promise<boolean>` pour les gardes.
- Concurrence : création et remplacement dans `prisma.$transaction` qui commence par `SELECT id FROM "User" WHERE id = $1 FOR UPDATE` (verrou de ligne, autorisé sur le pooler, `architecture.md`), puis relit l'essai.

- [ ] **Step 1: Tests DB** (`trial.test.ts`) : nouveau client → `ensureTrial` crée un site `isTrial`, nommé `Essai — <nom>`, cloné de `FEATURED_DEMO_IDS[0]` ; `await Promise.all([ensureTrial(u), ensureTrial(u)])` → un seul site `isTrial` (Review Focus 1) ; commande ouverte avec `demoId` kuro → essai cloné de kuro ; `replaceTrial(u, "demo-resto-braise")` → un seul essai, source braise ; `replaceTrial(u, "<démo hors des 5>")` → source par défaut ; client avec un site réel → `ensureTrial` null ; `storeMedia` sur un essai → `"not-found"` ; `setOrderStatus(…, "DELIVERED")` avec seulement l'essai → `{ error: "Attribuez d'abord un site à ce client." }` (Review Focus 4) ; avec un site réel → livrée et l'essai supprimé (même transaction).
- [ ] **Step 2:** → FAIL. **Step 3:** implémenter (`setOrderStatus` : compte `isTrial: false` ; passage à `DELIVERED` = `$transaction([updateMany statut, site.deleteMany({ ownerId, isTrial: true })])`, la suppression seulement si le statut a bien changé). **Step 4:** `npm run verify:db` → PASS.
- [ ] **Step 5: Commit** `feat(guide): site d'essai côté serveur`

### Task 6: Site d'essai (écrans)

**Files:**
- Create: `src/app/essai/page.tsx` (ou route handler si une redirection suffit : lire la doc Next), `src/app/dashboard/TrialCard.tsx`, `src/components/app/TrialPicker.tsx` (`Modal` + vignettes des 5, réutilise `SitePreview`/vignettes de `DemoCard`), action `replaceTrialAction(demoId: string)` (`requireUser`, CLIENT seulement)
- Modify: `src/app/dashboard/page.tsx` (`ensureTrial` pour un CLIENT, carte essai + bandeau), `src/components/landing/OrderButton.tsx` (second bouton « Essayer ce modèle » → `/essai?modele=<clé>`), `src/app/editor/[siteId]/page.tsx` + `EditorClient.tsx` (prop `trial`, bandeau, bouton « Essayer un autre modèle »), `src/app/editor/[siteId]/ImagePanel.tsx` (essai : bulle « Dans votre vrai site, cliquez sur une photo pour la remplacer » au lieu du panneau), `src/proxy.ts` si `/essai` doit être protégé comme `/commander`, `e2e/dashboards.e2e.ts`

**Interfaces:**
- Consumes: `ensureTrial`, `replaceTrial` (Tâche 5), `modelFromKey` (`src/lib/demo.ts`).
- `/essai?modele=<clé>` : non connecté → `/login?next=/essai?modele=<clé>` (onglet inscription, comme `/commander`) ; admin → `homePath` ; CLIENT → `replaceTrial(uid, modelFromKey(clé)?.id ?? FEATURED_DEMO_IDS[0])` puis `/dashboard`.

- [ ] **Step 1:** implémenter ; confirmation de `TrialPicker` : « Vos modifications d'essai seront perdues ». Le tableau de bord d'un client avec essai : carte « Site d'essai — rien n'est mis en ligne », « Ouvrir l'éditeur », « Essayer un autre modèle », « Guide » (relié en Tâche 8), sans lien domaines ni messages.
- [ ] **Step 2: Vérifier en live** : inscription neuve depuis « Essayer ce modèle » sur kuro → tableau de bord avec un essai kuro ; « Essayer un autre modèle » → braise ; clic sur une photo dans l'éditeur → bulle, aucun envoi ; `/dashboard/sites/<essai>/domains` → 404. `e2e/dashboards.e2e.ts` à jour et PASS à 1440 / 375 / 320 px.
- [ ] **Step 3: Commit** `feat(guide): essai dans le tableau de bord, l'éditeur et les démos`

### Task 7: Progression du guide (serveur)

**Files:**
- Create: `src/lib/guide.ts` (pur : `GUIDE_STEPS`, `nextStep`), `src/lib/guide.test.ts` (`verify:unit`), `src/app/dashboard/guide-actions.ts`

**Interfaces:**
- Produces: `GUIDE_STEPS: readonly { id: GuideStepId; where: "dashboard" | "editor"; title: string; text: string }[]` (10 entrées, ordre et contenu du tableau de la spec ; `GuideStepId` = `"open" | "select" | "carousel" | "undo" | "text" | "theme" | "pages" | "phone" | "publish" | "restore"`) ; `GUIDE_DONE = 10`.
- Produces: `setGuideStepAction(step: number): Promise<void>` (`requireUser` ; borne `0..10`, entier, sinon ignoré ; CLIENT seulement) ; `restartGuideAction(): Promise<void>` (→ 0).

- [ ] **Step 1: Test** : `GUIDE_STEPS.length === 10` ; ids uniques ; `GUIDE_STEPS[0].where === "dashboard"` et les autres `"editor"` ; `clampStep(-1) === null`, `clampStep(3.5) === null`, `clampStep(11) === null`, `clampStep(10) === 10`.
- [ ] **Step 2:** → FAIL. **Step 3:** implémenter (`clampStep` exporté de `guide.ts`) ; textes des bulles en vouvoiement, une phrase chacun, l'étape 4 dit « Vous ne pouvez rien casser ». **Step 4:** → PASS ; `catalog.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat(guide): étapes et progression du guide`

### Task 8: Guide interactif (interface)

**Files:**
- Create: `src/components/app/GuideBubble.tsx` (bulle ancrée, partagée tableau de bord / éditeur), `src/app/editor/[siteId]/useGuide.ts` (détection des gestes), `e2e/guide.e2e.ts`
- Modify: `src/app/dashboard/page.tsx` / `TrialCard.tsx` (étape 1, démarrage auto si `guideStep` null), `EditorClient.tsx` (monte le guide en essai seulement ; bouton « Guide »), points d'écoute minimaux dans `StyleCarousel.tsx` (Appliquer), `SelectionFrame.tsx`, l'outil du dock, `Publish` (statut « Page publiée ») ; les ancres sont des attributs `data-guide="<GuideStepId>"` sur les éléments visés

**Interfaces:**
- Consumes: `GUIDE_STEPS`, `setGuideStepAction`, `restartGuideAction` (Tâche 7) ; prop `guideStep: number | null` passée par les pages.
- Détection (une condition par étape, sur l'état existant) : `select` = outil `select` et un bloc sélectionné (`usePuck` `selectedItem`) ; `carousel` = « Appliquer » appelé ; `undo` = `history.index` diminue ; `text` = `data` change pendant l'outil `text` ; `theme` = `root.props.theme` ou un `tone` change ; `pages` = slug de page différent de celui du départ (la progression est déjà enregistrée en base avant la navigation) ; `phone` = viewport 390 ; `publish` = statut « Page publiée » ; `restore` = lecture, bouton « Terminer » qui propose « Essayer un autre modèle » et « Commander ce modèle » (`/commander?modele=<clé de la démo source>`).

- [ ] **Step 1: e2e** `e2e/guide.e2e.ts` (app sur :3100, modèle des autres e2e) : nouveau client → tableau de bord montre la bulle `1/10` ; parcours des 10 étapes en faisant chaque geste à 1440 px, puis à 390 px ; recharger à l'étape 5 → reprend à 5 ; « Quitter » (et Échap) → plus de bulle, `guideStep` = 10 ; « Guide » → `1/10` ; à 390 px, une étape dont la cible est absente (barre latérale fermée) montre la bulle centrée avec « Passer » (Review Focus 5) ; aucune erreur console ; la bulle ne couvre ni la cible ni le dock.
- [ ] **Step 2:** → FAIL. **Step 3:** implémenter. Bulle : `role="dialog"` non modale, `aria-labelledby`, focus sur la bulle à chaque étape, Échap = Quitter, pas d'animation sous `prefers-reduced-motion`, couche au-dessus du canevas, positionnée hors de la cible (sinon centrée en bas). Rien n'est rendu hors essai. **Step 4:** e2e → PASS ; `npx tsx --conditions=react-server --env-file=.env e2e/responsive.e2e.ts` et `e2e/style-carousel.e2e.ts` → PASS (aucune régression éditeur).
- [ ] **Step 5: Commit** `feat(guide): guide interactif en 10 étapes`

### Task 9: Vérification finale et documentation

**Files:**
- Create: `.claude/rules/guide-accueil.md` (paths : `src/lib/trial.ts`, `src/lib/style-*.ts`, `src/lib/guide.ts`, `src/app/essai/**`, `src/app/admin/styles/**`, `src/components/app/Guide*`) : essai, styles autorisés, déblocages, guide, limite du bundle.
- Modify: `editor-permissions.md` (porte des styles, essai sans photo), `dashboards.md` (carte essai, dock admin), `orders.md` (livraison supprime l'essai), `landing.md`/`demo-and-contact.md` (fin de `/demos`), mémoire `roadmap-projets.md`.

- [ ] **Step 1:** `npm run verify` → PASS ; `npx tsx e2e/looks.e2e.tsx`, `dashboards.e2e.ts`, `guide.e2e.ts`, `e2e/order.e2e.ts` (commande B toujours OK) → PASS ; lockdown `--check` → OK 11 tables.
- [ ] **Step 2:** Contrôle visuel Playwright MCP sur :3100 (tableau de bord avec essai, éditeur en essai avec bulle, `/admin/styles`) à 1440 et 390 px ; passe `anti-slop-ui-auditor` sur ces écrans.
- [ ] **Step 3: Commit** `docs(guide): règles du guide d'accueil` ; rappeler `/graphify` et `/clear` (routes et schéma changés).
