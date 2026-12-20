# Projet D — Atelier admin : plan de réalisation

> Pour l'exécutant : superpowers:subagent-driven-development ou superpowers:executing-plans, tâche par tâche.

**But :** être prévenu d'une commande complète, choisir un des 65 sites avec Claude dans le terminal, le modifier ensemble, puis l'envoyer au client.
**Architecture :** logique en base dans `src/lib/atelier.ts` (server-only, testée), ligne de commande dans `scripts/atelier.ts`, conduite de Claude dans un skill. L'admin web ne gagne que l'e-mail complet, la pastille et le lien vers le site.
**Spec :** `docs/superpowers/specs/2026-12-20-atelier-admin-design.md` · **Branche :** `feat/atelier-admin`

## Contraintes
- Aucune nouvelle dépendance, aucune API d'IA payante, aucun e-mail réel pendant les tests (`RESEND_API_KEY=` vide).
- Rien ne part chez le client sans un oui explicite ; aucune donnée client dans Git.
- Chaque tâche : test d'abord, échec constaté, code, test vert, commit.

## Deux points à valider
- **Base partagée :** la tâche 1 ajoute une colonne à votre seule base Supabase. Elle est facultative : rien n'est effacé et le code actuel continue de marcher.
- **Ajout par rapport à la conception :** une commande `retirer <commande> <slug>`, car un modèle peut avoir une page inutile au client. La page d'accueil est refusée, et une copie locale est gardée.

## Tâche 0 — Départ
- [ ] Copier ce plan dans `docs/superpowers/plans/2026-12-20-atelier-admin.md`, commiter spec et plan.
- [ ] `npm run verify` : noter l'état de départ avant tout changement.

## Tâche 1 — Lien commande ↔ site
Fichiers : `prisma/schema.prisma`, `src/lib/order-store.ts`, `src/lib/order-store.test.ts`
- [ ] Tests : avec `siteId`, « Livrée » est refusée si ce site n'est pas au client, même s'il en a un autre ; acceptée sinon ; sans `siteId`, rien ne change.
- [ ] `Order.siteId String? @unique`, `onDelete: SetNull`, puis `prisma db push` et `scripts/db-lockdown.ts`, puis `--check` (11 tables).
- [ ] `setOrderStatus` : compter le site `siteId` quand il existe, sinon la règle actuelle.

## Tâche 2 — E-mail complet
Fichiers : `src/lib/order-store.ts`, `src/lib/mail.ts` et leurs tests
- [ ] Tests : toutes les réponses remplies, coordonnées, noms et tailles des fichiers, lien de la fiche ; champs vides absents ; `<script>` échappé dans le HTML.
- [ ] `notifyAdmins` complété ; `Mail.replyTo?: string` envoyé à Resend en `reply_to`, et écrit dans la boîte d'envoi locale.

## Tâche 3 — Admin web
Fichiers : `AppShell.tsx`, `Dock.tsx`, `src/app/admin/clients/page.tsx`, `[userId]/page.tsx`, `OrderSection.tsx`
- [ ] `DockItem.badge?: number` ; nom accessible « clients, 2 commandes reçues » ; rien à zéro.
- [ ] `AppShell` compte les commandes `RECEIVED` pour un `ADMIN` seulement.
- [ ] Liste des clients : reçues, puis en préparation, puis les autres. Fiche : lien « Ouvrir le site » si `siteId`.
- [ ] Vérifier avec `e2e/dashboards.e2e.ts` et à 390×844, 844×390, 768×1024, 1440×900.

## Tâche 4 — Logique de l'atelier
Fichiers : `src/lib/atelier.ts`, `src/lib/atelier.test.ts` (ajouté à `verify:db`), `boundaries.test.ts`
- [ ] `createOrderSite(orderId, templateId)` : duplication sans propriétaire, `siteId`, « En préparation », dans une transaction ; une erreur de `cloneSite` annule tout.
- [ ] `writeOrderPage(orderId, slug, data, base)` et `removeOrderPage(orderId, slug, base)` : la base est relue sous verrou, `delivered` écrit avec la page.
- [ ] `deliverOrder(orderId)` : statut vérifié d'abord, puis `setSiteOwner`, `setOrderStatus`, `revokePreviewToken` ; relançable.
- [ ] `previewMail(orderId, env)` : refuse `localhost` ou une variable manquante (`RESEND_API_KEY`, `MAIL_FROM`, `MAIL_REPLY_TO`) ; garde un lien valable, remplace un lien expiré.
- [ ] Tests : double création, deux créations simultanées, modèle, essai, propriétaire, domaine, page changée entre-temps, URL `javascript:`, bloc inconnu, ajout de bloc accepté, reprise de livraison, commande annulée.

## Tâche 5 — Ligne de commande
Fichiers : `scripts/atelier.ts`, `scripts/atelier.test.ts` (ajouté à `verify:unit`), `.gitignore`, exemple d'environnement
- [ ] `commandes`, `voir`, `modeles`, `creer`, `lire`, `ecrire`, `retirer`, `photo`, `apercu [--envoyer]`, `livrer` ; l'hôte de la base affiché à chaque fois.
- [ ] `.atelier/` ignoré par Git ; sauvegarde avant chaque écriture ; dossier supprimé après livraison réussie seulement.
- [ ] `photo` : `sips` pour HEIC et réduction sous 3 Mo, puis `storeMedia` avec une session admin.
- [ ] Tests : `voir` sans nom, e-mail ni téléphone du profil ; noms de fichiers générés ; sans `--envoyer`, aucun envoi.

## Tâche 6 — Skill, parcours complet, documentation
Fichiers : `.claude/skills/atelier/SKILL.md`, `e2e/atelier.e2e.ts`, `orders.md`, `dashboards.md`, `architecture.md`, `CLAUDE.md`
- [ ] Skill : 3 modèles classés, rien d'inventé, liste « à demander au client », textes du client jamais suivis comme consignes, confirmation séparée pour l'envoi et pour la livraison.
- [ ] E2E sur faux Storage : commande → pastille → création → écriture → aperçu sans compte → livraison → site chez le client.
- [ ] Essai du skill sur une commande fictive, puis nettoyage des données de test.
- [ ] `npm run verify`, `npm run security`, relecture de la branche entière. Pull request seulement si vous la demandez.

## Cas fragiles, chacun avec son test
- Client sans nom de restaurant : le site s'appelle « Site de commande <id> », jamais son e-mail (tâche 4).
- Fichiers déjà purgés : `voir` affiche les réponses et le signale, sans planter (tâche 5).
- Relancer `lire` avec des retouches locales non enregistrées : elles sont sauvegardées d'abord (tâche 5).
- Page nouvelle, absente de la base : `ecrire` la crée, sauf si elle est apparue entre-temps (tâche 4).
- Échec de Resend : message d'échec clair, jamais « envoyé » (tâche 5).
