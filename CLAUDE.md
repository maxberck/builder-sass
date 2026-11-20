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
- After any structural change, remind the user to run `/graphify` and `/clear`.

## 3. Architectural Invariants
- **No Subdomains**: Multi-tenancy works EXCLUSIVELY via independent client custom domains (`CustomDomain` model) routed by `src/proxy.ts` using the `host` header -> `/_sites/[domain]`.
- **Modular Puck Blocks**: Every visual component lives in its own file inside `src/components/puck-blocks/[ComponentName].tsx` and is registered in `src/config/puck.config.tsx` with full `fields` configuration.
- **Quality Gate**: Always run `npx tsc --noEmit` before concluding any implementation task.

## Auth & Landing Rules
- Follow `.claude/rules/auth-and-landing.md` for admin bootstrap (`maxence@ipn.be` / `password` with forced first-login password change), protected routes, and anti-AI-slop SaaS landing page design.
