# Board admin clients, profil client et propositions — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** board admin des comptes (liste + fiche + sites liés), profil client (prénom/nom), et propositions de modification admin qui ne touchent jamais `Page` avant l'acceptation explicite du client.

**Architecture :** nouvelle table `SiteProposal` (une ligne par site, pages en JSON avec l'empreinte sha256 de la version en ligne). `savePageAction` choisit côté serveur entre publication directe et proposition (`proposalMode`). L'acceptation est une transaction qui verrouille les `Page` du site, refuse au moindre écart d'empreinte, puis publie et invalide le cache.

**Tech Stack :** Next.js 16 (Server Actions, `cacheComponents`), Prisma 7 / PostgreSQL (Supabase), Puck 0.20.2, Tailwind, tests `tsx` + `node:assert/strict`, E2E Playwright (dépendance `playwright`).

**Spec :** `docs/superpowers/specs/2026-12-03-admin-clients-board-et-propositions-design.md`

## Global Constraints

- Jamais lire, ouvrir ni afficher `.env` ou un secret ; les scripts qui en ont besoin prennent `--env-file=.env`.
- Aucun commit ni push sans l'accord de l'utilisateur : chaque étape « Commit » = proposer le message et attendre.
- Pas de Zod ni d'autre dépendance ; validation manuelle (`src/lib/people.ts`, `credentialsError`).
- Toute Server Action commence par son garde : `await requireAdmin();` (admin), `await requireSiteAccess(siteId);` ou `const { session } = await requireSiteAccess(siteId);` (site), `const session = await requireUser();` (profil). Contrôlé par `catalog.test.ts`.
- `src/lib/proposals.ts` et `src/lib/accounts.ts` commencent par `import "server-only";`.
- Après **chaque** `npx prisma db push` : `npx tsx --env-file=.env scripts/db-lockdown.ts` (applique), puis `npx tsx --env-file=.env scripts/db-lockdown.ts --check` doit afficher `OK: 9 tables, RLS on, 0 grants anon/authenticated`.
- Tous les libellés d'interface en français, en casse de phrase, avec les composants de `src/components/ui/pills.ts`. Les liens vers `/editor/...` sont des `<a>`, jamais des `<Link>`.
- Statuts de proposition : `"PENDING" | "ACCEPTED" | "REJECTED"`. Rôles : `"ADMIN" | "CLIENT"`.
- Textes exacts (lus par les E2E) :
  - « Proposer »
  - « Proposition enregistrée »
  - « Proposition obsolète : le client a publié depuis »
  - « Abandonner la proposition »
  - « Proposition en attente »
  - « Accepter et publier »
  - « Refuser »
  - « Vous avez publié depuis cette proposition : elle ne peut plus être appliquée »
  - « Un compte existe déjà avec cette adresse. »

## Review Focus

1. **Publication du client entre la proposition et l'acceptation** → acceptation refusée, rien d'écrit (Task 3 : `stale accept writes nothing`).
2. **Admin qui forge `savePageAction` sur un site client** → `Page` inchangée, proposition écrite (Task 5 : test d'action + `security.e2e.ts` en Task 9).
3. **Changement de propriétaire avec une proposition en attente** → proposition supprimée (Task 4 : `owner change drops pending proposal`).
4. **Proposition sur une page qui n'existe pas encore en ligne** (`base: ""`) → acceptée seulement si la page n'existe toujours pas, puis créée (Task 3 : `new page proposal`).
5. **Rétrogradation du dernier admin ou de soi-même** → refusée (Task 4).

---

## File Structure

| Fichier | Rôle |
|---|---|
| `prisma/schema.prisma` | `User.firstName/lastName`, `Site.proposal`, `User.proposals`, modèle `SiteProposal` |
| `scripts/db-lockdown.ts` (créer) | Applique ou vérifie RLS et `REVOKE` sur toutes les tables `public` |
| `src/lib/people.ts` (+ `.test.ts`) | `cleanName`, `cleanSiteName`, `parseCreatedAt`, `displayName` : purs, utilisables côté client |
| `src/app/editor/[siteId]/pages.ts` | Extraire `checkPage` ; `savePage` l'utilise |
| `src/lib/proposals.ts` (+ `.test.ts`) | `pageHash`, `proposalMode`, `saveProposalPage`, `loadProposal`, `acceptProposal`, `rejectProposal`, `discardProposal` |
| `src/lib/accounts.ts` (+ `.test.ts`) | `createUser`, `updateUser`, `setSiteOwner`, `updateSiteMeta`, `updateProfile` |
| `src/app/editor/[siteId]/{actions.ts,page.tsx,EditorClient.tsx}` | Mode proposition |
| `src/app/dashboard/sites/[siteId]/proposition/{page.tsx,actions.ts,ProposalDecision.tsx}` (créer) | Comparaison et décision côté client |
| `src/app/dashboard/sites/[siteId]/apercu/page.tsx`, `src/components/app/SitePreview.tsx` | `?slug=` / `?version=proposition`, prop `src` |
| `src/app/dashboard/profil/{page.tsx,actions.ts,ProfileForm.tsx}` (créer) | Profil client |
| `src/components/app/AppShell.tsx` | Item de dock « profil », lien « Proposition », `userName` |
| `src/app/admin/clients/{page.tsx,actions.ts,ClientsForms.tsx}`, `src/app/admin/clients/[userId]/page.tsx` (créer) | Liste et fiche |
| `src/lib/catalog.ts` | Extraire `matchesText` de `filterSites` |
| `e2e/proposals.e2e.ts` (créer), `e2e/dashboards.e2e.ts`, `e2e/security.e2e.ts` | E2E |
| `.claude/rules/*.md`, `CLAUDE.md` | Documentation |

---

### Task 1 : schéma, `db push` et verrouillage DB

**Files :**
- Modify : `prisma/schema.prisma`
- Create : `scripts/db-lockdown.ts`

**Interfaces :**
- Produces : `prisma.siteProposal`, les champs `User.firstName` / `User.lastName` (`String`, défaut `""`), `Site.proposal`, et le script `scripts/db-lockdown.ts [--check]`.

- [ ] **Step 1 : écrire `scripts/db-lockdown.ts`**
  - Le script utilise le client Prisma du projet, avec du `$queryRaw` / `$executeRaw` balisé uniquement.
  - **Mode application :** pour chaque table de `pg_tables where schemaname = 'public'`, `REVOKE ALL ON public."<t>" FROM anon, authenticated` puis `ALTER TABLE public."<t>" ENABLE ROW LEVEL SECURITY`. Le nom de table vient du catalogue, pas de l'utilisateur. Il passe par `Prisma.raw` avec guillemets, et doit d'abord vérifier `^[A-Za-z_][A-Za-z0-9_]*$`.
  - **Mode `--check` :** échoue (`process.exit(1)`) s'il trouve une table sans `relrowsecurity`, ou une ligne `information_schema.role_table_grants` pour `anon`/`authenticated` sur `public`. Sinon il affiche `OK: <n> tables, RLS on, 0 grants anon/authenticated`.
  - Il doit fonctionner même si les rôles `anon` et `authenticated` n'existent pas (base locale non Supabase) : tester `pg_roles` d'abord et sauter le `REVOKE`.
- [ ] **Step 2 : lancer `npx tsx --env-file=.env scripts/db-lockdown.ts --check` avant toute modification**
  - Attendu : `OK: 8 tables, ...`. C'est l'état de référence. Sinon, s'arrêter et le signaler.
- [ ] **Step 3 : modifier `prisma/schema.prisma`** comme dans la spec (section « Modèle de données »).
  - La relation `author` est nommée `"ProposalAuthor"`, avec `proposals SiteProposal[] @relation("ProposalAuthor")` côté `User`.
  - Ajouter `@@index([authorId])`.
- [ ] **Step 4 : lancer `npx prisma db push` puis `npx prisma generate`**
  - Attendu : sans perte de données. Les colonnes ont un défaut, donc aucune question interactive.
- [ ] **Step 5 : appliquer puis contrôler le verrouillage**
  - `npx tsx --env-file=.env scripts/db-lockdown.ts`, puis `... --check`.
  - Attendu : `OK: 9 tables, RLS on, 0 grants anon/authenticated`.
- [ ] **Step 6 : `npx tsc --noEmit`** : attendu sans erreur.
- [ ] **Step 7 : Commit** (sur accord) : `feat(db): SiteProposal, user names, lockdown script`.

### Task 2 : validations pures (`src/lib/people.ts`)

**Files :** Create `src/lib/people.ts`, `src/lib/people.test.ts`

**Interfaces :**
- Produces :
  - `cleanName(raw: unknown): { value: string } | { error: string }`
  - `cleanSiteName(raw: unknown): { value: string } | { error: string }`
  - `parseCreatedAt(raw: unknown, now?: Date): { value: Date } | { error: string }`
  - `displayName(u: { firstName: string; lastName: string; email: string }): string`, qui renvoie « Prénom Nom » trimé, sinon l'e-mail.

- [ ] **Step 1 : test en échec**

```ts
// Run: npx tsx src/lib/people.test.ts
assert.deepEqual(cleanName("  jean   pierre "), { value: "jean pierre" });
assert.deepEqual(cleanName("Zoë-Anne O’Brien"), { value: "Zoë-Anne O’Brien" });
assert.deepEqual(cleanName(""), { value: "" });
assert.deepEqual(cleanName("é"), { value: "é" });            // NFC
for (const bad of ["<script>", "a\u0000b", "x".repeat(61), "Jean2", "a\tb", 42])
  assert.ok("error" in cleanName(bad), String(bad));
assert.ok("error" in cleanSiteName("  ") && "error" in cleanSiteName("x".repeat(81)) && "error" in cleanSiteName("a\nb"));
assert.deepEqual(cleanSiteName(" Kuro "), { value: "Kuro" });
const now = new Date("2026-12-03T12:00:00Z");
assert.equal((parseCreatedAt("2024-05-01T10:30", now) as { value: Date }).value.getFullYear(), 2024);
for (const bad of ["1999-12-31T23:59", "2027-01-01T00:00", "nope", "", null]) assert.ok("error" in parseCreatedAt(bad, now));
assert.equal(displayName({ firstName: "Léa", lastName: "Roy", email: "l@x.be" }), "Léa Roy");
assert.equal(displayName({ firstName: "", lastName: "", email: "l@x.be" }), "l@x.be");
```

- [ ] **Step 2 : `npx tsx src/lib/people.test.ts`** : attendu FAIL (module introuvable).
- [ ] **Step 3 : implémenter.**
  - Regex du nom : `/^[\p{L}\p{M}'’.-]+(?: [\p{L}\p{M}'’.-]+)*$/u`, après `normalize("NFC")`, fusion des espaces et `trim`.
  - `parseCreatedAt` lit `YYYY-MM-DDTHH:mm` (heure locale du serveur). Bornes : `>= 2000-01-01` et `<= now`.
  - Messages d'erreur : « Nom invalide (lettres, espaces, apostrophes et tirets, 60 caractères max). », « Nom du site requis (80 caractères max). », « Date invalide (entre 2000 et aujourd’hui). ».
- [ ] **Step 4 : relancer** : attendu PASS.
- [ ] **Step 5 : Commit** (sur accord).

### Task 3 : cœur des propositions (`src/lib/proposals.ts`)

**Files :**
- Modify : `src/app/editor/[siteId]/pages.ts`
- Create : `src/lib/proposals.ts`, `src/lib/proposals.test.ts`
- Test : `src/app/editor/[siteId]/pages.test.ts` (doit rester vert)

**Interfaces :**
- Produces, dans `pages.ts` : `checkPage(siteId: string, slug: string, data: Data): Promise<{ domains: string[] }>`. Il lève les mêmes erreurs qu'aujourd'hui : slug, `unsafeUrl`, site introuvable, structure. `savePage` l'appelle, puis fait l'upsert.
- Produces, dans `proposals.ts` :
  - `type ProposalPages = Record<string, { data: Data; base: string }>`
  - `pageHash(puckData: unknown): string` : `""` si `undefined` / `null`, sinon le sha256 hex de `JSON.stringify`.
  - `proposalMode(siteId: string, role: "ADMIN" | "CLIENT"): Promise<boolean>`
  - `saveProposalPage(siteId: string, slug: string, data: Data, authorId: string): Promise<void>`
  - `loadProposal(siteId: string): Promise<{ status: string; pages: ProposalPages; stale: string[]; authorName: string | null; updatedAt: Date; decidedAt: Date | null } | null>`
  - `acceptProposal(siteId: string): Promise<{ ok: true; domains: string[]; slugs: string[] } | { ok: false; reason: "none" | "stale" }>`
  - `rejectProposal(siteId: string): Promise<boolean>` (false s'il n'y a pas de `PENDING`)
  - `discardProposal(siteId: string): Promise<void>`

- [ ] **Step 1 : tests en échec** (`proposals.test.ts`, base réelle). Fixtures inline comme dans `pages.test.ts` : un CLIENT et un ADMIN (`prisma.user.create`, e-mails `e2e-<uuid>@test.invalid`), un site possédé par le client avec les pages `/` et `/carte` et un domaine. Nettoyage dans un `finally` : `site.deleteMany`, `user.deleteMany`. Les tests :
  - `proposalMode` : `true` pour ADMIN sur un site client ; `false` pour CLIENT, pour un site sans propriétaire, pour un template et pour un propriétaire admin.
  - `admin save leaves Page untouched` : faire un snapshot de `prisma.page.findMany({ where: { siteId } })`, puis `saveProposalPage` sur `/` et `/carte` ; snapshot `deepEqual`. `loadProposal` renvoie `status` `"PENDING"`, les clés `["/", "/carte"]` et `stale` `[]`.
  - `base kept on resave` : sauvegarder `/`, modifier `Page` `/` directement en base, resauvegarder `/` ; `stale` contient `"/"`.
  - Refus : `unsafeUrl` (une prop `href: "javascript:alert(1)"`) et structure modifiée sont rejetés (`assert.rejects`), et aucune ligne `SiteProposal` n'est créée.
- [ ] **Step 2 : lancer** `npx tsx --conditions=react-server --env-file=.env src/lib/proposals.test.ts` : attendu FAIL.
- [ ] **Step 3 : extraire `checkPage` dans `pages.ts`, puis implémenter `pageHash`, `proposalMode`, `saveProposalPage` et `loadProposal`.**
  - `saveProposalPage` lit le `puckData` en ligne pour calculer `base` seulement quand le slug est nouveau dans la proposition.
  - Si la ligne existe mais n'est pas `PENDING`, elle repart de `pages: {}`, avec `status: "PENDING"`, `decidedAt: null` et `createdAt: new Date()`.
- [ ] **Step 4 : relancer `proposals.test.ts` et `pages.test.ts`** : attendu PASS.
- [ ] **Step 5 : tests d'acceptation et de refus en échec** (même fichier) :
  - `accept applies every page` : après acceptation, chaque `Page` est égale au `data` proposé et `published` vaut `true`. Le statut est `"ACCEPTED"` avec un `decidedAt`. Le retour vaut `{ ok: true, domains: [<domaine>], slugs: ["/", "/carte"] }`.
  - `stale accept writes nothing` : nouvelle proposition, puis mise à jour directe de `Page` `/carte` (simule la publication du client). `acceptProposal` renvoie `{ ok: false, reason: "stale" }`. Le snapshot `Page` est identique, le statut reste `"PENDING"`.
  - `new page proposal` : proposer `/nouveau` (absent en ligne, `base` `""`). L'acceptation crée la page. Une seconde proposition sur `/autre` est refusée comme obsolète si `/autre` a été créée en base entre-temps.
  - `reject keeps site intact` : le snapshot est identique, le statut passe à `"REJECTED"`, et un second `rejectProposal` renvoie `false`.
  - `accept without pending` renvoie `{ ok: false, reason: "none" }`.
  - `save after decision restarts` : après un refus, `saveProposalPage("/carte")` donne `pages` avec la clé `["/carte"]` seulement, et `status` `"PENDING"`.
  - `discardProposal` supprime la ligne.
- [ ] **Step 6 : lancer** : attendu FAIL.
- [ ] **Step 7 : implémenter `acceptProposal`, `rejectProposal` et `discardProposal`.**
  - `acceptProposal` dans `prisma.$transaction(async (tx) => …)` :
    1. Verrouiller : ``await tx.$queryRaw`SELECT id FROM "Page" WHERE "siteId" = ${siteId} FOR UPDATE` ``.
    2. Relire la proposition `PENDING`.
    3. Comparer `pageHash` de chaque page. Au premier écart, renvoyer `stale` sans rien écrire.
    4. Appeler `unsafeUrl` sur chaque `data` (défense en profondeur ; la structure a déjà été vérifiée à la sauvegarde, et la base inchangée la garantit).
    5. Upsert de chaque `Page` comme dans `savePage` (`title` = `data.root.props.title || "Home"` à la création), puis mettre le statut à jour.
  - Les domaines sont lus dans la même transaction.
- [ ] **Step 8 : relancer** : attendu PASS (les deux fichiers).
- [ ] **Step 9 : Commit** (sur accord).

### Task 4 : comptes et métadonnées de site (`src/lib/accounts.ts`)

**Files :**
- Create : `src/lib/accounts.ts`, `src/lib/accounts.test.ts`
- Modify : `src/lib/boundaries.test.ts` (liste `server-only` : ajouter `proposals` et `accounts`)

**Interfaces :**
- Consumes : `cleanName`, `cleanSiteName` et `parseCreatedAt` (Task 2), `assignableOwner` (`site-admin.ts`), `credentialsError` et `hashPassword` (`auth.ts`).
- Produces (toutes renvoient `{ error: string } | { ok: true }`, sauf mention contraire) :
  - `createUser(input: { email: string; password: string; firstName: string; lastName: string; role: string })`
  - `updateUser(actorId: string, userId: string, input: { email: string; firstName: string; lastName: string; role: string })`
  - `setSiteOwner(siteId: string, ownerId: string | null)` : `ownerId` `null` délie le site.
  - `updateSiteMeta(siteId: string, input: { name: string; createdAt: string })`
  - `updateProfile(userId: string, input: { firstName: string; lastName: string })`

- [ ] **Step 1 : tests en échec** (base réelle, `MFA_ENCRYPTION_KEY` requis comme `site-admin.test.ts`) :
  - `createUser` :
    - un rôle `"ADMIN"` donne `role` `"ADMIN"`, `mustChangePassword` `true` et `totpEnabledAt` `null` ;
    - le rôle `"ROOT"` renvoie une erreur ;
    - un doublon d'e-mail renvoie `{ error: "Un compte existe déjà avec cette adresse." }` ;
    - un nom invalide renvoie une erreur, et aucun utilisateur n'est créé.
  - `updateUser` :
    - un changement de nom seul garde `sessionVersion` ;
    - un changement de rôle ou d'e-mail incrémente `sessionVersion` de 1 ;
    - une rétrogradation ADMIN → CLIENT met `totpSecretEnc`, `totpEnabledAt`, `totpLastStep` et `mfaBackupCodes` à `null` / `[]` ;
    - `actorId === userId` avec le rôle CLIENT renvoie une erreur ;
    - rétrograder un admin propriétaire d'un template renvoie une erreur ;
    - rétrograder le dernier admin avec `totpEnabledAt` renvoie une erreur. Pour ce cas, compter les admins enrôlés en base et tester avec un admin isolé seulement si le compte vaut 1 ; sinon vérifier la règle via une fonction pure exportée `canDemote(enrolledAdmins: number, isSelf: boolean, ownsTemplate: boolean): string | null`.
  - `owner change drops pending proposal` : créer une proposition `PENDING` (`saveProposalPage`), puis `setSiteOwner` vers un autre client : la ligne `SiteProposal` n'existe plus. Une proposition `REJECTED` est conservée quand le propriétaire change. Un template vers un client renvoie une erreur.
  - `updateSiteMeta` : le nom et la date sont écrits, une date future renvoie une erreur.
  - `updateProfile` : ne change que `firstName` / `lastName` (snapshot des autres colonnes identique).
- [ ] **Step 2 : lancer** `npx tsx --conditions=react-server --env-file=.env src/lib/accounts.test.ts` : attendu FAIL.
- [ ] **Step 3 : implémenter.**
  - `setSiteOwner` : `assignableOwner`, puis une `$transaction` qui fait `site.update` et `siteProposal.deleteMany({ where: { siteId, status: "PENDING" } })`, seulement si `ownerId` change.
  - Les e-mails sont trimés et passés en minuscules. Le `P2002` est intercepté.
- [ ] **Step 4 : relancer**, ainsi que `npx tsx src/lib/boundaries.test.ts` : attendu PASS.
- [ ] **Step 5 : Commit** (sur accord).

### Task 5 : éditeur en mode proposition

**Files :**
- Modify : `src/app/editor/[siteId]/actions.ts`, `src/app/editor/[siteId]/page.tsx`, `src/app/editor/[siteId]/EditorClient.tsx`, `src/lib/catalog.test.ts`

**Interfaces :**
- Consumes : `proposalMode`, `saveProposalPage`, `loadProposal`, `discardProposal` (Task 3) et `displayName` (Task 2).
- Produces :
  - `savePageAction(siteId, slug, data): Promise<{ mode: "published" | "proposed" }>` ;
  - `discardProposalAction(siteId: string): Promise<void>` (ADMIN seulement, sinon `notFound()`) ;
  - la prop `proposal?: { clientName: string; stale: boolean; pending: boolean } | null` d'`EditorClient`, plus `clientNotice?: boolean` pour le client (proposition `PENDING` sur son site).

- [ ] **Step 1 : test en échec dans `catalog.test.ts`.** Remplacer le garde de l'éditeur par la regex `/^(const \{ session \} = )?await requireSiteAccess\(siteId\);$/`. Ajouter :
  - `src/app/dashboard/sites/[siteId]/proposition/actions.ts` avec le même garde ;
  - `src/app/dashboard/profil/actions.ts` avec `"const session = await requireUser();"`.
- [ ] **Step 2 : `npx tsx src/lib/catalog.test.ts`** : attendu FAIL (fichiers absents).
- [ ] **Step 3 : implémenter `actions.ts`.**
  - `savePageAction` : `const { session } = await requireSiteAccess(siteId);`
    - si `proposalMode(siteId, session.role)` : `saveProposalPage(siteId, slug, data, session.uid)`, puis `revalidatePath`. Aucun `updateTag`. Renvoyer `{ mode: "proposed" }` ;
    - sinon, le chemin actuel. Renvoyer `{ mode: "published" }`.
  - `discardProposalAction` : `const { session } = await requireSiteAccess(siteId);`, puis `notFound()` si `session.role !== "ADMIN"`.
  - Créer les deux fichiers d'actions de Task 6 et Task 7 avec leurs gardes, pour que le test passe.
- [ ] **Step 4 : implémenter `page.tsx`.**
  - En mode proposition, `stored` = `proposal.pages[slug].data` quand `proposal.status === "PENDING"` et que la page y est. Sinon, la version en ligne.
  - `proposal.stale` = `proposal.stale.includes(slug)`.
  - `clientName` = `displayName(owner)`. Le propriétaire est lu par `prisma.site.findUnique({ select: { owner: { select: { firstName, lastName, email } } } })`.
- [ ] **Step 5 : implémenter `EditorClient.tsx`.**
  - Avec `proposal`, le bouton de `Publish` affiche « Proposer », le statut « Proposition enregistrée » remplace « Page publiée », et la ligne `role="status"` dit « Proposition obsolète : le client a publié depuis » quand `stale`.
  - Le badge `microPill` « Proposition pour {clientName} » et « Abandonner la proposition » (`pillOutline` + `Modal` de confirmation, puis `location.reload()`) sont dans la barre de page.
  - Le client avec `clientNotice` voit la ligne « Une proposition de modification attend votre décision » et un `<a>` vers `/dashboard/sites/<id>/proposition`.
  - Ne pas faire remonter `dirty` (règle `editor-permissions.md`).
- [ ] **Step 6 : relancer `catalog.test.ts`, `slug.test.ts`, `pages.test.ts`, `npx tsc --noEmit`** : attendu PASS.
- [ ] **Step 7 : vérification navigateur (MCP playwright, :3100).**
  - Un admin modifie un titre sur le site d'un client puis clique « Proposer » : le statut affiche « Proposition enregistrée », et le domaine public (proxy) sert encore l'ancien titre.
  - Recharger l'éditeur : la version proposée s'affiche.
- [ ] **Step 8 : Commit** (sur accord).

### Task 6 : décision du client (comparaison, accepter, refuser)

**Files :**
- Create : `src/app/dashboard/sites/[siteId]/proposition/page.tsx`, `actions.ts`, `ProposalDecision.tsx`
- Modify : `src/app/dashboard/sites/[siteId]/apercu/page.tsx`, `src/components/app/SitePreview.tsx`, `src/components/app/AppShell.tsx` (lien de site « Proposition », affiché seulement avec `site.proposal: true`), `src/app/dashboard/page.tsx` (badge)

**Interfaces :**
- Consumes : `loadProposal`, `acceptProposal`, `rejectProposal` (Task 3).
- Produces :
  - `acceptProposalAction(siteId: string): Promise<{ error: string | null }>` et `rejectProposalAction(siteId: string): Promise<void>` ;
  - `SitePreview` prend la prop `src?: string`, par défaut `/dashboard/sites/<id>/apercu` ;
  - l'aperçu accepte `?slug=<editorSlug>&version=proposition`.

- [ ] **Step 1 : implémenter `actions.ts`.**
  - `acceptProposalAction` : `await requireSiteAccess(siteId);`, puis `acceptProposal`.
    - Si `ok` : `updateTag(sitePageTag(d, s))` pour chaque domaine × slug, `revalidatePath("/dashboard")` et `revalidatePath(`/editor/${siteId}`)`.
    - Si `stale` : `{ error: "Vous avez publié depuis cette proposition : elle ne peut plus être appliquée" }`.
    - Si `none` : `{ error: "Aucune proposition en attente." }`.
  - `rejectProposalAction` : même garde, `rejectProposal`, puis `revalidatePath`.
- [ ] **Step 2 : implémenter l'aperçu.**
  - Avec `version=proposition`, il rend `loadProposal(siteId)?.pages[slug]?.data` si le statut est `PENDING`, sinon `null`. Sinon, il rend la `Page` du slug.
  - `requireSiteAccess` reste en première ligne.
- [ ] **Step 3 : implémenter `page.tsx`.**
  - `requireSiteAccess` ; `notFound()` s'il n'y a ni proposition ni décision.
  - Onglets par slug (`segments`, `aria-current`, `?slug=`), deux `SitePreview` (« Version actuelle » / « Version proposée ») côte à côte à partir de `md`.
  - `ProposalDecision` (client) : « Accepter et publier » (`pillAccent`) et « Refuser » (`pillOutline`), chacun avec `Modal` de confirmation. Accepter est masqué si la page est obsolète, et le message d'obsolescence est alors affiché.
  - Après décision, afficher « Proposition acceptée le … » ou « Proposition refusée le … ».
- [ ] **Step 4 : implémenter le dashboard.**
  - La carte d'un site avec `proposal.status === "PENDING"` affiche `Badge` « Proposition en attente » et un lien.
  - Lire `proposal: { select: { status: true } }` dans la requête existante.
- [ ] **Step 5 : `npx tsc --noEmit && npm run lint`**, puis vérification au navigateur à 320, 375 et 1440 px :
  - un refus laisse le site public inchangé ;
  - une acceptation met le site public à jour sur le domaine (cache invalidé).
- [ ] **Step 6 : Commit** (sur accord).

### Task 7 : profil client

**Files :**
- Create : `src/app/dashboard/profil/page.tsx`, `actions.ts`, `ProfileForm.tsx`
- Modify : `src/components/app/AppShell.tsx`, `src/app/dashboard/page.tsx`

**Interfaces :**
- Consumes : `updateProfile` (Task 4).
- Produces :
  - `profileAction(_: { error: string | null; ok?: string }, form: FormData)` : `const session = await requireUser();`, puis `updateProfile(session.uid, { firstName, lastName })`. Aucun id lu depuis le formulaire. Ensuite `revalidatePath("/dashboard", "layout")`.
  - Prop `AppShell` `userName?: string`.

- [ ] **Step 1 : implémenter la page.**
  - `requireUser()`.
  - Champs « Prénom », « Nom » et l'e-mail en lecture seule. Message de succès : « Profil mis à jour. »
  - Dock CLIENT : ajouter `{ href: "/dashboard/profil", label: "profil", icon: <UserRound /> }` après « mes sites ».
- [ ] **Step 2 : sur `/dashboard`, l'intro devient « Bonjour {firstName}. … »** quand `firstName` n'est pas vide.
- [ ] **Step 3 : `npx tsc --noEmit && npm run lint`**, puis vérification au navigateur : modifier le prénom, et le dashboard l'affiche immédiatement.
- [ ] **Step 4 : Commit** (sur accord).

### Task 8 : board admin (liste et fiche)

**Files :**
- Modify : `src/app/admin/clients/page.tsx`, `actions.ts`, `ClientsForms.tsx`, `src/lib/catalog.ts`, `src/lib/catalog.test.ts`
- Create : `src/app/admin/clients/[userId]/page.tsx`, `src/app/admin/clients/[userId]/UserForms.tsx`

**Interfaces :**
- Consumes : `createUser`, `updateUser`, `setSiteOwner`, `updateSiteMeta` (Task 4), `loadProposal` (Task 3), `SitePreview`.
- Produces :
  - `matchesText(haystack: string[], q: string): boolean` dans `catalog.ts`, que `filterSites` réutilise ;
  - les actions `createUserAction(state, form)` (qui remplace `createClientAction`), `updateUserAction(userId, state, form)`, `assignSiteOwnerAction(siteId, ownerId)` (qui délègue à `setSiteOwner`) et `updateSiteMetaAction(siteId, state, form)`. Toutes commencent par `await requireAdmin();`.

- [ ] **Step 1 : test en échec dans `catalog.test.ts`** :
  - `matchesText(["Léa Roy", "lea@x.be"], "LEA")` vaut `true` ;
  - `matchesText(["Léa Roy"], "roy lea")` vaut `false` (sous-chaîne, comme `filterSites`) ;
  - une requête vide vaut `true`.
- [ ] **Step 2 : lancer** : attendu FAIL. Puis extraire `matchesText` : attendu PASS, avec les tests `filterSites` existants verts.
- [ ] **Step 3 : implémenter la liste.**
  - Formulaire de création : e-mail, mot de passe temporaire, prénom, nom, rôle.
  - Recherche et filtre de rôle (« Tous » / « Clients » / « Admins ») côté client avec `matchesText`.
  - Table : nom (lien vers la fiche), e-mail, rôle, statut, nombre de sites. Elle s'empile sous `md`.
  - Retirer la table d'attribution.
- [ ] **Step 4 : implémenter la fiche** (`requireAdmin`, `notFound()` si l'utilisateur est absent). Sections Identité, Sites liés et Lier un site, selon la spec.
  - Un `<a href="/editor/<id>">` par site.
  - Le statut de proposition vient de `loadProposal`.
  - Le select « Lier un site » liste les sites non templates dont `ownerId !== userId`.
  - Le formulaire de site a un champ `datetime-local` prérempli (heure locale).
- [ ] **Step 5 : `npx tsc --noEmit && npm run lint && npx tsx src/lib/catalog.test.ts`**, puis vérification au navigateur à 320, 375 et 1440 px :
  - créer un client ;
  - ouvrir sa fiche ;
  - lier un site ;
  - renommer le site et changer sa date ;
  - promouvoir en admin : la prochaine connexion passe par `/mfa/setup`.
- [ ] **Step 6 : Commit** (sur accord).

### Task 9 : E2E

**Files :**
- Create : `e2e/proposals.e2e.ts`
- Modify : `e2e/dashboards.e2e.ts`, `e2e/security.e2e.ts`

- [ ] **Step 1 : écrire `e2e/proposals.e2e.ts`.** Même structure que `editor-pages.e2e.ts` : `enrolledAdmin()`, un client `e2e-<run>`, un site cloné avec un domaine `e2e-<run>.test` servi via l'en-tête `Host`, nettoyage dans un `finally`. Le parcours :
  1. L'admin modifie `/` et `/carte`, puis « Proposer » ; la page publique (fetch avec `Host`) est inchangée.
  2. Le client voit le badge « Proposition en attente », ouvre la comparaison avec deux aperçus, puis « Refuser » : la page publique est inchangée et l'état vaut `REJECTED`.
  3. L'admin repropose, le client clique « Accepter et publier » : la page publique affiche le nouveau titre.
  4. L'admin repropose, le client publie lui-même `/` : la comparaison affiche le message d'obsolescence, et « Accepter et publier » est absent.
  5. Les étapes 2 et 3 sont rejouées à 320, 375 et 1440 px (pas de défilement horizontal, pas d'erreur console).
- [ ] **Step 2 : ajouter à `dashboards.e2e.ts`** les URLs `/admin/clients/<id>`, `/dashboard/profil` et `/dashboard/sites/<id>/proposition`.
- [ ] **Step 3 : ajouter à `security.e2e.ts`** :
  - le client B appelle `acceptProposalAction` / `rejectProposalAction` sur le site du client A (requête d'action forgée, comme le test `siteId` existant) : 404, et la ligne est inchangée ;
  - `GET /dashboard/sites/<A>/proposition` et `.../apercu?version=proposition` par B : 404 ;
  - un admin forge `savePageAction` sur un site client : les `Page` sont identiques et une proposition est écrite ;
  - un client appelle `updateUserAction` : redirection vers `/dashboard`, rien d'écrit ;
  - `profileAction` avec un champ `userId` étranger ne modifie que la session courante ;
  - une proposition avec `href: "javascript:…"` est refusée.
- [ ] **Step 4 : lancer les trois suites** (app sur :3100, `--conditions=react-server --env-file=.env`) : attendu, sortie verte de chacune.
- [ ] **Step 5 : Commit** (sur accord).

### Task 10 : documentation

**Files :** `.claude/rules/auth-and-landing.md`, `.claude/rules/architecture.md`, `.claude/rules/editor-permissions.md`, `.claude/rules/admin-catalog.md`, `CLAUDE.md`

- [ ] **Step 1 :** reporter la section « Documentation à mettre à jour » de la spec :
  - la table « Account Creation Paths » gagne la ligne admin du board ;
  - dans `architecture.md`, « 8 tables » devient « 9 tables » et la mention de `scripts/db-lockdown.ts` est ajoutée ;
  - les commandes de test `people`, `proposals`, `accounts` et `proposals.e2e` sont ajoutées dans `CLAUDE.md`.
- [ ] **Step 2 : Commit** (sur accord).

### Task 11 : vérification finale (`superpowers:verification-before-completion`)

- [ ] **Step 1 :** la suite complète de `CLAUDE.md`, plus `people`, `proposals` et `accounts`. Attendu : tout vert.
- [ ] **Step 2 :** `npx tsc --noEmit && npm run lint`. Attendu : aucune erreur.
- [ ] **Step 3 :** `npm run security`. Attendu : sortie 0. Chaque constat est trié vrai ou faux positif, avec `file:line`.
- [ ] **Step 4 :** `npx tsx --env-file=.env scripts/db-lockdown.ts --check`. Attendu : `OK: 9 tables, RLS on, 0 grants anon/authenticated`.
- [ ] **Step 5 :** les E2E `dashboards`, `editor-pages`, `security`, `responsive`, `proposals` et `catalog`, plus `npx tsx e2e/looks.e2e.tsx`, app sur :3100. Puis `security.e2e.ts` sur un build de production (`npm run build`, `npx next start -p 3199`, `E2E_BASE=http://localhost:3199`).
- [ ] **Step 6 :** rappeler à l'utilisateur de lancer `/graphify` puis `/clear`. Aucun commit ni push sans son accord.
