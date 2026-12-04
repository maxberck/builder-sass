---
paths:
  - "src/app/preview/**"
  - "src/proxy.ts"
  - "src/lib/site-admin.ts"
  - "src/lib/proposals.ts"
  - "src/lib/accounts.ts"
  - "src/app/dashboard/sites/**"
  - "src/app/editor/**"
  - "src/app/admin/sites/**"
  - "e2e/proposals.e2e.ts"
---

# Shareable Previews & Proposals

Split from `architecture.md` (routing, models, site access stay there).

## Shareable Previews (`/preview/[token]/[[...slug]]`)
- `Site.previewToken` (32 random bytes base64url, unique) + `previewExpiresAt` (30 days, `PREVIEW_DAYS`). "Partager / Envoyer la preview" in the catalog issues, regenerates (old link dies) or revokes it, copies the link and a French e-mail draft (`previewMessage`: copy button + `mailto:`, login instructions when the owner is a client, never a password). No mail provider: sending stays in the admin's own mailbox.
- Real HTTP 404 (2026-11-27): under `cacheComponents` the page's prerendered shell flushes a `200` before its `notFound()` runs (`connection()` / `instant = false` don't help), so `src/proxy.ts` runs `findPreviewPage` for `/preview/<token>/<slug>` on the app domain and rewrites a miss (junk, unknown page, expired, regenerated, revoked) to `/preview`, which has no route. The page keeps its own `notFound()` as a fallback (e.g. dotted paths the matcher skips). Tested through `proxy()` in `site-admin.test.ts`.
- The route renders any page of the site, published or not, read-only via `previewContent()` (shared with `/demo`: links moved under `/preview/<token>`, `ContactForm.preview`). Never cached (`connection()`), so a revoked/expired token 404s on the next request; `noindex`, `referrer: no-referrer`.
- Deliberate exception to "the app domain never renders client-editable Puck content" (`demo-and-contact.md`): it is the same exposure as the editor canvas, which already renders client JSON for admins on this domain; React escapes text and neutralises `javascript:` URLs (hostile payloads in `editing.test.ts`). Revisit if blocks ever render raw HTML.

## Proposals (`src/lib/proposals.ts`, 2026-12-03)
- An admin's save on a site whose owner is a `CLIENT` never writes `Page`: `savePageAction` asks `proposalMode(siteId, role)` server-side and calls `saveProposalPage` instead (same `checkPage` gates as `savePage`: slug, `unsafeUrl`, `sameStructure` against the live page). Templates, unowned and admin-owned sites publish directly.
- `SiteProposal.pages` = `{ [slug]: { data, base } }`; `base` = `pageHash` (sha256 of the live `puckData`, `""` = no page) taken when the page first enters the proposal and kept on resave, so a client publish in between always shows as `stale` (computed by `loadProposal`, never stored). A save after a decision starts an empty `PENDING` proposal.
- Only the owner decides (`/dashboard/sites/[siteId]/proposition`; its actions 404 an admin): `acceptProposal(siteId, seenAt)` locks the `Site` and `Page` rows (`FOR UPDATE`), writes nothing when any base is stale or the proposal's `updatedAt` differs from the one the client was shown (`changed`: the client only accepts what it saw), else upserts every page `published: true` and the action calls `updateTag(sitePageTag(domain, slug))` for each domain × slug. `rejectProposal` touches only the proposal. The admin can « Abandonner la proposition » (`discardProposalAction`). Changing the owner (`setSiteOwner`, `src/lib/accounts.ts`) or promoting the owner to admin (`updateUser`) deletes a `PENDING` proposal in the same transaction; `saveProposalPage` re-reads the owner under the site lock.
- `/dashboard/sites/[siteId]/apercu` takes `?slug=` and `?version=proposition` (side-by-side `SitePreview src`).
- Live check: `npx tsx --conditions=react-server --env-file=.env e2e/proposals.e2e.ts` (admin proposes on two pages, refuse / accept / stale at 1440 / 375 / 320 px).

