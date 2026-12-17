# Prompt maître : sécurité et isolation multi-tenant avant mise en ligne

<task>
Ferme les quatre chantiers ci-dessous avant le premier déploiement. Pour chacun : **prouve** l'état actuel (code + test), **corrige** seulement les vrais trous, puis **verrouille** la correction par un test et une règle.
1. Isolation des données par site (anti-IDOR).
2. Anti-spam et limitation de débit sur les formulaires publics.
3. Validation des entrées, XSS et redirections ouvertes.
4. En-têtes HTTP, TLS de la base et pooler de connexions.

Ici le « tenant » est le **site** (`siteId`) : il est résolu par le host côté public (`CustomDomain` **vérifié**) et par la session côté tableau de bord (`requireSiteAccess`). Il n'y a pas de colonne `tenantId` : n'en ajoute pas.

État final attendu : un rapport par chantier (✅ déjà couvert / 🔧 corrigé / ⚠️ risque accepté), chaque ligne avec `fichier:ligne` et le test qui le prouve. `npm run verify`, `npm run security` et `e2e/security.e2e.ts` passent.
</task>

<context>
Une grande partie existe déjà. **Lis avant d'écrire**, et ne remplace pas ce qui marche (pas d'Upstash : le rate-limit Postgres existe ; pas de nouvelle dépendance sans raison écrite).

Règles (sources de vérité, à mettre à jour plutôt que de créer des docs) :
- `.claude/rules/security-hardening.md` : checklist par changement, scanners, triage des faux positifs, risques acceptés.
- `.claude/rules/architecture.md` : `canAccessSite`, `requireSiteAccess`, `hidesSite`, verrouillage PostgREST (`scripts/db-lockdown.ts`).
- `.claude/rules/routing-and-domains.md` : proxy, `isValidHost`, preuve TXT des domaines (`src/lib/domain-verify.ts`).
- `.claude/rules/demo-and-contact.md` : `submitContact`, honeypot, seaux de débit.
- `.claude/rules/editor-permissions.md` : `unsafeUrl`, porte de structure `sameStructure`.
- `.claude/rules/auth-and-landing.md` : sessions, MFA, `next=` à la connexion.

Ce qui existe (à vérifier, pas à refaire) :
- Isolation : `requireSiteAccess` en tête de chaque action (semgrep `server-action-guard-first` + `catalog.test.ts`), `hidesSite` dans le proxy, tests d'isolation dans `e2e/security.e2e.ts` (étape « B gets 404 on A's… », « save requests retargeted… »). RLS : seul le verrouillage PostgREST (anon/authenticated). Pas de RLS par site : l'app se connecte en `postgres` (BYPASSRLS), c'est un risque accepté listé.
- Débit : table `RateLimit` (`src/lib/rate-limit.ts` : `contactChecks`, `loginChecks`, `signupChecks`, `mfaChecks`, `mediaChecks`), honeypot `isBot` (`src/lib/contact.ts`). Aucun e-mail n'est encore envoyé.
- Entrées : `parseContact` (`src/lib/contact.ts`), `unsafeUrl` + `validateSlotTree` (`src/app/editor/[siteId]/slug.ts`, `src/lib/slot-tree.ts`), `fetchHtml` anti-SSRF (`src/lib/scraper.ts`), semgrep interdit `dangerouslySetInnerHTML` et `$queryRawUnsafe`.
- En-têtes : `next.config.ts` (CSP, HSTS, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy), testés par `src/lib/security-headers.test.ts`.
- Base : `DATABASE_URL` via le pooler Supabase `:6543?pgbouncer=true`, `DIRECT_URL` `:5432` pour Prisma CLI (`.env.example`, `prisma.config.ts`, `src/lib/prisma.ts`).

Interdits : lire `.env` (utilise `--env-file=.env` ou `.env.example`), `nosemgrep` nu, `npm audit fix --force`, allowlister du code applicatif.
</context>

<execution>
Phase 0 : carte
- `grep` dans `graphify-out/GRAPH_REPORT.md` les zones « Access Control Helpers », « Session Auth Core », « Contact Messages Pipeline », « Security Headers » ; ne lis pas le fichier en entier.
- Lance `npm run verify` et `npm run security` une première fois : c'est la ligne de base. Note tout échec existant avant de toucher au code.

Phase 1 : isolation par site (anti-IDOR)
- Inventaire **exhaustif** : chaque appel `prisma.*` de `src/app/**` et `src/lib/**` (hors `generated`). Pour chacun : d'où vient `siteId` / `userId` (session, host vérifié, paramètre d'URL) et quel garde le précède. Tableau dans le rapport.
- Cherche en particulier : une écriture `where: { id }` sans `siteId` sur un modèle enfant (`Page`, `CustomDomain`, `ContactMessage`, `Media`, `SiteProposal`) ; un `siteId` lu dans le corps de la requête ; une route `/api/*` qui fait confiance au proxy ; un `"use cache"` dont la clé ne contient pas le site.
- Corrige à la racine (garde partagé, `where` composé `{ id, siteId }`), jamais par un `if` local copié.
- Tests : étends `e2e/security.e2e.ts` (deux clients A et B) pour **chaque** action et route trouvées, avec un id de A rejoué par B : réponse 404 ou refus, et **rien d'écrit** (compare les lignes avant/après comme les étapes existantes). Ajoute une règle semgrep si un motif fautif est généralisable (cas `ruleid:` / `ok:` dans `.semgrep/rules.tsx`).
- RLS par site : **ne l'active pas d'office**. Présente le choix (rôle Postgres dédié sans BYPASSRLS + `SET app.site_id` par transaction, coût sur le pooler en mode transaction) avec une recommandation, et attends ma décision. En attendant, vérifie `npx tsx --env-file=.env scripts/db-lockdown.ts --check`.

