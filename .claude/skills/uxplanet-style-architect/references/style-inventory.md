# Style inventory

Generated: `UPDATE=1 npx tsx "src/app/editor/[siteId]/styles.test.ts"`; the test fails when it is stale. Not auto-loaded. Classification: `src/components/puck-blocks/tokens/aesthetics.ts`; French names: `styleNames.ts` (variants), `label` (blocks).

**392 looks** = 315 variants of 11 blocks + 77 single-look blocks (88 blocks). Page-wide: 68 themes, 8 motions. Per section: 3 tones.

## Per block family

| Family | Block | Editor name | Looks |
| --- | --- | --- | --- |
| Navigation | `Navbar` | Barre de navigation | 13 |
| Ouvertures | `ShowcaseHero` | Ouverture | 94 |
| Récit et atouts | `Features` | Points clés | 9 |
| Récit et atouts | `Gallery` | Galerie photos | 6 |
| Contact | `ContactForm` | Formulaire de contact | 72 |
| Pied de page | `Footer` | Pied de page | 80 |
| Cartes et commandes | `Menu` | Carte | 7 |
| Récit et atouts | `Story` | Histoire | 5 |
| Infos pratiques | `HoursAndAddress` | Horaires et adresse | 6 |
| Récit et atouts | `Coda` | Fin de page | 7 |
| Cartes et commandes | `Dossier` | Liste maison | 16 |
| Ouvertures | `Hero` `Manifesto` `Maregramme` | single look each | 3 |
| Récit et atouts | `SplitScene` `Bento` `Spread` | single look each | 3 |
| Cartes et commandes | `ProductGrid` `Courses` `Specs` `Jukebox` `Teglia` `Sprites` `TickSheet` `Tally` `Stickers` `Bocaux` `Edition` `Convives` `Additions` | single look each | 13 |
| Boissons et caves | `WineList` `Glassware` `Offices` `Toasts` `Cronometro` `Quarts` `Pose` `Armorial` `Foudres` `Dosage` | single look each | 10 |
| Échelles, graphiques et plans | `Sauces` `Affinage` `Pit` `Strata` `RoastCurve` `FlavourMap` `Plating` `Route` `Orchard` `Advieh` `Degres` `Calibres` | single look each | 12 |
| Saisons et marché | `Arrivals` `Almanac` `Cast` `Etals` `Herbier` `Kigo` `Criee` `Pastorale` | single look each | 8 |
| Suites et soirées | `Tiffin` `Trompe` `Spectrum` `Tree` `Lineup` `Facets` `Fumage` `Clepsydre` `Mots` | single look each | 9 |
| Murs et albums | `Vitrine` `Lots` `Salon` `Planche` `Album` `Azulejos` `Zine` `Affiches` `Typologie` `Pellicule` | single look each | 10 |
| Infos pratiques | `Timetable` `Annuaire` | single look each | 2 |
| Composition | `Grid` `Split` `Switcher` `Band` `Prose` `Media` `Quote` `Fact` | single look each | 8 |
| **Total** |  |  | 392 |

## Per aesthetic

