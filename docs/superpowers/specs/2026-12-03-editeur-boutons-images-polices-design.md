# Éditeur : photos envoyées, boutons réglables, police par bloc — design

Date : 2026-12-03. Statut : à valider.

## Intention
Les restaurateurs (rôle `CLIENT`) éditent eux-mêmes leur site. Ils n'ont pas d'URL `https:` pour leurs photos, veulent régler un bouton sans toucher aux autres, et changer une police sans changer tout le thème. Réussite : un restaurateur remplace la photo du hero depuis son téléphone, en deux clics, sans aide.

## Objectifs / non-objectifs / anti-objectifs
- Objectifs : (1) upload sécurisé de photos stockées en Postgres ; (2) réglages par bouton ; (3) clic sur une image du canevas → panneau photo + `alt` ; (4) police des titres et du texte par bloc.
- Non-objectifs : bibliothèque de médias, recadrage, suppression des médias inutilisés (GC), images de fond CSS (seuls les `<img>` sont cliquables), police par champ de texte individuel, couleur libre de bouton.
- Anti-objectifs : une page déjà stockée qui rend autrement ; un bouton illisible (contraste) ; un `<img>` public qui charge du code éditeur ; une structure de page modifiée (`sameStructure`).

## Contraintes (rappel)
Props nouvelles optionnelles, absentes = HTML public identique octet pour octet. `unsafeUrl` inchangé. Aucun import serveur côté blocs. Tokens seulement, polices `next/font/local` existantes. Libellés français courts.

