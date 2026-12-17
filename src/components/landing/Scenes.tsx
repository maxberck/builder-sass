"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { canPin, Cover, onResize, useDissolve } from "./Dissolve";
import { clamp01, coverLeaving, flyInto, landed, leftCells, morphText, PASS, passAt, passUnits, planBounce, planDeposit, planFade, planHeap, planMorph, planShatter, heapFront, noise, sideWave, thinRows, typeText, type Pix, type Plan } from "./pixel";
import { scText, setSc, setType } from "./ScrambleText";

const CELL = 2; // CSS px per flying pixel, as the covers
const EMPTY: Pix = { n: 0, x: new Int16Array(0), y: new Int16Array(0), c: new Uint32Array(0) };

/* ---- Rasteriser: what a zone of the page looks like, as 2 px cells of its stage. ---- */

const clear = (c: string) => c === "transparent" || /[,/]\s*0\)$/.test(c);
// CORS copies of the page's photos (drawing the page's own <img> would taint the canvas), decoded ahead: a first
// drawImage of an undecoded photo decodes it synchronously and costs a dropped frame.
const cors = new Map<string, { im: HTMLImageElement; ready: boolean; wait: Promise<void> }>();
function corsCopy(src: string, onReady?: () => void) {
  let e = cors.get(src);
  if (!e) {
    const im = Object.assign(new Image(), { crossOrigin: "anonymous", src });
    const entry = { im, ready: false, wait: Promise.resolve() };
    entry.wait = im.decode().then(() => { entry.ready = true; }, () => {});
    cors.set(src, (e = entry));
  }
  if (!e.ready && onReady) e.wait.then(onReady);
  return e.ready ? e.im : null;
}

function paint(ctx: CanvasRenderingContext2D, el: Element, range: Range, onImage?: () => void) {
  // The aria-hidden scramble copies, the hover face of a button (clip-path hides it, the raster ignores clip-path),
  // and the content of a closed <details> (laid out with a box, but never shown).
  if (el.hasAttribute("data-fake") || el.closest(".wipe-fill, details:not([open]) > :not(summary)")) return;
  const s = getComputedStyle(el);
  if (s.display === "none" || s.visibility === "hidden") return;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return; // also skips sr-only copies
  if (!clear(s.backgroundColor)) {
    ctx.fillStyle = s.backgroundColor;
    ctx.beginPath();
    ctx.roundRect(r.left, r.top, r.width, r.height, parseFloat(s.borderTopLeftRadius) || 0);
    ctx.fill();
  }
  const side = (w: string, c: string, x: number, y: number, ww: number, hh: number) => {
    if (!parseFloat(w) || clear(c)) return;
    ctx.fillStyle = c;
    ctx.fillRect(x, y, ww, hh);
  };
  side(s.borderTopWidth, s.borderTopColor, r.left, r.top, r.width, parseFloat(s.borderTopWidth));
  side(s.borderBottomWidth, s.borderBottomColor, r.left, r.bottom - parseFloat(s.borderBottomWidth), r.width, parseFloat(s.borderBottomWidth));
  side(s.borderLeftWidth, s.borderLeftColor, r.left, r.top, parseFloat(s.borderLeftWidth), r.height);
  side(s.borderRightWidth, s.borderRightColor, r.right - parseFloat(s.borderRightWidth), r.top, parseFloat(s.borderRightWidth), r.height);
  if (el instanceof HTMLImageElement) {
    const im = corsCopy(el.currentSrc || el.src, onImage);
    if (im?.naturalWidth) {
      // object-fit: cover, centred
      const k = Math.max(r.width / im.naturalWidth, r.height / im.naturalHeight), sw = r.width / k, sh = r.height / k;
      ctx.save();
      clipTo(ctx, s.clipPath, r); // the bento photos' stairs, so the pixels build them with the rest
      ctx.filter = s.filter;
      ctx.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, r.left, r.top, r.width, r.height);
      ctx.restore();
    } else {
      ctx.fillStyle = "#7a7a7a";
      ctx.fillRect(r.left, r.top, r.width, r.height);
    }
    return;
  }
  let ready = false;
  for (const node of el.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || clear(s.color)) continue;
    const text = node.textContent ?? "";
    if (!text.trim()) continue;
    if (!ready) {
      ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      ctx.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
      ctx.fillStyle = s.color;
      ctx.textBaseline = "middle";
      ready = true;
    }
    for (const m of text.matchAll(/\S+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const b = range.getClientRects()[0];
      if (!b || b.bottom > r.bottom + 1) continue; // clamped lines
      ctx.fillText(s.textTransform === "uppercase" ? m[0].toUpperCase() : m[0], b.left, b.top + b.height / 2);
    }
  }
}

