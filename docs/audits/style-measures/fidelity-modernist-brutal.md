# Fidélité au style : famille 2.1 Modernist & Brutal

Audit en lecture seule, sur les mesures `sites/<clé>.json` (home 1440 + 390, pages `/carte`, `/histoire`, `/contact`) contre `style-grammar-50.md` §2.1. 17 sites : 4 avec grammaire, 13 sans.

Limites : les JSON ne portent que h1/h2/p/button/nav/footer et les fonds de sections. Cartes, ombres de cartes, dégradés, mise en page, hover, ornements = « non mesurable ici ». `boxShadow` n'est lu que sur ces 6 éléments (boutons inclus).

Réserve de polarité : la grammaire 2.1 décrit des sites réels (« seconde polarité ») et dit que les presets existants (`fournil`, `teglia`, `friterie`, `bouillon`) sont l'autre polarité, « jamais mêlée » à la première. Les 4 sites mesurés ici suivent justement cette première polarité. Les écarts ci-dessous sont donc en partie structurels : si l'on garde la polarité du preset, c'est la grammaire du style déclaré qui n'est pas appliquée, et il faut soit assumer le style (changer le déclaré dans `assignments.ts`), soit rapprocher les tokens. Sévérité retenue : `block` seulement pour un écart à un « Check: » explicite de la grammaire (ou à un marqueur INSTEAD mesuré) ; `minor` pour le reste.

## 1. Sites avec grammaire

