# Guide d'accueil (projet C) — design

Date : 2026-12-19. Suit le projet B (Commande, PR #7). À construire sur une branche partant de `main` une fois B fusionné (C touche `/demo`, le tableau de bord client et `setOrderStatus`, que B modifie).

## Intention

Un restaurateur arrive par la carte de visite (QR → démo). Pour essayer l'éditeur il crée un compte ; aujourd'hui il tombe sur « Aucun site ne vous est encore attribué » et ne peut rien tester. La crainte de l'utilisateur : qu'un client **casse son vrai site** en appliquant n'importe quel style par curiosité, et qu'il voie la base de sites de l'admin.

Donc : dès la création du compte, le client reçoit un **site d'essai** (bac à sable) et un **guide où il fait lui-même chaque geste** (sélectionner, changer de style, annuler, modifier un texte, publier…). Quand son vrai site est livré, il sait s'en servir. Et la base de 65 démos devient privée : seules les 5 démos de l'accueil sont visibles, et le carrousel de styles des clients est limité.

## Objectifs / non-objectifs / anti-objectifs

- Objectifs :
  1. **Base fermée** : seules les 5 démos `FEATURED_DEMO_IDS` sont publiques. `/demos` disparaît, `/demo/<autre>` répond 404, plus aucun lien vers elles.
  2. **Styles limités pour les clients** : le carrousel (et le select « Style » de la barre latérale) d'un client ne propose que les styles autorisés ; l'enregistrement le vérifie côté serveur.
  3. **Déblocage par l'admin** : une liste de styles débloqués pour tous les clients, et des déblocages par client.
  4. **Site d'essai** : un par client sans site, copie d'une des 5 démos, sans photos, sans mise en ligne ; « Essayer un autre modèle » le remplace (et sert de remise à zéro) ; supprimé à la livraison du vrai site.
  5. **Guide interactif** : 10 étapes où l'on agit soi-même, démarrage automatique, quittable, relançable, reprise là où on s'est arrêté (sur tout appareil).
- Non-objectifs : transmettre les modifications de l'essai avec la commande ; guide sur le vrai site ; choisir aujourd'hui quels styles débloquer (l'admin le fera plus tard) ; cacher le code des styles du bundle JavaScript (voir Limites) ; traduire les libellés anglais de Puck.
- Anti-objectifs (échec même si « ça marche ») :
  - une démo hors des 5 visible par un non-admin (page, lien, aperçu, carrousel) ;
  - un client qui enregistre un style non autorisé en contournant le carrousel ;
  - un site d'essai joignable publiquement, ou qui stocke des photos ;
  - un guide qui bloque l'utilisateur (étape impossible, sans « Passer ») ;
  - un guide qui modifie le vrai site d'un client ;
  - une table ajoutée sans `scripts/db-lockdown.ts`.

## Contraintes trouvées dans le code

- Démos : rendues depuis le seed (`RESTAURANTS`, `src/lib/demo.ts`) ; chaque démo existe aussi en base comme `Site` `isTemplate` dont l'`id` est l'id du restaurant (`prisma/seed-restaurants.ts`), donc `cloneSite(FEATURED_DEMO_IDS[i], …)` fonctionne.
- Liens vers `/demos` : `src/app/page.tsx` (lignes 43, 92, 125), `DemoCard`, `landing/ui.tsx`, tests et e2e qui lisent `/demos`. Le commentaire de `FEATURED_DEMO_IDS` dit « All 65 are on /demos ».
- Clonage : `cloneSite(sourceId, name, owner)` (`src/lib/site-admin.ts`) copie pages et `delivered`.
- Styles : `styleFields(type)` (`src/app/editor/[siteId]/styles.ts`) lit les `options` de `variant` / `layout` / `tone` du `puckConfig` ; `PAGE_FIELDS` = `theme` et `motion` (props racine). Un style = un triplet `(type de bloc, prop, valeur)` ; pour la racine, type `root`.
- Enregistrement : `savePage` (`pages.ts`) a déjà une porte serveur (structure verrouillée, URLs) ; la porte des styles s'y ajoute. `saveProposalPage` / `acceptProposal` (admin) ne sont pas limités.
- Photos : `POST /api/media` (`src/app/api/media/route.ts`) ; clic sur photo → `ImagePanel` (`editor-permissions.md`).
- Inscription : `signupAction` crée l'utilisateur avant la vérification e-mail (leurre si l'adresse existe) ; `?next=` est conservé jusqu'au code.
- Livraison : `setOrderStatus(…, "DELIVERED")` (`src/lib/order-store.ts`) exige que le client possède un site (`site.count({ ownerId })`).
- Nouvelle table → `scripts/db-lockdown.ts` puis `--check` (`architecture.md`).

## Approches considérées (site d'essai)

| Approche | Pour | Contre |
|---|---|---|
| **A. Vrai `Site` marqué essai** — retenue | Réutilise clonage, éditeur, Publier, pages, « Revenir au design d'origine » : le guide montre ce que le client aura vraiment | Un site (~65 Ko JSON) par client en attente, supprimé à la livraison |
| B. Essai seulement dans le navigateur | Rien en base | Publier et « Revenir au design d'origine » simulés, deuxième éditeur sans site, perdu en changeant d'appareil |
| C. Une démo partagée remise à zéro chaque nuit | Rien par client | Les clients se marchent dessus |

A est retenue par l'utilisateur. Choix du concepteur annoncés en conversation : guide fait maison (pas de librairie de visite guidée : le canevas Puck est dans une iframe et il faut écouter le store Puck pour valider une étape), progression en base, styles vérifiés côté serveur.

## 1. Base fermée

- `/demo/[site]` : `notFound()` si le restaurant n'est pas dans `FEATURED_DEMO_IDS` (toutes ses pages). Un admin connecté y accède quand même (*choix du concepteur* : utile pour vérifier une démo ; sinon il passe par le catalogue). 
- `/demos` supprimé (404). Liens retirés de l'accueil (`Exemples` pointe vers `#exemples`, « Voir les 65 sites exemples » et « Les 65 sites » disparaissent).
- `/admin/sites` (catalogue) inchangé : l'admin garde les 65.
- `/commander` accepte déjà seulement les 5 (`modelFromKey`) et `Order.demoId` ne contient que celles-ci : rien à changer. Les sites modèles (`isTemplate`) sont admin, donc `SitePreview` et l'éditeur leur répondent déjà 404 pour un client ; le constructeur vérifie qu'aucun modèle n'a de `CustomDomain` (sinon `/_sites/<domaine>` l'exposerait) et qu'aucune autre route ne rend `RESTAURANTS` publiquement (grep de `demoData` / `findDemoPage`).
- Test : une démo hors des 5 → 404 pour anonyme et client ; les 5 → 200.

