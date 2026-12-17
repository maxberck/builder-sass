// Pure pixel helpers shared by the landing canvases (Intro, Dissolve, CharRain). No DOM: tested in pixel.test.ts.

// 4×4 Bayer matrix, as thresholds in (0, 1).
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** Ordered dither: is a cell of luminance `lum` (0..1) lit at grid position (x, y)? */
export function lit(lum: number, x: number, y: number) {
  return lum > BAYER4[(y & 3) * 4 + (x & 3)];
}

/** Deterministic hash noise in [0, 1): the same cell always gets the same value, so redraws never flicker. */
export function noise(x: number, y: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Staircase order of a cell in a grid `rows` high: whole `block`×`block` blocks go together, top rows first, jittered per block. In [0, 1). */
export function stair(col: number, row: number, rows: number, block = 3) {
  const bc = Math.floor(col / block), br = Math.floor(row / block), n = Math.max(1, Math.ceil(rows / block));
  return Math.min(0.999, (br / n) * 0.7 + noise(bc, br) * 0.3);
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Intro timeline: phase names and durations in seconds at speed 1 (≈4.7 s). */
export const INTRO_PHASES = [
  ["hands", 1.2],
  ["zoom", 1.0],
  ["eye", 0.9],
  ["fill", 0.6],
  ["reveal", 1.0],
] as const;
export type IntroPhase = (typeof INTRO_PHASES)[number][0] | "done";
export const INTRO_LENGTH = INTRO_PHASES.reduce((s, [, d]) => s + d, 0);

/** Phase and its local progress (0..1) at time `t` seconds; `speed` < 1 shortens the whole intro (mobile). */
export function phaseAt(t: number, speed = 1): { phase: IntroPhase; p: number } {
  let start = 0;
  for (const [phase, d] of INTRO_PHASES) {
    const len = d * speed;
    if (t < start + len) return { phase, p: clamp01((t - start) / len) };
    start += len;
  }
  return { phase: "done", p: 1 };
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_";

/**
 * Text `a` turning into text `b` at progress `t` (0..1), driven by scroll: letters settle left to right, each one
 * spinning through random glyphs for a while before it lands on the right one (or vanishes when `b` is shorter).
 * Spaces shared by both stay put. The glyph changes with `t`, so scrolling back plays it backwards.
 */
export function morphText(a: string, b: string, t: number) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const n = Math.max(a.length, b.length), frame = Math.floor(t * 90);
  let out = "";
  for (let i = 0; i < n; i++) {
    const to = b[i] ?? "", from = a[i] ?? "";
    const land = 0.25 + 0.7 * (i / n) + noise(i, 3) * 0.05; // when this letter reaches `to`
    if (t >= land) out += to;
    else if (t < land - 0.3) out += from;
    else if (to === " " && (from === " " || from === "")) out += " ";
    else {
      const g = GLYPHS[Math.floor(noise(i, frame) * GLYPHS.length)], c = to || from;
      out += c !== c.toUpperCase() ? g.toLowerCase() : g; // lowercase for lowercase: the frame keeps the text's width
    }
  }
  return out.replace(/\s+$/, "");
}

/**
 * The first characters of `text` typed by progress `t` (0..1), driven by scroll (back up erases): keystrokes of
 * uneven length, a longer pause after a space and after punctuation, as someone typing.
 */
export function typeText(text: string, t: number) {
  if (t <= 0) return "";
  if (t >= 1) return text;
  const w = [...text].map((_, i) => 1 + noise(i, 5) * 0.8 + (/[,.:;!?]/.test(text[i - 1] ?? "") ? 3 : text[i - 1] === " " ? 0.7 : 0));
  let goal = t * w.reduce((a, b) => a + b, 0), k = 0;
  while (k < w.length && goal >= w[k]) goal -= w[k++];
  return text.slice(0, k);
}

/**
 * Cover order (0..1 per cell, row-major) of a wave closing in from the left and right edges: distance to the nearer
 * side, a ragged front (row bands that lag or lead, cell noise) and a few « tongues » that run ahead. For useDissolve.
 */
export function sideWave(cols: number, rows: number) {
  const o = new Float32Array(cols * rows), half = Math.max(1, (cols - 1) / 2);
  for (let y = 0; y < rows; y++) {
    const band = Math.floor(y / 4);
    for (let x = 0; x < cols; x++) {
      const side = x < cols / 2 ? 0 : 1, d = Math.min(x, cols - 1 - x) / half;
      const tongue = noise(band, 41 + side) > 0.86 ? noise(band, 43 + side) * 0.22 * d : 0; // only ahead of the front
      o[y * cols + x] = Math.min(0.9999, Math.max(0, d * 0.8 + noise(band, 45 + side) * 0.1 + noise(x, y) * 0.08 - tongue));
    }
  }
  return o;
}

/** Home-page journey at scroll progress `p` (Journey.tsx): `zoom` into the fake page's title box, `reveal` of the
 * slogan's pixels inside it, then `dive` into one of its cobalt pixels until cobalt fills the screen (`flood`). */
export function journeyAt(p: number) {
  const seg = (a: number, b: number) => clamp01((p - a) / (b - a));
  // Over 150 svh of scroll (Journey's 250svh; user feedback 2026-12-17): the zoom starts at once (~55 svh), the slogan
  // lands (~35 svh), holds, then its cobalt pixel bursts at the viewer (~42 svh) and covers the screen exactly at the end.
  const dive = seg(0.72, 1);
  return { zoom: seg(0, 0.37), reveal: seg(0.4, 0.63), dive, flood: dive >= 0.99 ? 1 : 0 };
}

/** Scroll units of the pinned #produit pass (Traverse): arrival, one hold per panel, a move between two panels, exit. */
// A third shorter than at first (user feedback 2026-12-17): texts and diagram flights alike.
export const PASS = { lead: 0.67, hold: 0.47, move: 0.67, exit: 1.1 } as const;
export const passUnits = (n: number) => PASS.lead + n * PASS.hold + (n - 1) * PASS.move + PASS.exit;

/** Phase of the #produit pass at unit `u`: `k` = panel shown (the one arriving during a move), `t` = local 0..1. */
export function passAt(u: number, n: number): { phase: "lead" | "hold" | "move" | "exit"; k: number; t: number } {
  if (u < PASS.lead) return { phase: "lead", k: 0, t: clamp01(u / PASS.lead) };
  u -= PASS.lead;
  for (let k = 0; k < n; k++) {
    if (u < PASS.hold) return { phase: "hold", k, t: u / PASS.hold };
    u -= PASS.hold;
    if (k === n - 1) break;
    if (u < PASS.move) return { phase: "move", k: k + 1, t: u / PASS.move };
    u -= PASS.move;
  }
  return { phase: "exit", k: n - 1, t: clamp01(u / PASS.exit) };
}

/* ---- Flying pixels: a section's pixels (Pix, cells of the stage grid) fly from one place to another. ---- */

/** Pixels of a rasterised zone: `n` cells at (x, y) of the stage grid, colour `c` (packed RGBA, little endian). */
export type Pix = { n: number; x: Int16Array; y: Int16Array; c: Uint32Array };
/** One flight: pixel i goes from (sx, sy) in colour cs to (dx, dy) in colour cd, its trip stretched by `delay` (travel), bowing by `arc`. */
export type Plan = {
  n: number; sx: Float32Array; sy: Float32Array; dx: Float32Array; dy: Float32Array; arc: Float32Array; delay: Float32Array; cs: Uint32Array; cd: Uint32Array;
  /** Progress at which pixel i stops being drawn (planFade, planBounce's spares). */
  life?: Float32Array;
  /** Landed pixels are not drawn: the real zone shows there instead (planHeap: the card turns crisp as it lands). */
  drop?: boolean;
  /**
   * Pixels thrown at walls (planBounce, planShatter): launch speed (cells over the whole flight, ease-out), folded on
   * the walls; `home` = when each is pulled onto (dx, dy) (none: it ends where it flies); `born` / `e0` = when a clone
   * appears and the share of the throw already done then (it is not drawn before).
   */
  bounce?: { vx: Float32Array; vy: Float32Array; cols: number; rows: number; home?: Float32Array; born?: Float32Array; e0?: Float32Array };
};

const FLY = 0.55; // shortest trip, as a share of the flight; a delay lengthens it (travel)

function plan(n: number): Plan {
  const f = () => new Float32Array(n);
  return { n, sx: f(), sy: f(), dx: f(), dy: f(), arc: f(), delay: f(), cs: new Uint32Array(n), cd: new Uint32Array(n) };
}

/** Deterministic shuffle of 0..n-1. */
function order(n: number, seed: number) {
  const o = new Int32Array(n);
  for (let i = 0; i < n; i++) o[i] = i;
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(noise(i, seed) * (i + 1)), t = o[i];
    o[i] = o[j];
    o[j] = t;
  }
  return o;
}

function style(p: Plan, i: number, seed: number, bow = 0.7) {
  p.arc[i] = (noise(i, seed + 1) - 0.5) * bow;
  p.delay[i] = noise(i, seed + 2) * (1 - FLY);
}

/** Zone `a` rebuilding itself as zone `b`: random pairs, so pixels cross the zone; wide arcs carry them out over the
 * page on the way (both zones often share a place). The bigger side splits or merges. */
export function planMorph(a: Pix, b: Pix): Plan {
  const n = Math.max(a.n, b.n), p = plan(n);
  if (!a.n || !b.n) return plan(0);
  const oa = order(a.n, 11), ob = order(b.n, 12);
  for (let i = 0; i < n; i++) {
    const s = oa[i % a.n], d = ob[i % b.n];
    p.sx[i] = a.x[s]; p.sy[i] = a.y[s]; p.cs[i] = a.c[s];
    p.dx[i] = b.x[d]; p.dy[i] = b.y[d]; p.cd[i] = b.c[d];
    style(p, i, 13, 2.6);
  }
  return p;
}

/** Zone `a` breaking up: each pixel flies to a random cell of a `cols`×`rows` stage, fading to `color`. */
export function planScatter(a: Pix, cols: number, rows: number, color: number): Plan {
  const p = plan(a.n);
  for (let i = 0; i < a.n; i++) {
    p.sx[i] = a.x[i]; p.sy[i] = a.y[i]; p.cs[i] = a.c[i];
    p.dx[i] = Math.floor(noise(i, 21) * cols); p.dy[i] = Math.floor(noise(i, 22) * rows); p.cd[i] = color;
    style(p, i, 23);
  }
  return p;
}

/** Zone `b` assembling itself from pixels scattered over the whole stage, each already in its own colour. */
export function planGather(b: Pix, cols: number, rows: number, seed = 0): Plan {
  const p = plan(b.n);
  for (let i = 0; i < b.n; i++) {
    p.sx[i] = Math.floor(noise(i, 31 + seed) * cols); p.sy[i] = Math.floor(noise(i, 32 + seed) * rows);
    p.dx[i] = b.x[i]; p.dy[i] = b.y[i]; p.cs[i] = p.cd[i] = b.c[i];
    style(p, i, 33 + seed);
  }
  return p;
}

/**
 * Zone `dst` built from the pixels of `src` (paired at random, wide arcs); where `src` runs short its pixels are used
 * again (never a pixel from nowhere), and only with no `src` at all do they come in from outside the edges of the
 * `cols`×`rows` stage. A bigger `src` merges into it.
 */
export function planDeposit(src: Pix, dst: Pix, cols: number, rows: number, seed = 0): Plan {
  if (!dst.n) return plan(0);
  const n = Math.max(src.n, dst.n), p = plan(n), os = order(src.n, 41 + seed), od = order(dst.n, 42 + seed);
  for (let i = 0; i < n; i++) {
    const d = od[i % dst.n];
    p.dx[i] = dst.x[d]; p.dy[i] = dst.y[d]; p.cd[i] = dst.c[d];
    if (src.n) {
      const s = os[i % src.n];
      p.sx[i] = src.x[s]; p.sy[i] = src.y[s]; p.cs[i] = src.c[s];
      style(p, i, 43 + seed, 2.2);
      continue;
    }
    const e = noise(i, 44 + seed), along = noise(i, 45 + seed), side = Math.floor(e * 4);
    p.sx[i] = side === 0 ? -3 : side === 1 ? cols + 2 : along * cols;
    p.sy[i] = side === 2 ? -3 : side === 3 ? rows + 2 : along * rows;
    p.cs[i] = dst.c[d];
    style(p, i, 46 + seed);
  }
  return p;
}

/**
 * Horizontal lines of `z` one cell thick: a cell of a horizontal run (a side neighbour lit) is dropped when the
 * cell above it is lit too. A 1 px border astride two 2 px cell rows lights both, and the line read twice as thick in
 * flight as once in place. Vertical strokes (no side neighbours) keep every cell.
 */
export function thinRows(z: Pix): Pix {
  const on = new Set<number>();
  for (let i = 0; i < z.n; i++) on.add(z.y[i] * 65536 + z.x[i]);
  const has = (x: number, y: number) => on.has(y * 65536 + x);
  const keep: number[] = [];
  for (let i = 0; i < z.n; i++) {
    const x = z.x[i], y = z.y[i];
    if (!(has(x, y - 1) && (has(x - 1, y) || has(x + 1, y)))) keep.push(i);
  }
  return { n: keep.length, x: Int16Array.from(keep, (i) => z.x[i]), y: Int16Array.from(keep, (i) => z.y[i]), c: Uint32Array.from(keep, (i) => z.c[i]) };
}

/**
 * Zone `dst` arriving from the right as a heap of its own pixels: they wait packed off the right edge (the zone
 * squeezed to `squeeze` around its middle row), then fly left, its left edge first, and spread into shape.
 */
export function planHeap(dst: Pix, cols: number, rows: number, seed = 0, squeeze = 0.3): Plan {
  const p = plan(dst.n);
  if (!dst.n) return p;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < dst.n; i++) { x0 = Math.min(x0, dst.x[i]); x1 = Math.max(x1, dst.x[i]); y0 = Math.min(y0, dst.y[i]); y1 = Math.max(y1, dst.y[i]); }
  const cy = (y0 + y1) / 2, w = Math.max(1, x1 - x0);
  for (let i = 0; i < dst.n; i++) {
    const f = (dst.x[i] - x0) / w;
    p.sx[i] = cols + 2 + f * w * squeeze + noise(i, 61 + seed) * w * 0.15;
    p.sy[i] = cy + (dst.y[i] - cy) * squeeze + (noise(i, 62 + seed) - 0.5) * (y1 - y0) * 0.2;
    p.dx[i] = dst.x[i]; p.dy[i] = dst.y[i]; p.cs[i] = p.cd[i] = dst.c[i];
    p.arc[i] = (noise(i, 63 + seed) - 0.5) * 0.25;
    p.delay[i] = (f * 0.7 + noise(i, 64 + seed) * 0.3) * (1 - FLY);
  }
  p.drop = true;
  return p;
}

