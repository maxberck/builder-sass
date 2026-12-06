// Run: npx tsx src/components/puck-blocks/signatures.test.ts
// Signature layouts and blocks (uxplanet-style-architect):
// empty arrays, default props and old saved pages must all render cleanly.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ShowcaseHero, ShowcaseHeroConfig, type ShowcaseHeroProps } from "./hero/ShowcaseHero";
import { Maregramme, MaregrammeConfig, scaleTop, tideAt, tideHour, tidePath, tidePoints, type MaregrammeProps } from "./hero/Maregramme";
import { Annuaire, AnnuaireConfig, coefPct, type AnnuaireProps } from "./info/Annuaire";
import { Gallery, stripSpan, staggerSlot, GalleryConfig, galleryFrame, type GalleryProps } from "./editorial/Gallery";
import { Menu, type MenuProps } from "./menu/Menu";
import { Manifesto, ManifestoConfig, type ManifestoProps } from "./hero/Manifesto";
import { Mangal, MangalConfig, emberPct, type MangalProps } from "./hero/Mangal";
import { Courses, CoursesConfig, type CoursesProps } from "./menu/Courses";
import { SplitScene, SplitSceneConfig, type SplitSceneProps } from "./editorial/SplitScene";
import { Bento, BentoConfig, type BentoProps } from "./editorial/Bento";
import { Arrivals, ArrivalsConfig, type ArrivalsProps } from "./market/Arrivals";
import { WineList, WineListConfig, type WineListProps } from "./drinks/WineList";
import { Spread, SpreadConfig, clampPct, pinsOverlap, type SpreadProps } from "./editorial/Spread";
import { Sauces, SaucesConfig, sauceSwatch, type SaucesProps } from "./charts/Sauces";
import { puckConfig } from "@/config/puck.config";
import { ctaClass, alignClass, buttonField, alignField } from "./tokens/buttons";
import { Fumage, FumageConfig } from "./sequence/Fumage";
import { Bocaux, BocauxConfig, phPoints, dayShare } from "./menu/Bocaux";
import { Foudres, FoudresConfig, fieldOf, bandRem } from "./drinks/Foudres";
import { Typologie, TypologieConfig, typNumber } from "./wall/Typologie";
import { Dosage, DosageConfig, doseRem } from "./drinks/Dosage";
import { Dossier, DossierConfig, byGroup, share } from "./menu/Dossier";
import { Edition, EditionConfig } from "./menu/Edition";
import { Degres, DegresConfig, scaleOf, tempPct } from "./charts/Degres";
import { Pellicule, PelliculeConfig, frameLabel, pickedFrame } from "./wall/Pellicule";
import { Mots, MotsConfig, courseCount } from "./sequence/Mots";
import { Calibres, CalibresConfig, corps, ruleOf } from "./charts/Calibres";
import { Clepsydre, ClepsydreConfig, gapOf, minutesOf } from "./sequence/Clepsydre";
import { Footer } from "./footer/Footer";
import { glue } from "./tokens/tones";
import { ContactForm } from "./contact/ContactForm";
import { Coda, CodaConfig, codaLevel } from "./editorial/Coda";
import { Vitrine, VitrineConfig, shelves } from "./wall/Vitrine";
import { Specs, SpecsConfig } from "./menu/Specs";
import { Affinage, AffinageConfig, agePct } from "./charts/Affinage";
import { Timetable, TimetableConfig } from "./info/Timetable";
import { Almanac, AlmanacConfig, ringPos } from "./market/Almanac";
import { Pit, PitConfig, hourPct, hhmm } from "./charts/Pit";
import { Strata, StrataConfig, strataShares } from "./charts/Strata";
import { RoastCurve, RoastCurveConfig, parsePoints } from "./charts/RoastCurve";
import { FlavourMap, FlavourMapConfig } from "./charts/FlavourMap";
import { Glassware, GlasswareConfig, ebcColor, glassShape } from "./drinks/Glassware";
import { Plating, PlatingConfig, platePoint } from "./charts/Plating";
import { Jukebox, JukeboxConfig } from "./menu/Jukebox";
import { Teglia, TegliaConfig, trayCells } from "./menu/Teglia";
import { Route, RouteConfig } from "./charts/Route";
import { Lots, LotsConfig } from "./wall/Lots";
import { Tiffin, TiffinConfig } from "./sequence/Tiffin";
import { Sprites, SpritesConfig, spriteCells, stat } from "./menu/Sprites";
import { Trompe, TrompeConfig } from "./sequence/Trompe";
import { TickSheet, TickSheetConfig, stampedRow } from "./menu/TickSheet";
import { Offices, OfficesConfig, currentOffice } from "./drinks/Offices";
import { Salon, SalonConfig, hangSize } from "./wall/Salon";
import { Convives, ConvivesConfig } from "./menu/Convives";
import { Additions, AdditionsConfig, billTotal, euros, type Line } from "./menu/Additions";
import { Planche, PlancheConfig, panelSpan } from "./wall/Planche";
import { Tally, TallyConfig, tallyGroups } from "./menu/Tally";
import { Stickers, StickersConfig, stickerFace, stickerShape } from "./menu/Stickers";
import { Album, AlbumConfig } from "./wall/Album";
import { Spectrum, SpectrumConfig, swatchOf } from "./sequence/Spectrum";
import { Cast, CastConfig } from "./market/Cast";
import { Toasts, ToastsConfig } from "./drinks/Toasts";
import { Azulejos, AzulejosConfig } from "./wall/Azulejos";
import { Cronometro, CronometroConfig, arcPath, lapShare } from "./drinks/Cronometro";
import { Zine, ZineConfig } from "./wall/Zine";
import { Tree, TreeConfig } from "./sequence/Tree";
import { Orchard, OrchardConfig, plantRows, fruitUse } from "./charts/Orchard";
import { Lineup, LineupConfig } from "./sequence/Lineup";
import { Facets, FacetsConfig, facetTags } from "./sequence/Facets";
import { Etals, EtalsConfig } from "./market/Etals";
import { Herbier, HerbierConfig, earOf } from "./market/Herbier";
import { Advieh, AdviehConfig, blendShares } from "./charts/Advieh";
import { Quarts, QuartsConfig, watchPeriod } from "./drinks/Quarts";
import { Pose, PoseConfig, exposurePct } from "./drinks/Pose";
import { Kigo, KigoConfig, currentKo } from "./market/Kigo";
import { Criee, CrieeConfig, fishOf } from "./market/Criee";
import { Pastorale, PastoraleConfig } from "./market/Pastorale";
import { Affiches, AffichesConfig } from "./wall/Affiches";
import { Armorial, ArmorialConfig, divisionOf } from "./drinks/Armorial";
import { glyphOf } from "./surfaces/glyphs";
import { pixelSrc } from "./hero/layouts/illustrated";
import { bodyOf } from "./surfaces/cast";

// The families a restaurant's own sections are filed under.
const restaurant = (["Menu", "Drinks", "Charts", "Market", "Sequence", "Wall", "Info"] as const).flatMap((c) => puckConfig.categories![c].components! as string[]);
// A category lists exactly the registered blocks of its folder.
for (const [category, folder] of Object.entries({
  Navigation: "navigation", Hero: "hero", Features: "editorial", Menu: "menu", Drinks: "drinks", Charts: "charts", Market: "market",
  Sequence: "sequence", Wall: "wall", Info: "info", Contact: "contact", Footer: "footer",
})) {
  const blocks = readdirSync(new URL(`./${folder}/`, import.meta.url)).map((f) => f.replace(/\.tsx$/, "")).filter((b) => b in puckConfig.components);
  assert.deepEqual([...((puckConfig.categories as Record<string, { components?: string[] }>)[category].components ?? [])].sort(), blocks.sort(), `category ${category} = folder ${folder}`);
}

const html = <P extends object>(C: FunctionComponent<P>, p: P) => renderToStaticMarkup(createElement(C, p));

// --- ShowcaseHero: board / spotlight / poster ---
const hero: ShowcaseHeroProps = {
  badge: "B", heading: "H", subheading: "S", primaryLabel: "P", primaryHref: "/p", secondaryLabel: "", secondaryHref: "",
  images: [{ url: "https://x/y.jpg", alt: "A" }], tone: "default",
};
const board = html(ShowcaseHero, { ...hero, layout: "board", board: [{ name: "Cacio e pepe", price: "16 €" }, { name: "Vitello tonnato", price: "14 €" }] });
for (const s of ["Cacio e pepe", "16 €", "Vitello tonnato", "14 €"]) assert.ok(board.includes(s), `board shows ${s}`);
const emptyBoard = html(ShowcaseHero, { ...hero, layout: "board", board: [] });
assert.ok(!emptyBoard.includes("<ul"), "empty board: no list");
assert.ok(emptyBoard.includes(">H</h1>"), "empty board: heading still shown");
assert.ok(html(ShowcaseHero, { ...hero, layout: "spotlight" }).includes("sm:[writing-mode:vertical-rl]"), "spotlight: vertical name");
assert.ok(html(ShowcaseHero, { ...hero, layout: "poster" }).includes("rounded-t-full"), "poster: arched photo");
for (const layout of ["board", "spotlight", "poster"] as const) html(ShowcaseHero, { ...(ShowcaseHeroConfig.defaultProps as ShowcaseHeroProps), layout });
// Pages saved before this change (no `board`) render exactly as before.
const snap = JSON.parse(readFileSync(new URL("./hero.snap.json", import.meta.url), "utf8")) as Record<string, string>;
for (const layout of ["split", "overlay", "centered"] as const) assert.equal(html(ShowcaseHero, { ...hero, layout }), snap[layout], `${layout}: unchanged markup`);
console.log("hero signatures ok");

// --- Gallery: notebook ---
const pic = (n: number, note = "") => ({ url: `https://x/${n}.jpg`, caption: `Photo ${n}`, note });
const nb = html(Gallery, { heading: "Carnet", intro: "", layout: "notebook", tone: "default", images: [pic(1, "Marché d'Aligre : 4 bottes de cime di rapa"), pic(2), pic(3, "Ragù : 6 h, pas moins"), pic(4), pic(5)] } as GalleryProps);
const spans = ["lg:col-span-4 lg:row-span-2", "lg:col-span-2 lg:row-span-1", "lg:col-span-2 lg:row-span-2"].filter((c) => nb.includes(c));
assert.ok(spans.length >= 3, `notebook: >= 3 print sizes (${spans.length})`);
for (const n of ["Marché d'Aligre", "Ragù : 6 h"]) assert.ok(nb.includes(n.replace("'", "&#x27;")), `notebook note ${n}`);
assert.equal((nb.match(/data-note/g) ?? []).length, 2, "notebook: one slip per non-empty note");
assert.match(nb, /rotate-/, "notebook: tilted prints");
const nbBare = html(Gallery, { heading: "Carnet", intro: "", layout: "notebook", tone: "default", images: [pic(1)] } as GalleryProps);
assert.ok(!nbBare.includes("data-note"), "notebook: no slip without a note");

// --- Gallery: staggered (2026-12-06) — each lg pair shares a row without overlapping, the second starting after the first ---
const cols = (i: number) => { const c = staggerSlot(i)[0]; const s = +/lg:col-start-(\d+)/.exec(c)![1]; return [s, s + +/lg:col-span-(\d+)/.exec(c)![1] - 1]; };
for (let i = 0; i < 6; i += 2) { const [a, b] = [cols(i), cols(i + 1)]; assert.ok(a[1] < b[0] && b[1] <= 12, `staggered: pair ${i / 2} overlaps or overflows (${a} / ${b})`); }
assert.equal(new Set([0, 1, 2, 3, 4, 5].map((i) => staggerSlot(i)[1])).size >= 4, true, "staggered: >= 4 photo ratios");
const st = html(Gallery, { heading: "Volumes", intro: "", layout: "staggered", frame: "hairline", tone: "default", images: [1, 2, 3, 4, 5, 6, 7].map((n) => pic(n)) } as GalleryProps);
assert.equal((st.match(/<figure/g) ?? []).length, 7, "staggered: every photo");
assert.ok(st.includes("lg:mt-24") && st.includes("justify-self-end") && st.includes(">07<"), "staggered: offsets, alternating sides, numbered captions");
const bf = html(ShowcaseHero, { ...hero, layout: "bifolio" });
assert.ok(bf.includes("minmax(0,45fr)_minmax(0,55fr)") && bf.includes("order-first") && bf.includes("<h1"), "bifolio: 45/55 leaves, photo first on phones");
assert.ok(!bf.includes("<svg"), "bifolio: buttons carry no arrow");
assert.ok(!html(ShowcaseHero, { ...hero, layout: "bifolio", images: [] }).includes("45fr"), "bifolio: one column without a photo");

