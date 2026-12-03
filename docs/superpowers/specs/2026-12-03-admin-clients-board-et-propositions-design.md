# Board admin clients, profil client et propositions de modification — design

Date : 2026-12-03 · Branche : `feat/admin-clients-board-et-propositions` (depuis `feat/editeur-medias-boutons-polices`).

## Intention

1. L'admin gère les comptes (clients et admins) depuis un vrai board : liste recherchable, fiche détaillée, sites liés avec aperçu, métadonnées des sites.
2. Le client voit et modifie son prénom et son nom.
3. Un admin qui retouche le site d'un client ne touche jamais au site en ligne : il prépare une **proposition** que le client accepte ou refuse.

## Objectifs / non-objectifs / anti-objectifs

- Objectifs : les trois points ci-dessus, avec les mêmes gardes (`requireAdmin` + TOTP, `requireSiteAccess`) et les mêmes validations (`sameStructure`, `unsafeUrl`) que l'éditeur actuel.
- Non-objectifs : lien d'invitation par e-mail (pas de fournisseur mail), historique complet des propositions, acceptation page par page, diff visuel bloc à bloc, Zod.
- Anti-objectifs (échec même si « ça marche ») :
  - une proposition qui modifie `Page.puckData` ou le cache public avant l'acceptation ;
  - une acceptation qui écrase une publication faite par le client après la création de la proposition ;
  - un client qui voit ou décide sur la proposition d'un autre site ;
  - une table créée par `db push` qui reste lisible par `anon`/`authenticated`.

## Contraintes trouvées dans le code

- `Page` n'a qu'un `puckData` : « Publier » (`savePage`) écrase la version en ligne, puis `updateTag(sitePageTag(domain, slug))`. Le seul brouillon client est le `sessionStorage` de son onglet (`draft:<siteId>:<slug>`), restauré seulement si la version stockée n'a pas changé.
- La structure est verrouillée pour tous les rôles : une proposition ne change que du contenu.
- `User` n'a ni prénom ni nom. Aucune page n'affiche de nom.
- `/admin/clients` = un formulaire de création, une table des comptes clients et une table d'attribution des sites. Pas de fiche.
- Règle actuelle « ADMIN créé seulement par le seed » (`auth-and-landing.md`) : elle change (décision validée, voir plus bas).

## Approches considérées (stockage de la proposition)

| Approche | Pour | Contre |
|---|---|---|
| **A. Table `SiteProposal`, une ligne par site, pages en JSON (`{ [slug]: { data, base } }`)** — retenue | Une proposition multi-pages = une ligne ; aucun impact sur `Page` ni sur le rendu public ; « une seule en attente par site » garanti par `siteId @unique` | Les données de page vivent hors de `Page` jusqu'à l'acceptation |
| B. Colonne `Page.proposedData` + `Page.proposedBase` | Pas de nouvelle table | Toucher la table lue par le rendu public ; l'état « une proposition » est éparpillé sur N lignes ; refus = N écritures |
| C. Cloner le site en site « brouillon » (comme `cloneSite`) | Réutilise le clonage | Domaines, médias, lignage, catalogue pollués ; acceptation = copie inverse fragile |

A est retenue : c'est la seule qui laisse `Page` strictement intacte jusqu'à l'acceptation.

## Modèle de données (`prisma/schema.prisma`)

```prisma
model User {
  // + 
  firstName String @default("")
  lastName  String @default("")
}

model Site {
  // +
  proposal SiteProposal?
}

// Admin edits of a client-owned site, applied to Page only when the client accepts.
model SiteProposal {
  id        String    @id @default(cuid())
  siteId    String    @unique
  site      Site      @relation(fields: [siteId], references: [id], onDelete: Cascade)
  authorId  String?   // admin who wrote it
  author    User?     @relation("ProposalAuthor", fields: [authorId], references: [id], onDelete: SetNull)
  pages     Json      // { "<slug>": { data: Puck Data, base: sha256 of the live puckData when the page entered the proposal, "" = no page } }
  status    String    @default("PENDING") // PENDING | ACCEPTED | REJECTED
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  decidedAt DateTime?
}
```