/**
 * Share of a planHeap zone's width, from its left edge, to show for real at flight progress `v`: every pixel landed so
 * far lies inside it (a pixel at width share f lands no sooner than FLY + 0.7 f (1 − FLY)), so the zone turns crisp
 * as its pixels land and no landed pixel (not drawn: `drop`) leaves a hole.
 */
export const heapFront = (v: number) => clamp01((v - FLY) / (0.7 * (1 - FLY)));

/**
 * Zone `src` depixelising where it stands, but for the pixels `keep` picks: exactly `dst.n` of them (reused when
 * fewer, the rest fading too) fly to build `dst`. The others vanish in noise order over the first 60 % of the flight.
 */
export function planFade(src: Pix, dst: Pix, keep: (c: number) => boolean, seed = 0): Plan {
  if (!dst.n || !src.n) return plan(0);
  const kept: number[] = [], rest: number[] = [];
  for (let i = 0; i < src.n; i++) (keep(src.c[i]) ? kept : rest).push(i);
  const pool = kept.length ? kept : rest, ok = order(pool.length, 81 + seed), od = order(dst.n, 82 + seed);
  const fades = [...rest, ...(kept.length ? Array.from({ length: Math.max(0, pool.length - dst.n) }, (_, j) => pool[ok[dst.n + j]]) : [])];
  const p = plan(dst.n + fades.length);
  p.life = new Float32Array(p.n).fill(2);
  for (let i = 0; i < dst.n; i++) {
    const s = pool[ok[i % pool.length]], d = od[i];
    p.sx[i] = src.x[s]; p.sy[i] = src.y[s]; p.cs[i] = src.c[s];
    p.dx[i] = dst.x[d]; p.dy[i] = dst.y[d]; p.cd[i] = dst.c[d];
    style(p, i, 83 + seed, 1.2);
  }
  fades.forEach((s, j) => {
    const i = dst.n + j;
    p.sx[i] = p.dx[i] = src.x[s]; p.sy[i] = p.dy[i] = src.y[s]; p.cs[i] = p.cd[i] = src.c[s];
    p.life![i] = noise(i, 84 + seed) * 0.6;
  });
  return p;
}

