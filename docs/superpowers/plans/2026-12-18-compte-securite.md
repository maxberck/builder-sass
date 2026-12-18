# Compte et sécurité client — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Inscription complète avec vérification de l'e-mail, double authentification client par code e-mail (appareil reconnu 30 jours), mot de passe oublié sûr, mot de passe ≥ 10 caractères, déconnexion en rouge, envoi via Resend.

**Architecture:** On étend l'auth maison existante. Le code e-mail est un troisième `purpose` du défi signé `mfa_challenge` (même cookie, mêmes colonnes `mfaChallengeHash` / `mfaChallengeExpiresAt`, même gate `/mfa` du proxy). L'appareil reconnu est un cookie signé sans état, lié à `sessionVersion`. Le jeton de réinitialisation vit sur `User` (haché, usage unique atomique). Resend est appelé avec `fetch`.

**Tech Stack:** Next.js (version du repo : lire `node_modules/next/dist/docs/` avant de coder, notamment `after()`), Prisma 7, tests `tsx` + `node:assert/strict`, e2e Playwright (`e2e/security.e2e.ts`).

**Spec:** `docs/superpowers/specs/2026-12-18-compte-securite-design.md` (à lire en entier avant la tâche 1).

## Global Constraints
- Aucune nouvelle dépendance npm.
- Textes UI et e-mails en français, vouvoiement, typographie française (’ « »).
- `MIN_PASSWORD = 10` partout.
- Code e-mail : 6 chiffres, TTL 600 s, 5 essais par défi. Appareil reconnu : 30 jours. Lien de réinitialisation : 30 min, usage unique.
- Formes juridiques : `SRL, SA, SC, SNC, SComm, ASBL, Indépendant, Autre`.
- BCE/TVA : `BE` + 10 chiffres, le premier est 0 ou 1 ; stocké `BE0123456789`.
- Limites : `reset:email` 3 / 1 h, `reset:ip` 10 / 1 h, `resetsubmit:ip` 10 / 15 min, `emailsend:uid` 5 / 1 h, `emailcode:nonce` 5 / 10 min, plus `mfaChecks` existant sur la saisie du code.
- Les admins ne passent jamais par le code e-mail ni par le cookie `device` (TOTP inchangé).
- Nouveaux modules serveur : `import "server-only"` en première ligne ; les tests qui les chargent tournent avec `--conditions=react-server`.
- Chaque action serveur commence par son garde, comme l'exigent `catalog.test.ts` et la règle semgrep `server-action-guard-first`.
- Après `db push` : `npx tsx --env-file=.env scripts/db-lockdown.ts` puis `... --check`.
- Mettre à jour `.claude/rules/auth-and-landing.md` dans la tâche qui change le comportement décrit.

## Review Focus
1. Un « Renvoyer le code » qui part deux fois : seul le dernier code marche, l'ancien est refusé (tâche 4).
2. Un lien de réinitialisation encore en circulation après un changement de mot de passe normal : il doit être mort, car `changePasswordAction` efface `resetTokenHash` (tâche 6).
3. Une adresse tapée avec des majuscules ou des espaces dans « mot de passe oublié » : elle doit trouver le compte (tâche 6).
4. Un code collé avec des espaces (« 123 456 ») : il doit être accepté (tâche 4).
5. Un admin qui a un cookie `device` valide, ou qui vient de réinitialiser son mot de passe : il passe quand même par le TOTP (tâches 4 et 6).

---

### Task 1: Envoi d'e-mails (`mail.ts`)

**Files:**
- Create: `src/lib/mail.ts`, `src/lib/mail.test.ts`
- Modify: `package.json` (`verify:unit` : ajouter `tsx --conditions=react-server src/lib/mail.test.ts`), `.env.example` (`RESEND_API_KEY=`, `MAIL_FROM=`, `MAIL_OUTBOX=` commentés comme placeholders), `.gitignore` (le fichier outbox par défaut `.mail-outbox.jsonl`)

**Interfaces:**
- Produces: `type Mail = { to: string; subject: string; text: string; html: string }` ; `mailProblem(env: NodeJS.ProcessEnv): string | null` ; `sendMail(m: Mail, env = process.env): Promise<boolean>` ; `appUrl(path: string, env = process.env): string` (`https://${NEXT_PUBLIC_APP_DOMAIN}${path}`, `http://` si le domaine commence par `localhost`).

