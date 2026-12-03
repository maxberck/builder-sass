# Éditeur : photos envoyées, boutons réglables, police par bloc — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** un restaurateur remplace une photo en cliquant dessus dans le canevas (upload stocké en Postgres), règle chaque bouton, et choisit la police des titres et du texte de chaque bloc.

**Architecture :** médias = table `Media` + logique pure `src/lib/media.ts` + logique DB `src/lib/media-store.ts` + deux route handlers minces. Boutons = `tokens/buttons.ts` (`ctaClass` avec repli sur la classe actuelle). Police = `tokens/fonts.ts` + enveloppe `withFonts` au niveau module dans `puck.config.tsx`. Clic image = listener dans `CanvasFrame` + `findImageProp` pur + `ImagePanel` hors iframe + `updatePath` dans `editing.tsx`.

**Tech Stack :** Next 16 (route handlers), Prisma 7 / Postgres, Puck 0.20.2, React 19, Tailwind, tests `npx tsx` à base de `node:assert/strict`.

**Spec :** `docs/superpowers/specs/2026-12-03-editeur-boutons-images-polices-design.md` (validé le 2026-12-03, quota 100 Mo par site et `SetNull` validés).

## Global Constraints
- Nouvelle prop = optionnelle ; absente, vide ou inconnue → HTML public identique octet pour octet (Task 0 le mesure).
- `savePage` / `sameStructure` / `unsafeUrl` inchangés ; seules les `props` changent.
- Aucun import serveur (`server-only`, `@/lib/prisma`, `node:*`, `next/headers`) dans `puck-blocks/**`, `editing.tsx`, `ImagePanel.tsx` (`boundaries.test.ts`).
- Pas de hex, pas de `next/font/google`, pas d'URL de police ; seulement les variables de `src/app/fonts.ts`.
- Libellés français courts, sans parenthèses. Libellés fixés : « Apparence » (Par défaut / Plein / Contour / Texte), « Taille » (Par défaut / Petit / Moyen / Grand), « Coins » (Par défaut / Thème / Carrés / Arrondis), « Alignement des boutons » (Gauche / Centre / Droite), « Police des titres », « Police du texte » (première option « Thème »), panneau : « Changer l'image », « Envoyer une photo », « Lien de l'image », « Texte alternatif », « Appliquer », « Annuler ».
- Médias : `MAX_BYTES = 3 * 1024 * 1024` ; quota `SITE_QUOTA = 100 * 1024 * 1024` ; rate-limit `media:uid` 30 / 3600 s, `media:site-day` 200 / 86400 s ; formats JPEG, PNG, WebP, AVIF ; id = 32 octets aléatoires base64url (43 caractères) ; URL `/api/media/<id>.<jpg|png|webp|avif>`.
- Server action / route : vérifie la session elle-même (`security-hardening.md`) ; SQL tagué seulement ; pas de `dangerouslySetInnerHTML`.
- Ne jamais lire `.env`. Ne pas commiter sans accord de l'utilisateur : les étapes « Commit » ci-dessous préparent seulement `git add` + message ; on commite quand l'utilisateur le dit.

## Review Focus
1. Photo de téléphone HEIC / 12 Mo / orientée en portrait → réduite, droite, envoyée ; sinon message clair, jamais d'image cassée en base. Test : e2e Task 10 (`resizeForUpload` rejette `format`, message affiché ; JPEG portrait Exif → image droite).
2. Même URL utilisée deux fois dans un bloc (galerie avec doublon) → le clic modifie l'image cliquée, pas la première. Test : Task 8 (`findImageProp` avec `occurrence`).
3. Clic sur une image pendant « Texte » ou « Sélection » → panneau ouvert, sélection / caret existants non cassés, aucune navigation. Test : e2e Task 10.
4. Page publiée sans aucun réglage nouveau → aucune différence de HTML. Test : Task 0 + Task 11 (comparaison des empreintes).
5. Envoi concurrent qui dépasse le quota de peu → accepté (course connue, `shortcut:` commenté), jamais de 500. Test : Task 3 (quota plein → 413).

---

### Task 0 : référence du HTML public

**Files :** Create `/private/tmp/claude-502/s/079323761970/scratchpad/public-html.tsx` (hors dépôt).

- [ ] **Step 1 :** écrire un script qui, pour chaque `RESTAURANTS[*]` et chacune de ses pages, rend `<Render config={puckConfig} data={page} />` avec `renderToStaticMarkup` et écrit `{ "<site><slug>": sha256 }` dans `public-html.base.json` (scratchpad). Mode `COMPARE=1` : relit la base et liste les clés dont l'empreinte diffère, code de sortie 1 s'il y en a.
- [ ] **Step 2 :** `npx tsx <scratchpad>/public-html.tsx` → 260 entrées (65 × 4). Expected : fichier écrit, sortie 0.