/** `v` folded into 0..`l`, as a ball bouncing between two walls. */
export const fold = (v: number, l: number) => {
  const m = ((v % (2 * l)) + 2 * l) % (2 * l);
  return m > l ? 2 * l - m : m;
};
const HOP = 0.3; // share of a planBounce flight a pixel spends going home once it leaves the bounce

/**
 * Pixels thrown under high pressure from `cells` (reused when fewer) in every direction, bouncing off the four walls
 * of the `cols`×`rows` stage, slowing but never stopping. Each bounces freely until its own moment, then leaves
 * straight for its cell of `dst` at constant speed (HOP of the flight), landing at `homeOf(d)` (0..1, default
 * 0.55..1 at random). Departures are spread, so the bouncing crowd keeps the whole stage to the end: no shrinking zone
 * (a blend of bounce and target, the same for all, drew the whole cloud in as one; user feedback 2026-12-17), and
 * no slowing crowd thickens a thin line. Spare pixels (more cells than `dst`) land on a cell already taken, with or
 * after its own pixel, and vanish there.
 */
export function planBounce(cells: Pix, dst: Pix, cols: number, rows: number, seed = 0, homeOf?: (d: number) => number): Plan {
  if (!cells.n || !dst.n) return plan(0);
  const n = Math.max(cells.n, dst.n), p = plan(n), o = order(cells.n, 91 + seed), od = order(dst.n, 92 + seed), f = () => new Float32Array(n);
  const b = { vx: f(), vy: f(), home: f(), cols, rows }, reach = Math.hypot(cols, rows);
  const when = (d: number, i: number) => Math.min(1, homeOf ? homeOf(d) : 0.55 + 0.45 * noise(i, 95 + seed));
  for (let i = 0; i < n; i++) {
    const s = i < cells.n ? o[i] : o[i % cells.n], a = noise(i, 93 + seed) * 2 * Math.PI, v = reach * (0.8 + 1.7 * noise(i, 94 + seed));
    const d = i < dst.n ? od[i] : Math.floor(noise(i, 96 + seed) * dst.n);
    p.sx[i] = cells.x[s]; p.sy[i] = cells.y[s]; p.cs[i] = cells.c[s];
    p.dx[i] = dst.x[d]; p.dy[i] = dst.y[d]; p.cd[i] = dst.c[d];
    b.vx[i] = Math.cos(a) * v; b.vy[i] = Math.sin(a) * v;
    b.home[i] = when(d, i);
    if (i >= dst.n) {
      b.home[i] = Math.min(1, b.home[i] + noise(i, 97 + seed) * 0.05);
      p.life ??= new Float32Array(n).fill(2);
      p.life[i] = b.home[i]; // gone the moment it lands on its cell's own pixel
    }
  }
  p.bounce = b;
  return p;
}