## 2. Styles autorisés pour un client

Ensemble autorisé pour un site d'un client (`allowedStyles(siteId, userId)`, serveur) = union de :
1. tous les triplets présents dans les pages des 5 démos mises en avant (calculé depuis le seed, en mémoire, une fois) ;
2. tous les triplets présents dans le site lui-même (`puckData` et `delivered` actuels de ses pages, recalculés à chaque enregistrement) : le client ne perd jamais ce que l'admin lui a livré, même si son site vient d'une démo hors des 5, et peut réutiliser un style déjà présent sur un autre bloc du même type (voulu) ;
3. les déblocages globaux ;
4. les déblocages de ce client.

Inclut `theme` et `motion` de la racine (*choix du concepteur* : « Thème » et « Motion » sont des onglets du même carrousel ; les limiter évite d'exposer les autres ambiances de la base).

- **Éditeur** : la page éditeur passe l'ensemble au client ; `styleFields` / `PAGE_FIELDS` filtrent les options du carrousel **et** du select « Style » de la barre latérale. Admin : rien n'est filtré.
- **Serveur** : `savePage`, pour un rôle CLIENT, refuse un triplet hors ensemble (message : « Ce style n'est pas disponible. »). Contrôle récursif dans les slots, comme `sameStructure`. Un bloc sans valeur (style par défaut) passe toujours.
- Un « Revenir au design d'origine » ou une proposition acceptée n'est pas filtré (données serveur / admin).

### Déblocages (admin)

- Modèle `StyleGrant { id, userId String? (null = pour tous, Cascade), key ("type.prop.value"), createdAt }`, sans unicité : un doublon est sans effet (lecture en ensemble, retrait par `deleteMany`). Lockdown RLS après `db push`.
- **Page admin `/admin/styles`** : « Débloqués pour tous ». Liste des styles groupés par type de bloc (nom français `STYLE_NAMES`, esthétique), chaque style marqué « Inclus » (vient des 5 démos, non cochable), coché (débloqué) ou non. Une vignette par style est souhaitable mais facultative (*au constructeur*, en réutilisant le rendu du carrousel si c'est simple). Ajout au dock admin.
- **Fiche client `/admin/clients/[userId]`** : section « Styles débloqués » : même liste, pour ce client ; les globaux apparaissent comme déjà débloqués.
- Actions serveur `requireAdmin()` en première ligne (`catalog.test.ts`). Aucun choix de styles n'est fait dans ce projet : les listes partent vides.

## 3. Site d'essai

- `Site.isTrial Boolean @default(false)`. Nom : « Essai — <nom de la démo> ».
- **Création** (paresseuse, *choix du concepteur*) : quand un CLIENT ouvre `/dashboard` et ne possède **aucun** site, on clone une démo :
  - la démo de sa commande ouverte si elle en a une (`Order.demoId` non nul) ;
  - sinon la démo par défaut `FEATURED_DEMO_IDS[0]`.
  Ainsi rien n'est créé pour un compte jamais vérifié (le tableau de bord exige une session, donc l'e-mail confirmé), ni pour un leurre d'inscription.
- **Entrée « Essayer ce modèle »** : la barre flottante des 5 démos (projet B, « Commander ce modèle ») gagne un second bouton « Essayer ce modèle » → `/essai?modele=<clé>`. Non connecté → inscription/connexion avec `next`, comme `/commander`. Connecté CLIENT sans site réel → crée ou remplace son essai par cette démo, puis `/dashboard` (le guide démarre s'il n'a jamais été fait). Client avec un site réel → `/dashboard`. Admin → son accueil. Clé hors des 5 → démo par défaut.
- **« Essayer un autre modèle »** (carte de l'essai dans le tableau de bord + barre de l'éditeur en essai) : choix parmi les 5 (vignettes) → remplace l'essai (suppression + clonage dans une transaction ; une seule ligne essai par client). Choisir la même démo = remise à zéro. Confirmation par `Modal` (« Vos modifications d'essai seront perdues »).
- **Ce que l'essai interdit** (vérifié côté serveur, pas seulement caché) :
  - photos : `POST /api/media` refuse un site d'essai ; le clic sur photo n'ouvre pas `ImagePanel` mais une bulle « Dans votre vrai site, cliquez sur une photo pour la remplacer » ;
  - domaines : aucune revendication `CustomDomain` ; la page domaines du site répond 404 ;
  - lien d'aperçu et proposition admin : refusés ;
  - catalogue admin : les essais n'apparaissent pas dans `/admin/sites` ni comme « site du client » ; ils ne comptent pas pour `setOrderStatus` (`site.count` filtre `isTrial: false`).
- Publier reste permis : un essai n'a ni domaine (refusé), ni lien d'aperçu (refusé), et une publication client n'écrit pas `delivered` ; il n'est donc joignable que par son propriétaire dans l'éditeur et `SitePreview` (qui exige `requireSiteAccess`).
- **Un seul essai par client** : création et remplacement dans une transaction qui verrouille d'abord la ligne `User` (`FOR UPDATE`) puis relit l'essai ; deux onglets ne créent qu'un essai.
- **Client qui a déjà un vrai site** (*choix du concepteur*) : pas d'essai ni de guide ; il a déjà son site et « Revenir au design d'origine ».
- Bandeau dans l'éditeur et sur la carte du tableau de bord : « Site d'essai — rien n'est mis en ligne ».
- **Suppression** : `setOrderStatus(…, "DELIVERED")` supprime les essais du client dans la même transaction que le changement de statut. Un client qui a reçu un site sans commande (attribution admin) garde son essai jusqu'à une livraison ; le tableau de bord affiche alors les deux, l'essai marqué comme tel (*choix du concepteur*).
- Styles autorisés de l'essai = section 2 (ses propres styles viennent d'une des 5 démos, donc rien de plus).

