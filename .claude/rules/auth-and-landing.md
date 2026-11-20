# Authentication, Admin Bootstrap & Anti-AI-Slop Landing Rules

## Bootstrap Admin Account
- Initial admin user (created/ensured via seed or first-run bootstrap):
  - Email: `maxence@ipn.be`
  - Initial password: `password` (hashed with `scrypt` / `crypto.scryptSync` + per-user random salt, never stored in plain text)
  - Flag: `mustChangePassword: true` on initial creation.
- Forced password change flow:
  - When a user with `mustChangePassword === true` logs in, redirect them to `/change-password` and block access to `/admin`, `/dashboard`, and `/editor` until they set a new password (updating `passwordHash` and setting `mustChangePassword: false`).

## Session & Route Protection
- Use an HTTP-only, `SameSite=Lax`, signed session cookie (`AUTH_SECRET` from env with a safe dev fallback only if needed, clearly marked with `shortcut:`).
- Protect `/admin`, `/dashboard`, and `/editor` (plus their mutations/server actions). Keep `/_sites/[domain]` public for rendered client sites.
- Provide clean login (`/login`) and logout (`POST /api/auth/logout` or server action) routes/flows.

## Anti-AI-Slop Landing Page (`src/app/page.tsx`)
- Design like a serious European B2B SaaS product, NOT generic AI templates:
  - Avoid cliché neon/purple-to-pink gradients, floating glassmorphism blobs, 3D robot/abstract renders, and empty filler metrics.
  - Use restrained editorial typography, clear visual hierarchy, high-contrast surfaces, and concrete domain copy (custom domains without subdomains, controlled Puck drag-and-drop editing, reusable imported blocks, B2B lead prospecting).
  - Leverage `design:design-system`, `design:ux-copy`, and `design:accessibility-review` skills before finalizing.

## Visual Direction Reference (`https://kovalseo.com/`)
- Inspect `https://kovalseo.com/` with Playwright MCP to capture its layout rhythm, section cadence, typography scale, palette, spacing, and card/CTA patterns.
- Reinterpret that aesthetic into a clean, distinctive SaaS homepage in `src/app/page.tsx` (do NOT copy KovalSEO trademarks, logos, or verbatim copy):
  - Adapt all copy, features, pricing/offerings, and social proof placeholders to our website-builder SaaS (independent custom domains without subdomains, controlled client drag-and-drop editor, reusable block library, B2B prospecting).
  - Mark any temporary business info (company name, metrics, testimonials, contact details) clearly in a single config object at the top of `src/app/page.tsx` (e.g., `LANDING_CONTENT`) so the user can swap in real data later in 2 minutes.
- Run `design:design-system`, `design:ux-copy`, `design:design-critique`, and `design:accessibility-review` to eliminate any AI-slop patterns and verify contrast/responsiveness.