/** Clips `ctx` to a `polygon()` clip-path (px, %, calc(% ± px)) of box `r`; anything else is left unclipped. */
function clipTo(ctx: CanvasRenderingContext2D, clip: string, r: DOMRect) {
  const m = /^polygon\((.*)\)$/.exec(clip.trim());
  if (!m) return;
  const len = (v: string, size: number) => {
    const c = /calc\(\s*([\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/.exec(v);
    if (c) return (size * Number(c[1])) / 100 + (c[2] === "-" ? -1 : 1) * Number(c[3]);
    return v.endsWith("%") ? (size * parseFloat(v)) / 100 : parseFloat(v);
  };
  ctx.beginPath();
  for (const pt of m[1].split(",")) {
    const [x = "0", y = "0"] = pt.match(/calc\([^)]*\)|\S+/g) ?? [];
    ctx.lineTo(r.left + len(x, r.width), r.top + len(y, r.height));
  }
  ctx.closePath();
  ctx.clip();
}

/** Opaque 2 px cells of `roots` (backgrounds, borders, photos, text), in the grid of `stage`. Ignores opacity and transforms are kept. */
function rasterize(roots: Element[], stage: HTMLElement, onImage?: () => void, skip?: (el: Element) => boolean): Pix {
  const b = stage.getBoundingClientRect(), cols = Math.ceil(b.width / CELL), rows = Math.ceil(b.height / CELL);
  const ctx = Object.assign(document.createElement("canvas"), { width: cols, height: rows }).getContext("2d", { willReadFrequently: true });
  if (!ctx || !cols || !rows) return EMPTY;
  ctx.scale(1 / CELL, 1 / CELL);
  ctx.translate(-b.left, -b.top);
  const range = document.createRange();
  for (const root of roots) for (const el of [root, ...root.querySelectorAll("*")]) if (!skip?.(el)) paint(ctx, el, range, onImage);
  let d: Uint8ClampedArray;
  try {
    d = ctx.getImageData(0, 0, cols, rows).data;
  } catch {
    return EMPTY; // tainted by a photo without CORS
  }
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] >= 110) n++;
  const p: Pix = { n, x: new Int16Array(n), y: new Int16Array(n), c: new Uint32Array(n) };
  for (let i = 0, j = 0; i < cols * rows; i++) {
    if (d[i * 4 + 3] < 110) continue;
    p.x[j] = i % cols;
    p.y[j] = Math.floor(i / cols);
    p.c[j++] = ((255 << 24) | (d[i * 4 + 2] << 16) | (d[i * 4 + 1] << 8) | d[i * 4]) >>> 0;
  }
  return p;
}

/** A packed pixel close to the cobalt accent (#002eff): the bento's pixels that go on to write the method title. */
const isCobalt = (c: number) => ((c >>> 16) & 255) > 180 && (c & 255) < 80 && ((c >>> 8) & 255) < 110;

/** Any CSS colour (var() included, resolved at `el`) as a packed RGBA pixel. */
function packColor(el: HTMLElement, css: string) {
  const prev = el.style.color;
  el.style.color = css;
  const c = getComputedStyle(el).color;
  el.style.color = prev;
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!ctx) return 0;
  ctx.fillStyle = c;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

/* ---- Flight canvas: draws flights (pixel.ts) over the stage, one canvas pixel per cell. ---- */

function useFlight() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const g = useRef<{ ctx: CanvasRenderingContext2D; img: ImageData; px: Uint32Array; cols: number; rows: number; drawn: boolean } | null>(null);
  useEffect(() => {
    const cv = canvas.current, box = cv?.parentElement, ctx = cv?.getContext("2d");
    if (!cv || !box || !ctx) return;
    const fit = () => {
      const cols = Math.ceil(box.offsetWidth / CELL), rows = Math.ceil(box.offsetHeight / CELL);
      if (!cols || !rows) return;
      cv.width = cols;
      cv.height = rows;
      cv.style.width = `${cols * CELL}px`;
      cv.style.height = `${rows * CELL}px`;
      const img = ctx.createImageData(cols, rows);
      g.current = { ctx, img, px: new Uint32Array(img.data.buffer), cols, rows, drawn: false };
    };
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  /** Draws every flight not landed yet (t < 1; at 0 its pixels wait where they start); clears once when none is. */
  const draw = (jobs: [Plan | null, number][]) => {
    const s = g.current;
    if (!s) return;
    const on = jobs.filter((j): j is [Plan, number] => !!j[0] && j[1] >= 0 && j[1] < 1);
    if (!on.length && !s.drawn) return;
    s.px.fill(0);
    for (const [p, t] of on) flyInto(p, t, s.px, s.cols, s.rows);
    s.ctx.putImageData(s.img, 0, 0);
    s.drawn = on.length > 0;
  };
  const size = () => [g.current?.cols ?? 0, g.current?.rows ?? 0] as const;
  return { canvas, draw, size };
}

/* ---- Pinned scenes ---- */

const idle = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 30));