| Site | Style | Respectées | Écarts | Non mesurables |
|---|---|---|---|---|
| braise-et-levain | Neo-Brutalism | 5 (fond chaud off-white, h1 en capitales, radius 0, contour bouton 2px sur la home, nav 1px) | 7 | 6 (cartes, ticker, focus, hover/active, burger, gradients) |
| teglia | Bauhaus | 6 (ink noir, bandes pleines, radius 0, pas d'ombre, body >= 18px, h1 ls normal sur home) | 5 | 5 (cartes 0 bordure, photos, grille, footer, burger) |
| friterie-pirotte | Mid-Century | 5 (ink doux, sans tracking, casse normale, radius 0 hors bouton, 0 ombre) | 6 | 4 (cartes, rond sur flèches, photos, footer newsletter) |
| bouillon-midi | Utilitarian | 6 (fonds neutres plats, ink quasi noir, ls normal, 0 ombre, radius 0, filets 1px nav) | 6 | 4 (spec sheet label: valeur, 1px #ccc, pictos, filtres) |

### braise-et-levain (Neo-Brutalism, home 1440 : h1 bricolage 152/400 caps, p instrument 20/500, bouton instrument rust #a8481a)
- Fond chaud off-white : respecté (#efe6d6, L .928 C .023 H 82 ; grammaire .955-.966 C .005-.016, plus sombre mais même famille).
- Ink noir pur ou #0d0d0d : écart (#231a12, L .226 C .021 H 63, brun chaud).
- Une couleur vive plate par bande (jaune #ffd23f, rose #ff90e8) : écart (seul fill = rouille #a8481a L .521 C .139 ; pas de jaune/rose/rouge signal).
- Bandes noires (ticker, newsletter, footer) : écart (aucune section L <= .25 ; footer #efe6d6, bw2). Check `bg-primary` band par page : non vérifié.
- Display lourd serré (800, ls -0.4px à -0.04em) : écart (bricolage 400, letter-spacing 0 sur h1/h2 ; h2 48/400 vs 700 attendu). Caps sur h1 : respecté.
- Marqueur 1 contour dur : respecté sur home (bouton bw 2, nav 1, footer 2, radius 0) ; écart sur /contact (bouton bw 0, 1440 et 390) ; /carte et /histoire sans bouton mesuré.
- Marqueur 2 ombre dure 0 blur (4px 4px 0) : écart (boxShadow "none" sur le bouton de la home et /contact, 1440 et 390).
- Marqueur 3 blocs plats : partiel (bandes #e3d6bf / #a8481a plates, alternance par section ; pas de bande jaune `muted` ni noire `primary`).
- Polarité : bricolage + brun + rouille = « rounded wheat polarity » `fournil` explicitement exclue de cette grammaire, malgré radius 0.
- Anomalie : h1 /contact mesuré à 18px (1440 et 390), probablement un h1 de label, à revérifier.

### teglia (Bauhaus, home 1440 : h1 josefin 96/700 caps, p workSans 18/400, bouton rouge #c8261b)
- Fonds blancs, tout autre fond C <= .03 : respecté au sens du Check (#f3efe4 C .015) mais écart de teinte : crème H 90, la NEVER cite « a cream page sprinkled with red, yellow, blue » comme `teglia` lui-même (polarité preset).
- Au moins une bande de couleur forte C >= .15 : respecté (#f2c230 C .158 en section, bouton #c8261b C .198).
- Display sentence case, sans tracking, line-height <= 1.05 : écart (h1/h2 en capitales 96/60 au 1440 ; /carte h1 ls -1.5px (1440) et -0.9px (390) ; line-height non mesuré). Respecté : h1 ls 0 sur la home.
- `--site-heading` = `--site-body` même grotesque : écart (josefin vs workSans). Variante « Bauhaus-lettered 850 + humaniste » de la grammaire = proche, mais poids mesuré 700.
- Body >= 18px au 1440 : respecté (18).
- Légendes capitales traquées : écart mineur (bouton /contact 16/600 caps ls 2.4px, 1440 et 390).
- Radius 0, pas d'ombre : respecté sur h1/h2/p/bouton/nav.
- Teglia h1 /histoire 400 vs 700 ailleurs : incohérence interne de poids, pas une règle de grammaire.

### friterie-pirotte (Mid-Century, home 1440 : h1/h2 shrikhand 60/400, p instrument 18, bouton teal #126b66 r16)
- Fonds neutres gris clairs, C <= .015 : écart (#fff8ea C .020, #f7eedc C .026, H 85, crème).
- Une bande profonde L <= .35 (navy ou vert bouteille) : écart (bande la plus sombre = teal #126b66 L .478 ; moutarde #efd27c L .87).
- Ink doux jamais noir pur : respecté (#1f1a14, L .222).
- Sans-serif, poids >= 600 sur titres, jamais script/serif : écart (shrikhand 400, face script de enseigne sur h1 et h2, 1440 et 390).
- Casse normale, jamais capitales : respecté (textTransform none partout). Tracking dans -0.02 à +0.03em : respecté (0).
- Body >= 16px : respecté (18 home, 16 interne).
- Cartes radius 0 sans bordure : respecté sur éléments mesurés (r0) ; mais CTA à r16 (ni carré ni 50%/9999) : écart mineur.
- Teal CTA #0c7f9c H 222 : écart de teinte (mesuré #126b66 H 189, L .478).
- Polarité : shrikhand + crème + moutarde = preset `friterie`, la polarité que la NEVER de cette grammaire exclut.

### bouillon-midi (Utilitarian, home 1440 : h1/h2 stardos 112/60 caps, p instrument 18, bouton rouille #a8380a)
- Fonds plats neutres : respecté (#e3e1db C .008, #d2cfc6 C .013, pas de dégradé mesuré ; teinte H 91 crème vs gris instrument H 270 attendu : écart de teinte mineur).
- Couleur fonctionnelle seulement : écart (bouton rouille #a8380a L .498 C .155, accent décoratif ; la grammaire garde l'orange en `--ring`).
- Une seule sans, une seule `font-family` titres + corps : écart (stardos serif stencil vs instrument).
- Taille seule comme hiérarchie, titres fins 100-300 : écart (h1/h2 poids 400, capitales ; titres en minuscules attendus ; h1 112px au 1440 vs 40-50px).
- Letter-spacing normal partout : respecté (0 sur toutes les pages).
- Boîtes à 0 blur, radius <= 0.5rem : respecté (r0, shadow none) ; filets 1px : respecté sur nav (bw 1) ; contact bouton bw 2.
- Corps >= 14px à 390 : respecté (p 16-18).
- Polarité : stardos + crème + rouille = preset `bouillon`, polarité exclue par la NEVER.

## 2. Sites sans grammaire mesurée (indication seulement : grammaire 2.1 la plus proche)

| Site | Style déclaré | Display / texte | Fond (h1 bg) | Accent / bouton | Constat |
|---|---|---|---|---|---|
| alpage | Swiss International | interTight 192/700 ls -7.68 / interTight | #f6f5f1 (L .970 C .005) | rouge #c8101e, r0, plein | cohérent : une seule famille Swiss (faces.md `inter-tight`), neutre chaud, accent rouge unique. Rien à signaler. |
| bombe | Swiss Punk | sedgwick 144 / barlow | #1b1c1e sombre | vert acide #b8f03c, r0 | cohérent avec faces.md (sedgwick + barlow) ; fond sombre, accent fluo. Style sombre, loin de la grammaire Brutalism claire. |
| panier-vapeur | Neo Swiss | unbounded 60/400 / figtree | #f1ebd0 crème (C .036) | vert olive #3a3f12, r8, plein | faces.md OK (unbounded + figtree). Neo Swiss mais fond crème + radius 8 : plus chaleureux que Swiss. Radius 8 est le seul bouton arrondi du groupe sans pilule. |
| supra | Constructivism | oswald 128/700 caps / plexSans | #eee5d4 crème | rouge #bf241b, r0, plein | cohérent faces.md (oswald + plex-sans) ; capitales, rouge, radius 0 : lecture constructiviste. Fond crème banal. |
| bulle | Supergraphics | bangers 192 caps / archivo | #123a8c bleu (h1 jaune) | bouton bleu sur jaune, r0, sans bordure | cohérent faces.md (bangers + archivo) ; supergraphics par aplats jaune/bleu : bon. Bouton 14px, bw 0. |
| pojang | Tech Spec | pixelify 72 / gothicA1 | #14161f sombre | orange #ff7a2f, r0 | cohérent faces.md (pixelify + gothic-a1) ; sombre, accent orange. Aucun écart de lecture. |
| mine-de-plomb | Precisionism | kalam 60 (manuscrit) / newsreader | #e8eaed gris froid | ardoise #3a4150, r0 | `kalam` absent de faces.md : police manuscrite sur un style de précision, tension. Palette froide neutre cohérente. |
| chambre-epices | Neo-Modernism | marcellus 96 / vazirmatn | #f4e9d6 crème | bleu #22407a, r0 | cohérent faces.md (marcellus + vazirmatn) ; aplats crème/ocre + bleu : lisible. |
| maison-des-saisons | Structuralism | h1 "Hiragino Mincho ProN" 36 (police système) / zenKaku | #f4f0f4 mauve très clair | prune #5b2a5e, r0 | écart faces.md : yuji + zen-kaku attendus, h1 retombé sur police système, h1 36px < h2 60px. À vérifier. |
| clos-des-vignes | Monolithic | almendra 72 / gelasio | #dfe4ea gris-bleu | bleu #1b3a8a, r0 | cohérent faces.md (almendra + gelasio) ; ton froid monolithique, radius 0. |
| brume | Architectural Minimalism | italiana 96/300 / manrope | #eef0ed | ardoise #4d5f72, r12 | cohérent faces.md ; fond presque blanc, accent calme ; seul bouton r12 : petit arrondi, hors minimalisme strict. |
| dosage | Concrete Poetry | jost 128 minuscules / spline | #dce5e4 | teal sombre #12404a, r0 | cohérent faces.md (jost + spline), titres en minuscules : cohérent poésie concrète. |
| som | New Wave | righteous 96 / outfit | #1c1426 violet sombre | orange #ff8a3d, **r24 (pilule)**, plein | cohérent faces.md (righteous + outfit) ; seul bouton pilule du groupe, style rond cohérent New Wave. |

Palettes : `oklch-style-palettes.md` n'a aucune entrée pour ces 13 styles (pas de recoupement possible).

## 3. Candidats `clone-apparence` (home 1440, styles différents)

Critères : h1.fontFamily, p.fontFamily, teinte du fond (h1.background) < 15° (ou |ΔL| < .05 si les deux C < .03), teinte de l'accent (button.background) idem, famille de radius du bouton (0 / 1-12 / >= 20), traitement du bouton (plein vs contour via borderWidth + textTransform). 136 paires testées, aucune à 5/6 ou plus. Maximum = 4/6 (11 paires) :

| Paire | Partagés /6 | Critères communs |
|---|---|---|
| braise-et-levain / bouillon-midi | 4 | p instrument, fond, accent rouille, radius 0 (traitement de bouton différent : bw2 caps vs plein) |
| teglia / bouillon-midi | 4 | fond, accent rouge-rouille, radius 0, traitement |
| teglia / alpage | 4 | fond, accent rouge, radius 0, traitement |
| teglia / supra | 4 | idem |
| bouillon-midi / supra | 4 | idem |
| alpage / supra | 4 | idem |
| bulle / mine-de-plomb, bulle / clos-des-vignes, mine-de-plomb / chambre-epices, mine-de-plomb / clos-des-vignes, chambre-epices / clos-des-vignes | 4 | fond et accent à moins de 15° (couples bleu-gris), radius 0, traitement plein |

Aucune ne passe le seuil 5/6 : pas de finding `clone-apparence` bloquant. Le groupe teglia / alpage / supra / bouillon-midi (4/6) est à surveiller : mêmes bouton plein r0 rouge-rouille sur fond crème, ce qui rapproche les styles Bauhaus, Swiss, Constructivism, Utilitarian.

## 4. Findings (AuditVerdict, propositions)

```yaml
findings:
  - severity: block
    where: braise-et-levain, /, boutons (1440 et 390), /contact
    rule: style-fidelity (Neo-Brutalism marqueur 2 : ombre dure 0 blur ; Check box-shadow offset sur CTA)
    fix: "attendu 4px 4px 0 var(--foreground) au repos, active:shadow-none, sans translate ; mesuré boxShadow none. Appliquer l'ombre dure au CTA du preset (themes.ts / bouton) sans toucher aux autres styles."
  - severity: block
    where: braise-et-levain, /contact, bouton (1440 et 390)
    rule: style-fidelity (Neo-Brutalism marqueur 1 : tout CTA porte un contour --foreground >= 1px)
    fix: "bouton /contact mesuré borderWidth 0 alors que la home est à 2 ; aligner ContactForm:report sur le CTA 2px."
  - severity: block
    where: braise-et-levain, /, sections et footer
    rule: style-fidelity (Neo-Brutalism marqueur 3 : >= 1 bg-muted jaune et >= 1 bande bg-primary noire ; palette ink #000/#0d0d0d)
    fix: "aucune bande L <= .25, footer #efe6d6, ink #231a12 brun, fill rouille #a8481a au lieu d'un jaune/rose plat. Ou bien re-déclarer le style en polarité fournil (bricolage, rounded wheat), ou passer à un preset à ink noir + bande jaune + footer tone primary (faces.md : syne 800 + space-grotesk + jetbrains ; repli archivo-black + schibsted ; bricolage reste fournil)."
  - severity: minor
    where: braise-et-levain, /, h1/h2
    rule: style-fidelity (Neo-Brutalism typo : display lourd 800, ls -0.4px à -0.04em)
    fix: "bricolage 400 ls 0 mesuré ; monter le poids du display (800) et serrer le letter-spacing, ou changer de police selon faces.md."
  - severity: block
    where: teglia, /, h1/h2 (1440 et 390) ; /carte h1
    rule: style-fidelity (Bauhaus marqueur 2 : display sentence case, h1 letter-spacing normal ; NEVER titres capitales traqués)
    fix: "h1/h2 en capitales (josefin 96/60) et /carte h1 ls -1.5px (-0.9px à 390). Passer le display en sentence case sans tracking ; ou assumer la polarité `teglia` (cream triade) et corriger le style déclaré."
  - severity: block
    where: teglia, / , h1 vs p
    rule: style-fidelity (Bauhaus marqueur 2 : --site-heading et --site-body même grotesque)
    fix: "josefin (titres) + workSans (corps) ; proposer hanken + jetbrains de faces.md (grotesque unique, mono pour boutons) ou rester sur la variante « Bauhaus-lettered 850 + humaniste » mais fixer le poids à 850."
  - severity: minor
    where: teglia, /contact, bouton
    rule: style-fidelity (Bauhaus NEVER : titres/labels capitales traquées)
    fix: "bouton 600 caps ls 2.4px ; passer en sentence case sans tracking (mono 300-400 selon faces.md)."
  - severity: block
    where: friterie-pirotte, /, h1/h2 (shrikhand 400)
    rule: style-fidelity (Mid-Century marqueur 2 : sans-serif, poids >= 600 sur section heads, pas de script ; Check)
    fix: "shrikhand mesuré 400 sur h1 et h2. Pour la grammaire mesurée : figtree 700 + source-sans (faces.md) ; pour garder shrikhand = polarité `friterie`, re-déclarer le style plutôt qu'en Mid-Century mesuré."
  - severity: block
    where: friterie-pirotte, /, fonds et bandes
    rule: style-fidelity (Mid-Century marqueur 1 : fonds C <= .015 et une bande L <= .35 pleine largeur)
    fix: "fonds #fff8ea C .020 / #f7eedc C .026 ; bande la plus sombre teal L .478. Preset modernist-white (fond #ebf1f4, primary navy #1b334b L .314), ou assumer la crème diner."
  - severity: minor
    where: friterie-pirotte, /, bouton
    rule: style-fidelity (Mid-Century marqueur 3 : cartes carrées, rond seulement 50%/9999)
    fix: "CTA r16 ni carré ni pilule ; radius 0 ou 9999."
  - severity: block
    where: bouillon-midi, /, h1/h2 vs p
    rule: style-fidelity (Utilitarian marqueur 2 : une seule font-family titres + corps, ls normal, pas de face d'affichage ; Check)
    fix: "stardos (stencil serif caps 112/60) + instrument. Une seule sans (work-sans 300 de faces.md, titres sentence/minuscules, clamp 32-50px) ; ou assumer le preset `bouillon` et corriger le style déclaré."
  - severity: minor
    where: bouillon-midi, /, bouton et fonds
    rule: style-fidelity (Utilitarian palette : couleur fonctionnelle seulement, gris instrument H 270)
    fix: "accent rouille #a8380a décoratif sur fond crème H 91 ; passer le bouton en ink (--foreground) ou garder l'accent en --ring, fond gris froid #e4e6ec."
  - severity: minor
    where: maison-des-saisons, /, h1
    rule: style-fidelity (faces.md : yuji + zen-kaku)
    fix: "h1 mesuré en 'Hiragino Mincho ProN' (police système, non chargée) 36px < h2 60px ; vérifier le chargement de yuji et la taille du h1."
  - severity: minor
    where: mine-de-plomb, /, h1/h2
    rule: style-fidelity (Precisionism, kalam absent de faces.md)
    fix: "police manuscrite sur un style de précision ; choisir une face technique de faces.md ou documenter kalam."
  - severity: minor
    where: groupe teglia / alpage / supra / bouillon-midi, /
    rule: clone (4/6 : fond, accent, radius 0, bouton plein) ; surveillance seulement, pas de paire >= 5/6
    fix: "varier le traitement du bouton (contour 2px + ombre dure pour Neo-Brutalism, mono caps pour Constructivism) ou l'accent d'un des quatre."
```

Totaux : 8 block, 7 minor. Aucun clone-apparence >= 5/6.