// --- Gallery: strip = static row (2026-11-30: no scroller, no counter, no arrows) ---
const g = (p: Partial<GalleryProps>) => html(Gallery, { heading: "Le mur", intro: "", layout: "strip", tone: "default", images: [1, 2, 3, 4, 5].map((n) => pic(n)), ...p } as GalleryProps);
const row = g({ frame: "hard" });
assert.ok(!/<button|overflow-x|snap-|tabindex/i.test(row), "strip: no controls, no scroller");
assert.equal((row.match(/<figure/g) ?? []).length, 5);
assert.ok(row.includes("border-2 border-foreground"), "strip: frame applied");
for (const n of ["01", "05"]) assert.match(row, new RegExp(`tabular-nums">${n}</span>`), `strip: numbered caption ${n}`);
// Every row is full from lg (12 columns), sm (6) and on a phone (2), whatever the photo count.
for (let n = 1; n <= 12; n++) {
  const spans = Array.from({ length: n }, (_, i) => stripSpan(i, n));
  const total = (re: RegExp, unit: number) => spans.reduce((a, c) => a + Number(c.match(re)?.[1] ?? unit), 0);
  assert.equal(total(/lg:col-span-(\d+)/, 0) % 12, 0, `strip of ${n}: lg rows full`);
  assert.equal(total(/sm:col-span-(\d+)/, 0) % 6, 0, `strip of ${n}: sm rows full`);
  assert.equal(total(/(?:^| )col-span-(\d+)/, 1) % 2, 0, `strip of ${n}: phone rows full`);
}
// Masonry reserves a ratio per photo (no empty gap while a lazy photo loads).
assert.equal((g({ layout: "masonry" }).match(/aspect-/g) ?? []).length, 5, "masonry: reserved ratios");
// Frames: every layout but notebook applies one; old pages (no frame) fall back on plain; the editor can pick it.
assert.equal(galleryFrame({}), "plain");
assert.equal(galleryFrame({ frame: "nope" as never }), "plain");
for (const layout of ["grid", "featured", "masonry", "strip"] as const) {
  const out = g({ layout, frame: "mount" });
  assert.ok(out.includes("bg-card p-3"), `${layout}: mount frame`);
  assert.match(out, /tabular-nums">01<\/span>/, `${layout}: numbered captions`);
  assert.ok(!/text-center/.test(out.slice(0, 400)), `${layout}: heading flush left, not the centered default shell`);
}
assert.ok(g({ layout: "grid", frame: undefined }).includes("rounded-[var(--radius)]"), "old pages: plain frame on the theme radius");
assert.deepEqual(((GalleryConfig.fields!.frame as { options: { value: string }[] }).options).map((o) => o.value), ["plain", "hairline", "mount", "hard", "torn"], "frame is a Puck field");
console.log("gallery ok");

// --- Menu: ticket ---
const dish = (section: string, name: string, price: string) => ({ section, name, description: "", price, allergens: "", pairing: "", image: "" });
const menu: MenuProps = { eyebrow: "", heading: "Au comptoir", intro: "", layout: "ticket", footnote: "", tone: "default",
  items: [dish("Sortie du four · 7 h", "Miche de seigle", "6,40 €"), dish("Sortie du four · 7 h", "Baguette", "1,30 €"), dish("Le soir", "Côte de cochon", "24 €")] };
const ticket = html(Menu, menu);
assert.ok(ticket.includes("font-mono") && ticket.includes("tabular-nums"), "ticket: mono + tabular prices");
assert.ok(ticket.indexOf("Sortie du four") < ticket.indexOf("Le soir"), "ticket: sections in first-seen order");
assert.equal((ticket.match(/Sortie du four/g) ?? []).length, 1, "ticket: one header per section");
const emptyTicket = html(Menu, { ...menu, items: [] });
assert.ok(emptyTicket.replace(/\u00a0/g, " ").includes("Au comptoir") && !emptyTicket.includes("<ul"), "ticket: empty list renders header only");
console.log("notebook + ticket ok");

// --- Manifesto ---
const mani: ManifestoProps = { lines: [{ text: "Pain." }, { text: "Feu." }, { text: "7 h – 23 h." }], sub: "S", ctaLabel: "Venir", ctaHref: "/contact", ticker: [{ text: "Seigle 7 h 10" }, { text: "Baguette 7 h 40" }], tone: "default" };
const m = html(Manifesto, mani);
assert.equal((m.match(/<h1/g) ?? []).length, 1, "manifesto: one h1");
for (const l of mani.lines) assert.ok(m.includes(`<span class="block">${l.text}</span>`), `manifesto line ${l.text}`);
assert.equal((m.match(/Seigle 7 h 10/g) ?? []).length, 2, "ticker items duplicated for the loop");
assert.match(m, /<div aria-hidden="true" class="site-ticker-copy[^"]*">.*Seigle 7 h 10/, "second ticker copy is aria-hidden");
assert.ok(!html(Manifesto, { ...mani, ticker: [] }).includes("site-ticker"), "no ticker when empty");
const noLines = html(Manifesto, { ...mani, lines: [] });
assert.ok(!noLines.includes("<h1") && noLines.includes(">S<"), "no lines: no h1, sub still shown");
html(Manifesto, ManifestoConfig.defaultProps as ManifestoProps);
assert.ok("Manifesto" in puckConfig.components && puckConfig.categories!.Hero.components!.includes("Manifesto"), "Manifesto registered in Hero");
console.log("manifesto ok");

// --- Mangal (Köz): ember columns scaled on the peak, flagged hour inverts, empty log draws nothing ---
{
  assert.deepEqual([emberPct(450, 900), emberPct(900, 900), emberPct(1200, 900), emberPct(0, 900), emberPct("x", 900), emberPct(450, 0)], [50, 100, 100, 0, 0, 50]);
  const base = MangalConfig.defaultProps as MangalProps;
  const mg = html(Mangal, { ...base, heading: "Köz", hours: [{ hour: "00 h", celsius: 860, lavash: "00:10", adana: 71, flag: "" }, { hour: "04 h", celsius: 590, lavash: "", adana: 0, flag: "Dernière commande 04:30" }, { hour: "", celsius: 1, lavash: "", adana: 0, flag: "" }] });
  assert.equal((mg.match(/<h1/g) ?? []).length, 1, "mangal: one h1");
  assert.equal((mg.match(/data-mark/g) ?? []).length, 2, "mangal: one mark per named hour");
  assert.ok(mg.includes("height:96%") && mg.includes("860") && mg.includes("71 adana") && !mg.includes("0 adana"), "mangal: column follows the heat, counts only when > 0");
  assert.ok(/bg-primary text-primary-foreground[^"]*"><p[^>]*>04 h/.test(mg) && mg.includes("bg-primary-foreground"), "mangal: flagged hour inverts its cell and its mark");
  assert.ok(!html(Mangal, { ...base, hours: [] }).includes("<ol"), "mangal: empty log -> no strip");
  assert.ok(puckConfig.categories!.Hero.components!.includes("Mangal"), "Mangal registered in Hero");
  console.log("mangal ok");
}

// --- Courses ---
const course = (name: string, producer = "", origin = "") => ({ name, note: "N", producer, origin });
const crs: CoursesProps = { eyebrow: "", heading: "Le menu", intro: "", footnote: "", tone: "default",
  courses: [course("Pain de seigle, beurre fumé", "Ferme Vanderstraeten", "Tielt-Winge"), course("Huître, oseille"), course("Cabillaud, beurre noisette")] };
const c = html(Courses, crs);
assert.equal((c.match(/<li/g) ?? []).length, 3, "courses: one li per course");
for (const n of ["01", "02", "03"]) assert.ok(c.includes(`>${n}<`), `course number ${n}`);
assert.equal((c.match(/lg:ml-auto/g) ?? []).length, 1, "courses: every second course sits on the right at lg");
assert.ok(c.includes("Ferme Vanderstraeten · Tielt-Winge"), "producer · origin");
assert.ok(!html(Courses, { ...crs, courses: [] }).includes("<ol"), "courses: empty -> no list");
html(Courses, CoursesConfig.defaultProps as CoursesProps);
assert.ok(restaurant.includes("Courses"), "Courses registered in Restaurant");
console.log("courses ok");

// --- SplitScene ---
const scene: SplitSceneProps = { heading: "Le comptoir", image: "https://x/bar.jpg", imageAlt: "Comptoir", side: "left", ctaLabel: "", ctaHref: "", tone: "default",
  items: [{ title: "12 places", body: "B" }, { title: "40 sakés", body: "B" }] };
const sc = html(SplitScene, scene);
assert.match(sc, /lg:sticky lg:top-0/, "splitscene: sticky photo at lg");
assert.ok(!sc.includes("lg:order-2"), "splitscene left: photo first");
assert.ok(html(SplitScene, { ...scene, side: "right" }).includes("lg:order-2"), "splitscene right: photo second");
assert.ok(!html(SplitScene, { ...scene, items: [] }).includes("<ol"), "splitscene: empty -> no list");
assert.ok(!html(SplitScene, { ...scene, image: "" }).includes("<img"), "splitscene: no image -> no img");
html(SplitScene, SplitSceneConfig.defaultProps as SplitSceneProps);

// --- Bento ---
const tile = (time: string, image = "") => ({ time, title: `T ${time}`, body: "B", dish: "D", image });
const bento: BentoProps = { eyebrow: "", heading: "Une journée", tone: "default", tiles: [tile("7 h", "https://x/a.jpg"), tile("12 h"), tile("19 h"), tile("23 h")] };
const tiles = html(Bento, bento).split("<li").slice(1);
assert.equal(tiles.length, 4, "bento: 4 tiles");
assert.match(tiles[0], /lg:col-span-2 lg:row-span-2/, "bento: tile 1 is the 2x2 anchor");
assert.match(tiles[1], /lg:row-span-2/, "bento: tile 2 tall");
assert.match(tiles[2], /lg:col-span-2/, "bento: tile 3 wide");
assert.match(tiles[3], /bg-primary/, "bento: tile 4 inverse");
assert.match(html(Bento, { ...bento, tiles: [tile("7 h")] }), /lg:col-span-2 lg:row-span-2/, "bento: single tile is still the anchor");
assert.ok(!html(Bento, { ...bento, tiles: [] }).includes("<ul"), "bento: empty -> no grid");
html(Bento, BentoConfig.defaultProps as BentoProps);
for (const b of ["SplitScene", "Bento"] as const) assert.ok(puckConfig.categories!.Features.components!.includes(b), `${b} registered in Features`);
console.log("splitscene + bento ok");

// --- Final review fixes ---
// Reduced motion: the static ticker run must wrap, or overflow:hidden cuts every item after the first.
const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
const reduceBlock = css.slice(css.indexOf(".site-ticker-track { width: auto"));
assert.match(reduceBlock.slice(0, 400), /\.site-ticker-run \{[^}]*flex-wrap: wrap/, "reduced motion: ticker run wraps");
assert.match(m, /class="site-ticker-run flex"/, "ticker run carries the wrap hook class");
// Notebook on mobile (2 cols): print 4 spans both columns so no half row is left empty.
const nbFigs = nb.split("<figure").slice(1);
assert.match(nbFigs[3], /class="[^"]*(^|\s)col-span-2\s/, "notebook: 4th print full width on mobile");
// No photo -> no empty half: grid columns only when an image exists.
assert.ok(!html(SplitScene, { ...scene, image: "" }).includes("lg:grid-cols-2"), "splitscene without image: single column");
assert.ok(!html(ShowcaseHero, { ...hero, layout: "board", images: [{ url: "", alt: "" }], board: [] }).includes("lg:grid-cols-[1fr_1.15fr]"), "board without image: single column");
assert.ok(!html(ShowcaseHero, { ...hero, layout: "editorial", images: [] }).includes("lg:grid-cols-5"), "editorial without image: single column");
// Bento at sm (2 cols): wide tile spans 2 and the grid is dense, so no empty cell.
const bentoHtml = html(Bento, bento);
assert.match(bentoHtml, /<ul class="[^"]*grid-flow-dense/, "bento: dense grid");
assert.match(bentoHtml.split("<li").slice(1)[2], /sm:col-span-2/, "bento: wide tile spans 2 at sm");
// New chalkboard lines show up immediately in the editor.
const boardField = ShowcaseHeroConfig.fields!.board as { defaultItemProps?: { name?: string } };
assert.ok(boardField.defaultItemProps?.name, "board: new lines have a default name");
console.log("review fixes ok");

