# Commande (projet B) — design

Date : 2026-12-19 · Branche : `feat/commande` (depuis `main` après la PR #6, projet A « Compte et sécurité client »).

## Intention

Les restaurateurs arrivent depuis une carte de visite (QR → démo → « commander »). Aujourd'hui une démo ne mène nulle part et un nouveau client voit « Aucun site ne vous est encore attribué ». La commande leur permet de dire « je veux ce site » et de transmettre de quoi construire **un premier site qui a déjà l'ambiance de leur restaurant** : leur cuisine, leur clientèle, leur salle, leur carte et leurs photos. L'admin reçoit la commande, construit le site (clonage existant) et le livre.

On ne vend pas une liste de pages ou de fonctionnalités : le client commande, on livre un site construit avec ce qu'il a donné.

## Objectifs / non-objectifs / anti-objectifs

- Objectifs :
  1. Un bouton « Commander » sur les **5 démos mises en avant** de l'accueil (`FEATURED_DEMO_IDS`, `src/lib/demo.ts`) et un bouton « Autre style ».
  2. Un formulaire simple, chaque champ expliqué, avec envoi de fichiers (carte, photos, logo) et un encadré « Comment ça se passe ».
  3. La commande arrive chez l'admin (e-mail + fiche client) avec ses fichiers téléchargeables.
  4. Le client voit l'état de sa commande dans son tableau de bord.
  5. Un rendu soigné, dans le système visuel de l'app (`AppShell`, `card`, pills de `src/components/ui/pills`), vérifié sur mobile et ordinateur.
- Non-objectifs : paiement (projet facturation, voir « Ce qui viendra ensuite »), conditions de vente / contrat, clonage automatique du site, modification d'une commande après envoi, messagerie client ↔ admin, lien commande ↔ site, bouton sur les 60 autres démos de `/demos`, Google Drive.
- Anti-objectifs (échec même si « ça marche ») :
  - un fichier de commande lisible publiquement ou par un autre client ;
  - un client qui voit la commande d'un autre ;
  - des octets de fichiers stockés dans Postgres ;
  - la clé secrète Supabase dans un bundle client ou un log ;
  - la table `Order` laissée lisible par `anon`/`authenticated` après `db push` ;
  - un formulaire qui ressemble à un questionnaire administratif : il doit être court, explicatif et rassurant.

## Contraintes trouvées dans le code

- Démos : `/demo/[site]` est public, rendu Puck en lecture seule, sans chrome d'app. Les 5 démos mises en avant sont rendues sur l'accueil par `DemoCard` (`bento`) ; `/demos` liste les 65 (`detailed`).
- Compte : la connexion et l'inscription acceptent `?next=` (`safeNext`, chemin interne avec query autorisé) et le gardent à travers le code e-mail (projet A).
- Fichiers existants (`Media`) : octets en Postgres, 3 Mo, images seulement, URL publique non devinable. Inadapté ici (PDF, photos lourdes, fichiers privés).
- Upload via nos fonctions Vercel : le corps d'une requête est limité à ~4,5 Mo, donc les fichiers vont **directement du navigateur à Supabase Storage** par URL d'upload signée.
- CSP (`next.config.ts`) : `connect-src 'self'` ; il faut y ajouter l'origine Supabase du projet.
- E-mail : `sendMail` (`src/lib/mail.ts`, Resend, outbox en dev).
- Limites (`src/lib/rate-limit.ts`, buckets `RateLimit`), gardes (`requireUser`, `requireAdmin`), test statique de première ligne des actions (`catalog.test.ts`), test des frontières serveur/client (`boundaries.test.ts`).
- Plan gratuit Supabase (pricing, lu le 2026-12-19) : base 500 Mo, Storage 1 Go, 50 Mo max par fichier ; bucket privé par défaut, avec `allowedMimeTypes` et `fileSizeLimit`. Clé serveur : clé secrète `sb_secret_…` dans l'en-tête `apikey` (la `service_role` historique est dépréciée début 2027).

## Approches considérées (stockage des fichiers)

| Approche | Pour | Contre |
|---|---|---|
| A. Octets en Postgres (comme `Media`) | Aucun nouveau service | Une commande = 30 à 50 Mo ; la base gratuite (500 Mo) tient ~15 commandes ; base et sauvegardes alourdies |
| **B. Supabase Storage, bucket privé, stockage temporaire** — retenue | Fait pour ça, 1 Go séparé, base légère, originaux en pleine qualité, déjà dans le compte Supabase | Une clé secrète et une URL en plus (local + Vercel) |
| C. Photos réduites dans le navigateur puis Postgres | Pas de service en plus | Photos dégradées pour construire le site ; les PDF restent lourds |
| D. Google Drive | Familier | Compte de service sans quota (Drive partagé = Workspace payant) ou OAuth à renouveler : beaucoup de plomberie |

B est retenue par l'utilisateur : les fichiers sont de la matière première temporaire ; les photos retenues finissent dans le site via l'éditeur (`Media`) comme aujourd'hui, puis les fichiers de la commande sont supprimés.

## Parcours

1. **Accueil `#modeles`** : chaque carte des 5 démos garde « voir la démo » et gagne « Commander ce modèle ». Après les 5 cartes, une carte/bouton « Autre style » (« Aucun ne vous ressemble ? Décrivez-nous ce que vous aimez »).
2. **Démo mise en avant (`/demo/<clé>`)** : un bouton flottant « Commander ce modèle » (bas d'écran, style de l'app, indépendant du thème du restaurant, ne masque pas le contenu sur mobile). Absent des autres démos.
3. Les deux mènent à `/commander?modele=<clé>` (ou `/commander` pour « Autre style »). Une clé hors des 5 → traitée comme « Autre style ».
4. Non connecté → `/login?next=/commander?modele=<clé>`, inscription ou connexion (onglet inscription mis en avant), code e-mail, retour sur le formulaire.
5. Admin connecté → redirigé vers son accueil (un admin ne commande pas).
6. Client avec une commande ouverte (`RECEIVED` ou `IN_PROGRESS`) → `/commander` affiche cette commande (« Votre commande est en préparation ») au lieu d'un nouveau formulaire. *Choix du concepteur* : une seule commande ouverte par client.
7. Envoi → page de confirmation, e-mail aux admins, et le tableau de bord du client montre la commande.

## Le formulaire (`/commander`)

Dans `AppShell` (client). En-tête : la vignette et le nom du modèle choisi (ou « Autre style »), avec « changer de modèle » vers `/#modeles`.

| Champ | Obligatoire | Aide affichée (texte de départ, ajustable) | Limite |
|---|---|---|---|
| Nom du restaurant | — | affiché depuis le profil (`restaurantName`), lien « modifier » vers le profil | — |
| Votre cuisine | oui | « Ex. : bistrot belge, ramen, pizza au feu de bois… » | 200 |
| Votre clientèle | oui | « Qui vient chez vous ? Familles, midi d'affaires, couples le soir… » | 500 |
| L'ambiance du lieu | non | « Décrivez votre salle en quelques mots : chaleureuse, design, rustique… » | 1000 |
| Le style souhaité | oui, **seulement « Autre style »** | « Un site que vous aimez, des couleurs, une impression à donner… » | 1000 |
| Autre chose à savoir | non | « Horaires particuliers, plats signatures, ce qui vous rend fier… » | 2000 |
| Vos fichiers | non | « Votre carte, des photos de la salle et des plats, votre logo. Les photos de téléphone conviennent. » | voir Fichiers |

Encadré « Comment ça se passe » (texte validé) :
1. Vous nous parlez de votre restaurant et envoyez vos photos et votre carte.
2. Nous préparons votre site avec votre ambiance et vos informations.
3. Vous le découvrez dans votre espace dès qu'il est prêt.

Pas de prix ni de délai (facturation plus tard). Bouton « Envoyer ma commande ».

Exigences de rendu : champs étiquetés et aides reliées (`aria-describedby`), erreurs affichées à côté du champ en gardant ce qui a été tapé (comme l'inscription du projet A), zone de dépôt + bouton « choisir des fichiers » utilisable au clavier, progression par fichier, retrait d'un fichier avant envoi, bouton d'envoi désactivé pendant un upload. Mobile d'abord (le client arrive par QR, téléphone en main) : sur mobile, le sélecteur propose l'appareil photo et la galerie.

## Fichiers (Supabase Storage)

- Bucket privé `commandes`, `fileSizeLimit` 20 Mo, `allowedMimeTypes` : `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `image/heif`, `application/pdf` (les photos d'iPhone sont en HEIC). Créé une fois par un script (`scripts/storage-setup.ts`), idempotent.
- 10 fichiers maximum par commande.
- Chemin : `<userId>/<uploadId>/<aléa>.<ext>` ; `uploadId` = identifiant aléatoire du formulaire en cours (généré côté serveur au rendu de la page) ; le nom d'origine n'est jamais dans le chemin, il est gardé dans `Order.files`.
- Upload : action serveur `prepareOrderUpload({ uploadId, name, size, type })` → `requireUser` (client), limite de débit, contrôle type/taille/nombre, renvoie une URL d'upload signée (valable 2 h) ; le navigateur envoie le fichier directement à Supabase.
- Envoi de la commande : le serveur reçoit la liste des chemins, vérifie que chacun commence par `<userId>/<uploadId>/`, qu'il existe dans le bucket, et lit taille et type depuis Storage (jamais depuis le navigateur), puis enregistre.
- Téléchargement admin : action serveur `requireAdmin` qui crée une URL signée de courte durée (5 min) avec téléchargement forcé (pas d'affichage dans le navigateur).
- Suppression :
  - fichiers d'une commande `DELIVERED` ou `CANCELLED` depuis 30 jours → supprimés, `filesPurgedAt` rempli ; l'admin voit « fichiers supprimés le … » ;
  - fichiers orphelins (formulaire abandonné) de plus de 24 h → supprimés.
  - Déclencheur : une route `GET /api/cron/purge-commandes` protégée par `CRON_SECRET` (en-tête `Authorization: Bearer`), appelée une fois par jour par Vercel Cron (`vercel.json`).
- Accès Storage : appels REST `fetch` côté serveur uniquement (pas de nouvelle dépendance), module `src/lib/order-storage.ts` avec `import "server-only"`. Endpoints exacts à vérifier dans la référence OpenAPI de Storage (https://supabase.github.io/storage/) — non trouvés dans la doc lue.
- Variables : `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (serveur seulement), `CRON_SECRET`. Ajoutées à `.env.example` (valeurs factices), à la liste des secrets de `auth-and-landing.md` et vérifiées par `boundaries.test.ts`. CSP : `connect-src` gagne l'origine de `SUPABASE_URL`.

## Modèle de données (`prisma/schema.prisma`)

```prisma
// A client's request for a site (project B). Payment fields come with the billing project.
model Order {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  demoId        String?   // one of FEATURED_DEMO_IDS; null = « Autre style »
  cuisine       String
  clientele     String
  ambiance      String    @default("")
  styleWish     String    @default("") // « Autre style » only
  notes         String    @default("")
  files         Json      @default("[]") // [{ path, name, size, mime }] read back from Storage at submit
  status        String    @default("RECEIVED") // RECEIVED | IN_PROGRESS | DELIVERED | CANCELLED
  statusAt      DateTime  @default(now()) // last status change (purge counts from DELIVERED / CANCELLED)
  filesPurgedAt DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([userId])
  @@index([status])
}
```

`User` gagne `orders Order[]`. Après `db push` : `scripts/db-lockdown.ts` puis `--check` (10 tables). Le client est supprimé → ses commandes aussi (`Cascade`) ; la purge doit alors aussi supprimer ses fichiers (le dossier `<userId>/` sans commande devient orphelin et part avec la règle des 24 h).

## Côté admin

- E-mail à chaque admin (`role = ADMIN`) à l'envoi : « Nouvelle commande — <nom du restaurant> », modèle choisi, lien vers la fiche client. Envoyé dans `after()` ; un échec d'envoi n'empêche pas la commande.
- `/admin/clients` : un badge « Commande reçue » / « En préparation » sur les clients concernés.
- `/admin/clients/[userId]` : section « Commande » : modèle (lien vers la démo), champs, liste des fichiers (nom, taille, bouton télécharger), statut avec boutons « Passer en préparation », « Marquer livrée », « Annuler ». Le clonage existant reste l'outil pour construire le site.

## Côté client

- `/dashboard` sans site et avec une commande ouverte : la carte « Aucun site ne vous est encore attribué » devient « Commande reçue » / « Votre site est en préparation », avec le modèle choisi et la date.
- Sans site ni commande : un lien « Choisir un modèle » vers `/#modeles` remplace le renvoi vers l'agence.
- Commande livrée : le site attribué s'affiche comme aujourd'hui ; plus de carte de commande.

## Sécurité et limites

- Toutes les actions commencent par leur garde (`requireUser` client, `requireAdmin`) ; `catalog.test.ts` étendu.
- Limites de débit : `prepareOrderUpload` 30/h par utilisateur ; envoi de commande 3/jour par utilisateur.
- Validation serveur de tous les champs (longueurs, obligatoires, `demoId` dans la liste) ; textes affichés comme texte (jamais du HTML).
- Les fichiers ne sont jamais servis depuis notre domaine ; le type déclaré au bucket n'est pas une preuve du contenu, d'où le téléchargement forcé côté admin.

## Ce qui viendra ensuite (pour ne pas le bloquer)

Projet facturation (Stripe) : 20 € d'acompte à la commande, puis 80 € à la validation du site (= 1er mois de 100 €) et 11 mensualités au même jour ; site refusé → masqué puis supprimé après un délai. Le statut de `Order` accueillera une étape de paiement (ex. `AWAITING_PAYMENT` avant `RECEIVED`) et un identifiant client Stripe ; rien dans ce design ne doit l'empêcher.

## Tests attendus

- Unitaires : validation des champs, choix du modèle (clé inconnue → Autre style), contrôle des chemins de fichiers (préfixe, nombre, taille, type), règles de purge (dates, statuts).
- E2E : parcours démo → inscription → formulaire (`next` conservé) → envoi → e-mail admin dans l'outbox → commande visible dans l'admin et le tableau de bord ; un client ne voit pas la commande d'un autre ; un chemin de fichier d'un autre utilisateur est refusé.
- Rendu : vérification visuelle à 390×844, 844×390, 768×1024, 1440×900 (accueil, bouton flottant de démo, formulaire, tableau de bord, fiche admin).

## Choix du concepteur (après relecture)

- **API Storage** : la première tâche du plan est un essai qui vérifie, sur un vrai bucket, les cinq opérations (URL d'upload signée, lecture taille/type d'un objet sans le télécharger, liste d'un préfixe, suppression, URL de téléchargement signée avec téléchargement forcé) et la clé `sb_secret_` dans `apikey`. Si la lecture taille/type sans téléchargement n'existe pas, on liste le dossier `<userId>/<uploadId>/` (la liste renvoie les métadonnées) ; la règle « taille et type lus depuis Storage » reste.
- **Projet Supabase** : le même que la base (un seul projet existe). Étapes manuelles listées dans le plan : créer la clé secrète dans le tableau de bord Supabase, renseigner `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CRON_SECRET` en local et sur Vercel, lancer `scripts/storage-setup.ts`. L'upload navigateur → Storage est cross-origin : CSP `connect-src` + vérifier que le PUT passe le CORS de Supabase (dans l'essai).
- **Rechargement de page pendant l'envoi** : `uploadId` et la liste des fichiers déjà envoyés sont gardés dans le `sessionStorage` de l'onglet ; au rechargement, le formulaire reprend le même `uploadId` (le serveur revérifie le préfixe) et réaffiche les fichiers. Les champs texte sont gardés de la même façon. Un téléphone qui recharge ne perd rien.
- **Cron** : Vercel Cron quotidien (compatible Hobby et Pro, heure approximative suffisante). `CRON_SECRET` comparé en temps constant (`timingSafeEqual`). Pas de purge de secours : un jour manqué ne fait que retarder la suppression.
- **Une seule commande ouverte** : contrôlée dans une transaction interactive qui verrouille la ligne `User` (`SELECT … FOR UPDATE`, même schéma que `lockSite`), puis vérifie l'absence de commande `RECEIVED`/`IN_PROGRESS` avant de créer. Pas d'index partiel (non exprimable par `db push`).
- **Statuts** : en avant seulement — `RECEIVED → IN_PROGRESS → DELIVERED`, et `CANCELLED` depuis `RECEIVED` ou `IN_PROGRESS`. Aucun retour arrière. Chaque changement met `statusAt` à jour ; la purge compte 30 jours depuis `statusAt`. Après une annulation, le client peut commander à nouveau (nouvelle commande, nouveaux fichiers).
- **« Marquer livrée »** n'est possible que si le client possède au moins un site (sinon le bouton est désactivé avec « Attribuez d'abord un site à ce client »). Le tableau de bord n'affiche donc jamais « Aucun site » après une livraison.
- **Nom du restaurant** : obligatoire à l'inscription (`parseProfile`) mais vide pour les comptes créés par l'admin avant le projet A. Si vide, le formulaire affiche un champ « Nom du restaurant » obligatoire qui met aussi le profil à jour ; l'e-mail et la fiche ne sont jamais sans nom.
- **Bouton flottant des démos** : simple lien, visible par tous ; un admin qui clique est redirigé vers son accueil (étape 5 du parcours).
- **Identifiant du modèle** : l'URL porte la clé de route (`demoSiteKey`, ex. `kuro`) ; la base stocke l'id stable du seed (`demo-resto-kuro`, celui de `FEATURED_DEMO_IDS`). L'admin voit le nom du modèle retrouvé depuis cet id ; un id disparu du seed s'affiche brut.
- **Aperçus** : les HEIC ne s'affichent pas dans un navigateur ; la liste des fichiers montre nom, taille et icône de type, sans vignette, pour tous les fichiers (même rendu partout).

## Laissé au constructeur

- Faux Storage pour les tests (serveur local ou module injecté) plutôt qu'un vrai bucket.
- Découpage des composants du formulaire et de la zone de dépôt.
- Wording final des aides (le tableau donne le ton).
