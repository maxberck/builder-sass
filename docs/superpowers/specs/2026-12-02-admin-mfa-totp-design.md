# Lot 5 — MFA TOTP obligatoire pour les comptes `ADMIN` (design)

Date : 2026-12-02. Statut : validé en conversation (approche, enrôlement A, 4 propositions, cookie `mfa_challenge`).

## Intention

Un mot de passe admin volé (phishing, réutilisation) ouvre aujourd'hui tout le catalogue, l'éditeur de chaque site et le scraper. Le Lot 5 ajoute un second facteur TOTP (RFC 6238) obligatoire pour tout `ADMIN`, sans toucher au parcours `CLIENT`.

## Objectifs

- Aucun cookie `session` n'est émis pour un `ADMIN` avant validation du 2e facteur (TOTP ou code de secours).
- Enrôlement forcé à la connexion : mot de passe → `/change-password` si `mustChangePassword` → `/mfa/setup` → codes de secours affichés une fois → catalogue.
- Admin déjà enrôlé : mot de passe → `/mfa/verify` → `safeNext(next)` ou `/admin/sites`. S'il a aussi `mustChangePassword`, `/change-password` vient **après** le 2e facteur (session complète, chemin actuel inchangé).
- Tant que le 2e facteur n'est pas validé, seuls `/change-password` (si `mcp`, enrôlement), `/mfa/setup` et `/mfa/verify` répondent ; `requireUser()`, `requireAdmin()`, `requireSiteAccess()` et `hidesSite()` bloquent tout le reste.

## Non-objectifs

- MFA pour les `CLIENT` (parcours inchangé).
- Désactivation du MFA dans l'app : il est obligatoire pour un admin, rien à désactiver.
- Régénération des codes de secours / changement d'appareil dans l'app : passe par `npm run mfa:reset -- <email>` puis réenrôlement (nouveaux codes). Si l'écran est ajouté plus tard, il exige mot de passe + TOTP.
- WebAuthn / passkeys, « se souvenir de cet appareil », rotation de `MFA_ENCRYPTION_KEY` (format versionné `v1.` pour plus tard).

## Anti-objectifs (échec même si « ça marche »)

- Un flag, une variable d'env ou un chemin de code qui contourne le MFA (tests compris).
- Un secret TOTP, un code de secours en clair ou un hash qui apparaît dans une URL, un log, un DTO, une prop RSC hors de l'écran d'enrôlement.
- Un appel réseau externe pour le QR code.

## Contraintes du dépôt

- Next 16 : `cookies().set` / `.delete` uniquement dans une server action ou un route handler (jamais pendant le rendu RSC) ; `redirect()` hors `try/catch`. Vérifié dans `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/{cookies,redirect}.md`. Le motif « `setSession` puis `redirect` » est déjà celui de `loginAction`.
- `src/lib/auth.ts` reste sans Prisma (importé par le proxy). Gardes DB dans `src/lib/authorization.ts`.
- Semgrep `server-action-guard-first` : première instruction de chaque action = une garde listée ; `catalog.test.ts` vérifie la même chose statiquement.
- Pas de `dangerouslySetInnerHTML`, `$queryRaw` tagué uniquement, `server-only` sur les modules serveur.
- Pas de nouvelle table : RLS/REVOKE du Lot 2 couvrent `User` au niveau table ; vérification après `db push` (voir Schéma).

## Approches considérées

1. **Cookie dédié `mfa_challenge` (retenue).** `loginAction` ne pose jamais `session` pour un admin ; il pose un challenge signé, court, à usage unique, adossé à un hash en DB. Conforme à l'invariant « pas de session avant le 2e facteur ».
2. **Cookie `session` restreint par un claim `mfa:false` (écartée).** Moins de code (calqué sur `mcp`), mais un cookie de 7 jours existerait avant le 2e facteur, ni à usage unique ni à TTL court.
3. **Nouvelle table `MfaChallenge` / `BackupCode` (écartée).** Plus normalisé, mais impose RLS/REVOKE à rejouer et des jointures ; des colonnes sur `User` suffisent (un challenge actif par utilisateur).

## Design

### Schéma (`prisma/schema.prisma`, modèle `User`)