- [ ] **Step 1: Write the failing test** `mail.test.ts` :
  - `mailProblem({ NODE_ENV: "production" })` n'est pas null ; avec `RESEND_API_KEY` et `MAIL_FROM` il vaut null ; hors production sans clé il vaut null.
  - Hors production avec `MAIL_OUTBOX=<tmp>` : `sendMail` renvoie `true` et le fichier contient une ligne JSON `{ to, subject, text }`.
  - Avec la clé : `globalThis.fetch` remplacé par un stub reçoit `https://api.resend.com/emails`, `Authorization: Bearer <clé>` et un corps `{ from, to: [to], subject, text, html }`. Une réponse 500 donne `false`, sans exception.
  - `appUrl("/reset-password?token=x", { NEXT_PUBLIC_APP_DOMAIN: "exemple.be" })` vaut `"https://exemple.be/reset-password?token=x"`.
- [ ] **Step 2:** `npx tsx --conditions=react-server src/lib/mail.test.ts` → FAIL (le module n'existe pas).
- [ ] **Step 3: Implement** `mail.ts`. Les erreurs sont journalisées sans l'adresse en clair (au plus le domaine). En production, une clé manquante journalise `mailProblem` et renvoie `false`.
- [ ] **Step 4:** test → PASS ; `npx tsx src/lib/boundaries.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat(mail): envoi Resend via fetch, outbox hors production`

### Task 2: Données du profil et mot de passe de 10 caractères

**Files:**
- Modify: `prisma/schema.prisma` (modèle `User` : `restaurantName`, `companyName`, `legalForm`, `vatNumber`, `phone` en `String @default("")` ; `emailVerifiedAt DateTime?` ; `resetTokenHash String? @unique` ; `resetExpiresAt DateTime?` ; `emailCodeHash String?`), `src/lib/people.ts`, `src/lib/people.test.ts`, `src/lib/auth.ts` (`MIN_PASSWORD = 10`, `passwordError`), `src/lib/auth.test.ts`, `src/app/login/actions.ts` (`changePasswordAction` utilise `MIN_PASSWORD` au lieu de `MIN_LENGTH`)

**Interfaces:**
- Produces: `LEGAL_FORMS` (tuple `as const`) ; `type Profile = { firstName: string; lastName: string; restaurantName: string; companyName: string; legalForm: string; vatNumber: string; phone: string }` ; `parseProfile(form: FormData | Record<string, unknown>): Checked<Profile>` (prénom, nom et restaurant obligatoires ; nom du restaurant contrôlé comme `cleanSiteName` ; téléphone ≤ 30 caractères `/^[0-9+().\s-]*$/` ; forme juridique `""` ou une valeur de `LEGAL_FORMS`) ; `normalizeVat(raw: string): string | null` (`""` → `""`) ; `passwordError(password: string, confirm: string): "length" | "confirm" | null`.

- [ ] **Step 1: Failing tests**
  - `normalizeVat("be 0123.456.789")` vaut `"BE0123456789"`, `normalizeVat("BE1234567890")` vaut `"BE1234567890"`, `normalizeVat("BE2234567890")` vaut `null`, `normalizeVat("BE012345678")` vaut `null`, `normalizeVat("")` vaut `""`.
  - `parseProfile` : un formulaire complet passe. Restaurant vide → erreur. Prénom vide → erreur. `legalForm: "GmbH"` → erreur. `phone: "abc"` → erreur. Société, téléphone et BCE vides passent.
  - `passwordError("x".repeat(9), "x".repeat(9))` vaut `"length"`, `passwordError("a".repeat(10), "b".repeat(10))` vaut `"confirm"`, deux saisies identiques de 10 caractères donnent `null`.
- [ ] **Step 2:** `npx tsx src/lib/people.test.ts` et `npx tsx --conditions=react-server src/lib/auth.test.ts` → FAIL.
- [ ] **Step 3: Implement**, puis `npx prisma db push`, `npx prisma generate`, `db-lockdown.ts` puis `--check` (attendu : `OK: <n> tables…`).
- [ ] **Step 4:** les tests → PASS ; `npm run verify:unit` → PASS (corriger les tests existants qui utilisent un mot de passe de 8 ou 9 caractères).
- [ ] **Step 5: Commit** `feat(auth): champs du profil client, mot de passe 10 caractères`

### Task 3: Défi « email » et cookie d'appareil (pur, `auth.ts`)

**Files:**
- Modify: `src/lib/auth.ts`, `src/lib/auth.test.ts`

**Interfaces:**
- Produces: `Challenge.purpose: "verify" | "enroll" | "email"` ; `challengeTtl("email") === 600` ; `decodeChallenge` accepte `"email"`. `DEVICE_COOKIE = "device"`, `DEVICE_TTL_S = 30 * 86400`, `type Device = { uid: string; sv: number; exp: number }` ; `encodeDevice(d: Omit<Device, "exp">, now?)` ; `decodeDevice(token: string | undefined, now?): Device | null`, signé sur `"device." + body` ; `setDeviceCookie(d)` et `getDevice()` sur le modèle de `setChallengeCookie` / `getChallenge` (`httpOnly`, `sameSite: "lax"`, `secure` en production, `maxAge: DEVICE_TTL_S`).

- [ ] **Step 1: Failing tests** : aller-retour `encodeDevice` / `decodeDevice` ; refus après 30 j + 1 s ; refus d'une signature modifiée ; un jeton de session ou de défi est refusé par `decodeDevice`, et inversement ; un défi `"email"` est décodé jusqu'à 600 s puis refusé.
- [ ] **Step 2:** `npx tsx --conditions=react-server src/lib/auth.test.ts` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** test → PASS.
- [ ] **Step 5: Commit** `feat(auth): défi email et cookie d'appareil reconnu`

### Task 4: Code par e-mail à la connexion client

**Files:**
- Modify: `src/lib/mfa.ts` (`readChallenge` : vérification du rôle `purpose === "email" ? role === "CLIENT" : role === "ADMIN"` ; le test enroll/verify sur `totpEnabledAt` ne vaut que pour les admins ; le `select` ajoute `emailCodeHash`), `src/lib/mfa.test.ts`, `src/lib/rate-limit.ts` (`emailSendChecks(uid)`, `emailCodeKey(nonce)`), `src/app/login/actions.ts` (`loginAction`, branche CLIENT), `src/app/mfa/actions.ts`, `src/lib/authorization.ts` (`requireMfaChallenge` accepte `"email"`)
- Create: `src/app/mfa/email/page.tsx`

**Interfaces:**
- Consumes: `sendMail`, `appUrl` (tâche 1) ; `Challenge`, `setDeviceCookie`, `getDevice` (tâche 3).
- Produces: `startEmailChallenge(user: MfaUser, next: string | null): Promise<void>` (appelle `issueChallenge(user, "email", next)`, tire le code avec `crypto.randomInt(0, 1e6)` et le complète à 6 chiffres, stocke `emailCodeHash = sha(nonce + ":" + code)`, envoie « Votre code de connexion ») ; `acceptEmailCode(uid: string, nonce: string, input: string): Promise<boolean>` (retire les espaces ; refuse après 5 essais via `hit(emailCodeKey(nonce), 5, 600)` ; comparaison à temps constant ; en cas de succès, une seule mise à jour efface `emailCodeHash`, renseigne `emailVerifiedAt` s'il est null et passe par `consumeChallenge`) ; actions `verifyEmailCodeAction(formData)` et `resendEmailCodeAction()`.
- Flux `loginAction` (CLIENT, mot de passe correct) : si `getDevice()` donne le même `uid` et le même `sv` que `user.sessionVersion`, on ouvre la session comme aujourd'hui. Sinon : `clearSession()`, `startEmailChallenge`, redirection `/mfa/email`.
- `verifyEmailCodeAction` : `requireMfaChallenge("email")`, puis `allow(mfaChecks(...))`, puis `acceptEmailCode`. En cas de succès : `setSession`, et `setDeviceCookie({ uid, sv })` si `remember === "on"`, `clearChallengeCookie`, redirection `mustChangePassword ? "/change-password" : safeNext(next) ?? "/dashboard"`. En cas d'échec : `/mfa/email?error=code`.
- `resendEmailCodeAction` : `requireMfaChallenge("email")`, puis `allow(emailSendChecks(uid))` (refus → `?error=rate`), puis `startEmailChallenge`.

- [ ] **Step 1: Failing tests (`mfa.test.ts`, base de test)** : bon code → `true` et `emailVerifiedAt` renseigné ; mauvais code ×5 puis le bon → `false` ; code avec espaces → `true` ; après un deuxième `startEmailChallenge`, l'ancien code → `false` ; `readChallenge("email")` pour un ADMIN → `null`. Lire le code dans l'outbox (`MAIL_OUTBOX` pointé sur un fichier temporaire du test).
- [ ] **Step 2:** `npx tsx --conditions=react-server --env-file=.env src/lib/mfa.test.ts` → FAIL.
- [ ] **Step 3: Implement** le lib, les actions et la page `/mfa/email`. La page reprend la structure de `/mfa/verify` : champ `code` (`inputMode="numeric"`, `autoComplete="one-time-code"`), case « Se souvenir de cet appareil pendant 30 jours » cochée par défaut, bouton « Renvoyer un code », déconnexion.
- [ ] **Step 4:** test → PASS ; `npm run verify:unit` → PASS (`catalog.test.ts` vérifie le garde en tête des actions).
- [ ] **Step 5: Commit** `feat(auth): code de connexion par e-mail et appareil reconnu`

### Task 5: Inscription complète et profil

**Files:**
- Modify: `src/app/login/page.tsx` et `AuthShell.tsx` (formulaire d'inscription : prénom, nom, restaurant, société, forme juridique en `<select>`, BCE/TVA, téléphone, mot de passe, confirmation ; message immédiat quand la confirmation diffère, via `setCustomValidity` dans un petit composant client ; lien « Mot de passe oublié ? » sous la connexion), `src/app/login/actions.ts` (`signupAction` : `parseProfile` puis `passwordError`, création avec `emailVerifiedAt: null` et sans session, `startEmailChallenge`, redirection `/mfa/email` ; erreurs `error=profile|confirm|length|exists|rate`), `src/lib/accounts.ts` (`updateProfile(userId, profile: Profile)` ; `updateUser` remet `emailVerifiedAt: null` quand l'e-mail change), `src/app/dashboard/profil/{ProfileForm.tsx,actions.ts,page.tsx}`, `src/app/admin/clients/[userId]/page.tsx` (affichage des champs, « E-mail vérifié le … » ou « E-mail non vérifié »), `src/lib/accounts.test.ts`

**Interfaces:**
- Consumes: `parseProfile`, `Profile`, `LEGAL_FORMS`, `passwordError` (tâche 2) ; `startEmailChallenge` (tâche 4).

- [ ] **Step 1: Failing tests (`accounts.test.ts`)** : `updateProfile` enregistre les 7 champs et refuse un BCE invalide ; un changement d'e-mail par `updateUser` remet `emailVerifiedAt` à null.
- [ ] **Step 2:** `npx tsx --conditions=react-server --env-file=.env src/lib/accounts.test.ts` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** test → PASS. Vérification Playwright MCP sur :3100 : inscription → `/mfa/email` → code lu dans l'outbox → `/dashboard`. Le message d'erreur sur une confirmation différente s'affiche avant tout envoi. Le formulaire est lisible en 390×844.
- [ ] **Step 5: Commit** `feat(auth): inscription complète avec vérification de l'e-mail`

### Task 6: Mot de passe oublié

**Files:**
- Create: `src/lib/password-reset.ts`, `src/lib/password-reset.test.ts`, `src/app/forgot-password/{page.tsx,actions.ts}`, `src/app/reset-password/{page.tsx,actions.ts}`
- Modify: `src/lib/rate-limit.ts` (`resetChecks(email, ip)`, `resetSubmitChecks(ip)`), `src/app/login/actions.ts` (`changePasswordAction` efface `resetTokenHash` et `resetExpiresAt`), `src/proxy.ts` (une session qui visite `/forgot-password` ou `/reset-password` est redirigée vers `homePath`), `package.json` (`verify:db` : ajouter `password-reset.test.ts`)

**Interfaces:**
- Consumes: `sendMail`, `appUrl`, `passwordError`, `hashPassword`.
- Produces: `RESET_TTL_S = 1800` ; `requestPasswordReset(email: string): Promise<void>` (adresse nettoyée par trim et minuscules ; compte inconnu → rien ; sinon jeton `randomBytes(32)` en base64url, écrit sous forme `sha256` avec son expiration, puis e-mail « Réinitialiser votre mot de passe » avec `appUrl("/reset-password?token=…")`) ; `consumePasswordReset(token: string, password: string): Promise<boolean>` (un seul `updateMany` où `resetTokenHash = sha(token)` et `resetExpiresAt > now()` ; il efface le jeton, écrit `passwordHash`, `mustChangePassword: false`, `emailVerifiedAt` (s'il est null, sinon on le garde) et fait `sessionVersion: { increment: 1 }` ; résultat `count === 1`).
- `forgotPasswordAction` : `allow(resetChecks(...))` puis `after(() => requestPasswordReset(email))`, et **toujours** une redirection vers `/forgot-password?sent=1` (la même quand la limite est dépassée).
- `resetPasswordAction` : `allow(resetSubmitChecks(ip))`, puis `passwordError`, puis `consumePasswordReset`. Succès → `/login?reset=1` ; jeton invalide → `/reset-password?error=invalid` (sans le jeton dans l'URL) ; erreur de saisie → retour au formulaire avec le jeton dans un champ caché.

- [ ] **Step 1: Failing tests (`password-reset.test.ts`)** :
  - Un jeton valide → `true`, l'ancien mot de passe ne marche plus, `sessionVersion` +1.
  - Le même jeton réutilisé → `false`.
  - Un jeton expiré (en reculant `resetExpiresAt`) → `false`.
  - Deux `consumePasswordReset` simultanés (`Promise.all`) → exactement un `true`.
  - Une deuxième demande invalide le premier jeton.
  - `requestPasswordReset(" Client@Exemple.test ")` trouve le compte.
  - Une adresse inconnue n'écrit rien et n'envoie rien.
  - Après `changePasswordAction`, l'ancien jeton → `false` (tester l'effacement des colonnes au niveau du lib, ou dans l'e2e).
- [ ] **Step 2:** `npx tsx --conditions=react-server --env-file=.env src/lib/password-reset.test.ts` → FAIL.
- [ ] **Step 3: Implement.** Pages construites sur `AuthShell`. Textes : « Si un compte existe pour cette adresse, un e-mail vient d’être envoyé. » et « Lien invalide ou expiré. Demandez-en un nouveau. »
- [ ] **Step 4:** test → PASS ; `npx tsx src/lib/security-headers.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat(auth): mot de passe oublié par lien à usage unique`

### Task 7: Déconnexion en rouge

**Files:**
- Modify: `src/components/app/AppShell.tsx` (l'entrée « se déconnecter » du Dock), `src/app/mfa/verify/page.tsx`, `src/app/mfa/setup/page.tsx`, `src/app/mfa/email/page.tsx`, `src/app/change-password/page.tsx`, et `src/components/ui/pills.ts*` si un variant `pillDanger` (texte et contour rouges, pas de fond) y est le plus simple.

- [ ] **Step 1:** Prendre la couleur dans le jeton d'erreur existant (`grep` `destructive|error` dans `globals.css`) ; ne pas créer de nouvelle couleur.
- [ ] **Step 2: Implement** ; vérifier un contraste AA (≥ 4,5:1) du texte rouge sur le fond, en clair comme en sombre si le thème existe.
- [ ] **Step 3:** Capture d'écran Playwright MCP du Dock et de `/mfa/email` sur :3100.
- [ ] **Step 4: Commit** `style(auth): boutons de déconnexion en rouge`

### Task 8: E2E de sécurité, règles, vérification finale

**Files:**
- Modify: `e2e/security.e2e.ts`, `.claude/rules/auth-and-landing.md` (tableau des limites, chemins de création de compte, sections « Code e-mail client » et « Mot de passe oublié », variables `RESEND_API_KEY` / `MAIL_FROM` / `MAIL_OUTBOX`, ordre de déploiement)

- [ ] **Step 1: Étendre l'e2e** (l'app tourne avec `MAIL_OUTBOX` défini ; l'e2e lit le dernier message adressé à son utilisateur) :
  - L'inscription complète mène à `/mfa/email` sans session ; une confirmation différente renvoie `error=confirm`.
  - Le bon code ouvre la session et pose le cookie `device` (`HttpOnly`, `SameSite=Lax`).
  - Une reconnexion avec le cookie `device` ne demande pas de code ; sans le cookie, elle en demande un.
  - « Mot de passe oublié » donne la même page pour une adresse inconnue.
  - Le lien de réinitialisation marche une fois ; le deuxième usage donne `error=invalid`.
  - Après réinitialisation, l'ancienne session est redirigée vers `/login` et le cookie `device` ne dispense plus du code.
  - Un admin qui a réinitialisé son mot de passe arrive sur `/mfa/verify`.
  - Le nettoyage du test supprime aussi les seaux `reset:*`, `emailsend:*` et `emailcode:*` de l'exécution.
- [ ] **Step 2:** `npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts` (app sur :3100) → tous les ✓.
- [ ] **Step 3:** `npm run verify` → PASS ; `npm run security` → PASS ; build de production puis le même e2e avec `E2E_BASE=http://localhost:3199` → PASS.
- [ ] **Step 4: Commit** `test(auth): e2e inscription, code e-mail, réinitialisation ; règles à jour`
- [ ] **Step 5:** Rappeler à l'utilisateur de lancer `/graphify` puis `/clear` (le schéma et les routes ont changé) ; préparer le domaine Resend (SPF/DKIM) avant le déploiement.
