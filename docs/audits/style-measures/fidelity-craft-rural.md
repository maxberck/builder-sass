# Fidélité au style — famille 2.3 Craft, Rural & Eclectic

Source : `docs/audits/style-measures/sites/<clé>.json` (home 1440 sauf mention), grammaire `style-grammar-50.md` §2.3 (statut « Partial »), palettes OKLCH, faces.md. Audit en lecture seule, propositions seulement. « Ground » = `h1.background` / `sections[0]` ; « accent » = `button.background`.

## 1. Sites avec grammaire mesurée

| Site | Style | Respectées | Écarts | Non mesurables |
|---|---|---|---|---|
| osteria-vecchia | Farmhouse / Cottagecore | 3 (fond lin/avoine, display `playfair`, jamais `#fff` pur) | 2 (primaire non sauge, texte `lora` serif) | 5 |
| sumac | Bohemian | 5 (display `gloock`, texte sans `instrument`, fond sable chaud, pas crème+terracotta, garde didone) | 1 (primaire olive, pas teal/indigo) | 5 |

### osteria-vecchia
- Fond : `#f6eee2` (0.952, 0.018, H78), lin chaud ; référence palette `#f4eede` (H92), 14° d'écart : respecté. Le plus clair mesuré est `#fffaf2` (L 0.987), jamais `#fff` : respecté (NEVER pure #fff).
- Display `playfair` 400 (60 px à 1440, 36 à 390) : respecté (liste `playfair`, `young-serif`, `goudy`).
- **Écart** texte : `lora` (serif) mesuré sur p, bouton, nav, footer ; attendu sans humaniste `cabin` / `source-sans`. Le doublet est serif + serif.
- **Écart** primaire : attendu vert sauge/mousse ; mesuré `button.background` `#a63f24` (0.506, 0.142, H36), terracotta, et la bande pleine de la home (`sections[3]`) est la même couleur. Aucun vert sur la home. Ni la palette (primaire `#315c27`, H~140) ni la grammaire n'admettent ce rouge.
- Ring ocre miel : non mesurable (aucun anneau dans le JSON). Bouton radius 12 / sans bordure / ombre `none` : la grammaire ne dit rien, pas évaluable.
- Non mesurables : squelettes Tilda, faits de provenance en blocs réglés, bordures gingham/botaniques `data-ornament`, photo lumière du jour, textures floues, copie « authentique/bucolique ».

### sumac
- Fond `#f1e4cf` (0.924, 0.031, H80), sable chaud ; palette `#f4e6d2` (H75) : respecté. Bandes en couches (`#f1e4cf`, `#e6d4b6`, puis `#4f5a24`) : alternance terre chaude respectée.
- Display `gloock` 400, h1 60 px (48 à 390), h2 48 (36 à 390), citation 32 px : respecté, garde didone (≥ 24 px) tenue. Texte `instrument` (sans lisible) : respecté.
- NEVER « crème-et-terracotta par défaut » : respecté (accent olive, pas terracotta).
- **Écart** primaire : attendu teal/indigo profond (palette `#0d5665`, H~215) ; mesuré `#4f5a24` (0.445, 0.078, H119), olive terreux. Ce n'est pas non plus un ton « bijou » : la bande `tone: primary` n'apporte pas le contraste joyau/terre demandé.
- Non mesurables : bandes de kilim/zigzag SVG `data-ornament`, motifs derrière le texte, mise en scène épices/partage, squelettes, ring ocre épicé.

## 2. Sites sans grammaire mesurée (indication : grammaire 2.3 la plus proche, non normative)

