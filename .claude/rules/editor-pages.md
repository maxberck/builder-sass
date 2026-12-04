---
paths:
  - "src/app/editor/**"
---

# Editor Pages

Split from `architecture.md` (routing, models, site access stay there).

- `/editor/[siteId]?slug=/carte` edits any page; `editorSlug()` (`src/app/editor/[siteId]/slug.ts`) accepts only `/` or lowercase `/seg/seg` (else `/`), and `savePage` rejects any slug it would not produce. The client's `/dashboard` and the admin catalog link every page of a site (`PageLinks`; pills in the catalog's expanded card).
- Page switcher: the page bar (`overrides.header` in `EditorClient.tsx`, replaces Puck's header) links every page of the site (`editorPages`: stored slugs plus the open one, home first) as a segmented control (`PageSwitch`: the highlight slides to the clicked page while its document loads) and holds the publish state and « Publier » (`editor-permissions.md`); the dock under the canvas (`EditorDock`, third grid row in `globals.css`) has the role's landing view, domaines, messages, undo/redo, the canvas tools « Sélection » / « Texte » (`editor-permissions.md`) and the two sidebar toggles. Loading and saving live in `src/app/editor/[siteId]/pages.ts` (`server-only`, callers run `requireSiteAccess` first): `savePage` writes the one `(siteId, slug)` row, and publishing is the only save (no drafts).
- Unsaved edits (content differs from the last publish; kept in refs so a keystroke never re-renders Puck, compared as JSON because Puck's `onChange` also fires when nothing changed): a switcher link never prompts. It keeps the edits in `sessionStorage` (`draft:<siteId>:<slug>`, this tab only, nothing written to the DB) and the page restores them when reopened, unless its stored version changed since. Leaving the editor, reloading or closing the tab gets the browser's `beforeunload` warning. A page restored from bfcache reloads.
- Dashboard links to the editor and the links of its bar and dock are plain `<a>` (document navigations), never `<Link>`: under `cacheComponents` a soft navigation keeps the previous editor hidden (Activity) and Puck finds its canvas by the document-wide id `#preview-frame`; `beforeunload` also only sees document navigations (checked in `slug.test.ts`). Puck overrides are module-level components reading the `Editor` context (a new identity would remount the header).
- Live check (app on :3100): `npx tsx --conditions=react-server --env-file=.env e2e/editor-pages.e2e.ts`.