/**
 * Zones shattered by a very strong blast: each pixel shot out from its zone's centre at 1.5–3 stage diagonals,
 * bouncing off the walls as it slows, ending where it flies (`landed()` is where the next flight picks it up). Pixels
 * multiply on the walls: when `count` exceeds the zones' pixels, the extra ones are born at a parent's first wall
 * hit, the moment it hits, and fly off at an angle of their own, so the cloud grows to exactly `count`.
 */
export function planShatter(zones: Pix[], count: number, cols: number, rows: number, seed = 0): Plan {
  const m = zones.reduce((s, z) => s + z.n, 0), n = Math.max(m, count), p = plan(m ? n : 0);
  if (!m) return p;
  const f = () => new Float32Array(n), b = { vx: f(), vy: f(), born: f(), e0: f(), cols, rows }, reach = Math.hypot(cols, rows), L = [cols - 1, rows - 1];
  const hit = new Float32Array(m), hx = new Float32Array(m), hy = new Float32Array(m);
  let i = 0;
  for (const z of zones) {
    let mx = 0, my = 0;
    for (let j = 0; j < z.n; j++) { mx += z.x[j]; my += z.y[j]; }
    mx /= z.n || 1;
    my /= z.n || 1;
    for (let j = 0; j < z.n; j++, i++) {
      const x = z.x[j], y = z.y[j], ra = Math.atan2(y - my, x - mx), a = (Math.hypot(x - mx, y - my) > 0.5 ? ra : noise(i, 101 + seed) * 2 * Math.PI) + (noise(i, 102 + seed) - 0.5) * 0.8;
      const v = reach * (1.5 + 1.5 * noise(i, 103 + seed)), vx = Math.cos(a) * v, vy = Math.sin(a) * v;
      p.sx[i] = x; p.sy[i] = y; p.cs[i] = p.cd[i] = z.c[j];
      b.vx[i] = vx; b.vy[i] = vy;
      // Share of the throw at its first wall, and where (v ≥ 1.5 diagonals: it always reaches one).
      const w = (d: number, s0: number, l: number) => (d > 0 ? (l - s0) / d : d < 0 ? -s0 / d : Infinity);
      hit[i] = Math.min(1, w(vx, x, L[0]), w(vy, y, L[1]));
      hx[i] = fold(x + vx * hit[i], L[0]); hy[i] = fold(y + vy * hit[i], L[1]);
    }
  }
  for (let k = m; k < n; k++) {
    const q = (k - m) % m, a = (noise(k, 104 + seed) - 0.5) * 2.4, c = Math.cos(a), s = Math.sin(a);
    p.sx[k] = hx[q]; p.sy[k] = hy[q]; p.cs[k] = p.cd[k] = p.cs[q];
    b.vx[k] = b.vx[q] * c - b.vy[q] * s; b.vy[k] = b.vx[q] * s + b.vy[q] * c;
    b.e0[k] = hit[q];
    b.born[k] = 1 - Math.sqrt(1 - hit[q]); // e(t) = 1 − (1 − t)² reaches hit[q] then
  }
  for (let k = 0; k < n; k++) {
    p.dx[k] = fold(p.sx[k] + b.vx[k] * (1 - b.e0[k]), L[0]);
    p.dy[k] = fold(p.sy[k] + b.vy[k] * (1 - b.e0[k]), L[1]);
  }
  p.bounce = b;
  return p;
}

