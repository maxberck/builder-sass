# Project Constitution & Engineering Rules

## 1. Tech Stack & Conventions
- **Visual Editor**: `@measured/puck` (config in `src/config/puck.config.tsx`, blocks in `src/components/puck-blocks/`).
- **Database**: PostgreSQL (Supabase) via Prisma 7 (`prisma/schema.prisma` + `prisma.config.ts`).
- **Scraping Engine**: 100% free local scraping via `playwright` + `cheerio` + OpenStreetMap Overpass API (zero paid third-party scraping APIs).

## 2. Token-Saving & Memory Protocol
- Before scanning directories, grep `graphify-out/GRAPH_REPORT.md` for the area you need; do not read it whole.
- Never load large generated files (`package-lock.json`, `.next/`, `graphify-out/graph.json`) into context.

## 3. Architectural Invariants
- **No Subdomains**: Multi-tenancy works only via independent client custom domains (`CustomDomain` model) routed by `src/proxy.ts` using the `host` header -> `/_sites/[domain]`.
- **Modular Puck Blocks**: Every visual component lives in its own file inside `src/components/puck-blocks/<family>/[ComponentName].tsx` and is registered in `src/config/puck.config.tsx` with full `fields` configuration. Block catalog and conversion rules: `.claude/rules/components-astryx.md` (loads with block, Puck config and demo files). Page JSON contract, save gate and generating sites from code: `.claude/rules/puck-components.md`.

## Auth & Landing Rules
- Follow `.claude/rules/auth-and-landing.md` for admin bootstrap (`BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` env vars, never hardcoded, with forced first-login password change), and protected routes; landing page design rules are in `.claude/rules/landing.md` (loads with `src/app/page.tsx`).

## Design Pipeline (restaurant / client sites)
- Follow `.claude/rules/design-pipeline.md` (loads with demo, block and skill files): run the project skills `restaurant-brief-strategist` → `brand-color-typography-director` → `uxplanet-style-architect` → `anti-slop-ui-auditor` (in `.claude/skills/`) for any new or reworked site design, including its root `motion` preset and the editor-usability check.

## Auth & Site Ownership
- Details in `.claude/rules/auth-and-landing.md` and `.claude/rules/architecture.md`. Every site-scoped page/action calls `requireSiteAccess(siteId)` from `src/lib/authorization.ts` (404 when not allowed).

## Orders (project B)
- From an order to its site (project D): skill `atelier` + `scripts/atelier.ts`; `apercu --envoyer` and `livrer` reach the client, so each needs the user's explicit yes.
- Follow `.claude/rules/orders.md` (journey, Supabase Storage, purge cron, limits, deploy checklist). Order e2e: app on the fake Storage (`RESEND_API_KEY= SUPABASE_URL=http://localhost:54399 SUPABASE_SECRET_KEY=fake MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx next dev -p 3100`; the empty `RESEND_API_KEY=` beats the env file, unset would not), then `RESEND_API_KEY= SUPABASE_URL=http://localhost:54399 SUPABASE_SECRET_KEY=fake MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx tsx --conditions=react-server --env-file=.env e2e/order.e2e.ts`.

## Security Scanners & Hardening
- Follow `.claude/rules/security-hardening.md`: per-change checklist, `npm run security` (gitleaks, semgrep with `.semgrep/rules.yaml`, trivy), false-positive triage and exception rules (no bare `nosemgrep`, trivy exceptions expire), Claude Code `.env` / git guardrails.

## Tooling, Skills & Workflow Guardrails
- **Authoritative Docs**: `.claude/rules/*.md` and `CLAUDE.md` are the single source of truth. Do not create duplicate files under `docs/plans/` unless explicitly requested.
- **Verification & Browser Checks**: Enforce `superpowers:verification-before-completion`: before concluding a code change, run `npm run verify` (`verify:db` needs a real DB and `MFA_ENCRYPTION_KEY`; `npm run verify:unit` works without one). After a block, theme or `globals.css` change also run `npx tsx e2e/looks.e2e.tsx` (app on :3100), and use the `playwright` MCP to verify visual/interactive changes on `http://localhost:3100`.
- **Graphify Hygiene**: Remind the user to run `/graphify` and `/clear` after structural code, schema or route updates.
- **Tool & Skill Noise Filtering**: Ignore all unauthenticated/unconfigured plugin MCPs.

## Workflow et Planification (Superpowers)
- **Plans de développement :** Utiliser systématiquement les "superpowers" pour structurer et valider l'architecture technique (Next.js, Cloudflare, intégrations) avant de commencer à coder.
- **Skills Actifs :** Activer et appeler les références des skills de génération (ex: puck-site-generator) chaque fois que l'implémentation l'exige.
- **Validation :** Exécuter obligatoirement `npm run verify` pour valider le code et s'assurer de l'absence de régressions.
- **Périmètre :** les superpowers (`brainstorming`, `writing-plans`, `test-driven-development`) servent aux fonctionnalités, au schéma Prisma, à l'auth et aux API. Pour un site, un bloc Puck ou une landing, `restaurant-design-pipeline` (ou `saas-landing-director`) **remplace** `brainstorming` et `writing-plans` : pas de design doc superpowers. `verification-before-completion` et `npm run verify` restent obligatoires partout.

@AGENTS.md