### Task 1 : validation pure des médias (`src/lib/media.ts`)

**Files :** Create `src/lib/media.ts`, `src/lib/media.test.ts`.

**Interfaces :**
- Produces : `type MediaMime = "image/jpeg" | "image/png" | "image/webp" | "image/avif"` ; `MAX_BYTES` ; `SITE_QUOTA` ; `MEDIA_EXT: Record<MediaMime, "jpg" | "png" | "webp" | "avif">` ; `sniffImage(b: Uint8Array): MediaMime | null` ; `stripJpegMetadata(b: Uint8Array): Uint8Array | null` ; `mediaUrl(id: string, mime: MediaMime): string` ; `parseMediaFile(file: string): { id: string; ext: string } | null` (regex `^([A-Za-z0-9_-]{43})\.(jpg|png|webp|avif)$`).

- [ ] **Step 1 : tests qui échouent** (`media.test.ts`, en tête `// Run: npx tsx src/lib/media.test.ts`) :
```ts
const jpeg = Uint8Array.from([0xff,0xd8, 0xff,0xe0,0,4,0x4a,0x46, 0xff,0xe1,0,6,0x45,0x78,0x69,0x66, 0xff,0xfe,0,3,0x41, 0xff,0xda,0,2, 1,2,3, 0xff,0xd9]);
assert.equal(sniffImage(jpeg), "image/jpeg");
assert.equal(sniffImage(Uint8Array.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0])), "image/png");
assert.equal(sniffImage(ascii("RIFF\0\0\0\0WEBPVP8 ")), "image/webp");
assert.equal(sniffImage(ascii("\0\0\0\x1cftypavif\0\0\0\0")), "image/avif");
assert.equal(sniffImage(ascii("\0\0\0\x1cftypmif1\0\0\0\0avis")), "image/avif"); // marque compatible
for (const bad of ["<svg xmlns=", "GIF89a", "RIFF\0\0\0\0WAVEfmt ", "\0\0\0\x1cftypheic\0\0\0\0", "", "<html>\x89PNG"]) assert.equal(sniffImage(ascii(bad)), null, bad);
const out = stripJpegMetadata(jpeg)!;
assert.deepEqual([...out], [0xff,0xd8, 0xff,0xe0,0,4,0x4a,0x46, 0xff,0xda,0,2, 1,2,3, 0xff,0xd9]); // APP1 et COM retirés, APP0 et données gardées
assert.equal(stripJpegMetadata(Uint8Array.from([0xff,0xd8,0xff,0xe1,0,40,1])), null); // longueur au-delà du fichier
assert.equal(stripJpegMetadata(Uint8Array.from([0xff,0xd8,0x00])), null); // pas de marqueur
assert.equal(unsafeUrl(mediaUrl("a".repeat(43), "image/webp")), null);
assert.equal(mediaUrl("a".repeat(43), "image/webp"), `/api/media/${"a".repeat(43)}.webp`);
assert.deepEqual(parseMediaFile(`${"a".repeat(43)}.png`), { id: "a".repeat(43), ext: "png" });
for (const f of ["../x.png", `${"a".repeat(43)}.svg`, `${"a".repeat(42)}.png`, `${"a".repeat(43)}.png/..`]) assert.equal(parseMediaFile(f), null, f);
```
(`ascii(s)` = `Uint8Array.from(s, c => c.charCodeAt(0))` ; `unsafeUrl` depuis `@/app/editor/[siteId]/slug`.)
- [ ] **Step 2 :** `npx tsx src/lib/media.test.ts` → FAIL (module absent).
- [ ] **Step 3 : implémenter.** `stripJpegMetadata` : après `FF D8`, boucle sur les segments `FF xx` + longueur big-endian sur 2 octets (incluant ses 2 octets) ; retire `E1`, `ED`, `FE` ; à `FF DA` recopie tout le reste tel quel ; octet `FF` de remplissage toléré ; marqueur manquant ou longueur hors fichier → `null`. AVIF : `ftyp` aux octets 4–7, taille de boîte aux octets 0–3, marques sur 4 octets de 8 à la fin de la boîte (en sautant la version mineure aux octets 12–15).
- [ ] **Step 4 :** relancer → PASS.
- [ ] **Step 5 :** commit `feat(media): sniff image types and strip JPEG metadata`.