/**
 * Local travel (0..1) of a pixel at flight progress `t`. Every pixel moves from the first frame, at full speed then
 * slowing (ease-out): `delay` stretches its trip instead of holding it still (user feedback 2026-12-17: no pixel
 * waits static), so arrivals stay staggered (it lands at FLY + delay).
 */
export function travel(t: number, delay: number) {
  const u = t / (FLY + delay);
  return u <= 0 ? 0 : u >= 0.999 ? 1 : 1 - (1 - u) ** 2; // 0.999: float delays still land at t = 1
}

/** Mix of two packed colours. */
export function mix(a: number, b: number, u: number) {
  if (a === b || u <= 0) return a;
  if (u >= 1) return b;
  const ch = (s: number) => Math.round(((a >>> s) & 255) * (1 - u) + ((b >>> s) & 255) * u) << s;
  return (ch(0) | ch(8) | ch(16) | (255 << 24)) >>> 0;
}

/** Where pixel i of flight `p` is at progress `t`, written into `o` (no allocation); returns its travel (0..1). */
export function posAt(p: Plan, i: number, t: number, o: { x: number; y: number }) {
  const b = p.bounce;
  if (b) {
    if (!b.home) {
      // Shatter: out at full speed, slowing to its landing, folded on the walls (a clone from its birth on).
      const e = Math.max(0, 1 - (1 - t) ** 2 - (b.e0?.[i] ?? 0));
      o.x = fold(p.sx[i] + b.vx[i] * e, b.cols - 1);
      o.y = fold(p.sy[i] + b.vy[i] * e, b.rows - 1);
      return t;
    }
    // Bounce freely (speed 1 → 0.2, never still) until it leaves, then straight to its cell at constant speed.
    const home = b.home[i], dep = Math.max(0.02, home - HOP), go = (v: number) => v - 0.4 * v * v;
    const at = Math.min(t, dep), bx = fold(p.sx[i] + b.vx[i] * go(at), b.cols - 1), by = fold(p.sy[i] + b.vy[i] * go(at), b.rows - 1);
    const w = t <= dep ? 0 : t >= home ? 1 : (t - dep) / (home - dep);
    o.x = bx + (p.dx[i] - bx) * w;
    o.y = by + (p.dy[i] - by) * w;
    return w;
  }
  const u = travel(t, p.delay[i]), ex = p.dx[i] - p.sx[i], ey = p.dy[i] - p.sy[i], w = u > 0 && u < 1 ? p.arc[i] * Math.sin(Math.PI * u) : 0;
  o.x = p.sx[i] + ex * u - ey * w;
  o.y = p.sy[i] + ey * u + ex * w;
  return u;
}