Phase 2 : formulaires publics, spam et débit
- Vérifie `clientIp` : il prend le **premier** `X-Forwarded-For`, que le client peut forger si l'hébergeur ne réécrit pas l'en-tête. Fixe la règle selon l'hébergeur visé (dernier saut de confiance, ou en-tête propre à la plateforme) et teste-la dans `rate-limit.test.ts`.
- Vérifie que chaque formulaire public passe par `allow(...)` **avant** toute écriture ou tout effet de bord : contact, login, signup, MFA, upload.
- Turnstile : propose-le (clé de site publique, vérification serveur obligatoire, CSP à adapter : `script-src`/`frame-src challenges.cloudflare.com`) mais n'ajoute la dépendance qu'après mon accord. Le honeypot reste.
- Prépare le terrain des futurs e-mails de notification : un plafond d'envoi par site et par jour, séparé du stockage des messages, pour qu'un bot ne puisse pas épuiser le quota ni griller la réputation du domaine d'envoi. Test : au-delà du plafond, le message est stocké mais aucun envoi n'est déclenché.

Phase 3 : entrées, XSS, redirections ouvertes
- Liens configurables par le restaurateur (boutons, réservation Zenchef / TheFork / Google, navbar, footer, images) : passe `unsafeUrl` d'une **liste noire** (`javascript:`, `vbscript:`, `data:` hors image) à une **liste blanche** : `https:`, `mailto:`, `tel:`, chemins du site (`/…`, `#…`), et `http:` seulement si tu le justifies. Les images restent `https:` ou `/api/media/…`. La règle s'applique à l'enregistrement (`savePage`, `acceptProposal`) **et** au rendu (défense en profondeur).
  - Avant de basculer, lance la nouvelle règle sur les 65 démos et les `defaultProps` de tous les blocs (`slug.test.ts` le fait déjà pour l'ancienne) ; corrige les données qui échouent, ne relâche pas la règle.
- Zod : le projet valide avec des parseurs maison testés. N'ajoute Zod que si tu montres un payload aujourd'hui non validé que Zod couvrirait mieux ; sinon complète les parseurs existants. Décision écrite dans le rapport.
- Redirections : liste chaque `redirect(` et `NextResponse.redirect(` qui dépend d'une entrée (`next=`, `returnTo`, referer). Seuls les chemins internes passent (`/` suivi d'autre chose que `/` ou `\`). Test avec `//evil.com`, `/\evil.com`, `https://evil.com`, `%2F%2Fevil.com`, `javascript:`.
- XSS : `npm run security` doit rester à 0 sur `dangerouslySetInnerHTML`. Vérifie aussi les JSON-LD ou balises `<script>` futures : sérialisation échappée (`<` → `<`).

Phase 4 : en-têtes, TLS, pooler
- En-têtes : confirme par une requête live (`curl -sI` sur :3100, sur un domaine démo avec `-H "Host: bombe.localhost"` et sur `/api/media/…`) que chaque en-tête de `next.config.ts` est présent. Décide `preload` / `includeSubDomains` pour le domaine de l'app seulement (pas pour les domaines clients), et documente-le.
- TLS : sans lire `.env`, vérifie par script (`--env-file=.env`) que `DATABASE_URL` et `DIRECT_URL` exigent TLS (`sslmode=require` ou mieux, `verify-full` avec le certificat Supabase) et que la connexion échoue sans TLS. Ajoute le paramètre à `.env.example` et un contrôle au démarrage qui refuse une URL sans TLS en production.
- Pooler : confirme que `src/lib/prisma.ts` réutilise une seule instance (`globalThis`) et passe par `:6543` en mode transaction ; vérifie qu'aucun code n'utilise ce qui casse en mode transaction (`LISTEN`, `SET` de session, advisory locks de session hors transaction). `RateLimit` et `lockSite` (`src/lib/proposals.ts`) sont les endroits à relire.

Phase 5 : corrections et règles
- Chaque correction : la plus petite qui ferme le trou, avec son test qui échoue avant et passe après.
- Mets à jour les règles concernées (`security-hardening.md` : checklist et risques acceptés ; `architecture.md`, `demo-and-contact.md`, `editor-permissions.md` selon le cas). Une ligne par fait, datée.
</execution>

<verification>
- `npm run verify` (unitaires + base + `tsc` + lint) au vert.
- `npm run security` (gitleaks, semgrep avec les nouvelles règles et leurs cas de test, trivy) au vert ; chaque alerte triée vraie ou fausse avec `fichier:ligne`.
- App sur :3100 : `npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts`, puis la même suite sur un build de production (`npx next build && npx next start -p 3199`, `E2E_BASE=http://localhost:3199`).
- `npx tsx --env-file=.env scripts/db-lockdown.ts --check` affiche `OK`.
- Si un bloc ou `globals.css` a changé : `npx tsx e2e/looks.e2e.tsx`.
- N'annonce rien comme corrigé sans la sortie de la commande qui le prouve.
</verification>

<delivery>
- Rapport en français : un tableau par chantier (constat, `fichier:ligne`, statut ✅ / 🔧 / ⚠️, test qui le prouve).
- La liste des décisions qui m'attendent, chacune avec ta recommandation : RLS par site, Turnstile, Zod, `http:` dans les liens, `preload` HSTS, hébergeur (pour `clientIp`).
- Les risques acceptés restants, mis à jour dans `security-hardening.md`.
- Pas de commit ni de push sans ma demande. Rappelle-moi `/graphify` puis `/clear` si des routes, le schéma ou des gardes ont changé.
</delivery>