### Task 2 : table `Media` + verrouillage RLS

**Files :** Modify `prisma/schema.prisma` (modèle `Media` du design, relation inverse `media Media[]` sur `Site`), `.claude/rules/architecture.md` (Core Models : `Media` ; PostgREST lockdown : « 7 » → « 8 » tables).

- [ ] **Step 1 :** ajouter le modèle exactement comme dans le design (`id String @id`, `siteId String?`, `onDelete: SetNull`, `mime`, `bytes Bytes`, `size Int`, `createdAt`, `@@index([siteId])`).
- [ ] **Step 2 :** `npx prisma db push` puis `npx prisma generate`. Expected : « Your database is now in sync ».
- [ ] **Step 3 : verrouiller.**
```bash
printf '%s\n' 'REVOKE ALL ON "Media" FROM anon, authenticated;' 'ALTER TABLE "Media" ENABLE ROW LEVEL SECURITY;' | npx prisma db execute --stdin
```
- [ ] **Step 4 : vérifier (obligatoire).** Un script `tsx --conditions=react-server --env-file=.env` dans le scratchpad, via `prisma.$queryRaw` :
```sql
SELECT relrowsecurity FROM pg_class WHERE relname = 'Media' AND relnamespace = 'public'::regnamespace;
SELECT grantee, privilege_type FROM information_schema.role_table_grants WHERE table_schema = 'public' AND table_name = 'Media' AND grantee IN ('anon', 'authenticated');
```
Expected : `relrowsecurity = true` et **0 ligne** à la seconde requête. Sinon : ne pas continuer, rejouer l'étape 3 et revérifier. Lancer aussi la seconde requête sans filtre `table_name` : 0 ligne pour les 8 tables.
- [ ] **Step 5 :** commit `feat(media): Media table (RLS on, no anon/authenticated grants)` (le message cite la vérification).

### Task 3 : stockage et lecture (`src/lib/media-store.ts`, server-only)

**Files :** Create `src/lib/media-store.ts`, `src/lib/media-store.test.ts` ; Modify `src/lib/rate-limit.ts`, `src/lib/boundaries.test.ts` si la liste des modules server-only y est tenue, `.claude/rules/auth-and-landing.md` (ligne du tableau Rate Limiting + liste Server/Client Boundary).

**Interfaces :**
- Consumes : Task 1 ; `canAccessSite` (`auth.ts`), `allow` (`rate-limit.ts`), `prisma`.
- Produces : `mediaChecks(uid: string, siteId: string): Check[]` ; `type MediaError = "auth" | "origin" | "not-found" | "rate" | "too-big" | "quota" | "type"` ; `storeMedia(input: { session: Pick<Session,"uid"|"role"> | null; origin: string | null; host: string | null; siteId: unknown; file: unknown }): Promise<{ status: number; body: { ok: true; url: string } | { ok: false; error: MediaError } }>` ; `readMedia(file: string): Promise<{ mime: MediaMime; bytes: Uint8Array } | null>`.