| Site | Style déclaré | Display / texte | Fond (OKLCH) | Accent bouton | Radius / bouton | Lecture |
|---|---|---|---|---|---|---|
| l-atelier-nordique | Japandi | fraunces 300 / instrument | `#f3f1ec` (0.958, 0.007, H89) | `#3f5546` vert sombre (0.426, 0.037, H155) | 0 / plein | Cohérent : papier os, serif léger, peu de chroma. Hors 2.3 (grammaire Japandi à part). |
| maree-basse | Nautical | bigShoulders caps 160 px / instrument | `#f2f1ec` (0.958, 0.007, H97) | `#1f4e79` bleu marine (0.414, 0.088, H249) | 2 / plein | Cohérent (marine + papier). h1 160 px en caps : très affirmé, plausible pour un style nautique. |
| la-fosse | South West / Wild West | bevan caps 152 px / instrument | `#efe3cf` (0.92, 0.03, H81) | `#8f2f14` terracotta (0.444, 0.135, H36) | 0 / plein | Indication Mystical Western : `bevan` + `instrument` conformes (faces.md cite La Fosse) ; fond clair = polarité « daytime South West », conforme à la note NEVER de Mystical Western. Accent terracotta, pas ochre/turquoise (indicatif). |
| pommeraie | Modern Farmhouse | goudy / source-sans | `#1f3324` vert forêt sombre (0.299, 0.038, H152) | `#f0c35a` miel (0.837, 0.132, H86) | 2 / plein | Typo exactement celle de la grammaire Farmhouse et de faces.md (Pommeraie). Polarité inversée (sombre) vs lin clair du Farmhouse, mais vert + miel conformes à l'esprit. Texte p `#b9baa8` sur `#1f3324`, à vérifier au contraste ailleurs. |
| laiterie-des-ardennes | Shaker | dellaRespira / questrial | `#e6e3f0` lavande (0.922, 0.018, H297) | `#4a2f7a` violet (0.379, 0.123, H297) | 8 / plein | Fond et accent violets : peu rural/Shaker, pas de repère palette/faces. Cohérent en interne, singulier dans la famille. |
| kogut | Organic Modern | yeseva 208 px / cabin | `#12301f` (0.28, 0.048, H157) | `#f2a7b5` rose (0.804, 0.09, H7) | 8 / plein | `yeseva`+`cabin` conforme à faces.md (Kogut). Vert profond + rose, accent peu « organique » mais assumé. |
| andorinha | Critical Regionalism | abril 72 / mulish | `#f4f1e8` (0.958, 0.012, H92) | `#1f4fa3` bleu (0.445, 0.146, H261) | 0 / plein | Cohérent (azulejo, carré). |
| chandni | Craft Modernism | rozha 96 / hind | `#f6efdc` crème (0.953, 0.026, H90) | `#0e5a5f` teal (0.428, 0.068, H202) | 2 / plein | Cohérent ; teal sur crème proche de ce que Bohemian demande. |
| carnet-de-mouture | Tactile Design | baskerville / raleway | `#ead9a4` (0.886, 0.071, H92) | `#5a3d0c` brun (0.384, 0.074, H75) | 2 / plein | Cohérent (papier kraft). Fond le plus saturé de la famille. |
| friture-de-la-senne | Coastal | ultra 48 px / overpass | `#0f2a33` (0.268, 0.037, H223) | `#f0b429` jaune (0.804, 0.156, H83) | 0 / plein | Cohérent ; mais h1 48 px = h2 48 px à 1440 (pas de hiérarchie h1 > h2 mesurée), à vérifier. |
| brulerie-batte | Industrial Loft | spectralSc / crimson | `#16130f` (0.189, 0.009, H75) | `#c08a3e` laiton (0.672, 0.113, H73) | 0 / plein | Cohérent (faces.md : plaques laiton). |
| album | Mail Art | specialElite 96 / karla | `#efe5d1` (0.924, 0.029, H85) | `#2c4a78` bleu (0.409, 0.086, H259) | 2 / plein | Cohérent (papier + encre bleue). |
| le-bibelot | Receipt Prints | lobsterTwo 96 / nunito | `#fdf0f3` rose (0.966, 0.015, H2) | `#c2006a` magenta (0.529, 0.215, H358) | 16 / plein | Cohérent en interne ; pas de repère palette pour « Receipt Prints ». |
| gua | Risograph | rubikMono caps / rubik | `#f1ece1` (0.944, 0.016, H86) | `#c21d62` (0.536, 0.2, H3) | 6 / plein | Cohérent. Contact : `borderRadius` 33554400 (pilule) et bw 3 contre 6 / 0 sur la home : bouton de formulaire différent du reste. |
| usagi | Japanese Graphic | mochiy 96 / mplusRounded | `#fff4f1` (0.975, 0.013, H36) | `#b8325a` (0.531, 0.171, H7.5) | 20 / plein | Cohérent (arrondi). |