## 4. Guide

- `User.guideStep Int?` : `null` = jamais commencé, `0..9` = étape en cours, `10` = terminé ou quitté (même valeur). Porté par l'utilisateur, pas par le site : « Essayer un autre modèle » ne le remet pas à zéro (*choix du concepteur*).
- **Démarrage** : automatique à la première ouverture du tableau de bord avec un essai (`guideStep` null). **Relance** : bouton « Guide » sur la carte de l'essai et dans la barre de l'éditeur en essai (reprend à l'étape 0). Le guide n'existe que dans le site d'essai : jamais sur un vrai site.
- **Forme** : une bulle ancrée sur l'élément visé (style de l'app : `card`, pills ; numéro « 3/10 », titre, une phrase, « Passer » et « Quitter »), élément mis en évidence, le reste reste utilisable. On avance **en faisant le geste** ; « Passer » avance sans le geste. Progression enregistrée à chaque étape (action serveur, `requireUser`).

```
┌─ Éditeur ──────────────────────────────────────┐
│            ┌──────────────────────────┐         │
│            │ 3/10 · Changer de style  │         │
│            │ Faites défiler et        │         │
│   (●)◄─────│ cliquez « Appliquer ».   │         │
│            │        Passer · Quitter  │         │
│            └──────────────────────────┘         │
└─────────────────────────────────────────────────┘
```

