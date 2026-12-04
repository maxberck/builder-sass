---
name: puck-site-generator
description: Generates or adapts complete Puck site pages from validated specs using src/lib/puck-builder.ts (buildPage, buildSite, validatePage) and prisma/restaurants seeds for @measured/puck 0.20.2. Use when creating a new client site, seeding a demo, or adapting a validated landing design into persisted pages.
when_to_use: Trigger when assembling validated specs into PuckData pages or prisma/restaurants seeds.
argument-hint: "[site-slug]"
arguments:
  - slug
disable-model-invocation: true
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
---

## Contrat strict de génération et d'adaptation

Avant toute écriture pour `$slug`, lire :
1. `src/lib/puck-builder.ts`
2. `src/config/puck.config.tsx`
3. `prisma/restaurants/kit.ts`

### Règles impératives (faible degré de liberté)
- **Construction typée :** toujours construire les pages avec `buildPage` / `buildSite` à partir des `defaultProps` réels des blocs ; ne jamais inventer de valeur `variant`, `layout`, `theme`, `motion` ou `tone` absente des registres.
- **Structure verrouillée (`@measured/puck` 0.20.2) :** `Navbar` en premier élément, `Footer` en dernier élément, exactement un `h1` par page, et `zones` toujours absent ou `{}`.
- **Sécurité :** vérifier l'absence de schémas `javascript:`, `vbscript:` ou `data:` non-image (`unsafeUrl`) et appeler `validatePage()` avant toute écriture Prisma.
- **Cache :** après écriture directe en base, invalider via `updateTag(sitePageTag(domain, slug))` ou redémarrer le serveur dev.

### Boucle de validation obligatoire
Exécuter ces trois vérifications dans l'ordre et corriger toute erreur avant de conclure :
1. `npx tsx src/lib/puck-builder.test.ts`
2. `npx tsx --conditions=react-server src/app/editor/[siteId]/slug.test.ts`
3. `npx tsx src/components/puck-blocks/editing.test.ts`