const at = { x: 0, y: 0 };
/** Draws flight `p` at progress `t` into `px` (one Uint32 per cell of a `cols`×`rows` grid). Pixels bow along an arc. */
export function flyInto(p: Plan, t: number, px: Uint32Array, cols: number, rows: number) {
  for (let i = 0; i < p.n; i++) {
    if ((p.life && t >= p.life[i]) || (p.bounce?.born && t < p.bounce.born[i])) continue;
    const u = posAt(p, i, t, at);
    if (p.drop && u >= 1) continue;
    const x = Math.floor(at.x), y = Math.floor(at.y);
    if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
    px[y * cols + x] = mix(p.cs[i], p.cd[i], u);
  }
}

/** Where the pixels of flight `p` land, in their landing colour: the source of the next flight. */
export function landed(p: Plan): Pix {
  return { n: p.n, x: Int16Array.from(p.dx, Math.floor), y: Int16Array.from(p.dy, Math.floor), c: p.cd.slice() };
}

/**
 * Cover level (a multiple of 1/`levels`, as useDissolve paints) at which a cover of `order` leaves about `share` of
 * the cells uncovered (at least that share).
 */
export function coverLeaving(order: Float32Array, share: number, levels = 120) {
  const s = Float32Array.from(order).sort();
  return Math.floor(s[Math.min(s.length - 1, Math.floor((1 - share) * s.length))] * levels) / levels;
}