| # | Où | Geste attendu | Explication |
|---|---|---|---|
| 1 | Tableau de bord | ouvrir l'éditeur de l'essai | « Voici votre site d'essai : essayez tout, rien n'est mis en ligne. » |
| 2 | Dock « Sélection » | activer, puis cliquer une section | sélectionner une partie du site |
| 3 | Carrousel | prévisualiser puis « Appliquer » | changer le style d'une section |
| 4 | Annuler | annuler le dernier changement | « Vous ne pouvez rien casser. » |
| 5 | Dock « Texte » | modifier un texte sur la page | écrire directement |
| 6 | Onglets Thème / Couleur | changer le thème ou la couleur | toute la page / la section |
| 7 | Pages | ouvrir une autre page | les pages du site |
| 8 | Écrans | passer à l'écran téléphone | le site sur mobile |
| 9 | Publier | publier | lecture du message d'état |
| 10 | Revenir au design d'origine | (lecture, bouton désormais visible) | puis fin : « Essayer un autre modèle » ou « Commander ce modèle » |

La phrase sur les photos apparaît au clic sur une photo (section 3), pas comme étape.

- La détection de chaque geste écoute l'état existant (store Puck : sélection, historique, données ; `StylePreview` ; outil du dock ; statut de `Publish`). Ajouter un petit contexte React « guide » autour de l'éditeur et des points d'écoute dans ces composants est permis ; leur comportement ne change pas (*au constructeur*). Les textes exacts des bulles sont *au constructeur* (français, phrases courtes, vouvoiement, cohérents avec l'app) ; l'utilisateur les relira.
- Accessibilité : bulle `role="dialog"` non modale, focus atteignable au clavier, « Quitter » par Échap, rien d'animé sous `prefers-reduced-motion`. Mobile : la bulle ne masque ni l'élément visé ni le dock.

## Limites assumées

- Le code de tous les styles reste dans le bundle JavaScript de l'éditeur (une seule config Puck) : un curieux technique peut le lire. La protection porte sur ce qu'un client voit et enregistre, pas sur le secret du code. *Pour plus tard si besoin* : config Puck réduite côté client.
- L'aperçu `SitePreview` d'un essai fonctionne comme pour tout site.

## Vérification

- Unitaires : 404 des démos hors des 5 ; `allowedStyles` (les 4 sources) ; refus serveur d'un style non autorisé (CLIENT) et acceptation (ADMIN) ; essai : refus média, domaine, aperçu ; suppression à `DELIVERED` ; création paresseuse et remplacement.
- e2e (app sur :3100) : inscription → tableau de bord → guide des 10 étapes au clavier et à la souris à 1440 et 390 px ; « Essayer un autre modèle » ; `dashboards.e2e.ts`, `looks.e2e.tsx`, `npm run verify`.
- `scripts/db-lockdown.ts --check` après `db push`.
- Docs : nouvelle règle `.claude/rules/guide-accueil.md` (ou sections dans `editor-permissions.md` et `dashboards.md`), commentaire de `FEATURED_DEMO_IDS`.

## Ce qui reste au constructeur

Index d'unicité des déblocages globaux, vignettes dans la liste admin, valeur « quitté » de `guideStep`, mécanisme d'écoute des gestes, textes des bulles, emplacement exact des boutons « Guide » et « Essayer un autre modèle ».
