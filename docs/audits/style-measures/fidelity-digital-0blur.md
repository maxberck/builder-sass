# Fidélité de style : famille 2.4 Digital, Retro-Futurist & 0-Blur

Audit en lecture seule, mesures `sites/<clé>.json` (home 1440 sauf mention). Aucun site ne déclare un style de la section 2.4 : les 15 sites sont des « styles couverts sans grammaire mesurée ». Le style est celui du champ `style` du JSON. Les seuils OKLCH sont les bornes globales de `oklch-style-palettes.md` §1 (clair L 0.92-0.96 C 0.008-0.030 ; sombre L 0.15-0.22 C 0.015-0.045 ; jamais #fff/#000).

Règle 0-flou : `boxShadow` relevé sur les 4 pages x 2 viewports, tous éléments (h1, h2, p, button, nav, footer) : `none` partout, pour les 15 sites. Aucun écart `shadow`. (Les mesures ne couvrent pas les cartes ni les images.)

Limite : sans grammaire mesurée, « conforme » veut dire « cohérent avec le style déclaré et avec `faces.md` », pas « conforme à une grammaire chiffrée ». Les styles pop (Popping Colors, Dopamine Decor, Popping Products, Fauvism) assument un fond saturé : l'écart aux bornes est relevé, mais la sévérité tient compte de ce choix.

## Tableau par site

| Site | Style | Conformes | Écarts |
|---|---|---|---|
| cantine-du-canal | Popping Colors | Impact + workSans, 0 ombre, accent magenta #a3134f plein, pilule 24 px | fond #fbf2e2 L 0.964 (borne 0.96) ; fond sombre #141414 C 0 (borne 0.015) ; h1 en `Impact` (repli système), pas `dela-gothic` de faces.md |
| bavard | Dopamine Decor | luckiest + lexend (faces.md), 0 ombre, bouton plein r16 | fond de page #f2c14e L 0.834 C 0.141 hors bornes clair (pop assumé mais non cadré) ; h1 sur fond sections jaune, texte p #504220 sur #f2c14e à surveiller |
| comptoir-du-rail | Popping Products | fond #efe9dc dans les bornes, 0 ombre, bouton plein r0 | h1 bungee (absent de la table faces.md lue) ; p hero mesuré 12 px (badge ?) |
| pistil | Still Visuals | fredoka + nunito (faces.md), 0 ombre, bouton r20 | fond #e2eed2 C 0.039 (borne 0.030) |
| pomme-nuage | Split Imagery | bodoni + albert (faces.md), fond L 0.959, 0 ombre | fond #eef2f4 C 0.005 (borne 0.008, quasi gris) |
| facette | Photographic Joiners | fond #ece8e1 dans les bornes, 0 ombre, r0 | aucun écart de borne ; syne + literata absents de la table faces.md lue |
| fumoir-estacade | Documentary Photography | fond #eceae4 dans les bornes, 0 ombre | aucun écart de borne ; archivoNarrow + plexSerif absents de la table lue |
| cafe-du-matin | Direct Flash Editorial | fond sombre L 0.186, accent jaune #f2d34b, 0 ombre | fond #121315 C 0.004 et #232428 L 0.261 hors bornes sombres |
| caves-de-folx | Scanography | fond sombre, accent sable discret, 0 ombre | fond #0e0e0d L 0.163 ok mais C 0.002 (borne 0.015) ; #1c1b19 C 0.004 ; texte h1 #ece8df ok |
| glacier-mosan | Soft Utility | jakarta + dmSans, bouton r16, 0 ombre | fond bouton/texte #f9f6f0 L 0.974 (borne 0.96) ; sections #f3efe8 ok |
| velocita | Futurism | exo + public-sans (faces.md), 0 ombre, r0 | h1 et p `#ffffff` sur #ccd5da (jamais #fff ; contraste ~1.4:1) ; fond #ccd5da L 0.868 et #bfc8cc L 0.827 hors bornes clair |
| taverne-du-phare | Flat Design | fond #f2f0ea ok, accent rouge #b8102a, 0 ombre | syncopate + spaceGrotesk absents de la table lue ; aucun écart de borne |
| la-saumure | Micrographics | fond #f1efe6 ok, 0 ombre, r0 | pied #f8f7f1 L 0.975 (borne 0.96) ; geistMono/geist absents de la table lue |
| au-foudre | Colour Field | fond sombre #2a1416 C 0.036 ok, 0 ombre | #2a1416 L 0.223 (borne 0.22) ; #3a1d1f L 0.271 hors bornes ; bouton #231012 sur #e0a33a (texte p sur jaune) |
| buvette-des-halles | Fauvism | paytone + sora, bouton r16 plein, 0 ombre | fond #fbf1dd L 0.961 C 0.028 (limite) ; #f6d36b L 0.876 C 0.129 hors bornes (pop assumé) |

## Détail des écarts

- Ombre floue (rule `shadow`) : aucune, 15 sites.
- Fond hors bornes (rule `palette`), les plus nets : velocita (#ccd5da L 0.868, #bfc8cc L 0.827, home 1440), bavard (#f2c14e L 0.834 C 0.141 comme fond de page), pistil (#e2eed2 C 0.039), cafe-du-matin (#121315 C 0.004), caves-de-folx (#0e0e0d C 0.002), au-foudre (#3a1d1f L 0.271).
- Marginaux : cantine-du-canal #fbf2e2 L 0.964, glacier-mosan #f9f6f0 L 0.974, la-saumure #f8f7f1 L 0.975, pomme-nuage C 0.005, buvette-des-halles L 0.961.
- Blanc pur : velocita h1 et p `#ffffff` (home 1440).
- Polices : cantine-du-canal rend `Impact` au lieu de `dela-gothic` (faces.md le cite pour ce site), signe d'un repli système (à vérifier côté preset). Les autres polices (bungee, syne, literata, archivoNarrow, plexSerif, schibsted, instrumentSerif, onest, jakarta, dmSans, syncopate, spaceGrotesk, geistMono, geist, familjen, sourceSerif, paytone, sora, hanken, archivoBlack) n'étaient pas dans la partie de faces.md lue : non vérifiées.
- Style déclaré vs mesuré : dans cette famille, les sites montrent tous un bouton plein sans transformation de casse (`none`), 0 ombre, et 11 sur 15 un bouton à coins droits. Le traitement de bouton ne différencie donc pas les styles.

## Candidats clone-apparence

Critères : h1, p, fond (teinte < 15° ou |ΔL| < 0.05 si C < 0.03), accent, famille de radius, traitement de bouton. Aucune paire à styles différents n'atteint 5/6 : les polices h1 et p diffèrent toujours, donc 4/6 au maximum.

| Paire | Critères | Partagés |
|---|---|---|
| bavard / buvette-des-halles | fond, accent, radius r16, bouton plein | 4/6 |
| facette / fumoir-estacade | fond, accent, r0, bouton plein | 4/6 |
| cafe-du-matin / caves-de-folx | fond, accent, r0, bouton plein | 4/6 |

Aucun candidat clone-apparence à >= 5/6. Ces trois paires partagent surtout les critères « pauvres » (r0, plein) : à surveiller, pas à corriger.

## Findings

```yaml
findings:
  - severity: block
    where: velocita, home 1440, h1 et p (color #ffffff sur #ccd5da)
    rule: palette
    fix: Remplacer #fff par un blanc cassé (L 0.96-0.98, C 0.008) et assombrir ou foncer le fond hors-bornes (L cible 0.92-0.94) dans le preset themes.ts de velocita ; garder exo + public-sans.
  - severity: block
    where: velocita, sections 1440, fonds #ccd5da (L 0.868) et #bfc8cc (L 0.827)
    rule: palette
    fix: Remonter le fond de page à L 0.92-0.95 C 0.010-0.020 teinte ~230 et réserver le gris-bleu soutenu à une section d'accent.
  - severity: block
    where: bavard, home 1440, fond de page #f2c14e (L 0.834 C 0.141)
    rule: palette
    fix: Fond de page crème (L 0.94, C 0.025, teinte ~85) et garder le jaune #f2c14e en bandes d'accent ; luckiest + lexend inchangés.
  - severity: block
    where: pistil, home 1440, fond #e2eed2 (C 0.039)
    rule: palette
    fix: Ramener C à <= 0.030 dans le preset (fond L 0.93 C 0.028 teinte 126), garder fredoka + nunito.
  - severity: block
    where: au-foudre, home 1440, section #3a1d1f (L 0.271) et fond #2a1416 (L 0.223)
    rule: palette
    fix: Fonds sombres dans L 0.15-0.22 (ex. #2a1416 vers L 0.20 ; #3a1d1f vers L 0.22 C 0.04) ; l'écart de niveau passe par la teinte, pas par la clarté.
  - severity: block
    where: cafe-du-matin, home 1440, #121315 (C 0.004) et #232428 (L 0.261)
    rule: palette
    fix: Fonds sombres L 0.15-0.22 avec C >= 0.015 (teinte froide ~265), accent jaune #f2d34b conservé.
  - severity: block
    where: caves-de-folx, home 1440, #0e0e0d (C 0.002) et #1c1b19 (C 0.004)
    rule: palette
    fix: Teinter le noir (L 0.17-0.20, C 0.015-0.025, teinte ~85) pour garder l'effet scanographie sans noir neutre.
  - severity: minor
    where: cantine-du-canal, home 1440, h1 fontFamily Impact
    rule: style-fidelity
    fix: Vérifier que la variable dela-gothic (faces.md) est chargée ; sinon repli système. Fond #fbf2e2 (L 0.964) à descendre à 0.95.
  - severity: minor
    where: glacier-mosan et la-saumure, boutons/pied (#f9f6f0 L 0.974, #f8f7f1 L 0.975)
    rule: palette
    fix: Redescendre ces surfaces à L <= 0.96 dans le preset ; garder jakarta + dmSans et geistMono + geist.
  - severity: minor
    where: pomme-nuage, home 1440, fond #eef2f4 (C 0.005)
    rule: palette
    fix: Monter C à 0.010-0.015 (teinte ~230) pour sortir du gris neutre ; bodoni + albert inchangés.
  - severity: minor
    where: buvette-des-halles, home 1440, fonds #fbf1dd (L 0.961) et #f6d36b (C 0.129)
    rule: palette
    fix: Fond de page L 0.95 ; jaune en bandes d'accent seulement.
  - severity: minor
    where: facette / fumoir-estacade et cafe-du-matin / caves-de-folx et bavard / buvette-des-halles (4/6 critères)
    rule: clone
    fix: Pas de correction requise ; si un rapprochement apparaît en rendu, différencier le bouton (contour borderWidth 2 pour l'un, majuscules pour l'autre) plutôt que les couleurs.
```