- `""` par défaut pour les noms : les lignes existantes restent valides sans migration de données.
- La ligne reste après la décision (statut + `decidedAt`) pour le suivi admin. La prochaine sauvegarde de l'admin la remet à `PENDING`, avec des pages vides puis la page sauvegardée.
- « Obsolète » n'est pas stocké : c'est calculé (`isStale`) en comparant chaque `base` au hash du `puckData` actuel. Pas d'état à resynchroniser.
- Après `npx prisma db push`, rejouer le verrouillage (`architecture.md`) sur **toutes** les tables `public` (`SiteProposal` incluse), puis vérifier `pg_class.relrowsecurity = true` et 0 ligne `anon`/`authenticated` dans `information_schema.role_table_grants`. La règle `architecture.md` passe de « 8 tables » à « 9 tables ».

## Qui passe par une proposition

`proposalMode(site, session)` = `session.role === "ADMIN"` **et** `site.owner?.role === "CLIENT"`. Sinon (site sans propriétaire, template, propriétaire admin, ou client sur son propre site) : publication directe comme aujourd'hui.

La décision est prise **côté serveur** dans `savePageAction`. Le client du navigateur ne choisit jamais le mode : un admin qui forge un appel ne peut pas publier directement sur le site d'un client.

## Logique serveur (`src/lib/proposals.ts`, `import "server-only"`)

- `pageHash(puckData | undefined)` : `sha256(JSON.stringify(puckData))`, `""` si la page n'existe pas. Stable : Postgres `jsonb` renvoie les clés dans un ordre canonique.
- `saveProposalPage(siteId, slug, data, authorId)` : mêmes contrôles que `savePage`, extraits en un `checkPage(siteId, slug, data)` partagé (slug canonique, `content` tableau, `unsafeUrl`, `sameStructure` contre la page **en ligne**). Puis upsert de la ligne :
  - si le statut n'est pas `PENDING`, on repart de `pages = {}` ;
  - la `base` d'une page déjà présente est **conservée** : une resauvegarde ne doit pas masquer un conflit ;
  - aucune écriture dans `Page`, aucun `updateTag`.
- `loadProposal(siteId)` : `{ status, pages, stale: string[] (slugs), author, updatedAt, decidedAt } | null`.
- `acceptProposal(siteId)` : dans une `$transaction` :
  1. Verrouiller les lignes `Page` du site (`SELECT … FOR UPDATE`, `$queryRaw` balisé). Une publication client concurrente attend donc la fin.
  2. Vérifier `status === "PENDING"`, puis chaque `base` contre le hash actuel. Au moindre écart : rien n'est écrit, et la réponse est `{ ok: false, reason: "stale" }`.
  3. Revalider chaque page avec `checkPage`.
  4. Upsert de chaque `Page` (`published: true`), puis `status = ACCEPTED, decidedAt = now()`.
  5. Renvoyer les domaines et les slugs. L'action appelle `updateTag(sitePageTag(domain, slug))` pour chaque couple, plus `revalidatePath`.
- `rejectProposal(siteId)` : `PENDING` → `REJECTED`, `decidedAt`. Aucune autre écriture.
- `discardProposal(siteId)` (admin) : supprime la ligne, pour repartir d'une proposition obsolète.
- `savePage` existant : inchangé pour le mode direct, mais il passe par `checkPage`.
- Changement de propriétaire : `assignSiteOwnerAction`, le formulaire « Lier un site » et « Délier » suppriment la proposition `PENDING` du site, dans la même transaction que la mise à jour de `ownerId`, si le propriétaire change. Un nouveau client ne voit jamais une proposition faite pour un autre. Les propositions déjà décidées restent pour le suivi.

## Éditeur (`/editor/[siteId]`)

- `page.tsx` calcule `proposalMode`. Dans ce mode, il charge pour la page ouverte la version proposée si elle existe, sinon la version en ligne. Il passe `proposal: { clientName, stale: boolean } | null` à `EditorClient`.
- Barre de page en mode proposition :
  - un badge « Proposition pour <Prénom Nom ou e-mail> » ;
  - le bouton « Publier » devient « Proposer » ;
  - un bouton « Abandonner la proposition » (confirmation via `Modal`).