| Aesthetic | Looks | Themes | Blocks and variants |
| --- | --- | --- | --- |
| Minimal | 38 | 6 | `Navbar`: bar, minimal · `Hero` · `ShowcaseHero`: centered, split, gutter, window, haze · `ProductGrid` · `Features`: cards · `Story`: split, inset · `Gallery`: grid · `Menu`: accordion · `HoursAndAddress`: card · `Courses` · `Spectrum` · `Prose` · `Media` · `Quote` · `Fact` · `Grid` · `Split` · `Switcher` · `Band` · `Coda`: booking · `ContactForm`: stacked, split, veil, fieldrow, narrow, message, after · `Footer`: simple, mist, oneline, corners, slashes |
| Photographique | 37 | 8 | `Navbar`: overlay · `ShowcaseHero`: overlay, spotlight, horizon, diptych, witness, scan, flash, band, tower, trio, skyline, mirror, facade · `Features`: photos · `SplitScene` · `Spread` · `Gallery`: masonry, strip, staggered · `Menu`: cards, lead · `Fumage` · `Typologie` · `Pellicule` · `Dossier`: rows, shelf, parcels, plates, minutes · `ContactForm`: darkbed, nightdesk, photo · `Footer`: credits, scanbed, nightlog, photoband |
| Typographique | 31 | 4 | `Navbar`: contents · `ShowcaseHero`: concrete, stretch, specimen, title, clockline, bigprice · `Features`: sentence, years · `Story`: quote · `HoursAndAddress`: address · `Coda`: statement · `Dosage` · `Mots` · `Calibres` · `Convives` · `Dossier`: pricewall · `ContactForm`: verse, oneword, proof, sentence, spine · `Footer`: wordmark, poem, colossal, ladder, hoursled, addressled, spinefoot, statement, lowright |
| Éditorial | 29 | 3 | `Navbar`: stacked · `ShowcaseHero`: editorial, entry, sheet, masthead, crown, inlay, folio, aside, bifolio · `Features`: chronology, lead, margin · `Story`: overlap, columns · `Menu`: list, gazette · `WineList` · `Edition` · `Dossier`: sequence · `ContactForm`: letter, report, column, sidebar, footnotes · `Footer`: colophon, exlibris, imprint, letterfoot |
| Suisse | 26 | 5 | `Navbar`: rail, index, drawer · `ShowcaseHero`: raster, facts, triple, quarter, stackline, ledgerside · `Features`: ruled, numbered · `Menu`: columns · `HoursAndAddress`: ruled, table · `Coda`: rules · `Dossier`: farms, matrix · `ContactForm`: index, ledger, three · `Footer`: columns, ledger, grid, index2, stackrows, tablefoot |
| Rétro / Vintage | 20 | 8 | `ShowcaseHero`: board, plank, cameo, porthole, souvenir, lace · `Jukebox` · `Lots` · `Coda`: punch, setlist · `ContactForm`: tag, postcard, lot · `Footer`: receipt, brand, bill, postcard, lace, chart, gauge |
| Avant-garde | 18 | 3 | `ShowcaseHero`: dots, easel, velocity, cubist, fauve · `Trompe` · `Cronometro` · `Facets` · `Etals` · `ContactForm`: easel, dash, facet, fauve · `Footer`: stipple, paradox, speed, facet, cutout |
| Technique | 16 | 4 | `Navbar`: ribbon, action · `ShowcaseHero`: label, micro, gaugeline, sheetorder · `Arrivals` · `Specs` · `Bocaux` · `Dossier`: sheet · `ContactForm`: logbook, workorder, docket, metadata · `Footer`: manifest, nodes |
| Data viz | 16 |  | `Coda`: calendar, affluence · `Additions` · `Affinage` · `Pit` · `Strata` · `RoastCurve` · `FlavourMap` · `Route` · `Dossier`: delays, extraction, stats, hours, calendar · `Maregramme` · `Annuaire` |
| Imprimé / Gravure | 16 | 2 | `ShowcaseHero`: riso, cyanotype, linocut, sachplakat · `Zine` · `Pose` · `Criee` · `Affiches` · `ContactForm`: riso, cyan, gouge, billet · `Footer`: overprint, cyanotype, relief, platform |
| Art nouveau / Botanique | 16 |  | `ShowcaseHero`: vitrail, wallpaper, plate, toile · `Vitrine` · `Orchard` · `Herbier` · `Pastorale` · `ContactForm`: vignette, printed, specimen, toile · `Footer`: frieze, morris, herbarium, toile |
| Data viz | 15 |  | `Coda`: calendar, affluence · `Clepsydre` · `Additions` · `Affinage` · `Pit` · `Strata` · `RoastCurve` · `FlavourMap` · `Route` · `Dossier`: delays, extraction, stats, hours, calendar |
| Color block | 14 | 3 | `Navbar`: dock · `ShowcaseHero`: field, bandsplit, panelright, block · `HoursAndAddress`: board, halves · `Foudres` · `Dossier`: tiers · `ContactForm`: band, inverse, halves · `Footer`: fields, halfsplit |
| Folk / Artisanat | 14 | 3 | `ShowcaseHero`: tilework, papercut, miniature · `Tiffin` · `Azulejos` · `Tree` · `Advieh` · `ContactForm`: tile, folk, shamseh · `Footer`: kilim, azulejo, wycinanki, tazhib |
| Cartoon / BD | 12 |  | `ShowcaseHero`: panel, bubble, iris · `Planche` · `Stickers` · `Cast` · `ContactForm`: balloon, puffy, titlecard · `Footer`: comic, mascot, iris |
| Papier / Collage | 12 | 2 | `ShowcaseHero`: sketch, pasted, corners · `Gallery`: notebook · `Plating` · `Album` · `ContactForm`: draft, poster, mounted · `Footer`: margin, poster, endpaper |
| Pop / Memphis | 9 | 3 | `ShowcaseHero`: collage, rebus · `Sauces` · `Timetable` · `TickSheet` · `ContactForm`: pop, glyph · `Footer`: stamp, rebus |
| Bauhaus / Constructivisme | 8 | 2 | `ShowcaseHero`: construct, montage · `Teglia` · `Toasts` · `ContactForm`: blocks, agit · `Footer`: construct, agitprop |
| Op art / Psychédélique | 8 |  | `ShowcaseHero`: swirl, moire · `Lineup` · `Quarts` · `ContactForm`: groove, checker · `Footer`: groove, moire |
| Classique / Art déco | 8 | 2 | `Navbar`: centered, split · `ShowcaseHero`: poster, colonnade · `Glassware` · `ContactForm`: plaque · `Footer`: plaque, pediment |
| Baroque / Luxe | 8 | 2 | `ShowcaseHero`: cartouche, gilt · `Salon` · `ContactForm`: filigree, gilt · `Footer`: etiquette, jali, velvet |
| Gothique / Héraldique | 8 |  | `ShowcaseHero`: initial, blazon · `Offices` · `Armorial` · `ContactForm`: rubric, charter · `Footer`: explicit, heraldic |
| Japonais / Wabi-sabi | 8 | 3 | `ShowcaseHero`: fragment, woodblock · `Almanac` · `Kigo` · `ContactForm`: ash, tanzaku · `Footer`: ember, seal |
| Bento | 5 |  | `ShowcaseHero`: pane, tray · `Bento` · `Gallery`: featured · `ContactForm`: cells |
| Apple / Soft UI | 4 | 1 | `ShowcaseHero`: utility · `Degres` · `ContactForm`: soft · `Footer`: shelf |
| Pixel art | 4 |  | `ShowcaseHero`: arcade · `Sprites` · `ContactForm`: dialog · `Footer`: hud |
| Graffiti / Punk | 4 | 2 | `ShowcaseHero`: wall · `Tally` · `ContactForm`: stencil · `Footer`: spray |
| Brutalisme | 3 | 2 | `Manifesto` · `Menu`: ticket · `ContactForm`: slip |
| **Total** | 392 | 68 |  |
