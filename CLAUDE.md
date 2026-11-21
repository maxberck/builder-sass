# Project Constitution & Engineering Rules

## 1. Tech Stack & Conventions
- **Framework**: Next.js (App Router, `src/` directory), TypeScript strict.
- **UI & Styling**: Tailwind CSS, `shadcn/ui`, `framer-motion`, `lucide-react`.
- **Visual Editor**: `@measured/puck` (config in `src/config/puck.config.tsx`, blocks in `src/components/puck-blocks/`).
- **Database**: PostgreSQL (Supabase) via Prisma 7 (`prisma/schema.prisma` + `prisma.config.ts`).
- **Scraping Engine**: 100% free local scraping via `playwright` + `cheerio` + OpenStreetMap Overpass API (zero paid third-party scraping APIs).

## 2. Token-Saving & Memory Protocol (CRITICAL)
- **ALWAYS** read `graphify-out/GRAPH_REPORT.md` first (if present) before scanning directories or reading multiple files.
- Never load large generated files (`package-lock.json`, `.next/`, `graphify-out/graph.json`) into context.

## 3. Architectural Invariants
- **No Subdomains**: Multi-tenancy works EXCLUSIVELY via independent client custom domains (`CustomDomain` model) routed by `src/proxy.ts` using the `host` header -> `/_sites/[domain]`.
- **Modular Puck Blocks**: Every visual component lives in its own file inside `src/components/puck-blocks/[ComponentName].tsx` and is registered in `src/config/puck.config.tsx` with full `fields` configuration.

## Auth & Landing Rules
- Follow `.claude/rules/auth-and-landing.md` for admin bootstrap (`maxence@ipn.be` / `password` with forced first-login password change), protected routes, and anti-AI-slop SaaS landing page design.

## Design Pipeline (restaurant / client sites)
- Follow `.claude/rules/design-pipeline.md`: run the project skills `restaurant-brief-strategist` → `brand-color-typography-director` → `uxplanet-style-architect` → `anti-slop-ui-auditor` (in `.claude/skills/`) for any new or reworked site design, including its root `motion` preset and the editor-usability check.

## Auth & Site Ownership
- Session: HTTP-only signed cookie (HMAC-SHA256, `AUTH_SECRET`) in `src/lib/auth.ts`, revocable via `User.sessionVersion`; DB-backed guards `getCurrentSession()` / `requireUser()` / `requireAdmin()` in `src/lib/authorization.ts`.
- Login, signup and password change are throttled by `src/lib/rate-limit.ts` (`RateLimit` model, atomic fixed window).
- `/login` handles both sign in and self-service sign up (`?mode=signup`, always `role: "CLIENT"`); `/change-password` enforces `mustChangePassword`.
- `/admin/clients` (admin only): provision CLIENT accounts with a temporary password and assign site owners.
- `Site.ownerId` -> `User` isolates sites per user; every site-scoped page/action calls `requireSiteAccess(siteId)` from `src/lib/authorization.ts` (404 when not allowed).

## Tooling, Skills & Workflow Guardrails
- **Authoritative Docs**: `.claude/rules/*.md` and `CLAUDE.md` are the single source of truth. Do not create duplicate files under `docs/plans/` unless explicitly requested.
- **Superpowers Discipline**: Invoke `superpowers:brainstorming`, `superpowers:writing-plans`, and `superpowers:test-driven-development` **only** for new features, Prisma/schema changes, auth/security logic, or API endpoints — never for minor CSS/UI or copy adjustments.
- **Verification & Browser Checks**: Enforce `superpowers:verification-before-completion` (`npx tsx src/lib/auth.test.ts`, `npx tsx src/lib/hosts.test.ts`, `npx tsx --env-file=.env src/lib/rate-limit.test.ts` (real DB), `npx tsx src/lib/contact.test.ts`, `npx tsx --env-file=.env src/lib/contact-messages.test.ts` (real DB), `npx tsx src/components/puck-blocks/themes.test.ts`, `npx tsx src/components/puck-blocks/Menu.test.ts`, `npx tsx src/components/puck-blocks/variants.test.ts`, `npx tsx src/lib/demo.test.ts`, `npx tsx "src/app/editor/[siteId]/slug.test.ts"`, `npx tsx prisma/restaurants/restaurants.test.ts`, `npx tsc --noEmit`, `npm run lint`) before concluding any task, and use the `playwright` MCP to verify visual/interactive changes on `http://localhost:3100`.
- **Graphify Hygiene**: Remind the user to run `/graphify` and `/clear` after structural code, schema, route, or `.md` updates. Never load `graphify-out/graph.json` directly (consult `graphify-out/GRAPH_REPORT.md` instead).
- **Tool & Skill Noise Filtering**: Ignore all `qt-development-skills:*` skills and all unauthenticated/unconfigured plugin MCPs (`figma`, `linear`, `notion`, `slack`, `gmail`, `google calendar`, `atlassian`, `datadog`, etc.).
