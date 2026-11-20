# Database & Routing Architecture

## Prisma 7 Configuration
- Connection URLs (`DATABASE_URL`, `DIRECT_URL`) are configured in `prisma.config.ts` and `.env`.
- Do NOT put `url = env(...)` inside `datasource db` in `prisma/schema.prisma` (Prisma 7 standard).

## Core Models
- `Site`: Client website container (`id`, `name`, `createdAt`, `updatedAt`).
- `CustomDomain`: Independent domain (`id`, `domain` lowercase unique, `verified` boolean, `siteId`).
- `Page`: Stores Puck JSON payload (`id`, `slug`, `title`, `puckData` Json, `published` boolean, `siteId`).
- `Lead`: B2B prospects discovered by the admin scraper (`id`, `companyName`, `category`, `city`, `websiteUrl`, `email`, `phone`, `hasHttps`, `isMobileFriendly`, `techScore`, `auditNotes`, `status`, `createdAt`).

## Routing Flow
1. Incoming request hits `src/proxy.ts` (Next 16 renamed `middleware.ts` → `proxy.ts`).
2. Clean `host` header (strip port).
3. If `host === "localhost"` (any port) or `host === process.env.NEXT_PUBLIC_APP_DOMAIN`: allow normal App Router access (`/editor/[siteId]`, `/admin/scraper`, `/dashboard`).
4. Otherwise: `NextResponse.rewrite` to `/_sites/${host}${pathname}`.
5. The route folder is `src/app/%5Fsites/` — a plain `_sites` folder is a private (non-routable) folder in the App Router.

## Client Editor Permissions (Restricted Drag & Drop)
- Clients do NOT have unrestricted structural control over the page.
- Locking rules in Puck (`permissions` prop on `<Puck />` and per-component config):
  - Structural blocks (`Navbar`, `Footer`) have `permissions: { delete: false, drag: false, duplicate: false }` so clients can edit their text/links but never delete or move them out of place.
  - Content sections (`Hero`, `Features`, `Pricing`, etc.) allow `drag: true`, `delete: true`, `edit: true`, while restricting `insert` strictly to an allowlist of client-approved block categories (hiding internal/admin-only blocks).
  - Global `permissions` on `<Puck />` enforce role-based capabilities (`canInsert`, `canDelete`, `canReorder`) passed from the server based on the client's plan/role.