/**
 * Flight plans of a scene, built on demand and cached; built ahead in idle time once the scene is near (after the
 * web fonts load, so text pixels match), rebuilt when a photo arrives or the screen changes size.
 */
function usePlans(ref: RefObject<HTMLElement | null>, keys: () => string[], build: (key: string, onImage: () => void) => Plan | null) {
  const cache = useRef(new Map<string, Plan>()); // only real plans: a null (stage not sized yet) is retried
  const cb = useRef({ keys, build });
  useEffect(() => { cb.current = { keys, build }; });
  const warm = useRef(() => {});
  const gen = useRef(0); // bumped on reload: callbacks queued before it are stale
  const reload = () => { gen.current++; cache.current.clear(); warm.current(); };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true, near = false;
    warm.current = () => {
      if (!near || !el.hasAttribute("data-live")) return;
      const g = gen.current;
      for (const key of cb.current.keys())
        idle(() => {
          if (!alive || g !== gen.current || cache.current.has(key) || !el.hasAttribute("data-live")) return;
          const p = cb.current.build(key, reload);
          if (p) cache.current.set(key, p);
        });
    };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; warm.current(); }, { rootMargin: "100% 0px" });
    document.fonts.ready.then(() => {
      if (!alive) return;
      cache.current.clear();
      io.observe(el);
    });
    return () => { alive = false; io.disconnect(); };
  }, [ref]);
  const get = (key: string) => {
    let p = cache.current.get(key) ?? null;
    if (!p && (p = cb.current.build(key, reload))) cache.current.set(key, p);
    return p;
  };
  return { get, reload };
}

const setStyle = (el: HTMLElement | null | undefined, key: "opacity" | "transform" | "clipPath", v: string) => {
  if (el && el.style[key] !== v) el.style[key] = v;
};
const all = (root: Element | null | undefined, sel: string) => [...(root?.querySelectorAll<HTMLElement>(sel) ?? [])];
const SCENES = ["produit", "exemples", "methode", "questions", "contact"] as const;

/** Every zone the timeline drives, found once by its data attribute (markup in page.tsx). Null if one is missing. */
function find(root: HTMLElement) {
  const sc = SCENES.map((k) => root.querySelector<HTMLElement>(`[data-scene="${k}"]`));
  if (sc.some((s) => !s)) return null;
  const [pr, ex, me, qu, co] = sc as HTMLElement[];
  const body = (s: HTMLElement) => s.querySelector<HTMLElement>("[data-body]");
  return {
    scenes: sc as HTMLElement[],
    head: pr.querySelector<HTMLElement>("[data-head]"), list: pr.querySelector<HTMLElement>("[data-list]"), panels: all(pr, "[data-panel]"),
    ex: body(ex), exCards: all(ex, "[data-cards] > li"), exTyped: all(ex, "[data-sc]"),
    me: body(me), meCards: all(me, "[data-cards] > li"),
    qu: body(qu), quSc: all(qu, "[data-sc]"),
    pieces: all(co, "[data-piece]"),
  };
}
type Parts = NonNullable<ReturnType<typeof find>>;

/**
 * Scroll units of the stage (× 70 svh), from the counts of panels, bento cards, method cards, question lines and
 * contact pieces. `place` = where each scene is all in place (anchors, the rail); `built`..`out` = where it holds
 * (focus inside a scene outside that window jumps to `place`).
 */
