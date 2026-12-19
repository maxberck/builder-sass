# Projet A — Compte et sécurité client (design)

Date : 2026-12-18. Projets suivants (hors périmètre ici) : B Commande, C Guide d'accueil, D Atelier admin, puis facturation / lecture seule / contrat / connecteurs du formulaire de contact.

## Intention
Les restaurateurs arrivent depuis une carte de visite (QR → démo → « commander »). Leur compte doit :
1. contenir de quoi les identifier et enregistrer plus tard leur nom de domaine et les facturer ;
2. être protégé sans application d'authentification (trop compliqué pour eux) ;
3. pouvoir être récupéré seul en cas de mot de passe oublié, sans ouvrir de faille.

## Objectifs
- Inscription : prénom, nom, nom du restaurant (obligatoires) ; société, forme juridique, numéro d'entreprise BCE/TVA, téléphone (facultatifs) ; mot de passe saisi deux fois.
- Vérification de l'e-mail à l'inscription par code à 6 chiffres.
- Double authentification client par code e-mail, appareil reconnu 30 jours.
- « Mot de passe oublié » par lien e-mail.
- Longueur minimale du mot de passe : 10 partout.
- Boutons de déconnexion en rouge (texte + contour, pas de fond plein).
- Envoi d'e-mails via Resend.

## Non-objectifs
- SMS, application TOTP pour les clients (les admins gardent leur TOTP, inchangé).
- Bouton « Commander », pièces jointes, encadré « ce qui est inclus » (projet B).
- Guide d'accueil (projet C). « Revenir au design d'origine » existe déjà (page par page, décidé : on le garde ainsi).
- Facturation, lecture seule avant paiement.

## Anti-objectifs (échec même si « ça marche »)
- Toute réponse ou différence de délai qui révèle si une adresse a un compte (mot de passe oublié, inscription).
- Un lien de réinitialisation réutilisable, sans expiration, ou lisible depuis la base.
- Un admin qui contourne son TOTP via le code e-mail ou la réinitialisation.
- Un client bloqué hors de son compte sans recours (le « mot de passe oublié » reste la voie de secours).

## Contraintes (existant)
- Auth maison : `src/lib/auth.ts` (Prisma-free, importé par `src/proxy.ts`), `src/lib/authorization.ts`, `src/lib/mfa.ts`, actions dans `src/app/login/actions.ts`. Règles : `.claude/rules/auth-and-landing.md` (à mettre à jour).
- Cookie de défi signé `mfa_challenge` (`Challenge.purpose: "verify" | "enroll"`), `User.mfaChallengeHash` / `mfaChallengeExpiresAt`, gate `/mfa` du proxy.
- `User.sessionVersion` : un incrément révoque toutes les sessions.
- Limitation de débit : `src/lib/rate-limit.ts` (`hit`, `allow`, `rateKey`, clés hachées).
- `next/server` exporte `after()` (vérifier son usage dans `node_modules/next/dist/docs/` avant de coder).
- Pas de nouvelle dépendance : Resend est appelé avec `fetch`.
- Prisma 7 + `db push` puis `scripts/db-lockdown.ts` (règle architecture).