| Colonne | Type | Rôle |
|---|---|---|
| `totpSecretEnc` | `String?` | secret actif, chiffré AES-256-GCM |
| `totpPendingEnc` | `String?` | secret en attente d'enrôlement, chiffré |
| `totpEnabledAt` | `DateTime?` | non null = enrôlé (seul critère d'état) |
| `totpLastStep` | `Int?` | dernier pas TOTP accepté (anti-rejeu) |
| `mfaBackupCodes` | `String[] @default([])` | SHA-256 hex des codes de secours restants |
| `mfaChallengeHash` | `String?` | SHA-256 hex du nonce du challenge en cours |
| `mfaChallengeExpiresAt` | `DateTime?` | expiration du challenge |

Déploiement : `npx prisma db push` avant le code. Vérification Lot 2 après push (la table existe déjà, RLS reste actif ; les nouvelles colonnes n'ont pas de grant colonne) : `relrowsecurity = true` pour `User` et 0 ligne dans `information_schema.role_table_grants` / `column_privileges` pour `anon`, `authenticated` sur `User`. Rien à rejouer, mais la vérification fait partie du plan.

### Module pur `src/lib/totp.ts` (`server-only`, `node:crypto`, aucun accès DB)

- `base32Encode/Decode` (RFC 4648, sans padding).
- `hotp(key, counter, digits=6)` (RFC 4226, HMAC-SHA1), `totpStep(now)` = `floor(now/1000/30)`.
- `matchTotp(secret, code, now)` → pas accepté parmi `step-1, step, step+1`, ou `null` ; code exigé `^\d{6}$` ; comparaison `timingSafeEqual`.
- `newTotpSecret()` = 20 octets aléatoires ; `otpauthUri(secret, email)` (`issuer` fixe, `algorithm=SHA1&digits=6&period=30`).
- `encryptSecret(plain, uid, key)` / `decryptSecret(blob, uid, key)` : AES-256-GCM, IV 12 octets aléatoires, tag 16 octets, AAD = `uid` (un secret copié sur une autre ligne ne déchiffre pas), format `v1.<iv>.<tag>.<ct>` base64url.
- `mfaKey(env)` : `MFA_ENCRYPTION_KEY` base64 décodant **exactement** 32 octets, sinon `throw` (fail-fast, en dev aussi, lu à l'usage pour que `next build` n'en ait pas besoin).
- `newBackupCodes()` : 10 codes de 16 caractères base32 (80 bits) affichés `XXXX-XXXX-XXXX-XXXX` ; `hashBackupCode(input)` normalise (majuscules, sans tirets/espaces) puis SHA-256 hex.

### Challenge (`src/lib/auth.ts`, sans Prisma)

- `encodeChallenge({ uid, sv, nonce, purpose: "verify" | "enroll", next })` / `decodeChallenge(token)` : même format que la session mais signé sur `"mfa." + body` (séparation de domaine : un challenge n'est jamais une session et inversement), `exp` = 5 min (`verify`) / 15 min (`enroll`).
- Cookie `mfa_challenge` : httpOnly, `SameSite=Lax`, `Secure` en prod, `path=/`, `maxAge` = TTL. `logoutAction` le supprime aussi.
- `adminNeedsMfa({ role, totpEnabledAt })` : `role === "ADMIN" && !totpEnabledAt`.

### DAL MFA `src/lib/mfa.ts` (`server-only`, Prisma)

- `issueChallenge(user, purpose, next)` : nonce 32 octets, écrit `mfaChallengeHash` + `mfaChallengeExpiresAt` ; en `enroll`, génère et écrit un nouveau `totpPendingEnc` à chaque challenge (même écriture que le hash) ; pose le cookie. Appelé seulement depuis une server action.
- `readChallenge(purpose)` : cookie décodé + ligne DB : hash égal (temps constant), non expiré, `sv` égal, `role === "ADMIN"`, et `totpEnabledAt` cohérent avec `purpose`. Renvoie l'utilisateur ou `null`.
- `acceptTotp(uid, secret, code)` : `matchTotp`, puis `updateMany({ where: { id, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] }, data: { totpLastStep: step } })` ; succès ssi `count === 1` (deux requêtes concurrentes avec le même code : une seule passe).
- `consumeBackupCode(uid, input)` : `$queryRaw` tagué `UPDATE "User" SET "mfaBackupCodes" = array_remove("mfaBackupCodes", ${h}) WHERE id = ${uid} AND ${h} = ANY("mfaBackupCodes") RETURNING id` ; succès ssi une ligne.
- `consumeChallenge(uid, hash)` : `updateMany` conditionnel (hash égal, non expiré) → met hash/expiration à `null` ; succès ssi `count === 1`.
- Tentatives : `allow(mfaChecks(uid, ip))` avant toute vérification (verify et confirmation d'enrôlement), limites détaillées dans « Risques acceptés » ; au-delà, le challenge est effacé en DB et le cookie supprimé → retour à `/login?error=rate`.
- `resetMfa(email)` (pour le script, `ADMIN` seulement : un client ou un email inconnu → `false`) : efface toutes les colonnes MFA et les compteurs `mfa:uid` / `mfa:uid-day` de l'utilisateur, et incrémente `sessionVersion`.

### Gardes (`src/lib/authorization.ts`, `src/lib/site-admin.ts`, `src/proxy.ts`)

- `getCurrentSession()` : sélectionne aussi `totpEnabledAt` ; renvoie `null` si `adminNeedsMfa`. Couvre les cookies admin émis avant le déploiement et un client promu admin. `requireUser` / `requireAdmin` / `requireSiteAccess` en héritent.
- `hidesSite()` : renvoie `false` (laisse la page rediriger) si `adminNeedsMfa`, comme pour `mustChangePassword`.
- `requireMfaChallenge(purpose)` (nouvelle garde) : `readChallenge` ou `redirect("/login")` ; en `enroll` avec `mustChangePassword` → `redirect("/change-password")`. Ajoutée à la règle semgrep (`pattern-not` + cas `ok:`/`ruleid:` dans `.semgrep/rules.tsx`) et à `catalog.test.ts`.
- Proxy (correction de statut, pas une garde) : `/mfa/*` sans cookie `mfa_challenge` à signature valide → `/login` ; `/change-password` accepte un cookie `session` **ou** `mfa_challenge`.

### Flux

- `loginAction` (après vérif. mot de passe et rehash) : `ADMIN` → pas de `setSession` ; `issueChallenge(user, totpEnabledAt ? "verify" : "enroll", next)` ; redirection : `enroll` + `mcp` → `/change-password`, `enroll` → `/mfa/setup`, `verify` → `/mfa/verify`. `CLIENT` inchangé.
- `changePasswordAction` : première instruction inchangée (`getCurrentSession()`). Sans session, accepte un challenge `enroll` d'un admin `mcp` : même contrôles, met à jour le mot de passe, `mcp=false`, `sessionVersion+1`, réémet un challenge `enroll` (nouveau `sv`) → `/mfa/setup`. Jamais de `setSession` dans ce chemin.
- `/mfa/setup` (RSC) : `requireMfaChallenge("enroll")`, déchiffre `totpPendingEnc`, affiche le QR (`uqr` `encode()` → matrice rendue en un `<path>` SVG React), la clé base32 groupée et le formulaire. `confirmEnrollmentAction` (client component + `useActionState`) : rate-limit, `matchTotp` sur le secret en attente, puis une transaction : secret actif = pending, pending = null, `totpEnabledAt`, `totpLastStep`, `mfaBackupCodes` (hashes), `sessionVersion+1`, challenge consommé (conditionnel). Ensuite `setSession` (nouveau `sv`), suppression du cookie challenge, et les 10 codes en clair **dans l'état de retour de l'action uniquement** (jamais en URL ni en DB) ; l'écran affiche les codes + « Continuer » vers `/admin/sites`.
- `/mfa/verify` (RSC) : `requireMfaChallenge("verify")`, un champ « Code à 6 chiffres ou code de secours ». `verifyMfaAction` : rate-limit, TOTP (`acceptTotp`) si 6 chiffres, sinon `consumeBackupCode` ; puis `consumeChallenge`, `setSession`, suppression du challenge, `redirect(safeNext(next) ?? homePath)`.
- `npm run mfa:reset -- <email>` (`prisma/mfa-reset.ts`, même client Prisma que `seed.ts`) : refuse un email inconnu, appelle la logique de `resetMfa`, affiche le résultat.

### UI

`AuthShell` / `Field` / `FormError` / `submitClass` (pills.ts), français, sentence case. QR : SVG `role="img"` avec `aria-label`, fond blanc, marge 4 modules ; clé en mono (`font-mono`) groupée par 4. Codes de secours en liste mono, bouton « Copier », avertissement « affichés une seule fois ». Champs code : `inputMode="numeric"`, `autoComplete="one-time-code"`.

### Fixtures de test (sans contournement)

`e2e/mfa-fixture.ts` : `enrolledAdminData(id)` → `{ id, role: "ADMIN", totpSecretEnc: encryptSecret(secret, id, mfaKey(process.env)), totpEnabledAt: new Date() }` + le secret en clair pour générer des codes. Utilisé par tous les tests qui créent un admin (`security`, `catalog`, `dashboards` e2e (helper `create("ADMIN")`), `site-admin.test.ts`). Ces tests exigent `MFA_ENCRYPTION_KEY` (`--env-file=.env`).

## Risques acceptés et choix faits après relecture

- **Enrôlement sur mot de passe seul (accepté, option A).** Quiconque détient le mot de passe d'un admin pas encore enrôlé peut enrôler son propre appareil. Ce risque existe déjà aujourd'hui et disparaît à l'enrôlement. À documenter dans `security-hardening.md` (risques acceptés).
- **Secret en attente renouvelé à chaque challenge d'enrôlement (choix).** Une connexion concurrente invalide le QR en cours (l'admin rescanne), mais un détenteur du mot de passe ne peut pas récupérer le secret que l'admin va enrôler.
- **Tentatives (choix, sur le modèle de `loginChecks`).** `mfaChecks(uid, ip)` = `mfa:uid-ip` 5 / 15 min (clé `uid|ip ?? "-"`, toujours présente ; à son dépassement, le challenge est effacé) + `mfa:uid` 20 / 15 min + `mfa:uid-day` 50 / 24 h (plafonds par compte contre les essais distribués), via `allow()`, comptés sur chaque tentative. Avec ±1 pas (3 codes valides sur 10⁶), 50 essais par jour donnent ~0,015 % de réussite par jour à un attaquant qui détient déjà le mot de passe. Un détenteur du mot de passe peut épuiser le plafond par compte et bloquer le second facteur de l'admin (codes de secours compris) jusqu'à 24 h (`mfa:uid-day`) : accepté (un mot de passe admin compromis est déjà un incident) ; `npm run mfa:reset -- <email>` rétablit l'accès, puis le mot de passe doit être changé.
- **Transition au déploiement.** Les cookies admin existants deviennent invalides (`getCurrentSession()` → `null`) : l'admin se reconnecte et s'enrôle. Recours en cas d'appareil et de codes perdus (ou de codes jamais affichés) : `npm run mfa:reset -- <email>` avec accès DB, documenté comme procédure de secours dans `auth-and-landing.md`.
- **Gardes.** `changePasswordAction` garde `getCurrentSession()` en première instruction (déjà accepté par la règle semgrep) ; les nouvelles actions `/mfa` commencent par `await requireMfaChallenge(...)`, ajoutée à la règle et à `catalog.test.ts`.
- **Environnements.** `MFA_ENCRYPTION_KEY` est requise en local (`.env`) et en production (à poser avant le déploiement : sans elle, aucune connexion admin n'aboutit, par conception) ; la CI (`security.yml`) ne lance aucun test DB/e2e, elle n'en a pas besoin. `.env.example` reçoit un placeholder non décodable en 32 octets.
- **Proxy.** Il vérifie la signature et l'expiration du challenge avec `decodeChallenge` (déjà sans Prisma dans `auth.ts`). `loginAction` supprime le cookie `session` existant quand il émet un challenge admin.

## Laissé au builder

Noms exacts des helpers internes, découpage des composants UI, libellés français précis, ordre des tâches du plan.
