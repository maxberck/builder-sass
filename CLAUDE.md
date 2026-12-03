# Project Constitution & Engineering Rules

## 1. Tech Stack & Conventions
- **Visual Editor**: `@measured/puck` (config in `src/config/puck.config.tsx`, blocks in `src/components/puck-blocks/`).
- **Database**: PostgreSQL (Supabase) via Prisma 7 (`prisma/schema.prisma` + `prisma.config.ts`).
- **Scraping Engine**: 100% free local scraping via `playwright` + `cheerio` + OpenStreetMap Overpass API (zero paid third-party scraping APIs).

## 2. Token-Saving & Memory Protocol (CRITICAL)
- Before scanning directories, grep `graphify-out/GRAPH_REPORT.md` for the area you need; do not read it whole.
- Never load large generated files (`package-lock.json`, `.next/`, `graphify-out/graph.json`) into context.

## 3. Architectural Invariants
- **No Subdomains**: Multi-tenancy works EXCLUSIVELY via independent client custom domains (`CustomDomain` model) routed by `src/proxy.ts` using the `host` header -> `/_sites/[domain]`.
- **Modular Puck Blocks**: Every visual component lives in its own file inside `src/components/puck-blocks/<family>/[ComponentName].tsx` and is registered in `src/config/puck.config.tsx` with full `fields` configuration. Block catalog and conversion rules: `.claude/rules/components-astryx.md` (loads with block, Puck config and demo files). Page JSON contract, save gate and generating sites from code: `.claude/rules/puck-components.md`.

## Auth & Landing Rules
- Follow `.claude/rules/auth-and-landing.md` for admin bootstrap (`BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` env vars, never hardcoded, with forced first-login password change), and protected routes; landing page design rules are in `.claude/rules/landing.md` (loads with `src/app/page.tsx`).

## Design Pipeline (restaurant / client sites)
- Follow `.claude/rules/design-pipeline.md` (loads with demo, block and skill files): run the project skills `restaurant-brief-strategist` → `brand-color-typography-director` → `uxplanet-style-architect` → `anti-slop-ui-auditor` (in `.claude/skills/`) for any new or reworked site design, including its root `motion` preset and the editor-usability check.

## Auth & Site Ownership
- Details in `.claude/rules/auth-and-landing.md` and `.claude/rules/architecture.md`. Every site-scoped page/action calls `requireSiteAccess(siteId)` from `src/lib/authorization.ts` (404 when not allowed).

## Security Scanners & Hardening
- Follow `.claude/rules/security-hardening.md`: per-change checklist, `npm run security` (gitleaks, semgrep with `.semgrep/rules.yaml`, trivy), false-positive triage and exception rules (no bare `nosemgrep`, trivy exceptions expire), Claude Code `.env` / git guardrails.

## Tooling, Skills & Workflow Guardrails
- **Authoritative Docs**: `.claude/rules/*.md` and `CLAUDE.md` are the single source of truth. Do not create duplicate files under `docs/plans/` unless explicitly requested.
- **Superpowers Discipline**: Invoke `superpowers:brainstorming`, `superpowers:writing-plans`, and `superpowers:test-driven-development` **only** for new features, Prisma/schema changes, auth/security logic, or API endpoints — never for minor CSS/UI or copy adjustments.
- **Verification & Browser Checks**: Enforce `superpowers:verification-before-completion` (`npx tsx --conditions=react-server src/lib/auth.test.ts`, `npx tsx src/lib/hosts.test.ts`, `npx tsx --conditions=react-server src/lib/totp.test.ts`, `npx tsx --conditions=react-server --env-file=.env src/lib/mfa.test.ts` (real DB, needs `MFA_ENCRYPTION_KEY`), `npx tsx --conditions=react-server --env-file=.env src/lib/rate-limit.test.ts` (real DB), `npx tsx src/lib/contact.test.ts`, `npx tsx src/lib/media.test.ts`, `npx tsx --conditions=react-server --env-file=.env src/lib/contact-messages.test.ts` (real DB), `npx tsx src/components/puck-blocks/themes.test.ts`, `npx tsx src/components/puck-blocks/Menu.test.ts`, `npx tsx src/components/puck-blocks/variants.test.ts`, `npx tsx src/components/puck-blocks/signatures.test.ts`, `npx tsx src/components/puck-blocks/editing.test.ts`, `npx tsx src/components/puck-blocks/image-props.test.ts`, `npx tsx src/lib/demo.test.ts`, `npx tsx src/lib/boundaries.test.ts`, `npx tsx "src/app/editor/[siteId]/slug.test.ts"`, `npx tsx "src/app/editor/[siteId]/styles.test.ts"`, `npx tsx --conditions=react-server --env-file=.env "src/app/editor/[siteId]/pages.test.ts"` (real DB), `npx tsx prisma/restaurants/restaurants.test.ts`, `npx tsx src/lib/catalog.test.ts`, `npx tsx src/lib/people.test.ts`, `npx tsx --conditions=react-server --env-file=.env src/lib/proposals.test.ts` (real DB), `npx tsx --conditions=react-server --env-file=.env src/lib/accounts.test.ts` (real DB), `npx tsx src/lib/puck-builder.test.ts`, `npx tsx --conditions=react-server --env-file=.env src/lib/media-store.test.ts` (real DB), `npx tsx --conditions=react-server --env-file=.env src/lib/site-admin.test.ts` (real DB, needs `MFA_ENCRYPTION_KEY`), `npx tsc --noEmit`, `npm run lint`; after a block, theme or `globals.css` change also `npx tsx e2e/looks.e2e.tsx`, app on :3100) before concluding any task, and use the `playwright` MCP to verify visual/interactive changes on `http://localhost:3100`.
- **Graphify Hygiene**: Remind the user to run `/graphify` and `/clear` after structural code, schema or route updates. Never load `graphify-out/graph.json` directly (consult `graphify-out/GRAPH_REPORT.md` instead).
- **Tool & Skill Noise Filtering**: Ignore all unauthenticated/unconfigured plugin MCPs.

@AGENTS.md