/** Cells a cover of `order` (useDissolve, e.g. sideWave) has not reached at share `at`, in their colour in `under`. */
export function leftCells(order: Float32Array, cols: number, at: number, under: Uint32Array): Pix {
  let n = 0;
  for (let i = 0; i < order.length; i++) if (order[i] >= at) n++;
  const p: Pix = { n, x: new Int16Array(n), y: new Int16Array(n), c: new Uint32Array(n) };
  for (let i = 0, j = 0; i < order.length; i++) {
    if (order[i] < at) continue;
    p.x[j] = i % cols; p.y[j] = Math.floor(i / cols); p.c[j++] = under[i];
  }
  return p;
}

/**
 * The last cells bursting under pressure: `count` pixels (cells reused when they are fewer, so the cloud holds every
 * pixel the next build needs) shot from them all over the `cols`×`rows` stage, in their own colour, almost at once.
 */
export function planBurst(cells: Pix, count: number, cols: number, rows: number, seed = 0): Plan {
  if (!cells.n) return plan(0);
  const p = plan(count), o = order(cells.n, 61 + seed);
  for (let i = 0; i < count; i++) {
    const s = o[i % cells.n];
    p.sx[i] = cells.x[s]; p.sy[i] = cells.y[s]; p.cs[i] = p.cd[i] = cells.c[s];
    p.dx[i] = Math.floor(noise(i, 62 + seed) * cols); p.dy[i] = Math.floor(noise(i, 63 + seed) * rows);
    p.arc[i] = (noise(i, 64 + seed) - 0.5) * 0.5;
    p.delay[i] = noise(i, 65 + seed) * 0.25;
  }
  return p;
}