// --- Sites 6-10 openings: horizon / diptych / entry / sheet / pane ---
const two = [{ url: "https://x/a.jpg", alt: "A" }, { url: "https://x/b.jpg", alt: "B" }];
const lines = [{ name: "Pleine mer", price: "06 h 12" }, { name: "Basse mer", price: "12 h 40" }];
const hz = html(ShowcaseHero, { ...hero, layout: "horizon", images: two, board: lines });
assert.ok(hz.includes("aspect-[3/1]") && hz.includes("06 h 12") && hz.includes("12 h 40"), "horizon: thin band + tide times");
const dp = html(ShowcaseHero, { ...hero, layout: "diptych", images: two, primaryLabel: "La Cave", secondaryLabel: "La Table" });
assert.equal((dp.match(/<img/g) ?? []).length, 2, "diptych: two photos");
assert.ok(dp.includes("La Cave") && dp.includes("La Table") && dp.includes("bg-black/55"), "diptych: two doors on a scrim");
const en = html(ShowcaseHero, { ...hero, layout: "entry", subheading: "Petite pièce où l'on lit.\n\nIci : une librairie qui sert à déjeuner." });
assert.equal((en.split("<ol")[1]?.match(/<li/g) ?? []).length, 2, "entry: one numbered definition per paragraph");
const sh = html(ShowcaseHero, { ...hero, layout: "sheet", images: two, board: lines });
assert.ok(sh.includes("<dl") && sh.includes("overflow-hidden") && sh.includes("Basse mer"), "sheet: fact sheet + clipped photo row");
const pn = html(ShowcaseHero, { ...hero, layout: "pane", badge: "Ouvert jusqu'à 1 h", note: "Place du Marché 12\n4000 Liège", board: lines });
assert.ok(pn.includes("Ouvert jusqu&#x27;à 1 h") && pn.includes("whitespace-pre-line") && pn.includes("Place du Marché 12"), "pane: status pill + address card");
for (const layout of ["horizon", "diptych", "entry", "sheet", "pane"] as const) {
  const bare = html(ShowcaseHero, { ...hero, layout, images: [{ url: "", alt: "" }], board: [] });
  assert.ok(!bare.includes("<img") && !/grid-cols-2|grid-cols-\[/.test(bare), `${layout}: no photo -> no img, no empty column`);
  assert.ok(bare.includes(">H</h1>"), `${layout}: heading kept`);
  html(ShowcaseHero, { ...(ShowcaseHeroConfig.defaultProps as ShowcaseHeroProps), layout });
}
console.log("openings 6-10 ok");

// --- Menu: accordion (Le Cabinet) ---
const acc = html(Menu, { ...menu, layout: "accordion" });
assert.equal((acc.match(/<details/g) ?? []).length, 2, "accordion: one <details> per section");
assert.match(acc, /<details[^>]*open=""/, "accordion: first section open");
assert.equal((acc.match(/open=""/g) ?? []).length, 1, "accordion: only the first is open");
assert.ok(acc.includes(">02<") && acc.includes(">01<"), "accordion: item count per section");
assert.ok(!html(Menu, { ...menu, layout: "accordion", items: [] }).includes("<details"), "accordion: empty -> nothing");
assert.equal((html(Menu, { ...menu, layout: "accordion", puck: { isEditing: true } } as MenuProps).match(/open=""/g) ?? []).length, 2, "accordion: all open in the editor");
console.log("accordion ok");

// --- Arrivals (Marée Basse) ---
const arr: ArrivalsProps = { eyebrow: "", heading: "Arrivages", intro: "", footnote: "", tone: "default",
  rows: [{ time: "05 h 40", boat: "Le Goéland", port: "Cancale", catch: "Huîtres creuses n° 3", status: "Arrivé" },
         { time: "07 h 15", boat: "Ar Bigouden", port: "Saint-Malo", catch: "Bar de ligne", status: "Épuisé" }] };
const ah = html(Arrivals, arr);
assert.equal((ah.match(/<tr/g) ?? []).length - 1, 2, "arrivals: one table row per boat (+ header)");
assert.ok(ah.includes("bg-foreground") && ah.includes("tabular-nums"), "arrivals: dark board, tabular times");
assert.equal((ah.match(/line-through/g) ?? []).length, 1, "arrivals: sold-out catch is struck");
assert.ok(!html(Arrivals, { ...arr, rows: [] }).includes("<table"), "arrivals: empty -> no table");
html(Arrivals, ArrivalsConfig.defaultProps as ArrivalsProps);

// --- WineList (Vermeil) ---
const wine = (region: string, name: string) => ({ region, name, producer: "P", village: "V", vintage: "2021", glass: "9 €", bottle: "48 €", takeaway: "29 €" });
const wl: WineListProps = { eyebrow: "", heading: "La cave", intro: "", footnote: "", tone: "default",
  wines: [wine("Beaujolais", "Morgon"), wine("Rhône nord", "Saint-Joseph"), wine("Beaujolais", "Fleurie")] };
const wh = html(WineList, wl);
assert.equal((wh.match(/<h3/g) ?? []).length, 2, "winelist: one heading per region");
assert.ok(wh.indexOf("Beaujolais") < wh.indexOf("Rhône nord") && wh.indexOf("Fleurie") < wh.indexOf("Rhône nord"), "winelist: grouped in first-seen order");
assert.ok(wh.includes("tabular-nums") && wh.includes("48 €"), "winelist: tabular prices");
assert.ok(!html(WineList, { ...wl, wines: [] }).includes("<h3"), "winelist: empty -> nothing");
html(WineList, WineListConfig.defaultProps as WineListProps);
for (const b of ["Arrivals", "WineList"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
console.log("arrivals + winelist ok");

// --- Spread (Sumac): pins bounded 0-100, legible at 390 px ---
assert.equal(clampPct(-20), 0);
assert.equal(clampPct(140), 100);
assert.equal(clampPct("x"), 50, "non-number -> centre");
assert.equal(clampPct(33.3), 33.3);
const pin = (x: number, y: number, name: string) => ({ x, y, name, note: "", price: "" });
const sp: SpreadProps = { eyebrow: "", heading: "La table", intro: "", image: "https://x/t.jpg", imageAlt: "Table", tone: "default",
  pins: [pin(-20, 140, "Houmous"), pin(40, 30, "Moutabal")] };
const sph = html(Spread, sp);
assert.ok(sph.includes("left:0%;top:100%"), "spread: out-of-range pin clamped inside the photo");
assert.equal((sph.match(/href="#spread-/g) ?? []).length, 2, "spread: one numbered pin per dish");
assert.equal((sph.split("<ol")[1]?.match(/<li/g) ?? []).length, 2, "spread: legend lists every dish");
assert.equal(pinsOverlap([pin(10, 10, "a"), pin(11, 10, "b")], 358, 268), true, "pins 1 % apart overlap at 390 px");
assert.equal(pinsOverlap([pin(10, 10, "a"), pin(40, 10, "b")], 358, 268), false, "pins 30 % apart are clear");
assert.ok(!html(Spread, { ...sp, image: "" }).includes("<img"), "spread: no image -> no img");
assert.ok(!html(Spread, { ...sp, pins: [] }).includes("<ol"), "spread: no pins -> no legend");
const pinFields = (SpreadConfig.fields!.pins as { arrayFields: Record<string, { type: string; min?: number; max?: number }> }).arrayFields;
for (const k of ["x", "y"]) assert.deepEqual([pinFields[k].type, pinFields[k].min, pinFields[k].max], ["number", 0, 100], `spread: ${k} is a bounded number field`);
html(Spread, SpreadConfig.defaultProps as SpreadProps);

// --- Sauces (Friterie Pirotte): swatches limited to theme-token pairs ---
assert.equal(sauceSwatch("primary"), "primary");
assert.equal(sauceSwatch("#ff00ff"), "primary", "unknown swatch -> first token pair");
const sauce = (name: string, heat: number, swatch: string) => ({ name, base: "Mayonnaise", heat, swatch, note: "" });
const sa: SaucesProps = { eyebrow: "", heading: "Les sauces", intro: "", footnote: "", tone: "default",
  sauces: [sauce("Andalouse", 1, "primary"), sauce("Samouraï", 5, "ink"), sauce("Tartare", 0, "nope")] };
const sah = html(Sauces, sa);
assert.ok(sah.includes("Piquant : 3/3") && sah.includes("Piquant : 0/3"), "sauces: heat clamped 0-3, read out");
assert.ok(sah.includes("bg-foreground text-background") && (sah.match(/bg-primary text-primary-foreground/g) ?? []).length === 2, "sauces: token pairs only, unknown -> primary");
assert.ok(!/style="[^"]*(background|color)/.test(sah), "sauces: no inline colors");
assert.ok(!html(Sauces, { ...sa, sauces: [] }).includes("<ul"), "sauces: empty -> nothing");
html(Sauces, SaucesConfig.defaultProps as SaucesProps);
assert.ok(puckConfig.categories!.Features.components!.includes("Spread") && restaurant.includes("Sauces"), "Spread + Sauces registered");
console.log("spread + sauces ok");

// --- Sites 11-15: openings vitrail / label / raster / collage / fragment ---
{
  const SH = ShowcaseHero;
  const vt = html(SH, { ...hero, layout: "vitrail", boardTitle: "En vitrine", board: lines });
  assert.ok(vt.includes("site-mosaic") && vt.includes("En vitrine") && vt.includes("06 h 12"), "vitrail: mosaic frame + today's case");
  const lb = html(SH, { ...hero, layout: "label", note: "Plaque n° 1060", board: lines });
  assert.ok(lb.includes("01 · Pleine mer") && lb.includes("Plaque n° 1060") && (lb.match(/size-6 border-current/g) ?? []).length === 4, "label: coded fields + plate n° + 4 crop marks");
  const rs = html(SH, { ...hero, layout: "raster", board: lines });
  assert.ok(rs.includes("lg:grid-cols-12") && rs.includes(">01<") && rs.includes(">02<"), "raster: 12-col grid + numbered index");
  const cl = html(SH, { ...hero, layout: "collage", note: "Plat du jour\n13,50 €", board: lines });
  assert.ok(cl.includes("rounded-full border-4") && cl.includes("Plat du jour") && cl.includes("whitespace-pre-line"), "collage: circle photo + sticker");
  assert.ok(html(SH, { ...hero, layout: "fragment" }).includes("clip-path:polygon"), "fragment: torn crop");
  for (const layout of ["vitrail", "label", "raster", "collage", "fragment"] as const) {
    const bare = html(SH, { ...hero, layout, images: [{ url: "", alt: "" }], board: [] });
    assert.ok(!bare.includes("<img") && !/grid-cols-2|grid-cols-\[/.test(bare), `${layout}: no photo -> no img, no empty column`);
    assert.ok(bare.includes(">H</h1>"), `${layout}: heading kept`);
    html(SH, { ...(ShowcaseHeroConfig.defaultProps as ShowcaseHeroProps), layout });
  }
  console.log("openings 11-15 ok");
}

// --- Coda (pre-footer) ---
{
  type P = Parameters<typeof Coda>[0];
  const base: P = { eyebrow: "E", heading: "Commandez la veille", body: "", ctaLabel: "Commander", ctaHref: "/contact", tone: "default",
    items: [{ label: "Lundi", value: "Fermé", note: "" }, { label: "Mardi", value: "Avant 16 h", note: "" }] };
  const cal = html(Coda, { ...base, layout: "calendar" });
  assert.equal((cal.match(/opacity-95/g) ?? []).length, 1, "calendar: closed day dimmed");
  assert.equal(codaLevel(140), 100); assert.equal(codaLevel(-5), 0); assert.equal(codaLevel("x"), 0, "non-number -> 0");
  const af = html(Coda, { ...base, layout: "affluence", items: [{ label: "12 h 30", value: "plein", note: "", level: 180 }, { label: "14 h", value: "", note: "", level: -3 }] });
  assert.ok(af.includes("height:100%") && af.includes("height:0%"), "affluence: levels clamped into the chart");
  assert.ok(af.includes("12 h 30 : plein") && af.includes("14 h : 0 %"), "affluence: every bar read out");
  assert.ok(html(Coda, { ...base, layout: "rules" }).includes(">1.<"), "rules: numbered");
  assert.ok(html(Coda, { ...base, layout: "statement" }).includes("clamp(2.75rem"), "statement: giant line");
  assert.ok(html(Coda, { ...base, layout: "booking" }).includes("border-b border-primary"), "booking: quiet text link");
  for (const layout of ["calendar", "affluence", "statement", "rules", "booking"] as const) {
    const e = html(Coda, { ...base, layout, items: [], ctaLabel: "" });
    assert.ok(!e.includes("<ol") && !e.includes("<dl") && !e.includes("<a "), `${layout}: empty -> no list, no button`);
  }
  html(Coda, CodaConfig.defaultProps as P);
  assert.equal(html(Coda, { ...base, layout: "nope" as never }), html(Coda, { ...base, layout: "calendar" }), "unknown layout -> calendar");
  console.log("coda ok");
}

// --- Vitrine / Specs / Affinage / Timetable / Almanac ---
{
  const pastry = (shelf: string, name: string, status = "", image = "https://x/p.jpg") => ({ shelf, name, price: "5 €", note: "", image, status });
  const vi = html(Vitrine, { eyebrow: "", heading: "Ce matin", intro: "", footnote: "", tone: "default",
    items: [pastry("Viennoiseries", "Croissant"), pastry("Entremets", "Saint-Honoré", "Épuisé"), pastry("Viennoiseries", "Pain au chocolat", "", "")] });
  assert.deepEqual(shelves([pastry("A", "a"), pastry("B", "b"), pastry("A", "c")]).map(([s, r]) => [s, r.length]), [["A", 2], ["B", 1]], "vitrine: shelves in first-seen order");
  assert.equal((vi.match(/<h3/g) ?? []).length, 2, "vitrine: one label per shelf");
  assert.ok(vi.includes("line-through") && vi.includes("Épuisé"), "vitrine: sold-out tag");
  assert.equal((vi.match(/<img/g) ?? []).length, 2, "vitrine: no img without a photo");
  assert.ok(!html(Vitrine, { ...(VitrineConfig.defaultProps as Parameters<typeof Vitrine>[0]), items: [] }).includes("<ul"), "vitrine: empty -> nothing");

  const sp1 = html(Specs, { eyebrow: "", heading: "Les bols", intro: "", footnote: "", tone: "default",
    specs: [{ code: "B·07", name: "Phở bò tái", components: "Bouillon 14 h", weight: "750 ml", time: "", price: "15 €", allergens: "soja" }, { code: "", name: "Bánh mì", components: "", weight: "", time: "", price: "", allergens: "" }] });
  assert.ok(sp1.includes("B·07") && sp1.includes(">02<") && sp1.includes("Allergènes : soja"), "specs: code, fallback number, allergens");
  assert.ok(!sp1.includes(">Temps<"), "specs: empty spec cells are skipped");
  assert.ok(!html(Specs, { ...(SpecsConfig.defaultProps as Parameters<typeof Specs>[0]), specs: [] }).includes("<ol"), "specs: empty -> nothing");

  assert.equal(agePct(48, 36), 100); assert.equal(agePct(-2, 36), 0); assert.equal(agePct("x", 36), 0); assert.equal(agePct(18, 0), 50, "bad max -> 36");
  const cheese = (name: string, months: number) => ({ name, months, milk: "Vache", origin: "", note: "" });
  const af2 = html(Affinage, { eyebrow: "", heading: "H", intro: "", max: 36, unit: "mois", footnote: "", tone: "default", cheeses: [cheese("Vieux", 99), cheese("Tomme", 3)] });
  assert.ok(af2.indexOf("Tomme") < af2.indexOf("Vieux"), "affinage: sorted by age");
  assert.ok(af2.includes("--x:100%") && af2.includes("lg:-translate-x-full"), "affinage: over-age clamped to the axis end, label kept inside");
  assert.ok(!html(Affinage, { ...(AffinageConfig.defaultProps as Parameters<typeof Affinage>[0]), cheeses: [] }).includes("<ol"), "affinage: empty -> nothing");

  const day = (d: string) => ({ day: d, soup: "Potiron", main: "Stoemp", veggie: "", dessert: "Riz au lait", note: "" });
  const tt = html(Timetable, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", labels: undefined as never, days: [day("Lundi"), day("Mardi")] });
  assert.equal((tt.match(/scope="col"/g) ?? []).length, 2, "timetable: one column per day");
  assert.ok(tt.includes(">Soupe<") && tt.includes(">Dessert<"), "timetable: default row labels for old pages");
  assert.ok(!html(Timetable, { ...(TimetableConfig.defaultProps as Parameters<typeof Timetable>[0]), days: [] }).includes("<table"), "timetable: empty -> nothing");

  assert.deepEqual(ringPos(0, 12), { x: 50, y: 6 }, "almanac: first month at 12 o'clock");
  assert.deepEqual(ringPos(3, 12), { x: 94, y: 50 }, "almanac: quarter at 3 o'clock");
  assert.deepEqual(ringPos(0, 0), { x: 50, y: 6 }, "almanac: n = 0 does not divide by zero");
  const al = html(Almanac, { eyebrow: "", heading: "L'année", intro: "", footnote: "", tone: "default", highlight: "mars",
    months: [{ month: "Janvier", vegetable: "Poireau", producer: "", note: "" }, { month: "Mars", vegetable: "Ail des ours", producer: "", note: "" }] });
  assert.ok(al.includes("(ce mois-ci)") && (al.match(/<li/g) ?? []).length === 2, "almanac: highlight read out, one li per month");
  assert.ok(!html(Almanac, { ...(AlmanacConfig.defaultProps as Parameters<typeof Almanac>[0]), months: [] }).includes("<ol"), "almanac: empty -> nothing");
  for (const b of ["Vitrine", "Specs", "Affinage", "Timetable", "Almanac"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  assert.ok(puckConfig.categories!.Features.components!.includes("Coda"), "Coda registered in Features");
  console.log("signatures 11-15 ok");
}

// --- Sites 16-20: openings plank / cameo / porthole / dots / colonnade ---
{
  const SH = ShowcaseHero;
  const times = [{ name: "Poitrine", price: "11 h 30" }, { name: "Travers", price: "12 h" }];
  const pl = html(SH, { ...hero, layout: "plank", note: "Fosse allumée\n5 h", board: times });
  assert.ok(pl.includes("Fosse allumée") && pl.includes("11 h 30"), "plank: tag + pit times");
  assert.ok(html(SH, { ...hero, layout: "cameo", board: times }).includes("rounded-[50%]"), "cameo: oval photo");
  const ph = html(SH, { ...hero, layout: "porthole", note: "Prochaine torréfaction\n10 h" });
  assert.equal((ph.match(/data-rivet/g) ?? []).length, 8, "porthole: 8 rivets");
  assert.ok(ph.includes("conic-gradient") && ph.includes("Prochaine torréfaction"), "porthole: dial + note");
  assert.ok(html(SH, { ...hero, layout: "dots" }).includes("mask-image:radial-gradient"), "dots: halftone mask");
  assert.ok(html(SH, { ...hero, layout: "colonnade" }).includes("repeating-linear-gradient(90deg"), "colonnade: column shafts");
  for (const layout of ["plank", "cameo", "porthole", "dots", "colonnade"] as const) {
    const bare = html(SH, { ...hero, layout, images: [{ url: "", alt: "" }], board: [] });
    assert.ok(!bare.includes("<img") && !/grid-cols-2|grid-cols-\[/.test(bare), `${layout}: no photo -> no img, no empty column`);
    assert.ok(bare.includes(">H</h1>"), `${layout}: heading kept`);
    html(SH, { ...(ShowcaseHeroConfig.defaultProps as ShowcaseHeroProps), layout });
  }
  console.log("openings 16-20 ok");
}

// --- Coda punch ---
{
  type P = Parameters<typeof Coda>[0];
  const holes = Array.from({ length: 10 }, (_, i) => ({ label: String(i + 1), value: i === 9 ? "offert" : "", note: "" }));
  const pu = html(Coda, { eyebrow: "", heading: "H", body: "", ctaLabel: "", ctaHref: "", tone: "default", layout: "punch", items: holes } as P);
  assert.equal((pu.match(/<li/g) ?? []).length, 10, "punch: one hole per item");
  assert.equal((pu.match(/\(offert\)/g) ?? []).length, 1, "punch: only the last hole is the offered one");
  assert.ok(!html(Coda, { eyebrow: "", heading: "H", body: "", ctaLabel: "", ctaHref: "", tone: "default", layout: "punch", items: [] } as P).includes("<ol"), "punch: empty -> no card");
  console.log("punch ok");
}

// --- Signatures 16-20: Pit / Strata / RoastCurve / FlavourMap / Glassware ---
{
  assert.equal(hourPct(30, 4, 16), 100); assert.equal(hourPct("x", 4, 16), 0); assert.equal(hourPct(12, 16, 4), 50, "bad range -> 0-24 h");
  assert.equal(hhmm(11.5), "11 h 30"); assert.equal(hhmm(5), "5 h");
  const cut = (name: string, status = "") => ({ name, lit: 5, ready: 11.5, wood: "chêne", price: "7,50 € / 100 g", status });
  const pit = html(Pit, { eyebrow: "", heading: "H", intro: "", start: 4, end: 16, footnote: "", tone: "default", cuts: [cut("Poitrine", "Épuisé"), cut("Travers")] });
  assert.equal((pit.match(/line-through/g) ?? []).length, 1, "pit: sold-out cut struck");
  assert.ok(pit.includes("Au fumoir 5 h") && pit.includes("prêt 11 h 30"), "pit: times written out");
  assert.ok(!pit.includes("NaN"), "pit: no NaN");

  assert.deepEqual(strataShares([{ mm: 2 }, { mm: 0 }, { mm: 6 }]), [25, 0, 75]);
  assert.deepEqual(strataShares([{ mm: 0 }, { mm: "x" as never }]), [50, 50], "all zero -> equal shares");
  assert.deepEqual(strataShares([]), []);
  const st = html(Strata, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", pralines: [{ name: "Manon", price: "1,90 €", note: "", layers: [{ name: "Coque blanche", mm: 1.5 }, { name: "Crème au beurre", mm: 0 }] }] });
  assert.ok(st.includes("1,5 mm") && st.includes("rounded-t-full") && !st.includes("NaN"), "strata: dome + mm legend");
  assert.equal((st.match(/style="height/g) ?? []).length, 1, "strata: zero layer not drawn");

  assert.deepEqual(parsePoints("0:200, 1:95\nabc, 3:"), [{ min: 0, temp: 200 }, { min: 1, temp: 95 }], "roast: junk pairs skipped");
  assert.deepEqual(parsePoints(undefined), []);
  const roast = (name: string, points: string) => ({ name, origin: "", points, crack: 8.5, drop: 10 });
  const rc = html(RoastCurve, { eyebrow: "", heading: "H", intro: "", minutes: 14, maxTemp: 240, footnote: "", tone: "default", roasts: [roast("Sidamo", "0:200, 1:95, 8:192, 10:205"), roast("Huila", "0:200, 9:200"), roast("Seul", "4:150")] });
  assert.equal((rc.match(/<polyline/g) ?? []).length, 2, "roast: one line per roast with >= 2 points");
  assert.ok(rc.includes("<table") && rc.includes("8 min 30") && rc.includes("205 °C"), "roast: data table");
  assert.ok(!rc.includes("NaN"), "roast: no NaN");

  const fm = html(FlavourMap, { ...(FlavourMapConfig.defaultProps as Parameters<typeof FlavourMap>[0]), flavours: [{ name: "Fraise", x: -10, y: 140, note: "", status: "épuisé" }] });
  assert.ok(fm.includes("left:0%") && fm.includes("top:0%") && fm.includes("line-through"), "flavour map: clamped + sold out");

  assert.match(ebcColor("x"), /^#[0-9a-f]{6}$/);
  const lumHex = (h: string) => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16);
  assert.ok(lumHex(ebcColor(80)) < lumHex(ebcColor(8)), "ebc: darker beer, darker fill");
  assert.equal(glassShape("goblet"), "tulip");
  const gw = html(Glassware, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", glasses: [{ name: "Gueuze", brewery: "Lembeek", style: "", abv: "", glass: "nope" as never, ebc: 14, price: "4,80 €" }] });
  assert.ok(gw.includes("M14 6C10") && gw.includes("verre tulipe") && gw.includes(">I<"), "glassware: unknown glass -> tulip, roman numbers");

  for (const [C, cfg, key] of [[Pit, PitConfig, "cuts"], [Strata, StrataConfig, "pralines"], [RoastCurve, RoastCurveConfig, "roasts"], [FlavourMap, FlavourMapConfig, "flavours"], [Glassware, GlasswareConfig, "glasses"]] as const) {
    const empty = html(C as FunctionComponent<object>, { ...(cfg.defaultProps as object), [key]: [] });
    assert.ok(!/<ol|<svg|<table|<ul/.test(empty), `${key}: empty -> nothing`);
    html(C as FunctionComponent<object>, cfg.defaultProps as object);
  }
  for (const b of ["Pit", "Strata", "RoastCurve", "FlavourMap", "Glassware"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  console.log("signatures 16-20 ok");
}

// --- Sites 21-25: openings sketch / souvenir / construct / pasted / lace + Coda setlist ---
{
  const SH = ShowcaseHero;
  const lines = [{ name: "Betterave", price: "1er service" }, { name: "Turbot", price: "4e service" }];
  const sk = html(SH, { ...hero, layout: "sketch", note: "Ø 27 cm", board: lines });
  assert.ok(sk.includes("<circle") && sk.includes("Ø 27 cm") && sk.includes("border-dashed"), "sketch: construction lines + dimension + callouts");
  const sv = html(SH, { ...hero, layout: "souvenir", badge: "Souvenir de Saint-Gilles", note: "Karaoké\nsamedi", board: lines });
  assert.ok(sv.includes("site-perforated") && sv.includes("Souvenir de Saint-Gilles") && sv.includes("rounded-full border-2 border-dashed"), "souvenir: postcard, banner, postmark");
  const co = html(SH, { ...hero, layout: "construct", note: "Au poids", board: lines });
  assert.ok(co.includes("bg-ring") && co.includes(">01<") && co.includes("Au poids"), "construct: shapes, numbered rows, yellow square");
  const pa = html(SH, { ...hero, layout: "pasted", heading: "Chez Liboké", board: lines });
  assert.equal((pa.match(/clip-path:polygon/g) ?? []).length, 2, "pasted: one torn strip per word");
  assert.ok(pa.includes('aria-label="Chez Liboké"'), "pasted: heading readable as one label");
  assert.ok(html(SH, { ...hero, layout: "lace", board: lines }).includes("radial-gradient(circle,var(--border)"), "lace: doily ring");
  for (const layout of ["sketch", "souvenir", "construct", "pasted", "lace"] as const) {
    const bare = html(SH, { ...hero, layout, images: [{ url: "", alt: "" }], board: [] });
    assert.ok(!bare.includes("<img") && !/grid-cols-2|grid-cols-\[|grid-cols-12/.test(bare), `${layout}: no photo -> no img, no empty column`);
    assert.ok(bare.includes(">H</h1>") || bare.includes('aria-label="H"'), `${layout}: heading kept`);
    html(SH, { ...(ShowcaseHeroConfig.defaultProps as ShowcaseHeroProps), layout });
  }
  type P = Parameters<typeof Coda>[0];
  const songs = [{ label: "21 h 10", value: "Je te survivrai — Jean-Pierre François", note: "Table 4" }, { label: "21 h 20", value: "Bruxelles — Dick Annegarn", note: "" }];
  const sl = html(Coda, { eyebrow: "", heading: "H", body: "", ctaLabel: "", ctaHref: "", tone: "default", layout: "setlist", items: songs } as P);
  assert.ok(sl.includes(">01<") && sl.includes(">02<") && sl.includes("21 h 20") && sl.includes("Table 4"), "setlist: numbered songs, times, singer");
  assert.ok(!html(Coda, { eyebrow: "", heading: "H", body: "", ctaLabel: "", ctaHref: "", tone: "default", layout: "setlist", items: [] } as P).includes("<ol"), "setlist: empty -> no list");
  console.log("openings 21-25 ok");
}

// --- Signatures 21-25: Plating / Jukebox / Teglia / Route / Lots ---
{
  assert.deepEqual(platePoint(0, 0), { x: 100, y: 100 }, "plate: centre");
  assert.deepEqual(platePoint(90, 100), { x: 170, y: 100 }, "plate: 90° = right, ring 100 = well edge");
  assert.deepEqual(platePoint(-90, 200), { x: 30, y: 100 }, "plate: negative angle wraps, ring clamped");
  assert.deepEqual(platePoint("x", "y"), { x: 100, y: 100 }, "plate: junk -> centre");
  const pl = html(Plating, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", plates: [{ course: "Premier service", name: "Betterave", note: "", price: "", parts: [{ label: "Betterave", angle: 0, ring: 0 }, { label: "Babeurre", angle: 120, ring: 60 }, { label: "", angle: 0, ring: 0 }] }] });
  assert.equal((pl.match(/<line/g) ?? []).length, 2, "plating: one leader per named component");
  assert.ok(pl.includes("group-hover:[stroke-dasharray:none]") && !pl.includes("NaN"), "plating: leaders go solid on hover, no NaN");

  const jb = html(Jukebox, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", strips: [{ code: "A1", title: "Croque", subtitle: "salade", price: "9 €" }, { code: "A2", title: "", subtitle: "", price: "" }] });
  assert.equal((jb.match(/<li/g) ?? []).length, 1, "jukebox: untitled strips skipped");
  assert.ok(jb.includes(">A1<") && jb.includes("motion-card"), "jukebox: code + hover hook");

  assert.deepEqual(trayCells(12, 5), { cut: 12, left: 5 });
  assert.deepEqual(trayCells(40, -3), { cut: 24, left: 0 }, "tray: clamped");
  assert.deepEqual(trayCells("x", undefined), { cut: 12, left: 12 }, "tray: defaults");
  assert.deepEqual(trayCells(6, 9), { cut: 6, left: 6 }, "tray: left <= cut");
  const tg = html(Teglia, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", trays: [{ name: "Rossa", toppings: "", price: "2,40 € / 100 g", cut: 12, left: 5 }, { name: "Patate", toppings: "", price: "", cut: 8, left: 0 }] });
  assert.equal((tg.match(/data-slice="left"/g) ?? []).length, 5, "teglia: 5 slices left drawn");
  assert.equal((tg.match(/data-slice="sold"/g) ?? []).length, 15, "teglia: sold slices hatched");
  assert.ok(tg.includes("reste 5 parts sur 12") && tg.includes("plaque vendue"), "teglia: count written out");

  const rt = html(Route, { eyebrow: "", heading: "H", intro: "", line: "Ligne 1", footnote: "", tone: "default", stops: [{ city: "Kinshasa", dish: "Liboké", note: "", price: "" }, { city: "Lubumbashi", dish: "Poulet mayo", note: "", price: "" }] });
  assert.equal((rt.match(/<li/g) ?? []).length, 2, "route: one station per stop");
  assert.equal((rt.match(/border-primary lg:static lg:mx-auto lg:mt-0 lg:block bg-primary/g) ?? []).length, 1, "route: only the terminus is filled");
  assert.ok(rt.includes("--n:2"), "route: line spans first to last station");

  const lt = html(Lots, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", lots: [{ name: "Cake citron", provenance: "Assiette Boch", note: "", price: "4 €", image: "", status: "épuisé à 15 h" }, { name: "Carrot cake", provenance: "", note: "", price: "4,50 €", image: "https://x/c.jpg", status: "" }] });
  assert.ok(lt.includes("Lot n° 01") && lt.includes("Lot n° 02") && lt.includes("Épuisé"), "lots: numbered, sold out read out");
  assert.equal((lt.match(/line-through/g) ?? []).length, 1, "lots: sold out struck");

  for (const [C, cfg, key] of [[Plating, PlatingConfig, "plates"], [Jukebox, JukeboxConfig, "strips"], [Teglia, TegliaConfig, "trays"], [Route, RouteConfig, "stops"], [Lots, LotsConfig, "lots"]] as const) {
    const empty = html(C as FunctionComponent<object>, { ...(cfg.defaultProps as object), [key]: [] });
    assert.ok(!/<ol|<svg|<table|<ul/.test(empty), `${key}: empty -> nothing`);
    html(C as FunctionComponent<object>, cfg.defaultProps as object);
  }
  for (const b of ["Plating", "Jukebox", "Teglia", "Route", "Lots"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  console.log("signatures 21-25 ok");
}

// --- Sites 26-30: openings (cartouche / arcade / easel / rebus / initial) and signatures (Tiffin / Sprites / Trompe / TickSheet / Offices) ---
{
  const lines = [{ name: "Dal makhani", price: "8 h de cuisson" }, { name: "Riz jeera", price: "" }];
  const ca = html(ShowcaseHero, { ...hero, layout: "cartouche", board: lines });
  assert.ok(ca.includes("Étage 1") && ca.includes("Étage 2") && ca.includes("border-double"), "cartouche: tiers in a double-framed medallion");

  assert.equal(pixelSrc("https://images.unsplash.com/photo-1?w=1600&q=80&auto=format&fit=crop"), "https://images.unsplash.com/photo-1?w=56&q=80&auto=format&fit=crop&h=42", "arcade: tiny Unsplash copy");
  assert.equal(pixelSrc("https://x/y.jpg"), "https://x/y.jpg", "arcade: other hosts unchanged");
  const ar = html(ShowcaseHero, { ...hero, layout: "arcade", images: [{ url: "https://images.unsplash.com/photo-1?w=1600", alt: "A" }], board: lines });
  assert.ok(ar.includes("image-rendering:pixelated") && ar.includes("w=56"), "arcade: pixelated photo");

  const ea = html(ShowcaseHero, { ...hero, layout: "easel", note: "Ceci n'est pas une assiette." });
  assert.equal((ea.match(/src="https:\/\/x\/y.jpg"/g) ?? []).length, 2, "easel: the photo and its painting");
  assert.ok(ea.includes("left:30%") && ea.includes("left:-75%") && ea.includes("Ceci n&#x27;est pas une assiette."), "easel: canvas lined up, caption");

  const rb = html(ShowcaseHero, { ...hero, layout: "rebus", heading: "Panier Vapeur", board: lines, note: "D01" });
  assert.ok(rb.includes('aria-label="Panier Vapeur"') && (rb.match(/<svg/g) ?? []).length >= 3, "rebus: readable name + pictograms");

  const ini = html(ShowcaseHero, { ...hero, layout: "initial", heading: "Ogive", board: lines });
  assert.ok(ini.includes(">O</span>") && ini.includes(">Ogive</h1>") && ini.includes("¶"), "initial: illuminated letter, full name in the h1");
  for (const layout of ["cartouche", "arcade", "easel", "rebus", "initial"] as const) {
    const bare = html(ShowcaseHero, { ...hero, layout, images: [], board: [] });
    assert.ok(!bare.includes("<img") && bare.includes("<h1"), `${layout}: no photo -> heading only`);
  }

  const cells = spriteCells("#+.\n..#");
  assert.equal(cells.length, 64, "sprite: always 8x8");
  assert.deepEqual(cells.slice(0, 3), ["p", "r", ""]);
  assert.equal(cells[10], "p", "sprite: row 2, column 3");
  assert.ok(spriteCells(undefined).every((c) => c === ""), "sprite: junk -> blank");
  assert.deepEqual([stat(7), stat(-1), stat("x"), stat(2.6)], [5, 0, 0, 3]);
  const sp = html(Sprites, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", items: [{ name: "Yangnyeom", sprite: "########", heat: 3, crunch: 9, minutes: "18 min", share: "", price: "17 €" }, { name: "", sprite: "", heat: 0, crunch: 0, minutes: "", share: "", price: "" }] });
  assert.equal((sp.match(/<li/g) ?? []).length, 1, "sprites: unnamed slots skipped");
  assert.ok(sp.includes("Piquant : 3/5") && sp.includes("Croquant : 5/5"), "sprites: stats read out, clamped");
  assert.equal((sp.match(/class="bg-primary"/g) ?? []).length, 8, "sprites: one row of 8 primary pixels");

  assert.deepEqual([stampedRow(1, 3), stampedRow(0, 3), stampedRow(4, 3), stampedRow("x", 3)], [0, -1, -1, -1]);
  assert.equal(glyphOf("teapot"), "teapot");
  assert.equal(glyphOf("toString"), "basket", "glyph: unknown -> basket");
  const ts = html(TickSheet, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", stamped: 2, rows: [{ code: "D01", glyph: "dumpling", name: "Har gow", count: "4", price: "6,80 €", next: "12 h 20" }, { code: "D02", glyph: "nope" as never, name: "Siu mai", count: "4", price: "6,50 €", next: "" }] });
  assert.equal((ts.match(/exemple coché/g) ?? []).length, 1, "ticksheet: one stamped row");
  assert.ok(ts.indexOf("exemple coché") > ts.indexOf("Siu mai"), "ticksheet: the second row is stamped");

  assert.deepEqual([currentOffice(2, 3), currentOffice(0, 3), currentOffice(9, 3)], [1, -1, -1]);
  const of = html(Offices, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", current: 1, offices: [{ name: "Vêpres", time: "18 h", note: "", drinks: [{ name: "Rosace", spirit: "Genièvre", price: "13 €" }, { name: "", spirit: "", price: "" }] }, { name: "Complies", time: "21 h", note: "", drinks: [] }] });
  assert.equal((of.match(/en cours/g) ?? []).length, 1, "offices: one office flagged");
  assert.equal((of.match(/¶/g) ?? []).length, 1, "offices: unnamed drinks skipped");

  const tf = html(Tiffin, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", price: "14,50 €", orderBy: "10 h 30", ready: "", tiers: [{ label: "", dish: "Dal", note: "", allergens: "lait" }, { label: "", dish: "", note: "", allergens: "" }] });
  assert.ok(tf.includes("Étage 1") && tf.includes("Tiffin de 1 étages") && !tf.includes(">Prêt<"), "tiffin: default tier label, empty facts hidden");

  const tf2 = html(Tiffin, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", price: "", orderBy: "10 h 30", ready: "12 h", tiers: [] });
  assert.equal((tf2.match(/border-l /g) ?? []).length, 1, "tiffin: one divider between the two visible facts");
  assert.ok(tf2.includes('<div class="py-4 "><dt class="text-xs tracking-[0.2em] uppercase">Commande') && tf2.includes("auto-fit"), "tiffin: first visible fact has no left border, no empty slot");
  const tr = html(Trompe, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", plates: [{ title: "La pomme", seen: "une pomme", is: "Foie gras", image: "https://x/p.jpg", imageAlt: "Pomme", allergens: "" }] });
  assert.ok(tr.includes("Ceci n&#x27;est pas une pomme.") && tr.includes("1 / 1"), "trompe: deadpan caption, count");

  for (const [C, cfg, key] of [[Tiffin, TiffinConfig, "tiers"], [Sprites, SpritesConfig, "items"], [Trompe, TrompeConfig, "plates"], [TickSheet, TickSheetConfig, "rows"], [Offices, OfficesConfig, "offices"]] as const) {
    const empty = html(C as FunctionComponent<object>, { ...(cfg.defaultProps as object), [key]: [] });
    assert.ok(!/<ol|<ul|<figure/.test(empty), `${key}: empty -> nothing`);
    html(C as FunctionComponent<object>, cfg.defaultProps as object);
  }
  for (const b of ["Tiffin", "Sprites", "Trompe", "TickSheet", "Offices"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  console.log("sites 26-30 ok");
}

// --- Sites 31-35: openings (gilt / panel / wall / bubble / corners) and signatures (Salon / Planche / Tally / Stickers / Album) ---
{
  const lines = [{ name: "I", price: "Huître" }, { name: "II", price: "Homard" }];
  const gi = html(ShowcaseHero, { ...hero, layout: "gilt", board: lines });
  assert.ok(gi.includes("border-double") && gi.includes("Huître") && (gi.match(/<svg/g) ?? []).length >= 2, "gilt: framed photo, two scrolls, acts");
  const pa = html(ShowcaseHero, { ...hero, layout: "panel", subheading: "Six minutes.", board: lines });
  assert.ok(pa.includes("rounded-[50%]") && pa.includes("Six minutes.") && pa.includes("<h1"), "panel: speech balloon, name");
  const wa = html(ShowcaseHero, { ...hero, layout: "wall", board: lines });
  assert.ok(wa.includes("bg-black/55") && wa.includes("text-white") && wa.includes("rounded-b-full"), "wall: scrim floor, white type, drips");
  const bu = html(ShowcaseHero, { ...hero, layout: "bubble", board: lines });
  assert.ok(bu.includes("rounded-full") && bu.includes("Homard"), "bubble: chips");
  const co = html(ShowcaseHero, { ...hero, layout: "corners", images: [{ url: "https://x/a.jpg", alt: "A" }, { url: "https://x/b.jpg", alt: "B" }], board: lines });
  assert.equal((co.match(/clip-path:polygon/g) ?? []).length, 8, "corners: two prints, four corners each");
  for (const layout of ["gilt", "panel", "wall", "bubble", "corners"] as const) {
    const bare = html(ShowcaseHero, { ...hero, layout, images: [], board: [] });
    assert.ok(!bare.includes("<img") && bare.includes("<h1"), `${layout}: no photo -> heading only`);
  }

  assert.deepEqual([hangSize("grand"), hangSize("toString"), hangSize(undefined)], ["grand", "moyen", "moyen"]);
  const sa = html(Salon, { eyebrow: "", heading: "H", intro: "", price: "145 €", footnote: "", tone: "default", courses: [{ act: "", name: "Huître", note: "", image: "https://x/h.jpg", imageAlt: "H", size: "grand" }, { act: "", name: "Céleri", note: "", image: "", imageAlt: "", size: "bad" as never }, { act: "", name: "", note: "", image: "", imageAlt: "", size: "petit" }] });
  assert.equal((sa.match(/<li[ >]/g) ?? []).length, 2, "salon: unnamed courses skipped");
  assert.ok(sa.includes(">I</p>") && sa.includes(">II</p>") && sa.includes("lg:w-[40%]") && sa.includes("lg:w-[28%]"), "salon: roman cartels, sizes, junk -> moyen");

  assert.deepEqual([0, 1, 2, 3, 4].map(panelSpan), ["lg:col-span-2", "", "", "lg:col-span-2", "lg:col-span-2"], "planche: wide / narrow / narrow / wide");
  const pl = html(Planche, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", panels: [{ name: "Le Bruxelles", line: "Le classique.", sfx: "Crac", caption: "8,50 €", image: "", imageAlt: "" }, { name: "", line: "", sfx: "", caption: "", image: "", imageAlt: "" }] });
  assert.ok(pl.includes("Case 1 sur 1") && pl.includes("Crac") && pl.includes("bg-primary"), "planche: panel count read out, sfx, colour field without photo");

  assert.deepEqual([tallyGroups(12), tallyGroups(5), tallyGroups(0), tallyGroups("x"), tallyGroups(-3), tallyGroups(99).length], [[5, 5, 2], [5], [], [], [], 12]);
  const ta = html(Tally, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", rows: [{ name: "Adana", note: "", price: "11 €", left: 7, of: 40 }, { name: "Ciğer", note: "", price: "8 €", left: 0, of: 15 }] });
  assert.ok(ta.includes("Reste 7 sur 40 ce soir") && ta.includes("Plus rien ce soir") && ta.includes(">Fini<"), "tally: counts read out, zero stencilled");
  assert.equal((ta.match(/M2 28 42 7/g) ?? []).length, 1, "tally: one full group of five for 7");

  assert.deepEqual([stickerShape("cloud"), stickerShape("x"), stickerFace("wink"), stickerFace(null)], ["cloud", "round", "wink", "smile"]);
  const st = html(Stickers, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", stickers: [{ name: "Melonpan", note: "", price: "2,80 €", shape: "bun", face: "smile", status: "14 h" }, { name: "Daifuku", note: "", price: "3 €", shape: "round", face: "sleepy", status: "Épuisé" }] });
  assert.equal((st.match(/>Épuisé</g) ?? []).length, 1, "stickers: one peeled");
  assert.ok(st.includes("line-through") && st.includes(">14 h<"), "stickers: peeled name struck, other status shown");

  const al = html(Album, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", entries: [{ date: "Juin 2025", place: "Banyuls", wine: "Rouge", producer: "", note: "", glass: "7 €", bottle: "", image: "https://x/w.jpg", imageAlt: "W", }, { date: "", place: "", wine: "Morgon", producer: "", note: "", glass: "", bottle: "", image: "", imageAlt: "" }] });
  assert.ok(al.includes("Juin 2025 · Banyuls") && al.includes(">Verre<") && !al.includes(">Bouteille<"), "album: stamped visit, only given prices");

  for (const [C, cfg, key] of [[Salon, SalonConfig, "courses"], [Planche, PlancheConfig, "panels"], [Tally, TallyConfig, "rows"], [Stickers, StickersConfig, "stickers"], [Album, AlbumConfig, "entries"]] as const) {
    const empty = html(C as FunctionComponent<object>, { ...(cfg.defaultProps as object), [key]: [] });
    assert.ok(!/<ol|<ul/.test(empty), `${key}: empty -> nothing`);
    html(C as FunctionComponent<object>, cfg.defaultProps as object);
  }
  for (const b of ["Salon", "Planche", "Tally", "Stickers", "Album"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  console.log("sites 31-35 ok");
}

// --- Sites 36-45: ten openings and ten signatures ---
{
  const lines = [{ name: "Natas", price: "7 h" }, { name: "Bolas", price: "11 h" }];
  const one = (layout: ShowcaseHeroProps["layout"], extra: Partial<ShowcaseHeroProps> = {}) => html(ShowcaseHero, { ...hero, layout, board: lines, ...extra });
  assert.ok(one("haze").includes("from-background") && one("haze").includes("Bolas"), "haze: photo fades into the mist, seasons");
  assert.ok(one("iris").includes("rounded-full") && one("iris").includes("viewBox=\"0 0 80 110\""), "iris: round opening, cartoon character");
  assert.ok(one("montage").includes("-rotate-[14deg]") && one("montage").includes("grayscale"), "montage: red diagonal over a grey photo");
  assert.ok(one("tilework", { boardTitle: "Sai do forno" }).includes("Sai do forno") && one("tilework").includes("bg-[length:44px_44px]"), "tilework: tile border, oven card");
  assert.ok(one("velocity").includes("bg-black/55") && one("velocity").includes("text-white"), "velocity: scrim floor, white type");
  assert.ok(one("riso").includes("mix-blend-multiply") && one("riso").includes("translate-x-2"), "riso: one-ink photo, off-register copy");
  assert.equal((one("papercut").match(/rotate\(/g) ?? []).length, 8, "papercut: eight petals in the rosette");
  assert.ok(one("wallpaper").includes("rounded-t-full"), "wallpaper: arched photo");
  assert.ok(one("swirl").includes("repeating-radial-gradient") && one("swirl").includes("pt-24"), "swirl: ring field, room for the overlay navbar");
  assert.equal((one("cubist").match(/<img/g) ?? []).length, 4, "cubist: four shards");
  assert.equal((one("cubist").match(/alt=""/g) ?? []).length, 3, "cubist: only the first shard is described");
  for (const layout of ["haze", "iris", "montage", "tilework", "velocity", "riso", "papercut", "wallpaper", "swirl", "cubist"] as const) {
    const bare = html(ShowcaseHero, { ...hero, layout, images: [], board: [] });
    assert.ok(!bare.includes("<img") && bare.includes("<h1"), `${layout}: no photo -> heading only`);
  }

  assert.deepEqual([swatchOf("#d8e2c8"), swatchOf("red"), swatchOf("#fff"), swatchOf(undefined)], ["#d8e2c8", "var(--muted)", "var(--muted)", "var(--muted)"]);
  const sp = html(Spectrum, { eyebrow: "", heading: "H", intro: "", price: "95 €", footnote: "", tone: "default", courses: [{ name: "Truite", ingredient: "", producer: "", note: "", swatch: "#ecd9cc" }, { name: "", ingredient: "", producer: "", note: "", swatch: "" }] });
  assert.equal((sp.match(/<li[ >]/g) ?? []).length, 1, "spectrum: unnamed course skipped");
  assert.ok(sp.includes("background-color:#ecd9cc") && sp.includes(">01<"), "spectrum: swatch from data, numbered");

  assert.deepEqual([bodyOf("leaf"), bodyOf("toString"), bodyOf(null)], ["leaf", "round", "round"]);
  const ca = html(Cast, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", characters: [{ name: "Poireau", role: "", line: "Je fonds.", dish: "Velouté", price: "5 €", body: "bad" as never }] });
  assert.ok(ca.includes("« Je fonds. »") && ca.includes("Joue dans : Velouté") && ca.includes("<circle cx=\"40\" cy=\"50\" r=\"24\""), "cast: line, dish, junk body -> round");

  const to = html(Toasts, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", toasts: [{ to: "À la paix", wine: "Rkatsiteli", dish: "", note: "" }, { to: "Aux parents", wine: "", dish: "Khinkali", note: "" }] });
  assert.ok(to.includes("Toast 2 :") && to.includes("--i:1") && to.includes(">Vin<") && to.includes(">Plat<"), "toasts: numbered steps read out, staircase offset");

  const az = html(Azulejos, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", tiles: [{ name: "Nata", note: "", price: "1,80 €", out: "7 h", status: "" }, { name: "Bola", note: "", price: "2,40 €", out: "", status: "Épuisé" }] });
  assert.ok(az.includes(">7 h<") && az.includes("line-through") && (az.match(/>Épuisé</g) ?? []).length === 1 && !az.includes(">2,40 €<"), "azulejos: oven time, sold tile struck without price");

  assert.deepEqual([lapShare(30, 60), lapShare(90, 60), lapShare("x", 60), lapShare(-5, 60), lapShare(15, 0)], [0.5, 1, 0, 0, 0.25]);
  assert.equal(arcPath(50, 0), "");
  assert.equal(arcPath(50, 0.5), "M100 50A50 50 0 0 1 100.00 150.00", "half lap ends at 6 o'clock");
  assert.ok(arcPath(50, 1).includes(" 1 1 "), "full lap uses the large arc");
  const cr = html(Cronometro, { eyebrow: "", heading: "H", intro: "", lap: 60, footnote: "", tone: "default", drinks: [{ name: "Espresso", seconds: 25, note: "", price: "1,80 €" }, { name: "Spritz", seconds: 55, note: "", price: "8 €" }] });
  assert.ok(cr.includes("25 s") && cr.includes("stroke-dasharray=\"10 4\"") && cr.includes("2 boissons sur un tour de 60 secondes"), "cronometro: seconds, dash per arc, labelled dial");

  const zi = html(Zine, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", pages: [{ title: "Bao", body: "", price: "6 €", image: "https://x/b.jpg", imageAlt: "B" }, { title: "Thé", body: "", price: "", image: "", imageAlt: "" }] });
  assert.ok(zi.includes("p. 2 / 2") && !/tabindex|overflow-x|snap-/.test(zi) && zi.includes("grayscale"), "zine: folios, wrapped spread (no scroller), one-ink photo");

  const tr = html(Tree, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", leaves: [{ name: "Sernik", note: "", price: "28 €", order: "48 h" }, { name: "Makowiec", note: "", price: "", order: "" }] });
  assert.ok(tr.includes(">48 h<") && tr.includes("lg:-scale-x-100") && tr.includes("lg:[&amp;&gt;div]:col-start-2"), "tree: lead time, leaves alternate sides");

  assert.deepEqual([fruitUse("sirop"), fruitUse("vin"), fruitUse(undefined)], ["sirop", "cidre", "cidre"]);
  const rows = plantRows([{ variety: "A", row: 2, use: "cidre", harvest: "", note: "" }, { variety: "B", row: "x" as never, use: "table", harvest: "", note: "" }, { variety: "C", row: 99, use: "sirop", harvest: "", note: "" }]);
  assert.deepEqual(rows.map(([r, ts]) => [r, ts.map((t) => t.n)]), [[1, [2]], [2, [1]], [8, [3]]], "orchard: rows sorted, junk -> 1, clamped to 8, numbered in list order");
  const or = html(Orchard, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", trees: [{ variety: "Reinette", row: 1, use: "cidre", harvest: "octobre", note: "" }, { variety: "Godivert", row: 1, use: "poire", harvest: "", note: "" }] });
  assert.ok(or.includes("Rang 1 : 1, Reinette ; 2, Godivert") && or.includes(">Poiré<") && !or.includes(">Sirop<"), "orchard: labelled plan, legend lists only uses present");

  const li = html(Lineup, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", nights: [{ day: "Jeudi", headliner: "Khao soi", support: "pickles", hours: "18 h – 1 h", note: "" }, { day: "", headliner: "X", support: "", hours: "", note: "" }] });
  assert.ok(li.includes("avec pickles") && li.includes(" · 18 h – 1 h") && (li.match(/<li[ >]/g) ?? []).length === 1, "lineup: support act, hours, dayless night skipped");

  assert.deepEqual([facetTags("crue, cuite ,, séchée"), facetTags(undefined)], [["crue", "cuite", "séchée"], []]);
  const fa = html(Facets, { eyebrow: "", heading: "H", intro: "", price: "89 €", footnote: "", tone: "default", courses: [{ name: "Betterave", components: "crue, cuite", note: "", image: "https://x/b.jpg", imageAlt: "Betterave" }, { name: "Tomate", components: "", note: "", image: "", imageAlt: "" }] });
  assert.ok((fa.match(/<img/g) ?? []).length === 4 && fa.includes(">crue<") && fa.includes(">02<"), "facets: one photo in four shards, tags, numbered");

  for (const [C, cfg, key] of [[Spectrum, SpectrumConfig, "courses"], [Cast, CastConfig, "characters"], [Toasts, ToastsConfig, "toasts"], [Azulejos, AzulejosConfig, "tiles"], [Cronometro, CronometroConfig, "drinks"], [Zine, ZineConfig, "pages"], [Tree, TreeConfig, "leaves"], [Orchard, OrchardConfig, "trees"], [Lineup, LineupConfig, "nights"], [Facets, FacetsConfig, "courses"]] as const) {
    const empty = html(C as FunctionComponent<object>, { ...(cfg.defaultProps as object), [key]: [] });
    assert.ok(!/<ol|<ul|<figure|<svg/.test(empty.replace(/<svg aria-hidden="true" viewBox="0 0 100 100" class="mx-auto size-16">[\s\S]*?<\/svg>/, "")), `${key}: empty -> nothing`);
    html(C as FunctionComponent<object>, cfg.defaultProps as object);
  }
  for (const b of ["Spectrum", "Cast", "Toasts", "Azulejos", "Cronometro", "Zine", "Tree", "Orchard", "Lineup", "Facets"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  console.log("sites 36-45 ok");
}

// --- Sites 46-55: ten openings and ten signatures ---
{
  const lines = [{ name: "Cuisine", price: "→ 0 h" }, { name: "Bar", price: "→ 1 h" }];
  const one = (layout: ShowcaseHeroProps["layout"], extra: Partial<ShowcaseHeroProps> = {}) => html(ShowcaseHero, { ...hero, layout, board: lines, ...extra });
  assert.ok(one("fauve").includes("saturate-150") && one("fauve").includes("mask-size:28px_14px"), "fauve: saturated cut-out photo, scalloped awning chips");
  assert.ok(one("plate", { boardTitle: "Fournée", note: "meule n° 1" }).includes("Pl. I") && one("plate", { note: "meule n° 1" }).includes("meule n° 1") && one("plate").includes("viewBox=\"0 0 120 300\""), "plate: numbered plate, caption, drawn ear");
  assert.ok(one("miniature").includes("border-double") && one("miniature").includes("outline-offset"), "miniature: gold double rule, lapis hairline");
  assert.ok(one("moire").includes("repeating-linear-gradient") && one("moire").includes("rounded-full"), "moire: stripes around a round photo");
  assert.ok(one("cyanotype", { note: "pose : 12 min" }).includes("mix-blend-screen") && one("cyanotype", { note: "pose : 12 min" }).includes("pose : 12 min"), "cyanotype: blue print, exposure note");
  assert.ok(one("woodblock").includes("writing-mode:vertical-rl") && one("woodblock").includes("bg-ring"), "woodblock: vertical cartouche, red seal");
  assert.ok(one("linocut").includes("pt-24") && one("linocut").includes("contrast-200"), "linocut: room for the overlay navbar, one-ink print");
  assert.ok(one("toile").includes("rounded-[50%]") && one("toile").includes("mask-image:url(&quot;data:image/svg+xml"), "toile: oval medallion on the toile repeat");
  assert.ok(one("sachplakat").includes("bg-primary") && one("sachplakat").includes("font-mono"), "sachplakat: poster field, departures bar");
  assert.ok(one("blazon").includes("pt-24") && one("blazon").includes("polygon(0_0,100%_0,100%_45%"), "blazon: shield-cut photo, room for the overlay navbar");
  for (const layout of ["fauve", "plate", "miniature", "moire", "cyanotype", "woodblock", "linocut", "toile", "sachplakat", "blazon"] as const) {
    const bare = html(ShowcaseHero, { ...hero, layout, images: [], board: [] });
    assert.ok(!bare.includes("<img") && bare.includes("<h1"), `${layout}: no photo -> heading only`);
  }

  const et = html(Etals, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", stalls: [{ stall: "Étal 12", merchant: "Josiane", product: "Poireaux", dish: "Flamiche", price: "18 €" }, { stall: "", merchant: "", product: "", dish: "X", price: "" }] });
  assert.ok(et.includes("Acheté à 8 h") && et.includes(">Flamiche<") && (et.match(/<li[ >]/g) ?? []).length === 1, "etals: stall, product, dish; nameless stall skipped");

  assert.deepEqual([earOf("seigle"), earOf("blé"), earOf(undefined)], ["seigle", "froment", "froment"]);
  const he = html(Herbier, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", grains: [{ common: "Seigle", latin: "Secale cereale", field: "Bossière", harvest: "", grind: "T130", bread: "", ear: "seigle" }] });
  assert.ok(he.includes("Pl. I") && he.includes(">Secale cereale<") && he.includes(">Mouture<") && !he.includes(">Récolte<"), "herbier: plate number, Latin name, only filled label rows");

  assert.deepEqual(blendShares([{ share: 3 }, { share: 1 }]), [75, 25]);
  assert.deepEqual(blendShares([{ share: 0 }, { share: "x" }]), [50, 50], "all zero -> equal parts");
  assert.deepEqual(blendShares([{ share: -2 }, { share: 2 }]), [0, 100]);
  assert.deepEqual(blendShares(undefined), []);
  const ad = html(Advieh, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", dishes: [{ name: "Fesenjan", note: "", price: "23 €", parts: [{ spice: "Cannelle", share: 2 }, { spice: "Rose", share: 2 }] }] });
  assert.ok(ad.includes("width:50%") && ad.includes(">50 %<") && ad.includes(">Rose<"), "advieh: band cut by share, every part named with its share");

  assert.deepEqual([watchPeriod(0), watchPeriod(2), watchPeriod(9), watchPeriod(-1)], [24, 16, 6, 24]);
  const qu = html(Quarts, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", watches: [{ from: "18 h", to: "20 h", dish: "Croquettes", drink: "Blonde", note: "" }, { from: "20 h", to: "", dish: "Moules", drink: "", note: "" }] });
  assert.ok(qu.includes("Quart 1 :") && qu.includes("24px") && qu.includes("20px") && qu.includes("Au verre :"), "quarts: watches read out, stripes tighten");

  assert.deepEqual([exposurePct(90, 180), exposurePct(400, 180), exposurePct("x", 180), exposurePct(30, 0)], [50, 100, 0, 16.7]);
  const po = html(Pose, { eyebrow: "", heading: "H", intro: "", max: 180, footnote: "", tone: "default", wines: [{ name: "Pinot gris", producer: "Clos", grape: "pinot gris", days: 21, glass: "8 €", bottle: "" }] });
  assert.ok(po.includes("1 vins placés") && po.includes("21</span> jours sur peaux") && po.includes("Verre 8 €") && !po.includes("Bouteille"), "pose: labelled strip, days, only given prices");

  assert.deepEqual([currentKo(2, 3), currentKo(0, 3), currentKo(4, 3), currentKo("x", 3)], [1, -1, -1, -1]);
  const ki = html(Kigo, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", current: 2, seasons: [{ ko: "Premières gelées", dates: "", course: "Céleri", note: "" }, { ko: "Pluie fine", dates: "28 oct.", course: "", note: "" }] });
  assert.equal((ki.match(/en ce moment/g) ?? []).length, 1, "kigo: one slip sealed");
  assert.ok(ki.indexOf("Pluie fine") < ki.indexOf("en ce moment"), "kigo: the seal is on the current slip");

  assert.deepEqual([fishOf("plat"), fishOf("requin"), fishOf(null)], ["plat", "long", "long"]);
  const cr2 = html(Criee, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", lots: [{ name: "Cabillaud", lot: "214", boat: "O.82", portion: "", price: "14 €", shape: "long", status: "" }, { name: "Grondin", lot: "", boat: "", portion: "", price: "12 €", shape: "rond", status: "Épuisé" }] });
  assert.ok(cr2.includes("épreuve 1 / 2 · lot 214 · O.82") && cr2.includes("line-through") && !cr2.includes(">12 €<") && (cr2.match(/viewBox="0 0 140 100"/g) ?? []).length === 1, "criee: numbered proofs, sold block left blank");

  const pa = html(Pastorale, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", products: [{ name: "Maquée", farm: "Ferme du Bati", breed: "Pie rouge", milking: "Traite de 6 h", price: "4,20 €", note: "" }] });
  assert.ok(pa.includes("Ferme du Bati, Pie rouge") && pa.includes("rounded-[50%]") && !pa.includes(" id=\""), "pastorale: farm and breed, oval vignette, no repeated svg ids");

  const af = html(Affiches, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", posters: [{ word: "Croque", object: "Croque", price: "6,50 €", ready: "3 min", train: "IC 7 h 42", image: "", imageAlt: "" }] });
  assert.ok(af.includes("3 min · IC 7 h 42") && af.includes("aspect-[3/4]") && !af.includes("<img"), "affiches: ready-for-train bar, poster without photo");

  assert.deepEqual([divisionOf("parti"), divisionOf("bande"), divisionOf(undefined)], ["parti", "plein", "plein"]);
  const ar = html(Armorial, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", cuvees: [{ name: "Les Terrasses", blazon: "Parti d'or et de gueules", division: "parti", plot: "", grape: "Solaris", vintage: "", price: "" }, { name: "Le Rempart", blazon: "", division: "ecartele", plot: "", grape: "", vintage: "", price: "" }] });
  assert.ok(ar.includes("Parti d&#x27;or et de gueules") && ar.includes("shield-roll-0") && ar.includes("shield-roll-1") && !ar.includes(">Parcelle<"), "armorial: blazon written, unique clip ids, only filled rows");

  for (const [C, cfg, key] of [[Etals, EtalsConfig, "stalls"], [Herbier, HerbierConfig, "grains"], [Advieh, AdviehConfig, "dishes"], [Quarts, QuartsConfig, "watches"], [Pose, PoseConfig, "wines"], [Kigo, KigoConfig, "seasons"], [Criee, CrieeConfig, "lots"], [Pastorale, PastoraleConfig, "products"], [Affiches, AffichesConfig, "posters"], [Armorial, ArmorialConfig, "cuvees"]] as const) {
    const empty = html(C as FunctionComponent<object>, { ...(cfg.defaultProps as object), [key]: [] });
    assert.ok(!/<ol|<ul/.test(empty), `${key}: empty -> nothing`);
    html(C as FunctionComponent<object>, cfg.defaultProps as object);
  }
  for (const b of ["Etals", "Herbier", "Advieh", "Quarts", "Pose", "Kigo", "Criee", "Pastorale", "Affiches", "Armorial"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  console.log("sites 46-55 ok");
}

// --- Sites 56-65: ten openings, footers, forms and signatures, no drawn objects (2026-11-29) ---
{
  const lines = [{ name: "04:00", price: "café" }, { name: "06:00", price: "pistolets" }];
  const one = (layout: ShowcaseHeroProps["layout"], extra: Partial<ShowcaseHeroProps> = {}) => html(ShowcaseHero, { ...hero, layout, board: lines, ...extra });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- loose props for variant sweeps
  const el = (C: FunctionComponent<any>, p: object) => renderToStaticMarkup(createElement(C, p));
  const NEW_HEROES = ["witness", "micro", "field", "scan", "concrete", "masthead", "utility", "flash", "stretch", "specimen"] as const;
  assert.ok(one("witness", { note: "Fig. 0 — 11 h 40" }).includes("Fig. 0 — 11 h 40") && one("witness").includes("<figcaption"), "witness: documentary caption bar");
  assert.ok(one("micro").includes("<table") && one("micro").includes("fig. a"), "micro: metadata table, figure label");
  assert.ok(one("field").includes("pt-24") && one("field").includes("bg-primary-foreground px-6"), "field: room for the overlay navbar, CTA readable on the straw field");
  assert.ok(one("scan", { note: "scan 600 dpi" }).includes("scan 600 dpi"), "scan: scan line caption");
  assert.ok(/font-size:3\.4rem/.test(one("concrete")) && /font-size:1\.1rem/.test(one("concrete")), "concrete: board words step down in size");
  assert.ok(one("masthead").includes("border-double") && one("masthead").includes("first-letter:float-left"), "masthead: double rule, drop cap");
  assert.ok(one("utility").includes("rounded-[var(--radius)] bg-card"), "utility: soft card");
  assert.ok(one("flash", { note: "25 11 '26 04:52" }).includes("bg-black/75"), "flash: date stamp on its own dark backing");
  assert.ok(one("stretch").includes("pt-24") && one("stretch").includes("clamp(4.5rem,min(21vw,30svh),17rem)"), "stretch: overlay room, name across the measure");
  assert.equal((one("specimen").match(/<h1/g) ?? []).length, 1, "specimen: the ladder repeats the name but keeps one h1");
  assert.ok(one("specimen").includes("aria-hidden") && one("specimen").includes(">48<"), "specimen: smaller sizes are decorative, corps labelled");
  for (const layout of NEW_HEROES) {
    const bare = html(ShowcaseHero, { ...hero, layout, images: [], board: [] });
    assert.ok(!bare.includes("<img") && bare.includes("<h1"), `${layout}: no photo -> heading only`);
    // 2026-11-29 rule: the concept is type, surfaces and photos — no inline SVG drawing in an opening.
    assert.ok((one(layout).match(/<svg/g) ?? []).length <= 1, `${layout}: no drawn object (the CTA arrow is the only icon)`);
  }
  const foot = (variant: string) => el(Footer, { variant, text: "T", email: "", brand: "B", address: "Rue 1", note: "N", facts: [{ label: "Lundi", value: "Fermé" }] });
  for (const v of ["credits", "nodes", "fields", "scanbed", "poem", "imprint", "shelf", "nightlog", "colossal", "ladder"]) assert.ok(!foot(v).includes("<svg"), `footer ${v}: no drawn ornament`);
  const form = (layout: string) => el(ContactForm, { layout, anchorId: "", heading: "H", intro: "I", highlights: [{ title: "Note", description: "D" }], showPhone: false, submitLabel: "Go", tone: "default" });
  for (const v of ["report", "metadata", "band", "darkbed", "verse", "column", "soft", "nightdesk", "oneword", "proof"]) {
    const f = form(v);
    assert.ok(f.includes(">Note<") && f.includes("<form") && !f.includes("<svg"), `form ${v}: notes, a form, no drawn ornament`);
  }

  assert.deepEqual(phPoints("0:6.2, 3:4.7, 7:3.9"), [{ day: 0, ph: 6.2 }, { day: 3, ph: 4.7 }, { day: 7, ph: 3.9 }]);
  assert.deepEqual(phPoints("7:3,9; 0:6"), [{ day: 0, ph: 6 }, { day: 7, ph: 3.9 }], "comma decimals, semicolons, sorted");
  assert.deepEqual(phPoints("x:1, 2:99, , 3"), [], "junk, out-of-range pH skipped");
  assert.deepEqual(phPoints(undefined), []);
  assert.deepEqual([dayShare(7, 14), dayShare(30, 14), dayShare(5, 0), dayShare("x", 10)], [50, 100, 0, 0]);
  const bo = html(Bocaux, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", jars: [{ code: "B-03", name: "Chou", brine: "2 %", started: "3.11", days: 7, target: 14, readings: "0:6.2, 7:3.9", note: "" }, { code: "B-04", name: "", brine: "", started: "", days: 0, target: 1, readings: "", note: "" }] });
  assert.ok(bo.includes("pH 6,2 → 3,9 en 7 j") && bo.includes("Jour 7 sur 14") && (bo.match(/<li[ >]/g) ?? []).length === 1, "bocaux: sparkline written out, progress labelled, nameless jar skipped");

  assert.deepEqual([fieldOf("griotte"), fieldOf("vert"), fieldOf(undefined)], ["griotte", "paille", "paille"]);
  assert.deepEqual([bandRem(0), bandRem(50), bandRem(500), bandRem("x")], [6, 12, 16, 6]);
  const fo = html(Foudres, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", casks: [{ number: "Foudre 3", beer: "Lambic", age: "34 mois", hl: 44, tapping: "", field: "creme" }] });
  assert.ok(fo.includes("bg-foreground text-background") && fo.includes("44 hl") && fo.includes("min-height:11.28rem") && !fo.includes("mise en perce"), "foudres: field colour, volume sets the band, only filled facts");

  assert.deepEqual([typNumber(0), typNumber(11)], ["Typ. 01", "Typ. 12"]);
  const ty = html(Typologie, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", specimens: [{ name: "Pleurote", latin: "Pleurotus ostreatus", substrate: "paille", fruiting: "", weight: "", image: "", imageAlt: "" }] });
  assert.ok(ty.includes("Typ. 01") && ty.includes(">Pleurotus ostreatus<") && !ty.includes(">pousse<"), "typologie: numbered, Latin name, filled caption rows only");

  assert.deepEqual([doseRem(50, 50), doseRem(25, 50), doseRem(0, 50), doseRem("x", 50), doseRem(10, 0)], [4, 2.5, 1, 1, 1]);
  const ds = html(Dosage, { eyebrow: "", heading: "H", intro: "", footnote: "", tone: "default", drinks: [{ name: "Escaut", glass: "", price: "13 €", note: "", parts: [{ word: "genièvre", ml: 50 }, { word: "amer", ml: 0 }] }] });
  assert.ok(ds.includes("font-size:4rem") && ds.includes("font-size:1rem") && ds.includes("un trait") && ds.includes("50 ml"), "dosage: word size follows the dose, dash written out");

  const ed = html(Edition, { eyebrow: "E", dateline: "N° 1", heading: "H", footnote: "", tone: "default", stories: [{ kicker: "Plat du jour", headline: "Stoofvlees", lede: "Joue de bœuf", price: "18 €", byline: "" }, { kicker: "", headline: "Potage", lede: "", price: "6 €", byline: "" }] });
  assert.ok(ed.includes("first-letter:float-left") && ed.includes("columns-2") && ed.includes(">Stoofvlees<"), "edition: lead story with drop cap, the rest in columns");

  assert.deepEqual(scaleOf(-16, -10), [-16, -10]);
  assert.deepEqual(scaleOf(-8, -18), [-18, -8], "inverted bounds -> default");
  assert.deepEqual([tempPct(-13, -16, -10), tempPct(-30, -16, -10), tempPct(0, -16, -10), tempPct("x", -16, -10)], [50, 0, 100, 0]);
  const dg = html(Degres, { eyebrow: "", heading: "H", intro: "", min: -16, max: -10, footnote: "", tone: "default", flavours: [{ name: "Pistache", base: "lait", temp: -11.5, sugar: "18 %", note: "", price: "3,60 €" }, { name: "Citron", base: "eau", temp: -15, sugar: "", note: "", price: "" }] });
  assert.ok(dg.indexOf(">Citron<") < dg.indexOf(">Pistache<") && dg.includes("Servi à −11,5 °C"), "degres: sorted cold to warm, temperature read out");

  assert.deepEqual([frameLabel(0), frameLabel(9)], ["01A", "10A"]);
  assert.deepEqual([pickedFrame(2, 8), pickedFrame(0, 8), pickedFrame(9, 8), pickedFrame("x", 8)], [1, -1, -1, -1]);
  const pe = html(Pellicule, { eyebrow: "", heading: "H", intro: "", roll: "Rouleau 47", pick: 1, footnote: "", tone: "default", frames: [{ time: "04:05", caption: "Caisses", image: "", imageAlt: "" }, { time: "", caption: "Balai", image: "", imageAlt: "" }] });
  assert.ok(pe.includes("01A") && pe.includes("02A") && (pe.match(/tirage/g) ?? []).length === 1 && pe.includes("outline-primary"), "pellicule: frame numbers, exactly one print pick");

  assert.equal(courseCount(2, 7), "03 / 07");
  const mo = html(Mots, { eyebrow: "", heading: "H", intro: "", price: "95 €", footnote: "", tone: "default", courses: [{ word: "Truite", dish: "Truite fumée", producer: "", wine: "" }, { word: "Coing", dish: "", producer: "", wine: "" }] });
  assert.ok(mo.includes(">Truite<") && mo.includes("01 / 02") && mo.includes("lg:order-2"), "mots: one word per course, counter, alternating rows");

  assert.deepEqual([corps(0), corps(6), corps(20)], [18, 72, 72]);
  assert.deepEqual([ruleOf(1), ruleOf(20), ruleOf(0), ruleOf("x")], [3, 30, 1, 1]);
  const ca = html(Calibres, { eyebrow: "", heading: "H", intro: "", price: "", footnote: "", tone: "default", gauges: [{ name: "Maoxi", meaning: "cheveu", mm: 1, bowl: "", note: "" }] });
  assert.ok(ca.includes("corps 18") && ca.includes("Épaisseur : 1 mm") && ca.includes("height:3px"), "calibres: specimen size, measured rule read out");

  assert.deepEqual([minutesOf("12:00"), minutesOf("12 h 10"), minutesOf("14h"), minutesOf("25:00"), minutesOf("midi"), minutesOf(undefined)], [720, 730, 840, NaN, NaN, NaN]);
  assert.deepEqual([gapOf("12:00", "12:20"), gapOf("12:20", "12:00"), gapOf("x", "12:00"), gapOf("08:00", "20:00")], [20, 0, 0, 240], "clepsydre: minutes between rows; junk and steps back = 0; capped");
  const cl = html(Clepsydre, { ...ClepsydreConfig.defaultProps, headingLevel: "h1", steps: [{ time: "12:00", name: "Dashi", measure: "60 °C", note: "" }, { time: "12:40", name: "Riz", measure: "", note: "" }], endTime: "16:40" } as never);
  assert.ok(cl.includes("<h1") && cl.includes("+40 min") && cl.includes("calc(var(--clep-px) * 40 + 1.25rem)") && cl.includes("calc(var(--clep-px) * 240 + 1.25rem)") && cl.includes("data-mark"), "clepsydre: rows at their minute, elapsed time printed, sunset row");

  for (const [C, cfg, key] of [[Fumage, FumageConfig, "steps"], [Bocaux, BocauxConfig, "jars"], [Foudres, FoudresConfig, "casks"], [Typologie, TypologieConfig, "specimens"], [Dosage, DosageConfig, "drinks"], [Edition, EditionConfig, "stories"], [Degres, DegresConfig, "flavours"], [Pellicule, PelliculeConfig, "frames"], [Mots, MotsConfig, "courses"], [Calibres, CalibresConfig, "gauges"], [Clepsydre, ClepsydreConfig, "steps"]] as const) {
    const empty = html(C as FunctionComponent<object>, { ...(cfg.defaultProps as object), [key]: [] });
    assert.ok(!/<ol|<ul|<article/.test(empty), `${key}: empty -> nothing`);
    html(C as FunctionComponent<object>, cfg.defaultProps as object);
  }
  for (const b of ["Fumage", "Bocaux", "Foudres", "Typologie", "Dosage", "Edition", "Degres", "Pellicule", "Mots", "Calibres", "Clepsydre"] as const) assert.ok(restaurant.includes(b), `${b} registered in Restaurant`);
  assert.equal(glue("Table de Durbuy"), "Table de\u00a0Durbuy");
  assert.equal(glue("Friture de la Senne"), "Friture de\u00a0la Senne", "a unit stays within 10 characters");
  assert.equal(glue("Pourquoi des pictogrammes"), "Pourquoi des pictogrammes", "over the cap: not tied");
  assert.equal(glue("Écrire à la rédaction", Infinity), "Écrire à\u00a0la\u00a0rédaction", "chained short words stay together");
  assert.equal(glue("Les bols"), "Les\u00a0bols");
  assert.equal(glue("Dakuan"), "Dakuan");
  assert.equal(glue("Rue des Chapeliers 18", Infinity), "Rue des\u00a0Chapeliers\u00a018", "street number stays with its street");
  const node = { inline: true };
  assert.equal(glue(node), node, "inline editor nodes untouched");
  assert.ok(html(ShowcaseHero, { ...hero, layout: "witness", heading: "Fumoir de l'Estacade" }).includes("Fumoir de\u00a0l&#x27;Estacade"), "hero headings glued");
  console.log("sites 56-65 ok");
}

// --- 2026-11-30 rework: Dossier, menus, forms, footers, openings ---
{
  const it = (p: object) => ({ name: "N", note: "", price: "", value: "", unit: "", group: "", image: "", imageAlt: "", ...p });
  assert.deepEqual(byGroup([it({ group: "a", name: "1" }), it({ group: "b" }), it({ group: "a", name: "2" })]).map(([k, v]) => [k, v.length]), [["a", 2], ["b", 1]], "first-seen group order");
  const all = [it({ value: "72" }), it({ value: "24" }), it({ value: "x" })];
  assert.deepEqual(all.map((x) => share(x.value, all)), [100, 33, 0], "bars: share of the longest, garbage = 0");
  assert.equal(share("5", []), 0);
  const layouts = (DossierConfig.fields!.layout as { options: { value: string }[] }).options.map((o) => o.value);
  for (const layout of layouts) {
    const full = html(Dossier, { layout: layout as never, eyebrow: "E", heading: "H", intro: "I", footnote: "F", tone: "default", items: [it({ name: "Sernik", price: "28 €", value: "48", unit: "h", group: "g1", image: "https://x/1.jpg", imageAlt: "Photo" }), it({ name: "Babka", group: "g2" })] });
    for (const s of ["Sernik", "Babka", "48", "F"]) assert.ok(full.includes(s), `${layout}: ${s}`);
    assert.ok(full.includes("https://x/1.jpg") && !/<svg/.test(full), `${layout}: real photo, no drawing`);
    assert.equal((full.match(/<h1/g) ?? []).length, 0);
    html(Dossier, { layout: layout as never, eyebrow: "", heading: "", intro: "", footnote: "", tone: "muted", items: [] });
  }
  // Menu: photo-less dishes are ruled rows, never empty cards; lead / gazette show at most two photos and every dish.
  const d = (name: string, image = "") => ({ section: "S", name, description: "", price: "9 €", allergens: "", pairing: "", image });
  const mixed = html(Menu, { eyebrow: "", heading: "", intro: "", layout: "cards", footnote: "", tone: "default", items: [d("A", "https://x/a.jpg"), d("B")] });
  assert.equal((mixed.match(/motion-card/g) ?? []).length, 1, "cards: one card, for the dish with a photo");
  assert.ok(mixed.includes("B"));
  for (const layout of ["lead", "gazette"]) {
    const out = html(Menu, { eyebrow: "", heading: "", intro: "", layout: layout as never, footnote: "", tone: "default", items: [d("A", "https://x/a.jpg"), d("B", "https://x/b.jpg"), d("C", "https://x/c.jpg"), d("D")] });
    assert.equal((out.match(/<img/g) ?? []).length, 2, `${layout}: two photos lead`);
    assert.equal((out.match(/9 €/g) ?? []).length, 4, `${layout}: every price`);
    html(Menu, { eyebrow: "", heading: "", intro: "", layout: layout as never, footnote: "", tone: "default", items: [d("A")] });
  }
  // New openings: name, main action, board values; no drawing beyond the CTA arrow.
  for (const layout of ["title", "facts", "band", "tower", "crown", "triple", "quarter", "gutter", "inlay", "trio", "skyline", "mirror", "stackline", "folio", "bandsplit", "ledgerside", "window", "clockline", "panelright", "block", "tray", "facade", "aside", "gaugeline", "sheetorder", "bigprice"]) {
    const out = html(ShowcaseHero, { layout: layout as never, badge: "B", heading: "Nom", subheading: "S", primaryLabel: "Réserver", primaryHref: "/contact", secondaryLabel: "", secondaryHref: "", images: [{ url: "https://x/1.jpg", alt: "a" }], board: [{ name: "Midi", price: "12 h" }], tone: "default" });
    assert.equal((out.match(/<h1/g) ?? []).length, 1, `${layout}: one h1`);
    assert.ok(out.includes("Réserver"), `${layout}: main action`);
    assert.ok((out.match(/<svg/g) ?? []).length <= 1, `${layout}: no drawing`);
    if (["title", "facts", "band"].includes(layout)) assert.ok(out.includes('data-header="plain"'), `${layout}: plain header`);
    html(ShowcaseHero, { layout: layout as never, badge: "", heading: "Nom", subheading: "", primaryLabel: "", primaryHref: "", secondaryLabel: "", secondaryHref: "", images: [], tone: "default" });
  }
  for (const layout of ["sentence", "ledger", "photo", "fieldrow", "inverse", "sidebar", "footnotes", "narrow", "halves", "message", "cells", "after", "spine", "three"])
    for (const n of [0, 1, 5]) {
      const out = html(ContactForm, { layout: layout as never, anchorId: "c", heading: "H", intro: "I", highlights: Array.from({ length: n }, (_, i) => ({ title: `note${i}`, description: "x" })), showPhone: true, submitLabel: "Envoyer", tone: "default" });
      assert.equal((out.match(/<label/g) ?? []).length, 5, `${layout}: 4 labelled fields + honeypot`);
      assert.equal((out.match(/note\d/g) ?? []).length, n, `${layout}: ${n} notes`);
      assert.ok(out.includes('id="c"') && !/<svg/.test(out), `${layout}: anchor, no drawing`);
    }
  for (const variant of ["hoursled", "addressled", "photoband", "oneline", "index2", "halfsplit", "stackrows", "corners", "spinefoot", "statement", "tablefoot", "lowright", "slashes", "letterfoot"]) {
    const out = html(Footer, { variant: variant as never, brand: "Marque", address: "Rue 1", note: "Phrase", facts: [{ label: "Lundi", value: "Fermé" }], text: "© 2026", email: "a@b.c" });
    for (const s of ["Marque", "Rue 1", "Phrase", "Lundi", "Fermé", "© 2026", "mailto:a@b.c"]) assert.ok(out.includes(s), `${variant}: ${s}`);
    assert.ok(!/<svg/.test(out), `${variant}: no drawing`);
  }
  console.log("rework 2026-11-30 ok");
}

// --- 2026-12-01: Convives, Additions ---
{
  const defaults = ConvivesConfig.defaultProps!;
  const live = html(Convives, { ...defaults, id: "c1" });
  assert.equal((live.match(/name="c1-size"/g) ?? []).length, defaults.parties.length, "convives: one radio group");
  assert.equal((live.match(/checked=""/g) ?? []).length, 1, "convives: one size picked on load");
  assert.ok(live.includes("Grande table") && !/<svg/.test(live));
  const edit = html(Convives, { ...defaults, puck: { isEditing: true } });
  assert.ok(!/<input|<label/.test(edit) && !/hidden basis-full/.test(edit), "convives: every answer open in the editor, nothing takes the caret");
  assert.ok(!html(Convives, { ...defaults, parties: [] }).includes("<fieldset"));

  const l = (p: Partial<Record<keyof Line, unknown>>) => ({ name: "N", price: 0, q1: 0, q2: 0, q3: 0, ...p }) as Line;
  assert.equal(billTotal([l({ price: 18, q1: 1 }), l({ price: 7.5, q1: 3 })], 0), 4050);
  assert.equal(billTotal([l({ price: 0.1, q2: 3 }), l({ price: 0.2, q2: 1 })], 1), 50, "cents: no float drift");
  assert.equal(billTotal([l({ price: -5, q1: 2 }), l({ price: "x", q1: 2 }), l({ price: 4, q1: -1 }), l({ price: 4, q1: undefined })], 0), 0, "junk counts for nothing");
  assert.deepEqual([euros(4000), euros(4050), euros(5)], ["40\u00a0€", "40,50\u00a0€", "0,05\u00a0€"]);
  const bill = AdditionsConfig.defaultProps!;
  const out = html(Additions, { ...bill, bills: [bill.bills[0], { label: "", people: 2 }, bill.bills[2]] });
  assert.ok(out.includes("26,50\u00a0€") && !out.includes("À deux"), "additions: an unnamed bill is hidden");
  assert.ok(out.includes(euros(billTotal(bill.lines, 2))) && out.includes("par personne"), "…and the third keeps its own quantities");
  assert.ok(!/<table|<dl/.test(html(Additions, { ...bill, lines: [] })));
  console.log("convives, additions ok");
}

// Per-button style tokens: no choice = the block's own classes, any known axis = standard classes.
{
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
  const partial = ctaClass({ size: "sm" }, "KEEP");
  assert.ok(/bg-primary/.test(partial) && /rounded-\[var\(--radius\)\]/.test(partial) && !partial.includes("KEEP"), "partial: other axes take the standard value");
  assert.equal(alignClass(undefined, "justify-center"), "justify-center");
  assert.equal(alignClass("end", "x"), "justify-end");
  assert.equal(alignClass("bogus" as never, "x"), "x");
  assert.equal(buttonField("Bouton").objectFields.look.label, "Apparence");
  assert.equal(alignField.label, "Alignement des boutons");
  assert.equal(alignField.options[0].value, "", "alignment can return to the block default");
  console.log("button tokens ok");
}

// --- Marégraphe de Roscoff: the day's tide curve (opening) and the week's tide table (signature), 2026-12-06 ---
{
  assert.deepEqual([tideHour("06:28"), tideHour("6h30"), tideHour("24:00"), tideHour("24:01"), tideHour("7:75"), tideHour("x"), tideHour(6)], [6 + 28 / 60, 6.5, 24, null, null, null, null]);
  const pts = tidePoints([{ time: "18:00", height: 8 }, { time: "nope", height: 3 }, { time: "06:00", height: 8 }, { time: "12:00", height: 1 }, { time: "13:00", height: Number.NaN }]);
  assert.deepEqual(pts.map((p) => p.h), [6, 12, 18], "junk skipped, sorted by hour");
  assert.equal(tideAt(pts, 6), 8);
  assert.equal(tideAt(pts, 12), 1);
  assert.ok(Math.abs(tideAt(pts, 9) - 4.5) < 1e-9, "cosine midpoint is the mean height");
  assert.ok(Math.abs(tideAt(pts, 0) - 1) < 1e-9 && Math.abs(tideAt(pts, 24) - 1) < 1e-9, "ends mirror the next half-cycle");
  assert.equal(scaleTop(pts), 8);
  assert.deepEqual(tidePath(pts.slice(0, 1)), { line: "", area: "" }, "one extreme: no curve");
  assert.equal(tidePath(pts).line.split("L").length, 241);
  const mg = (p: Partial<MaregrammeProps>) => html(Maregramme, { ...(MaregrammeConfig.defaultProps as MaregrammeProps), ...p });
  const day = mg({ ticker: [{ text: "Eau 12,1 °C" }] });
  assert.equal((day.match(/<h1/g) ?? []).length, 1);
  assert.ok(day.includes("data-mark") && day.includes("06:28") && day.includes("8,46 m") && day.includes("Pleine mer") && day.includes("Basse mer"), "maregramme: the curve prints every extreme it plots");
  assert.ok(day.includes("site-ticker") && (day.match(/Eau 12,1 °C/g) ?? []).length === 2 && day.includes('aria-hidden="true" class="site-ticker-copy'), "maregramme: ticker with a hidden second copy");
  assert.ok(!mg({ extremes: [] }).includes("<svg") && !mg({}).includes("site-ticker"), "maregramme: no extremes -> no curve, no ticker -> no ribbon");

  assert.deepEqual([coefPct(120), coefPct(20), coefPct(70), coefPct(78, 83), coefPct(200), coefPct("x"), coefPct()], [100, 0, 50, 63, 100, 0, 0]);
  const an = html(Annuaire, { ...(AnnuaireConfig.defaultProps as AnnuaireProps), days: [{ day: "Lundi 7", coef: 78, coef2: 83, high: "06:28 — 8,46 m", low: "", note: "" }, { day: "", coef: 50, coef2: 0, high: "", low: "", note: "" }] });
  assert.ok(an.includes("<table") && an.includes(">78 / 83<") && an.includes("width:63%") && (an.match(/<tr /g) ?? []).length === 2, "annuaire: a real table, both coefficients, bar to scale, nameless day skipped");
  assert.ok(an.includes('data-label="Basses mers"'), "annuaire: phone labels come from the column names");
  assert.ok(!html(Annuaire, { ...(AnnuaireConfig.defaultProps as AnnuaireProps), days: [] }).includes("<table"), "annuaire: empty -> no table");
  assert.ok(puckConfig.categories!.Hero.components!.includes("Maregramme") && restaurant.includes("Annuaire"), "Maregramme + Annuaire registered");
  console.log("maregraphe ok");
}