## Approches retenues
- Stockage : **A, table Postgres `Media`** (choix de l'utilisateur). Écartées : `public/uploads` (non servi en prod après build, disque éphémère sur Vercel), bucket Supabase (dépendance + secret).
- Clic image : **détection générique dans `CanvasFrame`** (proposition). Écartée : remplacer les ~30 `<img>` des blocs par un composant éditable (30 fichiers, 380 looks à re-tester, et un composant éditeur dans chaque bloc public).
- Police : **champs ajoutés à tous les blocs depuis `puck.config.tsx` + enveloppe `div[data-font]` seulement quand une police est choisie** (proposition). Écartée : un `style` sur la `<section>` racine de chacun des 78 blocs et de leurs layouts.

## 1. Médias

### Schéma (`prisma/schema.prisma`)
```prisma
model Media {
  id        String   @id            // 32 octets aléatoires base64url (pas de cuid : l'URL ne doit pas être devinable avant publication)
  siteId    String?
  site      Site?    @relation(fields: [siteId], references: [id], onDelete: SetNull)
  mime      String                  // image/jpeg | image/png | image/webp | image/avif
  bytes     Bytes
  size      Int
  createdAt DateTime @default(now())
  @@index([siteId])
}
```
`SetNull` et non `Cascade` : un site cloné référence les URLs de sa source ; supprimer la source ne doit pas casser les photos du clone. Après `npx prisma db push` : rejouer le verrouillage (`REVOKE ALL ON "Media" FROM anon, authenticated; ALTER TABLE "Media" ENABLE ROW LEVEL SECURITY;`) puis vérifier `pg_class.relrowsecurity = true` et 0 ligne dans `information_schema.role_table_grants` pour `anon`/`authenticated` sur `Media`. Ajouter la table à la phrase « 7 tables » d'`architecture.md` (→ 8).

### Validation pure (`src/lib/media.ts`, sans `server-only`, testée par `src/lib/media.test.ts`)
- `sniffImage(bytes): mime | null` par octets magiques : JPEG `FF D8 FF` ; PNG `89 50 4E 47 0D 0A 1A 0A` ; WebP `RIFF????WEBP` ; AVIF boîte `ftyp` (octets 4–7) avec marque majeure ou compatible `avif`/`avis`. Tout le reste (SVG, GIF, HEIC, HTML déguisé) → `null`. Le `Content-Type` et l'extension envoyés sont ignorés.
- `stripJpegMetadata(bytes)` : parcourt les segments après `FF D8` jusqu'à `FF DA` (SOS), supprime APP1 (`FF E1` : Exif/GPS, XMP), APP13 (`FF ED` : IPTC) et COM (`FF FE`), recopie le reste tel quel. Segment tronqué ou longueur incohérente → `null` (fichier refusé). Ne touche jamais aux données d'image. L'orientation Exif disparaît avec APP1 : voir « client » plus bas, qui redessine l'image droite.
- `MAX_BYTES = 3 * 1024 * 1024`.
- `mediaUrl(id, mime)` → `/api/media/<id>.<jpg|png|webp|avif>` : relatif, passe `unsafeUrl` et la CSP actuelle (`img-src 'self' data: blob: https:`, `next.config.ts:11` : les URL `https:` externes restent possibles), et marche sur tout domaine client (le matcher du proxy ignore `/api`).

### Upload : `POST /api/media` (route handler, `src/app/api/media/route.ts`)
Ordre :
1. `Origin` doit être l'hôte de la requête (anti-CSRF en plus du cookie `SameSite=Lax`), sinon 403.
2. `getCurrentSession()` ; absente → 401.
3. `siteId` du `FormData` ; site chargé ; `canAccessSite(session, site.ownerId)` faux ou site absent → 404 (même règle que `requireSiteAccess`, qui appelle `notFound()` et n'est pas faite pour une route JSON).
4. Rate-limit `mediaChecks(uid, siteId)` dans `rate-limit.ts` : `media:uid` 30 / 1 h, `media:site-day` 200 / 24 h → 429 « Trop de tentatives… ».
5. `Content-Length` > `MAX_BYTES + 64 Ko` → 413 avant lecture ; puis `file.size` > `MAX_BYTES` → 413.
6. `sniffImage` null → 415 ; JPEG → `stripJpegMetadata`, null → 415.
7. `prisma.media.create`, réponse `{ url }` (201).
Quota : `sum(size)` des médias du site ≤ 100 Mo, sinon 413 « Espace photo plein » (voir question ouverte).
Ajouts docs : ligne du tableau Rate Limiting (`auth-and-landing.md`), `security-hardening.md` (route handler qui vérifie session et rôle lui-même : déjà la règle).

### Lecture : `GET /api/media/[file]` (`src/app/api/media/[file]/route.ts`)
Public (les photos sont sur les sites publics). `file` doit matcher `^[A-Za-z0-9_-]{43}\.(jpg|png|webp|avif)$` et l'extension doit correspondre au `mime` stocké, sinon 404. En-têtes : `Content-Type` = mime stocké, `Cache-Control: public, max-age=31536000, immutable`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, `Content-Disposition: inline`, `Cross-Origin-Resource-Policy: same-site`. Pas de `"use cache"` (Bytes en mémoire) : le cache HTTP immuable suffit. `next.config.ts` pose aussi des en-têtes globaux (`X-Frame-Options`, CSP de page) : le test de route vérifie les en-têtes réellement reçus (ceux de la route doivent primer, sinon exclure `/api/media` de la règle globale). `Cross-Origin-Resource-Policy: same-site` : toutes les pages qui affichent ces images (domaine client, éditeur, aperçus, cartes `SitePreview` en `srcDoc` `allow-same-origin`) les chargent depuis leur propre hôte ; vérifié par `dashboards.e2e.ts`.

### Client (panneau photo)
Avant envoi, le navigateur redimensionne (`createImageBitmap` avec `imageOrientation: "from-image"`, plus grand côté ≤ 2400 px, `canvas.toBlob("image/webp", 0.85)`). Effets : une photo de téléphone de 5 Mo passe sous 3 Mo, l'orientation est appliquée, et toutes les métadonnées (y compris PNG/WebP) disparaissent. Le serveur ne fait pas confiance à cette étape (étapes 5–6 ci-dessus). Si le navigateur ne sait pas décoder (HEIC sur un vieux navigateur) : message « Format non pris en charge, utilisez JPEG, PNG ou WebP ».

## 2. Boutons réglables

### Modèle
Un module `src/components/puck-blocks/tokens/buttons.ts` (à côté de `tones.ts`) :
- `ButtonStyle = { look?: "solid" | "outline" | "text"; size?: "sm" | "md" | "lg"; radius?: "theme" | "square" | "pill" }`.
- `buttonField(label)` : champ Puck `object` avec trois `select` : « Apparence » (Plein / Contour / Texte), « Taille » (Petit / Moyen / Grand), « Coins » (Thème / Carrés / Arrondis). Chaque select a une première option « Par défaut » (valeur vide).
- `buttonClass(style, fallback, onPrimary?)` : style absent ou vide → `fallback` (la classe actuelle du bloc/layout, inchangée). Sinon classes standard construites seulement sur des paires mesurées par `themes.test.ts` : Plein = `bg-primary text-primary-foreground` (ou `bg-primary-foreground text-primary` sur tonalité `primary`, comme aujourd'hui) + `motion-cta` ; Contour = `border border-current/25` (hérite de la couleur du texte de la section) ; Texte = `underline underline-offset-4` (couleur héritée). Aucune couleur choisie librement → contraste garanti par construction.
- Alignement : **par groupe de boutons**, pas par bouton (deux boutons d'une même rangée ne peuvent pas s'aligner différemment) : prop `ctaAlign?: "start" | "center" | "end"`, champ « Alignement des boutons » (radio). Absent = alignement actuel du layout.

### Props par bloc (toutes optionnelles, `defaultProps` sans valeur de style → rendu inchangé)
| Bloc | Boutons | Nouvelles props |
|---|---|---|
| `Hero` | 1 | `ctaStyle`, `ctaAlign` |
| `ShowcaseHero` (+ `Ctas`, et tout layout qui dessine ses boutons lui-même) | 2 | `primaryStyle`, `secondaryStyle`, `ctaAlign` |
| `Manifesto`, `Coda`, `SplitScene`, `ProductGrid` | 1 | `ctaStyle`, `ctaAlign` |
| `Convives` | 1 par item | `actionStyle` dans chaque item |
| `Navbar` | action | `actionStyle` (pas d'alignement : la barre le fixe) |
| `ContactForm` | envoi | `submitStyle` (le `buttonClass` du layout devient le `fallback`) |
Libellé et lien restent les champs existants (`xxxLabel` inline, `xxxHref` en barre latérale). Libellés : jamais utilisés comme chaîne (déjà la règle). Si un lien vide doit masquer le bouton, test `typeof label === "string" ? label.trim() : label`.

## 3. Clic sur une image du canevas

### Où
`CanvasFrame` (override `iframe`, `SelectionFrame.tsx`) écoute `click` en capture sur le document de l'iframe. Puck pose son overlay au-dessus du bloc : la cible réelle se trouve par `doc.elementsFromPoint(x, y)`, premier `img` dont un ancêtre a `data-puck-component` (l'id du bloc). Les vignettes du carrousel ne sont pas dans un `[data-puck-component]` : ignorées. Le rendu public (`<Render>`) n'a ni iframe ni listener : `<img>` inchangés, zéro hook.

### Quelle prop
Fonction pure `findImageProp(props, src)` (`src/components/puck-blocks/image-props.ts`, testée) : parcourt les props du bloc et rend le chemin (`["images", 2, "url"]`) dont la valeur chaîne vaut l'attribut `src` de l'`<img>` cliqué (`getAttribute("src")`, pas `img.src` qui est absolu). Le `alt` est la clé sœur dans le même objet, dans cet ordre : `<clé>Alt`, `imageAlt`, `alt`. Aucune trouvée → panneau sans champ `alt`. Plusieurs chemins avec la même URL → la n-ième occurrence dans le DOM du bloc correspond au n-ième chemin (ordre de parcours des props). Aucun chemin (image codée en dur, ornement) → rien ne s'ouvre. Gate : un test rend chaque bloc de chaque démo et vérifie que chaque `<img>` non `data-ornament` se résout (liste blanche explicite pour les exceptions).

### Panneau
Composant client hors iframe (`ImagePanel.tsx` dans `src/app/editor/[siteId]/`), basé sur `Modal` (`src/components/app/Modal.tsx`) : aperçu, bouton « Envoyer une photo » (`<input type="file" accept="image/jpeg,image/png,image/webp,image/avif">`, redimensionnement, `POST /api/media`), champ « Lien de l'image » (refus local si `unsafeUrl` le refuserait ou si ce n'est ni `https:` ni `/`), champ « Texte alternatif », « Appliquer » / « Annuler ». Appliquer = un seul `dispatch replace` via un nouvel helper `updatePath(puck, id, path, value)` dans `editing.tsx` (même forme que `updateList`) : une étape d'annulation, seules les props ciblées changent, `type`/`id`/`zones` intacts. Rien n'est publié avant « Publier » (règle existante). Erreurs d'envoi affichées dans le panneau (`role="alert"`).

### Outils
Le clic sur une image ouvre le panneau quel que soit l'outil (`none`, « Sélection », « Texte »), comme les contrôles d'items. Sous « Sélection », Puck sélectionne aussi le bloc (comportement actuel conservé). `globals.css` rend `pointer-events: auto` + `cursor: pointer` aux `img` des blocs dans le canevas, à côté de `.site-burger`. Clavier : non couvert en v1 (les images ne sont pas focusables) — le champ de la barre latérale reste l'accès clavier.

## 4. Police par bloc

### Catalogue
`src/components/puck-blocks/tokens/fonts.ts` : `FONTS` construit depuis `THEMES` (chaque valeur distincte de `--site-heading` / `--site-body`, avec le `--site-word` du thème quand la police est celle des titres), clé = nom de la variable (`playfair`), libellé = nom propre de la fonte (table de libellés pour les cas non triviaux, ex. `dm-serif` → « DM Serif Display »), trié par libellé. Aucune nouvelle fonte, aucun nouveau fichier woff2 : seulement les ~117 déjà chargées. Test : chaque clé de `FONTS` référence une variable déclarée dans `src/app/fonts.ts`.

### Champs et rendu
- Deux props optionnelles sur **tous** les blocs, ajoutées dans `puck.config.tsx` en enveloppant chaque `ComponentConfig` une fois au niveau module : `headingFont?`, `bodyFont?`, champs « Police des titres » et « Police du texte » (select, première option « Thème », valeur vide). On stocke la clé, jamais une chaîne CSS (pas d'injection de style).
- Rendu : valeur vide ou inconnue → `render` d'origine, aucun élément ajouté (pages stockées identiques). Sinon `<div data-font style={{"--site-heading": …, "--site-body": …, "--site-word": …, fontFamily: "var(--site-body)"}}>` autour du bloc. Les titres `h1-h3` et `.site-heading` lisent `--site-heading` via `globals.css` (déjà), les accroches suivent donc la police des titres.
- `globals.css` : la révélation au défilement cible `.site-theme > section:nth-child(n + 3)` ; l'étendre à `> :is(section, [data-font]):nth-child(n + 3)` (le `div` porte alors l'animation à la place de la section). Deux autres sélecteurs atteignent la racine d'un bloc et nomment aussi `[data-font]` : `.site-theme:has(> .site-rail, > [data-font] > .site-rail)` (marge du Navbar `rail`) et `.site-overlay:has(+ [data-header="plain"], + [data-font] > [data-header="plain"]), [data-font]:has(+ [data-header="plain"], + [data-font] > [data-header="plain"]) > .site-overlay` (Navbar `overlay` au-dessus d'un en-tête sans photo, les quatre cas enveloppé ou non). `editing.test.ts` échoue si un sélecteur de `globals.css` atteint une racine de bloc par `>`, `+` ou `~` sans nommer `[data-font]`.
- Parité éditeur : l'iframe Puck copie les classes de `<html>` (variables de fontes) et les feuilles de style ; la même `render` tourne dans les deux. `previewable()` enveloppe la `render` déjà enveloppée (ordre fixe au niveau module).
- Vignettes du carrousel : héritent des props du bloc, donc de sa police.

## Ordre et validations serveur
- Avant toute modification : capturer une référence du HTML public des 65 démos (`e2e`/script qui rend chaque page via `<Render>` et écrit un fichier de référence dans le scratchpad), comparée à la fin.
- Pas de validation serveur des nouvelles clés (`headingFont`, styles, `ctaAlign`) : conforme à `puck-components.md` (« no per-prop validation ») ; une valeur inconnue retombe sur le rendu d'origine. Une URL `/api/media/<id>` d'un autre site est acceptée : l'image est déjà publique.
- Vérifier que chaque bloc rend une seule racine (sinon l'enveloppe `data-font` décale `nth-child`) : assertion dans `editing.test.ts`.
- Les champs police sont visibles des clients (ils font partie du contenu, pas de la structure).
- Les photos des héros des démos sont des `<img>` (seul `surfaces/quarts.tsx` utilise un fond CSS) : la gate `image-props` couvre donc le hero.

## Tests à écrire d'abord
- `src/lib/media.test.ts` : octets magiques (4 formats OK ; SVG, GIF, HTML préfixé, fichier vide, RIFF non WebP, `ftyp` non AVIF refusés) ; strip JPEG (APP1 GPS retiré, APP0/DQT/SOF/SOS conservés, longueur incohérente → null) ; `mediaUrl` passe `unsafeUrl`.
- `src/lib/media-route.test.ts` (vrai DB, `--conditions=react-server`) : 401 sans session, 404 site d'un autre client, 403 mauvais `Origin`, 413, 415, 429 après 30 envois, 201 + lecture GET avec en-têtes, GET 404 sur extension différente du mime ou nom invalide.
- `image-props.test.ts` : chemins simples, tableaux, URL en double, `alt` sœur, aucun match ; gate sur toutes les démos.
- `editing.test.ts` : `updatePath` envoie un seul `replace` non mutant ; aucun bloc public ne rend `data-font` sans prop.
- `signatures.test.ts` / `variants.test.ts` : `buttonClass` (fallback identique, paires de contraste, tonalité primary) ; HTML public des 65 démos inchangé (comparaison avant/après).
- `themes.test.ts` : `FONTS` ↔ `fonts.ts`.
- `boundaries.test.ts` : `ImagePanel` / `fonts.ts` / `buttons.ts` sans import serveur ; libellés de champs sans parenthèses (existant).
- E2E : étendre `e2e/editor-pages.e2e.ts` (clic image → upload d'un JPEG avec GPS → Publier → page publique sert `/api/media/…`, Exif absent ; police changée visible publique) ; `e2e/responsive.e2e.ts` à 320 / 375 / 1440.

## Laissé au constructeur
Placement exact des nouveaux champs dans la barre latérale, styles du panneau (pills existants), libellés des fontes non triviaux.

## Appels faits sans validation explicite (à vérifier)
1. Alignement par groupe, pas par bouton.
2. Clic image actif dans tous les outils.
3. Police par bloc (titres / texte), pas par champ de texte.
4. Pas de couleur de bouton : trois apparences sur paires mesurées.
5. `Media.siteId` en `SetNull`, pas de nettoyage des médias orphelins (`shortcut:` dans le code).
6. Pas de contrôle des dimensions d'image côté serveur (un propriétaire qui envoie une image géante ne pénalise que son propre site ; le client la réduit à 2400 px).