Remarque transversale : sur la page contact de l-atelier-nordique, maree-basse, laiterie, sumac et la-fosse, le bouton mesuré est en `jetbrains` / radius 0 (probable bouton du formulaire), alors que la home utilise `instrument` / radius 0-12. Écart de traitement du bouton d'un écran à l'autre, relevé en minor.

## 3. Candidats clone-apparence (home 1440)

Critères : h1.fontFamily, p.fontFamily, teinte du fond < 15° (ou |ΔL| < 0.05 si C < 0.03 des deux), teinte de l'accent < 15° (idem), famille de radius (0 / 1-12 / ≥ 20), traitement du bouton (plein/contour × textTransform). Paires entre styles différents de la famille, 17 sites.

Aucune paire à ≥ 5/6. Maximum 4/6 :
- l-atelier-nordique / la-fosse : 4/6 (p `instrument`, teinte du fond H89 / H81, radius 0, bouton plein ; h1 et accent différents).
- maree-basse / album : 4/6 (fond par luminance, ΔL 0.034 avec C < 0.03 ; accent bleu H249 / H259, radius 2, bouton plein ; polices différentes).
- Rapprochement non listé (< 4/6) : osteria-vecchia et la-fosse partagent fond (H78 / H81) et accent terracotta (H36 / H36) mais ont des polices et un radius différents.

## 4. Findings

```yaml
findings:
  - severity: block
    where: osteria-vecchia, home 1440 (button.background #a63f24 et bande sections[3])
    rule: style-fidelity (Farmhouse / Cottagecore: primaire sauge/mousse ; mesuré terracotta 0.506 0.142 H36)
    fix: "Preset themes.ts: primaire vert sauge/mousse (palette Farmhouse #315c27, H~140), le terracotta devient au plus un accent de ring ; bande tone primary en mousse."
  - severity: block
    where: osteria-vecchia, home 1440 (p, button, nav, footer en lora)
    rule: style-fidelity (Farmhouse: texte sans humaniste cabin ou source-sans ; mesuré lora serif)
    fix: "Passer le texte en `cabin` ou `source-sans` (faces.md), garder `playfair` en display."
  - severity: block
    where: sumac, home 1440 (button.background #4f5a24, bande sections[4])
    rule: style-fidelity (Bohemian: primaire teal/indigo profond ; mesuré olive 0.445 0.078 H119)
    fix: "Preset themes.ts: primaire teal profond (palette Bohemian #0d5665) ou indigo ; ocre épicé en ring ; l'olive peut rester en bande muted terre."
  - severity: minor
    where: la-fosse, home 1440 (accent #8f2f14 terracotta)
    rule: style-fidelity (indication Mystical Western: ochre + turquoise ; non normatif, style déclaré South West)
    fix: "Si la grammaire South West est définie, ochre soleil + ring turquoise ; sinon rien."
  - severity: minor
    where: friture-de-la-senne, home 1440 (h1 ultra 48 px = h2 48 px)
    rule: style-fidelity (hiérarchie typographique du style Coastal non vérifiable ; h1 non supérieur à h2)
    fix: "h1 `ultra` plus grand que h2 (clamp haut ~72-96 px) sans changer de police."
  - severity: minor
    where: gua /contact (button radius 33554400, bw 3 vs radius 6, bw 0 home)
    rule: style-fidelity (traitement de bouton incohérent entre pages)
    fix: "Aligner le bouton de formulaire sur celui de la home (radius 6, plein)."
  - severity: minor
    where: sumac, maree-basse, la-fosse, l-atelier-nordique, laiterie-des-ardennes /contact (button en jetbrains, radius 0)
    rule: style-fidelity (bouton de formulaire différent du bouton de la home)
    fix: "Faire hériter le bouton de formulaire des tokens du bouton principal (police et radius du preset)."
  - severity: minor
    where: l-atelier-nordique / la-fosse (4/6) et maree-basse / album (4/6), home 1440
    rule: clone (sous le seuil 5/6, à surveiller)
    fix: "Différencier radius ou traitement de bouton (contour au lieu de plein) sur l'un des deux ; polices déjà distinctes."
```

Limites : les JSON ne donnent ni l'anneau (ring), ni photos, ni ornements, ni la structure ; les sections « Partial » de la grammaire 2.3 n'ont aucune règle chiffrée sur les radius, ombres ou boutons (non évaluables). Le texte `p` de certains sites est un paragraphe sur bande colorée, pas le texte courant.