## Approches envisagées
| Sujet | Options | Choix |
|---|---|---|
| Envoi d'e-mail | Resend (fetch, gratuit 3 000/mois) · SMTP + nodemailer · Brevo | **Resend** (choix utilisateur) |
| 2e facteur client | Code e-mail · SMS (payant, SIM swap, téléphone obligatoire) · les deux | **Code e-mail** (choix utilisateur) |
| Fréquence du code | À chaque connexion · appareil reconnu 30 j | **Appareil reconnu 30 j** (choix utilisateur) |
| Appareil reconnu | Table `TrustedDevice` · cookie signé sans état | **Cookie signé** (mon choix : zéro table, révoqué par `sessionVersion`) |
| Jeton de réinitialisation | Table dédiée · colonnes sur `User` | **Colonnes sur `User`** (mon choix : un seul lien actif, une nouvelle demande remplace l'ancienne) |

## Design

### Données (`prisma/schema.prisma`, modèle `User`)
Ajouts : `restaurantName String @default("")`, `companyName String @default("")`, `legalForm String @default("")` (liste : SRL, SA, SC, SNC, SComm, ASBL, Indépendant, Autre ; `""` = non renseigné), `vatNumber String @default("")` (normalisé `BE0123456789`), `phone String @default("")`, `emailVerifiedAt DateTime?`, `resetTokenHash String? @unique`, `resetExpiresAt DateTime?`, `emailCodeHash String?`. Le code e-mail expire avec le défi existant (`mfaChallengeExpiresAt`).
Après `db push` : `db-lockdown.ts` puis `--check`.

### Validation (une fonction pure partagée, testée)
Les champs du profil passent par une seule fonction (p. ex. `parseProfile` dans `src/lib/people.ts`, à côté de `cleanName`) utilisée par l'inscription, `/dashboard/profil` et l'affichage admin. Le téléphone reprend la règle du formulaire de contact (`src/lib/contact.ts`). BCE : `BE` + 10 chiffres, premier chiffre 0 ou 1, points/espaces ignorés.

### Inscription (`/login?mode=signup`, `signupAction`)
- Champs ci-dessus + `password` + `confirm`. Contrôle navigateur (message immédiat si les deux diffèrent) **et** contrôle serveur (`error=confirm`).
- Crée un `CLIENT` (`emailVerifiedAt: null`), n'ouvre **pas** de session : émet un défi `purpose: "email"`, envoie le code, redirige vers `/mfa/email`.
- Doublon d'adresse : même réponse qu’une adresse neuve (redirection vers `/mfa/email` avec un défi leurre signé pour un `uid` aléatoire qui ne passe jamais, aucune écriture sur le compte existant) et, après la réponse, un e-mail d’avertissement au titulaire (décidé 2026-12-19).

### Code par e-mail (connexion client et inscription)
- `Challenge.purpose` gagne `"email"` ; TTL 600 s. Le code (6 chiffres, `crypto.randomInt`) est stocké haché (SHA-256 avec l'id du défi) dans `emailCodeHash`.
- Connexion client : mot de passe OK → si cookie `device` valide pour ce `uid` et ce `sessionVersion` → session directe ; sinon défi `email` + envoi du code → `/mfa/email`.
- `/mfa/email` : saisie du code, « Renvoyer un code » (nouveau défi, limité), case « Se souvenir de cet appareil 30 jours » cochée par défaut. Succès : `emailVerifiedAt` renseigné si vide, session ouverte, cookie `device` posé si coché, défi effacé.
- Essais : 5 par défi (seau `emailcode:nonce` 5 / 10 min, sans colonne en plus), plus `mfaChecks` existant (uid-ip, uid, uid-day). Renvois : `emailsend:uid` 5 / 1 h.
- Les admins ne passent jamais par ce chemin (TOTP inchangé).

### Appareil reconnu (cookie `device`)
- Signé comme la session (même clé, préfixe de signature distinct `device.`), contenu `{ uid, sv, exp }`, 30 jours, `HttpOnly`, `SameSite=Lax`, `Secure` en production.
- Invalide dès que `User.sessionVersion` change : changement ou réinitialisation de mot de passe, changement d'e-mail ou de rôle. `logoutAction` le laisse en place (« appareil reconnu » ≠ « connecté »).

### Mot de passe oublié
- `/forgot-password` (public) : un champ e-mail. Réponse **toujours identique** : « Si un compte existe pour cette adresse, un e-mail vient d'être envoyé. » Recherche + écriture du jeton + envoi exécutés dans `after()` pour que le délai de réponse ne dépende pas de l'existence du compte. Limites avant tout travail : `reset:email` 3 / 1 h, `reset:ip` 10 / 1 h.
- Jeton : 32 octets aléatoires base64url dans le lien `/reset-password?token=…`, stocké en SHA-256 (`resetTokenHash`), `resetExpiresAt` = +30 min. Une nouvelle demande écrase l'ancienne.
- `/reset-password` (public) : nouveau mot de passe ×2 (min 10). Consommation atomique : `updateMany` où `resetTokenHash = h AND resetExpiresAt > now` qui efface le jeton, change `passwordHash`, `mustChangePassword: false`, incrémente `sessionVersion`, renseigne `emailVerifiedAt` ; `count === 0` → « Lien invalide ou expiré ». Limite `resetsubmit:ip` 10 / 15 min.
- Page sans ressource tierce ; `Referrer-Policy` existant empêche la fuite du jeton. Après succès : redirection `/login?reset=1` (pas de connexion automatique : le code e-mail ou le TOTP admin reste demandé).
- Lien « Mot de passe oublié ? » sur le formulaire de connexion.

### Envoi d'e-mails (`src/lib/mail.ts`, `server-only`)
- `sendMail({ to, subject, text, html })` → `POST https://api.resend.com/emails` avec `RESEND_API_KEY`, expéditeur `MAIL_FROM`. Échec : journalisé, jamais l'adresse en clair dans les logs.
- Hors production sans clé : écrit le message dans le fichier `MAIL_OUTBOX` (JSON lines) si défini, sinon dans la console. En production, une clé manquante est une erreur de configuration (comme `mfaKeyProblem`). C'est ce qui permet aux e-2-e de lire les codes et les liens.
- Deux gabarits texte + HTML sobres en français : « Votre code de connexion » et « Réinitialiser votre mot de passe ». Aucun lien autre que celui de l'action ; l'URL de base est `https://${NEXT_PUBLIC_APP_DOMAIN}` (mon choix), jamais l'en-tête `Host`.
- `.env.example` : `RESEND_API_KEY`, `MAIL_FROM` (placeholders) ; vérifié serveur-seulement par `boundaries.test.ts`.

### Profil et admin
- `/dashboard/profil` : modifier tous les champs du profil (pas l'e-mail). `updateProfile` étendu.
- `/admin/clients/[userId]` : affiche les nouveaux champs et « e-mail vérifié le … ». Un changement d'e-mail par l'admin remet `emailVerifiedAt` à `null` (mon choix).

### Mot de passe : 10 caractères
`MIN_PASSWORD = 10` dans `auth.ts`, utilisé par l'inscription, la réinitialisation, le changement de mot de passe (remplace le `MIN_LENGTH` local) et la création de compte par un admin.

### Déconnexion en rouge
Tous les boutons `logoutAction` (`AppShell`, `/mfa/*`, `/change-password`) : texte et contour dans la couleur d'erreur du système existant (vérifier le jeton dans `globals.css`), contraste AA.

### Proxy
`/forgot-password` et `/reset-password` publics. Le gate `/mfa` accepte le défi `email`. Une session existante qui visite `/forgot-password` est simplement redirigée vers son accueil.

## Tests et vérification
- Unitaires : `parseProfile` (BCE, téléphone, forme juridique), cookie `device` (signature, expiration, `sv`), jeton de réinitialisation (expiré, réutilisé, concurrent), code e-mail (5 essais puis refus).
- `e2e/security.e2e.ts` : inscription complète → code lu dans `MAIL_OUTBOX` → session ; mauvais `confirm` ; connexion sur appareil reconnu sans code ; réinitialisation (réponse identique pour adresse inconnue, lien à usage unique, autres sessions révoquées, cookie `device` invalidé) ; admin toujours en TOTP après réinitialisation.
- `npm run verify`, `npm run security`, puis vérification visuelle Playwright sur :3100 (inscription, code, mot de passe oublié, boutons rouges) et e2e de sécurité sur build de production (règle auth).
- Mettre à jour `.claude/rules/auth-and-landing.md` (tableau des limites, chemins de création de compte, flux code e-mail et réinitialisation).

## Laissé au constructeur
Textes exacts des écrans et e-mails (ton : vouvoiement, sobre), mise en page des formulaires en suivant `AuthShell`, nommage interne.

## Déploiement
`npx prisma db push` → `db-lockdown.ts` + `--check` → domaine vérifié dans Resend (DNS SPF/DKIM chez le registrar) → `RESEND_API_KEY`, `MAIL_FROM` en production → déploiement. Les clients existants reçoivent un code à leur prochaine connexion.