function timeline(p: Parts) {
  // #produit blows up (BURST), then the bento deposits card after card from those pixels.
  const E0 = passUnits(p.panels.length) - PASS.exit, EX = E0 + BURST, EB = EX + Math.max((p.exCards.length - 1) * CARD.ex[0] + CARD.ex[1], 0.6), EO = EB + 0.6;
  // Legs between scenes end exactly where the next scene shows: the bento fades but for its blue (FADE), the method
  // cards blow up then draw the questions (OUT).
  const M0 = EO + FADE, MB = M0 + 0.05 + (p.meCards.length - 1) * CARD.me[0] + CARD.me[1], MO = MB + 0.6;
  const Q0 = MO + OUT, QB = Q0 + (p.quSc.length - 1) * 0.12 + 0.4, QO = QB + 0.6;
  // Black wave down to the last 5 % of white (QW), that white bursts, bounces off the walls and builds the contact.
  const QW = QO + WAVE, C0 = QW, CB = C0 + BUILD, END = CB + 0.5;
  const firstHold = PASS.lead + PASS.hold / 2;
  return {
    E0, EX, EO, M0, MO, Q0, QO, QW, C0, END,
    place: [firstHold, (EB + EO) / 2, (MB + MO) / 2, (QB + QO) / 2, END],
    window: [[PASS.lead, E0], [EB, EO], [MB, MO], [QB, QO], [CB, END]] as [number, number][],
  };
}

const UNIT = 70; // svh of scroll per timeline unit
// Units (user feedback 2026-12-17: every leg 2-3× faster): method → questions leg, bento fade, black side wave,
// #produit blowing up, the contact's bounce and build.
const OUT = 0.6, FADE = 0.4, WAVE = 0.9, BURST = 0.18, BUILD = 0.5;
// Cards arriving one after the other: [stagger, length] in units (bento deposit, method heap).
// The bento: short, and every card built in the same span, all done at once (a later card's pixels crossing a card
// already shown read as that card still being made; user feedback 2026-12-17).
const CARD = { ex: [0, 0.3], me: [0.2, 0.4] } as const;
const CLONES = 2.25; // #produit's shatter grows to this many times its own pixels on the walls (user: ×2–2.5)
const LEFT = 0.05; // share of white the black wave leaves before it bursts
// Contact piece k (heading, text, buttons, address) is built, its boxes shown for real, at BUILT(k) of the build; its
// pixels land over the 0.2 before. Close behind one another: the buttons come with the text, not at the end.
const BUILT = (k: number) => 0.55 + 0.08 * k;

/** Zones as one. */
function concat(zs: Pix[]): Pix {
  const n = zs.reduce((s, z) => s + z.n, 0), out: Pix = { n, x: new Int16Array(n), y: new Int16Array(n), c: new Uint32Array(n) };
  let i = 0;
  for (const z of zs) { out.x.set(z.x, i); out.y.set(z.y, i); out.c.set(z.c, i); i += z.n; }
  return out;
}

/** A contact piece's boxes, fills and borders hidden while its pixels build them (its letters show, above the flight). */
function hideBoxes(piece: HTMLElement, on: boolean) {
  if (piece.hasAttribute("data-building") === on) return;
  piece.toggleAttribute("data-building", on);
  for (const el of [piece, ...piece.querySelectorAll<HTMLElement>("*")])
    for (const k of ["background-color", "border-color"]) if (on) el.style.setProperty(k, "transparent", "important"); else el.style.removeProperty(k);
}

/**
 * The one pinned screen from #produit to the contact. The page never scrolls in between and no background ever
 * moves: each scene (its own <section>, always in the DOM) is shown in place, and every change of scene is made by
 * 2 px pixels on one stack of canvases.
 * - #produit arrives under the cobalt of the dive (Journey): the stage overlaps the journey's last screen (negative
 *   margin) so it pins the moment the flood is complete; between its panels the texts search their letters and the
 *   diagram flies over (passAt).
 * - → #exemples: #produit blows up, text included (planExplode), then those pixels deposit the bento card after card
 *   (planDeposit; edge pixels where they run short) while the heading and the intro type themselves above the flights.
 * - → #methode: the bento blows up, then its pixels build the method title while the plain paper comes in; each card
 *   then arrives from the right as a heap of its own pixels that spreads into shape (planHeap)
 *   under them; the real tile takes over at the same place, the heading searches its letters and the cards come in
 *   from the right in 6 px steps.
 * - → #questions: the cards blow up, then draw the rules and « + » of the questions while white covers the screen;
 *   heading and questions, centred, search their letters line after line.
 * - → contact: black closes in from both sides (sideWave) down to the last 5 % of white, which bursts all over the
 *   black (planBurst); that one cloud builds the whole contact at once, then its texts search their letters. Only
 *   then the stage lets go and the page scrolls on to the footer.
 * Frames run once per animation frame; every flight is planned ahead in idle time (usePlans), never in a frame.
 * Reduced motion, a short screen or a scene taller than the screen: the sections in plain flow, all visible.
 */