- Les textes de statut gardent une seule correspondance chacun : « Proposition enregistrée » et « Proposition obsolète : le client a publié depuis ». Les textes existants ne changent pas pour le mode direct.
- Le brouillon `sessionStorage` et `beforeunload` restent identiques. La clé reste `draft:<siteId>:<slug>`. Elle est par onglet et par navigateur : celle de l'admin n'est jamais celle du client.
- Côté client, s'il y a une proposition `PENDING` sur le site, l'éditeur affiche une ligne « Une proposition de modification attend votre décision », avec un lien vers la page de proposition. Le client peut toujours publier. Sa proposition devient alors obsolète, ce qui est le comportement voulu.

## Espace client

- `/dashboard` : la carte d'un site avec une proposition `PENDING` porte un `Badge` « Proposition en attente » et un lien.
- `/dashboard/sites/[siteId]/proposition` (`requireSiteAccess`, lien ajouté dans la rangée du site d'`AppShell`) :
  - un onglet par page proposée (`segments`), avec deux aperçus côte à côte, empilés sous `md` : « Version actuelle » et « Version proposée » ;
  - `SitePreview` gagne une prop `src` optionnelle ; `/dashboard/sites/[siteId]/apercu` accepte `?slug=` (via `editorSlug`) et `?version=proposition` ;
  - les boutons « Accepter et publier » (`pillAccent`) et « Refuser » (`pillOutline`), chacun confirmé par `Modal` ;
  - si la proposition est obsolète : le message « Vous avez publié depuis cette proposition : elle ne peut plus être appliquée », seul « Refuser » reste disponible.
  - Après une décision, la page affiche le résultat et le statut, et la carte du dashboard n'a plus de badge.
- `/dashboard/profil` (item de dock « profil », icône `UserRound`) : prénom et nom, `profileAction` (`requireUser()` en première ligne, met à jour l'utilisateur de la session uniquement, jamais un id reçu du formulaire). `AppShell` reçoit un `userName` facultatif et l'affiche dans l'intro du dashboard (« Bonjour Prénom »). La mise à jour est immédiate via `revalidatePath("/dashboard", "layout")`.

## Board admin

- `/admin/clients` (liste) :
  - le formulaire de création gagne les champs prénom, nom et rôle (`CLIENT` / `ADMIN`) ;
  - la liste porte sur **tous** les comptes. Recherche par nom ou e-mail (insensible à la casse et aux accents, même logique que `filterSites` : extraire un `matchesText` partagé dans `src/lib/catalog.ts`) et filtres de rôle (`segments`) ;
  - chaque ligne est un lien vers la fiche ;
  - la table « Attribution des sites » est retirée : l'attribution passe dans la fiche.
- `/admin/clients/[userId]` (fiche, `requireAdmin`, 404 si l'id est inconnu) :
  - **Identité** : prénom, nom, e-mail, rôle (modifiables), créé et mis à jour le, statut du compte (« Mot de passe temporaire » / « Actif »), MFA (« Activée le … » / « Non enrôlée », admins seulement) ;
  - **Sites liés** : une carte par site avec `SitePreview`, le nom, les domaines (ou « Aucun domaine »), « N pages publiées sur M », le statut de proposition (« En attente » / « Obsolète » / « Acceptée le … » / « Refusée le … »), et les liens Modifier (éditeur) et Délier ;
  - **Formulaire de site** : nom et date de création (`datetime-local`) ;
  - **Lier un site** : un select des sites non liés qui ne sont pas des templates (un template ne prend qu'un admin comme propriétaire, via `assignableOwner`).
- Actions (`src/app/admin/clients/actions.ts`, `await requireAdmin()` en première ligne, contrôlé par `catalog.test.ts`) : `createUserAction`, qui remplace `createClientAction` et accepte le rôle ; `updateUserAction` ; `assignSiteOwnerAction` (existante) ; `updateSiteMetaAction`.
- Logique dans `src/lib/accounts.ts` (`server-only`), testée en base réelle :
  - le changement de rôle ou d'e-mail incrémente `sessionVersion` (les sessions actives tombent) ;
  - une promotion en admin donne un compte sans `totpEnabledAt`, donc enrôlement TOTP forcé à la prochaine connexion (flux existant) ;
  - une rétrogradation en client efface les colonnes MFA ;
  - un admin ne peut pas se rétrograder lui-même ;
  - le dernier admin enrôlé ne peut pas être rétrogradé ;
  - un admin propriétaire de templates ne peut pas être rétrogradé (« Réattribuez d'abord ses modèles ») ;
  - e-mail en double (`P2002`) → « Un compte existe déjà avec cette adresse ».

## Validation (manuelle, sans Zod, `src/lib/people.ts` sans dépendance serveur)

- `cleanName(raw)` : NFC, espaces fusionnés, trim, 0 à 60 caractères, lettres Unicode, espaces, `'`, `’`, `-` et `.` seulement. Sinon une erreur en français. Vide autorisé (comptes existants).
- `parseCreatedAt(raw)` : une valeur `datetime-local` valide, entre le 2000-01-01 et maintenant. Sinon une erreur.
- Nom de site : trim, 1 à 80 caractères, sans caractère de contrôle.
- Rôle : `"ADMIN" | "CLIENT"` exactement. E-mail : `credentialsError` existant.
- CSRF / Origin : les Server Actions passent par le contrôle Origin/Host intégré à Next. Aucune nouvelle route `/api` (si une est ajoutée, elle reprend `sameOrigin` de `media-store.ts`).

## Documentation à mettre à jour

- `auth-and-landing.md` : chemins de création de comptes (admin créé ou promu depuis le board, TOTP obligatoire, règles de rétrogradation).
- `architecture.md` : modèle `SiteProposal`, champs de nom, routage du mode proposition, 9 tables verrouillées.
- `editor-permissions.md` : mode proposition dans la barre de page et ses textes de statut.
- `admin-catalog.md` : fiche client et fin de la table d'attribution.
- `CLAUDE.md` : nouvelles commandes de test.

## Tests (écrits avant le code)

- `src/lib/people.test.ts` : `cleanName` et `parseCreatedAt` (cas limites, injections, caractères de contrôle).
- `src/lib/proposals.test.ts` (base réelle) :
  - la sauvegarde admin ne change ni `Page` ni le cache (snapshot de la ligne avant/après) ;
  - le multi-pages ;
  - la base conservée à la resauvegarde ;
  - `unsafeUrl` et la structure refusés ;
  - accepter applique toutes les pages en `published` ;
  - accepter une proposition obsolète n'écrit rien ;
  - refuser laisse `Page` intacte ;
  - une décision sur un site sans proposition ou déjà décidée est refusée ;
  - une sauvegarde après une décision repart à vide ;
  - `proposalMode` par cas de propriétaire.
- `src/lib/accounts.test.ts` (base réelle, `MFA_ENCRYPTION_KEY`) :
  - la création avec rôle ;
  - la mise à jour de l'identité ;
  - `sessionVersion` incrémenté ;
  - les garde-fous de rétrogradation ;
  - le doublon d'e-mail ;
  - la date et le nom du site ;
  - la liaison et la déliaison (template refusé).
- `pages.test.ts` : `savePage` mode direct inchangé après extraction de `checkPage`.
- `catalog.test.ts` : le garde en première ligne pour `src/app/dashboard/profil/actions.ts` et `src/app/dashboard/sites/[siteId]/proposition/actions.ts` (`requireSiteAccess`), ainsi que pour `src/app/editor/[siteId]/actions.ts` (nouvelles actions).
- `boundaries.test.ts` : `proposals.ts` et `accounts.ts` dans la liste `server-only`.
- E2E :
  - `e2e/proposals.e2e.ts` (nouveau) : l'admin propose sur deux pages ; le site public est inchangé ; le client voit le badge et compare ; refus → site inchangé ; nouvelle proposition → accepter → site public mis à jour ; un client publie, puis la proposition obsolète ne peut pas être acceptée ; à 320, 375 et 1440 px.
  - `dashboards.e2e.ts` : ajout de la fiche admin et du profil.
  - `security.e2e.ts` : un client B accepte ou refuse la proposition du site A → 404 ; un admin forge un `savePageAction` sur un site client → aucune écriture dans `Page` ; un client appelle les actions admin → redirection ; `profileAction` n'accepte pas d'id cible.

## Laissé au constructeur

- Le découpage exact des composants client, les icônes et la mise en page fine, en suivant `pills.ts` et la checklist `AppShell`.
- Le libellé exact des messages d'erreur (en français, ton existant).