- [ ] **Step 1 : tests qui échouent** (vrai DB ; crée un admin-free `CLIENT` `e2e-media-<run>@…` propriétaire d'un site, un second client, nettoie tout dans `finally`, y compris les clés `media:*` des deux uid/site) :
  - session nulle → `401 auth` ; `origin` `https://evil.test` avec `host` `localhost:3100` → `403 origin` ; `origin` null → `403 origin` ;
  - site d'un autre client, site inexistant, `siteId` non chaîne → `404 not-found` ;
  - `file` non `File`, ou `File` de `MAX_BYTES + 1` octets → `413 too-big` ; SVG → `415 type` ; JPEG tronqué → `415 type` ;
  - JPEG valide avec APP1 « Exif… GPS » → `201`, `url` conforme à `mediaUrl`, `readMedia(nom)` rend des octets sans `Exif` ; `readMedia` avec une extension différente du mime → `null` ; nom invalide → `null` sans requête ;
  - quota : insérer directement une ligne `Media` de `size = SITE_QUOTA` pour le site, puis un envoi → `413 quota` ;
  - rate-limit : 30 envois acceptés puis le 31e → `429 rate` (utiliser un PNG de 9 octets ; nettoyer les lignes `Media` créées) ;
  - suppression du site → les lignes `Media` restent avec `siteId = null`.
- [ ] **Step 2 :** `npx tsx --conditions=react-server --env-file=.env src/lib/media-store.test.ts` → FAIL.
- [ ] **Step 3 : implémenter** dans l'ordre du design (origin → session → site → rate → taille → type/strip → quota → insert). Origin : `new URL(origin).host === host`, exception → `origin`. Quota : `prisma.media.aggregate({ _sum: { size: true }, where: { siteId } })` ; commentaire `// shortcut: two concurrent uploads can each pass the quota check, then exceed it by one file; serialize per site if quotas ever bill.` Id : `randomBytes(32).toString("base64url")`. `mediaChecks` : `[[rateKey("media:uid", uid), 30, 3600], [rateKey("media:site-day", siteId), 200, 86400]]`.
- [ ] **Step 4 :** relancer → PASS. Ajouter la commande à la liste de vérification de `CLAUDE.md`.
- [ ] **Step 5 :** commit `feat(media): authorized, rate-limited, quota-bound media storage`.

### Task 4 : routes `POST /api/media` et `GET /api/media/[file]`

**Files :** Create `src/app/api/media/route.ts`, `src/app/api/media/[file]/route.ts` ; Modify `next.config.ts` seulement si l'étape 3 montre que les en-têtes globaux écrasent ceux de la route.

**Interfaces :** Consumes Task 3. POST lit `await req.formData()` après un refus anticipé si `content-length` > `MAX_BYTES + 65536` (413 `too-big`), puis `storeMedia({ session: await getCurrentSession(), origin, host, siteId: form.get("siteId"), file: form.get("file") })`. GET : `readMedia(params.file)` → 404 vide, sinon `new Response(bytes, { headers })` avec les en-têtes du design.

- [ ] **Step 1 :** écrire les deux routes (minces : aucune logique hors Task 3).
- [ ] **Step 2 :** app sur :3100 ; `curl -sI http://localhost:3100/api/media/$(printf 'a%.0s' {1..43}).png` → 404. `curl -s -X POST -H 'Origin: http://localhost:3100' -F siteId=x -F file=@/etc/hosts http://localhost:3100/api/media` → 401.
- [ ] **Step 3 :** (après Task 10, ou via le test e2e) lire les en-têtes d'une vraie image : `Content-Type` exact, `Cache-Control: public, max-age=31536000, immutable`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, `Cross-Origin-Resource-Policy: same-site`. Si la CSP globale de `next.config.ts` remplace celle de la route, exclure `/api/media/:file` de la règle globale et ajouter l'assertion à `src/lib/security-headers.test.ts`.
- [ ] **Step 4 :** `npm run security` (semgrep : route handler vérifie la session lui-même). Expected : 0 finding.
- [ ] **Step 5 :** commit `feat(media): upload and read routes`.

### Task 5 : réglages de bouton (`tokens/buttons.ts`)

**Files :** Create `src/components/puck-blocks/tokens/buttons.ts` ; Test : `src/components/puck-blocks/signatures.test.ts`.

**Interfaces :**
- Produces : `type ButtonStyle = { look?: "" | "solid" | "outline" | "text"; size?: "" | "sm" | "md" | "lg"; radius?: "" | "theme" | "square" | "pill" }` ; `type CtaAlign = "" | "start" | "center" | "end"` ; `buttonField(label: string)` (Puck `object` field, `objectFields` look/size/radius, libellés de Global Constraints) ; `alignField` (radio « Alignement des boutons ») ; `ctaClass(style: ButtonStyle | undefined, fallback: string, onPrimary?: boolean): string` ; `alignClass(align: CtaAlign | undefined, fallback: string): string` (`justify-start|center|end`).

- [ ] **Step 1 : tests qui échouent** (`signatures.test.ts`) :
```ts
assert.equal(ctaClass(undefined, "KEEP"), "KEEP");
assert.equal(ctaClass({}, "KEEP"), "KEEP");
assert.equal(ctaClass({ look: "", size: "", radius: "" }, "KEEP"), "KEEP");
assert.equal(ctaClass({ look: "bogus" as never }, "KEEP"), "KEEP");
assert.match(ctaClass({ look: "solid" }, "KEEP"), /\bbg-primary\b.*\btext-primary-foreground\b|\btext-primary-foreground\b.*\bbg-primary\b/);
assert.match(ctaClass({ look: "solid" }, "KEEP", true), /\bbg-primary-foreground\b/);
assert.match(ctaClass({ look: "solid" }, "KEEP"), /\bmotion-cta\b/);
assert.doesNotMatch(ctaClass({ look: "outline" }, "KEEP"), /bg-primary|#[0-9a-f]{3}/i);
assert.match(ctaClass({ radius: "pill" }, "KEEP"), /rounded-full/);
assert.match(ctaClass({ radius: "theme" }, "KEEP"), /rounded-\[var\(--radius\)\]/);
assert.match(ctaClass({ size: "lg" }, "KEEP"), /px-8/);
assert.equal(alignClass(undefined, "justify-center"), "justify-center");
assert.equal(alignClass("end", "x"), "justify-end");
```
Réglage partiel (ex. seulement `size`) : les autres axes prennent la valeur standard (`look` → `solid`, `radius` → `theme`, `size` → `md`), pas le repli.
- [ ] **Step 2 :** `npx tsx src/components/puck-blocks/signatures.test.ts` → FAIL.
- [ ] **Step 3 :** implémenter (tables de classes ; `md` = `px-6 py-3`, `sm` = `px-4 py-2 text-sm`, `lg` = `px-8 py-4 text-lg` ; `outline` = `border border-current/25 hover:bg-current/5` ; `text` = `underline underline-offset-4 decoration-current/40 hover:decoration-current` ; `square` = `rounded-none`).
- [ ] **Step 4 :** PASS ; `npx tsx src/lib/boundaries.test.ts` (libellés) PASS.
- [ ] **Step 5 :** commit `feat(blocks): per-button style tokens`.

### Task 6 : brancher les boutons dans les blocs

**Files (Modify) :** `hero/Hero.tsx`, `hero/ShowcaseHero.tsx`, `hero/HeroParts.tsx` (`Ctas`), `hero/layouts/bold.tsx` et `hero/layouts/editorial.tsx` (seuls layouts qui dessinent leurs boutons hors `Ctas`), `hero/Manifesto.tsx`, `editorial/Coda.tsx`, `editorial/SplitScene.tsx`, `menu/ProductGrid.tsx`, `menu/Convives.tsx`, `navigation/Navbar.tsx`, `contact/ContactForm.tsx`, `contact/ContactFormFields.tsx` ; `.claude/skills/uxplanet-style-architect/block-catalog.md` (entrée de chaque bloc) ; Test : `editing.test.ts`.

**Interfaces :** Consumes Task 5. Props ajoutées (toutes `?:`) : table du design (`ctaStyle`, `ctaAlign`, `primaryStyle`, `secondaryStyle`, `actionStyle` [Navbar ; dans chaque item de Convives], `submitStyle`). Champs : `buttonField("Bouton")`, `buttonField("Bouton principal")`, `buttonField("Bouton secondaire")`, `buttonField("Bouton d'action")`, `buttonField("Bouton d'envoi")`, placés juste après le champ lien du bouton. `defaultProps` : n'ajouter aucune valeur (absence = repli).

- [ ] **Step 1 : test qui échoue** (`editing.test.ts`) : pour chaque bloc de la liste, rendre `defaultProps` puis `defaultProps` + `{ <prop>: { look: "outline", size: "lg", radius: "pill" } }` (et `ctaAlign: "end"` si présent) ; assert que le second rendu contient `rounded-full` et `px-8` (et `justify-end`) et que le premier ne les contient pas s'il ne les contenait pas déjà. Pour ShowcaseHero, faire le même contrôle sur **chacun des 93 layouts**, avec les deux boutons.
- [ ] **Step 2 :** `npx tsx src/components/puck-blocks/editing.test.ts` → FAIL.
- [ ] **Step 3 :** dans chaque bloc, remplacer la chaîne de classe du bouton par `ctaClass(p.<x>Style, "<classe actuelle>", tone === "primary")` (le troisième argument seulement où le bloc inverse déjà sur tonalité primary) et le `justify-*` du conteneur par `alignClass(p.ctaAlign, "<actuel>")`. ContactForm : `fields()` passe `ctaClass(submitStyle, buttonClass)` ; `ContactFormFields` prend `sized?: boolean` (vrai quand `submitStyle` règle quelque chose) et omet alors son `px-5 py-2.5`. Les libellés restent rendus comme nœuds.
- [ ] **Step 4 :** PASS ; `npx tsx src/components/puck-blocks/variants.test.ts`, `npx tsx "src/app/editor/[siteId]/styles.test.ts"`, `npx tsx "src/app/editor/[siteId]/slug.test.ts"`, `npx tsx prisma/restaurants/restaurants.test.ts` PASS ; `COMPARE=1` de Task 0 → aucune différence.
- [ ] **Step 5 :** commit `feat(blocks): each button styles on its own`.

### Task 7 : catalogue de polices (`tokens/fonts.ts`)

**Files :** Create `src/components/puck-blocks/tokens/fonts.ts` ; Test : `src/components/puck-blocks/themes.test.ts`.

**Interfaces :**
- Produces : `type FontEntry = { label: string; css: string; word?: string }` ; `FONTS: Record<string, FontEntry>` (clé = nom après `--font-`) ; `fontOptions: { value: string; label: string }[]` (première `{ value: "", label: "Thème" }`, puis tri par `label` avec `localeCompare(…, "fr")`) ; `fontVars(heading?: string, body?: string): CSSProperties | null` (`null` si aucune clé connue ; sinon `--site-heading`, `--site-body`, `--site-word` [du titre, si connu], `fontFamily: "var(--site-body)"` seulement si `body` connu).

- [ ] **Step 1 : tests qui échouent** (`themes.test.ts`) : chaque `FONTS[k].css` commence par `var(--font-${k})` ; chaque `--font-${k}` est déclaré dans `src/app/fonts.ts` (lecture du fichier, regex `variable: "--font-…"`) ; chaque `--site-heading` / `--site-body` de `THEMES` a son entrée ; libellés uniques, sans parenthèses ; `fontVars("", "")` et `fontVars("nope")` → `null` ; `fontVars("playfair")` contient `--site-heading` et pas `fontFamily`.
- [ ] **Step 2 :** `npx tsx src/components/puck-blocks/themes.test.ts` → FAIL.
- [ ] **Step 3 :** dériver `FONTS` de `THEMES` (même chaîne CSS que le thème, `word` = `--site-word` du thème qui l'utilise en titre) ; libellé = clé en casse titre, plus une table `LABELS` pour les noms où ce n'est pas le vrai nom de la fonte (ex. `dm-serif` → « DM Serif Display », `mincho` → nom réel dans `fonts.ts`) — la table couvre toutes les clés à tiret ou abrégées.
- [ ] **Step 4 :** PASS.
- [ ] **Step 5 :** commit `feat(blocks): local font catalog from theme presets`.

### Task 8 : police par bloc (`withFonts`)

**Files :** Modify `src/config/puck.config.tsx`, `src/app/globals.css:367-380` ; Test : `editing.test.ts`.

**Interfaces :** Consumes Task 7. Produces `type BlockFont = { headingFont?: string; bodyFont?: string }` ; `Components` devient chaque props `& BlockFont` (type mappé) ; `withFonts(components)` exporté depuis `puck.config.tsx`, appliqué une fois à `puckConfig.components`. Champs `headingFont` / `bodyFont` : `{ type: "select", label: "Police des titres" | "Police du texte", options: fontOptions }`, ajoutés en fin de `fields`.

- [ ] **Step 1 : tests qui échouent** (`editing.test.ts`) :
  - chaque bloc de chaque page démo, rendu public, n'a pas `data-font` ;
  - rendre `Story` avec `headingFont: "playfair"` → HTML contient `data-font` et `--site-heading:var(--font-playfair)` ; avec `headingFont: "<script>"` → pas de `data-font` ;
  - chaque config de `puckConfig.components` a les champs `headingFont` et `bodyFont` ;
  - chaque bloc démo rend exactement un élément racine (parser `renderToStaticMarkup` : un seul nœud de premier niveau), condition pour que `nth-child` compte juste.
- [ ] **Step 2 :** FAIL.
- [ ] **Step 3 :** `withFonts` : pour chaque config, `render` = `function Fonted(props) { const v = fontVars(props.headingFont, props.bodyFont); return v ? <div data-font="" style={v}><Block {...props} /></div> : <Block {...props} />; }`, champs ajoutés. `globals.css` : chaque sélecteur `.site-theme[…] > section:nth-child(n + 3)` devient `.site-theme[…] > :is(section, [data-font]):nth-child(n + 3)`.
- [ ] **Step 4 :** PASS ; `variants.test.ts`, `styles.test.ts`, `puck-builder.test.ts`, `restaurants.test.ts` PASS (ce dernier exige que chaque prop semée soit un champ : rien de semé ici) ; `COMPARE=1` → aucune différence ; `npx tsx e2e/looks.e2e.tsx` (app :3100) PASS.
- [ ] **Step 5 :** commit `feat(blocks): heading and body font per block`.

### Task 9 : retrouver la prop d'une image + `updatePath`

**Files :** Create `src/components/puck-blocks/image-props.ts`, `src/components/puck-blocks/image-props.test.ts` ; Modify `src/components/puck-blocks/editing.tsx`, `editing.test.ts`.

**Interfaces :**
- Produces : `type PropPath = (string | number)[]` ; `findImageProp(props: Record<string, unknown>, src: string, occurrence = 0): { path: PropPath; altPath: PropPath | null } | null` (parcours en profondeur, ordre des clés puis des index ; ignore `id`) ; `getPath(obj, path): unknown` ; `setPath<T>(obj: T, path, value): T` (copie, sans muter) ; dans `editing.tsx` : `updatePath(puck: Puck, id: string, changes: [PropPath, unknown][])` (un seul `updateProps`).

- [ ] **Step 1 : tests qui échouent** (`image-props.test.ts`) :
```ts
assert.deepEqual(findImageProp({ imageUrl: "a.jpg", imageUrlAlt: "x" }, "a.jpg"), { path: ["imageUrl"], altPath: ["imageUrlAlt"] });
assert.deepEqual(findImageProp({ image: "a.jpg", imageAlt: "x" }, "a.jpg"), { path: ["image"], altPath: ["imageAlt"] });
assert.deepEqual(findImageProp({ imageUrl: "a.jpg", imageAlt: "x" }, "a.jpg"), { path: ["imageUrl"], altPath: ["imageAlt"] }); // Hero, Story
assert.deepEqual(findImageProp({ images: [{ url: "b", alt: "" }, { url: "a", alt: "" }] }, "a"), { path: ["images", 1, "url"], altPath: ["images", 1, "alt"] });
assert.deepEqual(findImageProp({ items: [{ image: "d" }, { image: "d" }] }, "d", 1)!.path, ["items", 1, "image"]);
assert.equal(findImageProp({ items: [{ image: "d" }] }, "d", 1), null);
assert.deepEqual(findImageProp({ imageUrl: "a" }, "a")!.altPath, null);
assert.equal(findImageProp({ title: "a" }, "zzz"), null);
const o = { items: [{ image: "a" }] }; assert.deepEqual(setPath(o, ["items", 0, "image"], "b"), { items: [{ image: "b" }] }); assert.equal(o.items[0].image, "a");
```
  Gate démos : pour chaque bloc de chaque page démo, rendu public ; pour chaque `<img>` sans ancêtre `data-ornament`, `findImageProp(props, src, n)` (n = rang de ce `src` parmi les `<img>` du bloc) n'est pas `null`. Les exceptions éventuelles vont dans une liste `UNRESOLVED: Record<type, reason>` explicite dans le test.
  `editing.test.ts` : `updatePath(fake, "m1", [[["items", 1, "name"], "X"]])` envoie un seul `replace` dont `props.items[1].name === "X"`, `raw` intact ; id inconnu → rien.
- [ ] **Step 2 :** `npx tsx src/components/puck-blocks/image-props.test.ts` et `editing.test.ts` → FAIL.
- [ ] **Step 3 :** implémenter. Ajouter `npx tsx src/components/puck-blocks/image-props.test.ts` à la liste de `CLAUDE.md`.
- [ ] **Step 4 :** PASS.
- [ ] **Step 5 :** commit `feat(editor): resolve a canvas image to its block prop`.

### Task 10 : panneau photo et clic dans le canevas

**Files :** Create `src/app/editor/[siteId]/ImagePanel.tsx` ; Modify `src/app/editor/[siteId]/SelectionFrame.tsx` (`CanvasFrame`), `src/app/editor/[siteId]/EditorClient.tsx` (provider + panneau, `siteId` passé), `src/app/globals.css` (ligne 592 : ajouter `img` à la liste `pointer-events: auto`, plus `cursor: pointer`), `e2e/editor-pages.e2e.ts`, `.claude/rules/editor-permissions.md` (section « Canvas Tools » : clic image), `.claude/rules/architecture.md` (médias).

**Interfaces :**
- Consumes : Tasks 1, 4, 9 ; `Modal` (`src/components/app/Modal.tsx`), `pills.ts`.
- Produces : `ImageEditProvider`, `useImageEdit(): { open(target: { id: string; path: PropPath; altPath: PropPath | null; src: string; alt: string }): void }` ; `resizeForUpload(file: File): Promise<Blob>` (exporté pour test manuel ; `createImageBitmap(file, { imageOrientation: "from-image" })`, côté max 2400, `toBlob("image/webp", 0.85)` ; décodage impossible → rejette `Error("format")`).

- [ ] **Step 1 : e2e qui échoue** (`e2e/editor-pages.e2e.ts`, nouvelle étape) : sur une page démo avec `ShowcaseHero`, dans chaque outil (`none`, « Sélection », « Texte ») : `click({ force: true })` sur la première `img` du canevas → dialogue « Changer l'image » visible ; « Annuler » le ferme sans changer l'état de publication (« Aucune modification »). Puis : `setInputFiles` d'un JPEG de fixture avec Exif GPS (créé dans le test : en-tête JPEG minimal + APP1 « GPS » + petite image valide encodée en base64 dans le test) → aperçu ; « Texte alternatif » rempli ; « Appliquer » → statut « Modifications non publiées » ; `src` de l'image du canevas commence par `/api/media/` ; Annuler (undo du dock) remet l'ancienne URL ; refaire, « Publier » → page publique (`http://<demo>.localhost:3100/`) sert cette `src`, la réponse a les en-têtes de Task 4, et ses octets ne contiennent pas `Exif`. Lien `javascript:alert(1)` dans « Lien de l'image » → « Appliquer » désactivé + message. Aux largeurs 320 / 375 / 1440 : dialogue entièrement visible, pas de défilement horizontal. Nettoyer la ligne `Media` et republier l'ancienne page en fin d'étape.
- [ ] **Step 2 :** `npx tsx --conditions=react-server --env-file=.env e2e/editor-pages.e2e.ts` → FAIL.
- [ ] **Step 3 : implémenter.**
  - `CanvasFrame` : listener `click` en capture sur `doc` : `const img = (e.target as Element).closest("img")` ; bloc = `img.closest("[data-puck-component]")`, id = son attribut ; ignorer si absent ou dans `[data-editor-control]` ; props = `getPuck().getItemById(id)?.props` ; `src = img.getAttribute("src")` ; `n` = rang de ce `src` parmi les `img` du bloc ; `findImageProp` ; null → laisser passer ; sinon `e.preventDefault()` et `open(...)` (ne pas `stopPropagation` : Puck garde sa sélection sous « Sélection »).
  - `ImagePanel` : `Modal` (titre « Changer l'image »), aperçu, `<input type="file" accept="image/jpeg,image/png,image/webp,image/avif">` derrière « Envoyer une photo », `resizeForUpload` → `fetch("/api/media", { method: "POST", body: FormData(siteId, file) })` → erreurs en `role="alert"` : `too-big` « Photo trop lourde », `quota` « Espace photo plein (100 Mo) », `rate` « Trop de tentatives. Réessayez dans quelques minutes. », `type` / `format` « Format non pris en charge, utilisez JPEG, PNG ou WebP », autre « L'envoi a échoué. Réessayez. ». « Lien de l'image » : valide si `unsafeUrl(v) === null` et (`v.startsWith("https://")` ou `/^\/(?!\/)/.test(v)`). « Appliquer » → `updatePath(getPuck(), id, [[path, url], ...(altPath ? [[altPath, alt]] : [])])` puis fermeture. Pas de `"use server"`, pas d'import serveur.
- [ ] **Step 4 :** e2e PASS ; `npx tsx src/lib/boundaries.test.ts`, `npx tsx "src/app/editor/[siteId]/styles.test.ts"` (le dock et le cadre ne dispatchent que `setUi` : le panneau passe par `updatePath`, hors de ce périmètre), `npx tsx --conditions=react-server --env-file=.env e2e/responsive.e2e.ts`, `npx tsx --conditions=react-server --env-file=.env e2e/style-carousel.e2e.ts` PASS. Vérification visuelle MCP Playwright sur :3100 à 320 / 375 / 1440 (captures regardées).
- [ ] **Step 5 :** commit `feat(editor): click a canvas image to replace it`.

### Task 11 : vérification complète

- [ ] **Step 1 :** `COMPARE=1 npx tsx <scratchpad>/public-html.tsx` → 0 différence.
- [ ] **Step 2 :** toute la liste de `CLAUDE.md` (dont `media.test.ts`, `media-store.test.ts`, `image-props.test.ts` ajoutés), `npx tsc --noEmit`, `npm run lint`, `npm run security`, `npx tsx e2e/looks.e2e.tsx`, `e2e/editor-pages.e2e.ts`, `e2e/responsive.e2e.ts`, `e2e/dashboards.e2e.ts` (cartes `SitePreview` avec une image `/api/media`), `e2e/security.e2e.ts`. Expected : tout PASS, sortie copiée dans le compte rendu.
- [ ] **Step 3 :** relancer les deux requêtes RLS de Task 2 → `true` / 0 ligne.
- [ ] **Step 4 :** vérifier les docs : `block-catalog.md`, `editor-permissions.md`, `architecture.md`, `auth-and-landing.md`, `CLAUDE.md`.
- [ ] **Step 5 :** compte rendu à l'utilisateur ; rappeler `/graphify` puis `/clear` ; aucun commit sans son accord.