export function Stage({ from, field, page, ink, children }: { from: string; field: string; page: string; ink: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const parts = useRef<Parts | null>(null);
  const cobalt = useDissolve(from), paper = useDissolve(field, 0.45), white = useDissolve(page, 0.45), black = useDissolve(ink, 0, sideWave), flight = useFlight();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const P = () => (parts.current ??= ref.current && find(ref.current));
  const T = () => { const p = P(); return p && timeline(p); };

  // Rasters and plans shared by several plans (the cards: deposit and scatter; an explosion: the flights after it).
  const rasters = useRef(new Map<string, unknown>());
  const once = <T,>(key: string, make: () => T) => {
    if (!rasters.current.has(key)) rasters.current.set(key, make());
    return rasters.current.get(key) as T;
  };
  const keys = () => {
    const p = P();
    if (!p) return [];
    return [...p.panels.slice(1).map((_, k) => `m${k + 1}`), "xp", ...p.exCards.map((_, j) => `d${j}`), "xe", ...p.meCards.map((_, j) => `mc${j}`), "xm", "cc"];
  };
  const plans = usePlans(ref, keys, (key, onImage) => {
    const st = screen.current, p = P(), [cols, rows] = flight.size();
    if (!st || !p || !cols) return null;
    const reload = () => { rasters.current.clear(); onImage(); };
    const at = (els: Element[], skip?: (el: Element) => boolean) => rasterize(els, st, reload, skip);
    const card = (li: HTMLElement) => once(`card${p.exCards.indexOf(li)}:${p.meCards.indexOf(li)}`, () => at([li]));
    const produit = () => {
      const last = p.panels.at(-1), zones = [p.head, last?.querySelector("article > div"), last?.querySelector("[data-fly]")];
      return zones.every(Boolean) ? zones.map((z) => at([z!])) : [];
    };
    const j = Number(key.slice(1));
    if (/^m\d/.test(key)) {
      const a = p.panels[j - 1]?.querySelector("[data-fly]"), b = p.panels[j]?.querySelector("[data-fly]");
      return a && b ? planMorph(at([a]), at([b])) : null;
    }
    // #produit shatters (title, text, panel, diagram), its pixels multiplying on the walls up to CLONES times their
    // number (never the cards' real count: too many pixels made at once); each card then takes its share of that
    // cloud and lands it on as many of its cells, spread over the card (no pixel used twice, none from nowhere).
    const shatter = () => once("xp", () => {
      const zones = produit(), own = zones.reduce((s, z) => s + z.n, 0), need = p.exCards.reduce((s, li) => s + card(li).n, 0);
      return planShatter(zones, Math.min(need, Math.round(own * CLONES)), cols, rows, 0);
    });
    if (key === "xp") return shatter();
    if (key[0] === "d") {
      const pool = once("xp-pool", () => {
        const src = landed(shatter());
        return { src, idx: Int32Array.from({ length: src.n }, (_, i) => i).sort((a, b) => noise(a, 7) - noise(b, 7)) };
      });
      // Shares in proportion to each card's cells.
      const sizes = p.exCards.map((li) => card(li).n), total = sizes.reduce((a, b) => a + b, 0) || 1, want = card(p.exCards[j]);
      const off = Math.round((sizes.slice(0, j).reduce((a, b) => a + b, 0) / total) * pool.src.n), end = Math.round((sizes.slice(0, j + 1).reduce((a, b) => a + b, 0) / total) * pool.src.n);
      const idx = pool.idx.subarray(off, end);
      if (!idx.length) return null;
      const slice: Pix = { n: idx.length, x: Int16Array.from(idx, (i) => pool.src.x[i]), y: Int16Array.from(idx, (i) => pool.src.y[i]), c: Uint32Array.from(idx, (i) => pool.src.c[i]) };
      // A random spread of the card's cells (a regular stride drew diagonal stripes across it).
      const m = Math.min(slice.n, want.n), at = Int32Array.from({ length: want.n }, (_, i) => i).sort((a, b) => noise(a, 31 + j) - noise(b, 31 + j)).subarray(0, m);
      const cells: Pix = { n: m, x: Int16Array.from(at, (i) => want.x[i]), y: Int16Array.from(at, (i) => want.y[i]), c: Uint32Array.from(at, (i) => want.c[i]) };
      return planDeposit(slice, cells, cols, rows, j);
    }
    // The bento depixelises where it stands but for its cobalt, which flies to write the method title; each card then
    // comes in from the right as a heap.
    if (key === "xe") {
      const h = p.me?.querySelector("h2");
      return !h || !p.ex ? null : planFade(at([p.ex]), at([h]), isCobalt, 7);
    }
    if (key.startsWith("mc")) {
      const li = p.meCards[Number(key.slice(2))];
      return li ? planHeap(card(li), cols, rows, Number(key.slice(2))) : null;
    }
    // The whole method (title, cards, all their pixels) bursts all over the screen in one flight that never stops:
    // bouncing off the walls, pulled onto the rules and « + » of the questions, which grow left to right (text left
    // out: it searches its letters after); the spares land on a cell already taken and vanish there.
    if (key === "xm") {
      const rules = thinRows(p.qu ? at([p.qu], (el) => !!el.closest("[data-sc]")) : EMPTY);
      return p.me ? planBounce(at([p.me]), rules, cols, rows, 8, (d) => 0.5 + 0.45 * (rules.x[d] / cols)) : null;
    }
    // The white the black side wave leaves, under pressure: it bursts, bounces off the walls, and builds the contact,
    // piece after piece close behind one another (BUILT), its buttons with its text.
    if (key === "cc") {
      const under = new Uint32Array(cols * rows).fill(packColor(st, page)), q = p.qu ? at([p.qu]) : null;
      for (let i = 0; q && i < q.n; i++) under[q.y[i] * cols + q.x[i]] = q.c[i];
      const was = p.pieces.map((el) => el.hasAttribute("data-building"));
      p.pieces.forEach((el) => hideBoxes(el, false)); // the boxes as they rest, even when built mid-build
      const zones = p.pieces.map((el) => at([el], (e) => !!e.closest("[data-sc]")));
      p.pieces.forEach((el, k) => hideBoxes(el, was[k]));
      const dst = concat(zones), of = new Uint8Array(dst.n);
      for (let k = 0, i = 0; k < zones.length; i += zones[k++].n) of.fill(k, i, i + zones[k].n);
      const order = sideWave(cols, rows);
      return planBounce(leftCells(order, cols, coverLeaving(order, LEFT), under), dst, cols, rows, 9, (d) => BUILT(of[d]) - 0.2 + 0.2 * noise(d, 98));
    }
    return null;
  });
  // Cover level of the black wave when it stops on the last 5 % of white (same grid as the burst cells).
  const waveStop = () => {
    const [cols, rows] = flight.size();
    return cols ? once(`stop${cols}x${rows}`, () => coverLeaving(sideWave(cols, rows), LEFT)) : 0.95;
  };

  const reset = () => {
    const p = P();
    rasters.current.clear();
    plans.reload();
    [cobalt, paper, white, black].forEach((c) => c.paint(0));
    flight.draw([]);
    if (!p) return;
    p.scenes.forEach((s) => s.removeAttribute("data-on"));
    p.pieces.forEach((el) => hideBoxes(el, false));
    ref.current?.removeAttribute("data-pinned");
    p.panels.forEach((li) => li.removeAttribute("data-on"));
    [p.head, p.list, p.ex, p.me, p.qu, ...p.exCards, ...p.meCards, ...p.pieces, ...p.panels.map((li) => li.querySelector<HTMLElement>("[data-fly]"))].forEach((el) => {
      setStyle(el, "opacity", "");
      setStyle(el, "transform", "");
      setStyle(el, "clipPath", "");
    });
    ref.current?.querySelectorAll("[data-sc]").forEach((el) => setSc(el, null));
    // Where each scene is in place, for the rail (ScrollRail reads data-at) and the anchors.
    const t = T(), live = ref.current?.hasAttribute("data-live");
    p.scenes.forEach((s, i) => (live && t ? s.setAttribute("data-at", String(Math.round(scrollAt(t.place[i] / t.END)))) : s.removeAttribute("data-at")));
  };

  /** Page scroll at stage progress p. */
  const scrollAt = (p: number) => {
    const el = ref.current;
    if (!el) return 0;
    return el.getBoundingClientRect().top + scrollY + p * (el.offsetHeight - innerHeight);
  };

  const frame = (pr: number) => {
    const p = P(), t = T();
    if (!p || !t) return;
    // pr 0: the stage is not pinned yet and overlaps the end of the journey (negative margin): it shows nothing.
    const x = pr * t.END, cur = pr <= 0 ? -1 : x < t.E0 ? 0 : x < t.M0 ? 1 : x < t.Q0 ? 2 : x < t.C0 ? 3 : 4;
    // Pinned: the screen gets the page white, so what the covers clear shows the scene, never the journey behind.
    if (ref.current && ref.current.hasAttribute("data-pinned") !== cur >= 0) ref.current.toggleAttribute("data-pinned", cur >= 0);
    p.scenes.forEach((s, i) => { if (s.hasAttribute("data-on") !== (i === cur)) s.toggleAttribute("data-on", i === cur); });
    const jobs: [Plan | null, number][] = [];
    // A leg between two scenes: blow up first, then the second flight from where the blast landed.

    // #produit: the v5 pass, without its exit.
    const s = passAt(Math.min(x, t.E0 - 1e-6), p.panels.length);
    if (cur === 0) {
      p.panels.forEach((li, i) => {
        if (li.hasAttribute("data-on") !== (i === s.k)) li.toggleAttribute("data-on", i === s.k);
        setStyle(li.querySelector<HTMLElement>("[data-fly]"), "opacity", s.phase === "move" && i === s.k ? "0" : "");
      });
      const texts = (k: number) => all(p.panels[k], "[data-sc]"), tk = texts(s.k);
      if (s.phase === "lead") {
        const u = clamp01((s.t - 0.2) / 0.8);
        tk.forEach((el) => setSc(el, u >= 1 ? null : morphText("", scText(el), u)));
      } else if (s.phase === "move") {
        const prev = texts(s.k - 1);
        tk.forEach((el, i) => setSc(el, morphText(prev[i] ? scText(prev[i]) : "", scText(el), s.t)));
      } else tk.forEach((el) => setSc(el, null));
      if (s.phase === "move") jobs.push([plans.get(`m${s.k}`), s.t]);
    }
    cobalt.paint(cur === 0 && s.phase === "lead" ? 1 - clamp01(s.t / 0.22) : 0); // ~10 svh: it starts the frame the burst covers the screen

    // #exemples: #produit blows up (text included), then its pixels deposit the bento card after card while the texts
    // type themselves above the flights; then the bento blows up and lands on the specks of the method paper.
    const ex = cur === 1 ? clamp01((x - t.EO) / FADE) : 0;
    if (cur === 1) {
      const xb = clamp01((x - t.E0) / BURST);
      // The texts type themselves with the cards (they used to lead them by a long way), over the same span.
      // No caret before its text starts (it showed through the blast); then typed over the cards' span.
      p.exTyped.forEach((el, i) => {
        const u = (x - t.EX - 0.05 - i * 0.1) / (i ? 0.45 : 0.3);
        if (u >= 1) setSc(el, null);
        else {
          // The caret comes with the first letter, never ahead of the text.
          const typed = typeText(scText(el), u);
          if (typed) setType(el, typed);
          else setSc(el, "");
        }
      });
      // Every card's pixels set off at once and land together.
      p.exCards.forEach((c, j) => {
        const u = (x - t.EX) / (CARD.ex[1] + j * CARD.ex[0]);
        // The real card fades in under its last landing pixels (they cover part of its cells only).
        setStyle(c, "opacity", u >= 1 ? "" : u <= 0.6 ? "0" : ((u - 0.6) / 0.4).toFixed(3));
        if (xb >= 1 && u < 1 && !ex) jobs.push([plans.get(`d${j}`), clamp01(u)]);
      });
      if (xb < 1) jobs.push([plans.get("xp"), xb]);
      setStyle(p.ex, "opacity", ex > 0 ? "0" : "");
      if (ex > 0) jobs.push([plans.get("xe"), ex]);
    }
    // Method paper (#fff → #f5f5f5, plain): comes in under the pixels building the title, full before they land.
    paper.fade(cur === 1 ? clamp01(ex / 0.8) : 0);

    // #methode: the title stands as its pixels built it; each card comes in from the right as a heap of pixels and shows
    // for real once they have landed; then they blow up and draw the rules of the questions while white covers the screen.
    const mx = cur === 2 ? clamp01((x - t.MO) / OUT) : 0;
    if (cur === 2) {
      // Each card shows for real behind its landing pixels, from its left edge as they land (heapFront): crisp as it builds.
      p.meCards.forEach((li, j) => {
        const v = (x - t.M0 - 0.05 - j * CARD.me[0]) / CARD.me[1];
        setStyle(li, "opacity", v > 0 ? "" : "0");
        setStyle(li, "clipPath", v > 0 && v < 1 ? `inset(-1px ${((1 - heapFront(v)) * 100).toFixed(2)}% -1px -1px)` : "");
        if (v < 1 && !mx) jobs.push([plans.get(`mc${j}`), clamp01(v)]);
      });
      setStyle(p.me, "opacity", mx > 0 ? "0" : "");
      if (mx > 0) jobs.push([plans.get("xm"), mx]);
    }
    white.fade(cur === 2 ? clamp01((mx - 0.15) / 0.65) : 0);

    // #questions: centred, line after line; then black closes in from both sides down to the last 5 % of white,
    // which bursts all over the black.
    if (cur === 3) {
      p.quSc.forEach((el, i) => {
        const u = clamp01((x - t.Q0 - i * 0.12) / 0.4);
        setSc(el, u >= 1 ? null : morphText("", scText(el), u));
      });
    }
    black.paint(cur === 3 ? clamp01((x - t.QO) / WAVE) * waveStop() : 0);

    // Contact: built from that one cloud while its letters write themselves (searching for the right one) above the
    // pixels; each piece's boxes show for real once its pixels have landed on them (BUILT).
    const u = (x - t.C0) / BUILD;
    p.pieces.forEach((el, k) => hideBoxes(el, cur === 4 && u < BUILT(k)));
    if (cur === 4) {
      const v = clamp01((u - 0.1) / 0.9);
      p.pieces.forEach((el) => all(el, "[data-sc]").forEach((sc) => setSc(sc, v >= 1 ? null : morphText("", scText(sc), v))));
      if (u < 1) jobs.push([plans.get("cc"), clamp01(u)]);
    }
    flight.draw(jobs);
  };

  const fits = () => {
    const p = P();
    return !!p && p.scenes.every((s) => s.scrollHeight <= s.clientHeight + 1) && [p.ex, p.me, p.qu].every((b) => !b || b.scrollHeight <= b.clientHeight + 1);
  };
  const live = () => !!ref.current?.hasAttribute("data-live");
  const units = () => T()?.END ?? 1;

  // Pinning: the stage gets END × 70 svh of scroll; one frame per animation frame at most.
  const cb = useRef({ frame, reset, fits, units });
  useEffect(() => { cb.current = { frame, reset, fits, units }; });
  const raf = useRef(0);
  const kick = () => {
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      if (live()) cb.current.frame(scrollYProgress.get());
    });
  };
  useMotionValueEvent(scrollYProgress, "change", kick);

  /** Jumps to the moment scene `i` is in place and draws it now (no frame in between with it hidden). */
  const go = (i: number) => {
    const t = T();
    if (!t) return;
    const pr = t.place[i] / t.END;
    scrollTo({ top: scrollAt(pr), behavior: "instant" });
    cb.current.frame(pr);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      parts.current = null;
      el.toggleAttribute("data-live", canPin() && !!P());
      if (live() && !cb.current.fits()) el.removeAttribute("data-live");
      el.style.height = live() ? `${cb.current.units() * UNIT + 100}svh` : "";
      cb.current.reset();
      if (live()) kick();
    };
    const sceneOf = (target: Element | null) => (target ? P()?.scenes.findIndex((s) => s.contains(target)) ?? -1 : -1);
    // In-page anchors to a scene (header, rail, footer, hero) land on the moment it is in place.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      const id = a && decodeURIComponent(a.getAttribute("href")!.slice(1));
      const i = id ? sceneOf(document.getElementById(id)) : -1;
      if (!live() || i < 0 || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      go(i);
    };
    const onHash = () => {
      const i = live() ? sceneOf(document.getElementById(decodeURIComponent(location.hash.slice(1)))) : -1;
      if (i >= 0) go(i);
    };
    // Keyboard focus inside a scene that is not in place (hidden, flying or covered): jump to it.
    const onFocus = (e: FocusEvent) => {
      const i = sceneOf(e.target as Element), t = T();
      if (!live() || i < 0 || !t) return;
      const x = scrollYProgress.get() * t.END, [a, b] = t.window[i];
      if (x < a || x > b) go(i);
    };
    sync();
    onHash();
    const stopResize = onResize(sync);
    addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    el.addEventListener("focusin", onFocus);
    return () => {
      stopResize();
      removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
      el.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
    // The handlers read refs and cb only; scrollYProgress is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className="stage group/st relative data-live:-mt-[100svh]" style={{ "--stage-page": page } as React.CSSProperties}>
      <div ref={screen} className="stage-screen relative">
        {children}
        {[cobalt, paper, white, black, flight].map((c, i) => <Cover key={i} canvas={c.canvas} className="hidden group-data-live/st:block" />)}
      </div>
    </div>
  );
}
