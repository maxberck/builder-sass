import assert from "node:assert/strict";
import { flyInto, INTRO_LENGTH, journeyAt, coverLeaving, landed, leftCells, lit, morphText, noise, passAt, passUnits, phaseAt, posAt, fold, planBounce, planBurst, planShatter, thinRows, planDeposit, planFade, heapFront, planGather, planHeap, planMorph, planScatter, sideWave, stair, travel, typeText, type Pix } from "./pixel";

// Dither: black never lights, white always does, mid grey lights half of a 4×4 tile.
let half = 0;
for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
  assert.equal(lit(0, x, y), false);
  assert.equal(lit(1, x, y), true);
  if (lit(0.5, x, y)) half++;
}
assert.equal(half, 8);

// Noise: deterministic, in [0, 1).
assert.equal(noise(3, 7), noise(3, 7));
for (let i = 0; i < 200; i++) { const v = noise(i, i * 3 - 50); assert.ok(v >= 0 && v < 1); }

// Stair: a whole block shares one value, and top blocks always go before the bottom ones.
assert.equal(stair(0, 0, 30), stair(2, 2, 30));
for (let c = 0; c < 40; c++) assert.ok(stair(c, 0, 30) < stair(c, 29, 30) + 0.3);
assert.ok(stair(5, 29, 30) < 1);

// Timeline: starts on the hands, ends done, phases in order, and speed shortens it.
assert.deepEqual(phaseAt(0), { phase: "hands", p: 0 });
assert.equal(phaseAt(1.3).phase, "zoom");
assert.equal(phaseAt(INTRO_LENGTH + 0.01).phase, "done");
assert.equal(phaseAt(INTRO_LENGTH * 0.55 + 0.01, 0.55).phase, "done");
assert.notEqual(phaseAt(INTRO_LENGTH * 0.55 - 0.01, 0.55).phase, "done");
const order = ["hands", "zoom", "eye", "fill", "reveal", "done"];
let last = 0;
for (let t = 0; t < INTRO_LENGTH + 0.5; t += 0.05) {
  const i = order.indexOf(phaseAt(t).phase);
  assert.ok(i >= last, `phase order at ${t}`);
  last = i;
}

// Morph: A at 0, B at 1, blank → text works, the first letter lands before the last, A's tail vanishes.
assert.equal(morphText("Un site", "Votre domaine", 0), "Un site");
assert.equal(morphText("Un site", "Votre domaine", 1), "Votre domaine");
assert.equal(morphText("", "Questions", 0), "");
assert.equal(morphText("", "Questions", 0.5)[0], "Q");
assert.notEqual(morphText("", "Questions", 0.5).at(-1), "s");
assert.equal(morphText("Un site dessiné", "Vous", 0.999), "Vous");

// Journey: phases in order (zoom, then slogan, then dive), each monotone, flood only at the very end.
assert.deepEqual(journeyAt(0), { zoom: 0, reveal: 0, dive: 0, flood: 0 });
assert.deepEqual(journeyAt(1), { zoom: 1, reveal: 1, dive: 1, flood: 1 });
assert.ok(journeyAt(0.01).zoom > 0); // zooms from the first pixel of scroll
assert.equal(journeyAt(0.38).zoom, 1);
assert.equal(journeyAt(0.38).reveal, 0);
assert.equal(journeyAt(0.65).reveal, 1);
assert.equal(journeyAt(0.65).dive, 0);
assert.equal(journeyAt(0.98).flood, 0); // cobalt covers the screen only at the very end
let prev = journeyAt(0);
for (let p = 0; p <= 1.0001; p += 0.01) {
  const j = journeyAt(p);
  assert.ok(j.zoom >= prev.zoom && j.reveal >= prev.reveal && j.dive >= prev.dive && j.flood >= prev.flood, `journey monotone at ${p}`);
  prev = j;
}

// #produit pass: lead, then holds and moves in turn on increasing panels, exit last, every panel shown.
assert.deepEqual(passAt(0, 4), { phase: "lead", k: 0, t: 0 });
assert.equal(passAt(passUnits(4), 4).phase, "exit");
assert.ok(passAt(passUnits(4), 4).t > 0.999);
{
  let k = 0;
  const seen = new Set<number>();
  for (let u = 0; u <= passUnits(4); u += 0.01) {
    const s = passAt(u, 4);
    assert.ok(s.k >= k && s.t >= 0 && s.t <= 1, `pass at ${u}`);
    k = s.k;
    seen.add(s.k);
  }
  assert.equal(seen.size, 4);
}

// Flight: pixels start where they are, end where they go (in the right colour), and travel is monotone.
const pix = (pts: [number, number, number][]): Pix => ({ n: pts.length, x: Int16Array.from(pts, (p) => p[0]), y: Int16Array.from(pts, (p) => p[1]), c: Uint32Array.from(pts, (p) => p[2]) });
const a = pix([[1, 1, 7], [2, 1, 7]]), b = pix([[8, 6, 9], [9, 6, 9], [8, 7, 9]]);
const render = (p: ReturnType<typeof planMorph>, t: number) => { const px = new Uint32Array(10 * 8); flyInto(p, t, px, 10, 8); return px; };
const m = planMorph(a, b);
assert.equal(m.n, 3);
assert.deepEqual([...render(m, 0)].flatMap((v, i) => (v ? [i] : [])), [11, 12]);
assert.deepEqual([...render(m, 1)].flatMap((v, i) => (v ? [i] : [])), [68, 69, 78]);
assert.ok([...render(m, 1)].every((v) => v === 0 || v === 9));
const sc = planScatter(a, 10, 8, 5);
assert.ok([...render(sc, 1)].every((v) => v === 0 || v === 5));
const g = planGather(b, 10, 8);
assert.deepEqual([...render(g, 1)].flatMap((v, i) => (v ? [i] : [])), [68, 69, 78]);
for (let t = 0, last = 0; t <= 1; t += 0.05) { const u = travel(t, 0.2); assert.ok(u >= last); last = u; }
assert.equal(travel(1, 0.45), 1);

// Typing: nothing at 0, all at 1, always a growing prefix of the text, and back to 0 erases.
const line = "Cinq sites, cinq maisons";
assert.equal(typeText(line, 0), "");
assert.equal(typeText(line, 1), line);
for (let t = 0, len = 0; t <= 1.0001; t += 0.01) {
  const s = typeText(line, t);
  assert.ok(line.startsWith(s) && s.length >= len, `typing at ${t}`);
  len = s.length;
}
assert.ok(typeText(line, 0.5).length > 3 && typeText(line, 0.5).length < line.length - 3);

// Side wave: in every row the edges cover before the centre, both sides alike, and f = 1 covers every cell.
{
  const cols = 120, rows = 40, w = sideWave(cols, rows);
  assert.equal(w.length, cols * rows);
  assert.ok(w.every((v) => v >= 0 && v < 1));
  for (let y = 0; y < rows; y++) {
    const at = (x: number) => w[y * cols + x];
    assert.ok(at(0) < at(60) && at(cols - 1) < at(60), `row ${y}`);
  }
  const mean = (x0: number, x1: number) => { let s = 0; for (let y = 0; y < rows; y++) for (let x = x0; x < x1; x++) s += w[y * cols + x]; return s / rows / (x1 - x0); };
  assert.ok(mean(0, 10) < 0.25 && mean(110, 120) < 0.25 && mean(55, 65) > 0.6);
}

// Deposit: every destination cell is reached, the source pixels leave from where they are, a short source is used again (no pixel from nowhere).
{
  const src = pix([[1, 1, 7]]), dst = pix([[4, 4, 9], [5, 4, 9], [4, 5, 9]]);
  const d = planDeposit(src, dst, 10, 8, 0);
  assert.equal(d.n, 3);
  assert.deepEqual([...render(d, 1)].flatMap((v, i) => (v ? [i] : [])), [44, 45, 54]);
  assert.ok([...render(d, 1)].every((v) => v === 0 || v === 9));
  assert.deepEqual([...render(d, 0)].flatMap((v, i) => (v ? [i] : [])), [11]); // all three leave the one source pixel
  assert.equal(planDeposit(pix([[1, 1, 7], [2, 1, 7], [3, 1, 7], [4, 1, 7]]), dst, 10, 8, 0).n, 4); // more source: merge
}

// Burst at 5 %: the side wave leaves about 5 % of the cells, in the middle; they burst into as many pixels as asked,
// every one leaving from one of those cells and landing on screen.
{
  const cols = 200, rows = 120, w = sideWave(cols, rows), under = new Uint32Array(cols * rows).fill(0xffffffff);
  const level = coverLeaving(w, 0.05), left = leftCells(w, cols, level, under), share = left.n / (cols * rows);
  assert.ok(share >= 0.05 && share < 0.065, `left ${share}`);
  assert.equal(Math.round(level * 120), level * 120); // on a useDissolve step, so cover and burst meet exactly
  const mx = Array.from(left.x).reduce((a, b) => a + b, 0) / left.n;
  assert.ok(Math.abs(mx - cols / 2) < cols * 0.1, "left in the middle");
  assert.ok(Array.from(left.c).every((c) => c === 0xffffffff));
  const cells = new Set(Array.from(left.x, (x, i) => `${x},${left.y[i]}`));
  const b = planBurst(left, left.n * 2, cols, rows, 0);
  assert.equal(b.n, left.n * 2);
  for (let i = 0; i < b.n; i++) {
    assert.ok(cells.has(`${b.sx[i]},${b.sy[i]}`));
    assert.ok(b.dx[i] >= 0 && b.dx[i] < cols && b.dy[i] >= 0 && b.dy[i] < rows);
  }
  // The build leaves from that one cloud: with enough burst pixels no edge pixel is needed.
  // Rules drawn by a bounce: every rule cell gets its pixel, earlier on the left (homeOf); the spares land on a taken
  // cell and vanish there, so at the end only the rule cells are lit.
{
  const cols = 20, rows = 10, rule = pix([[2, 5, 9], [10, 5, 9], [18, 5, 9]]);
  const src = pix(Array.from({ length: 7 }, (_, i) => [i + 3, 2, 4] as [number, number, number]));
  const d = planBounce(src, rule, cols, rows, 0, (k) => 0.5 + 0.45 * (rule.x[k] / cols)), px = new Uint32Array(cols * rows);
  assert.equal(d.n, 7);
  const homeOfCell = (x: number) => Math.min(...Array.from({ length: d.n }, (_, i) => (d.dx[i] === x ? d.bounce!.home![i] : 9)));
  assert.ok(homeOfCell(2) < homeOfCell(10) && homeOfCell(10) < homeOfCell(18));
  flyInto(d, 1, px, cols, rows);
  assert.deepEqual([...px].flatMap((v, i) => (v ? [i] : [])), [102, 110, 118]);
  for (let i = 3; i < d.n; i++) assert.ok(d.life![i] >= Math.min(...Array.from({ length: 3 }, (_, k) => (d.dx[k] === d.dx[i] ? d.bounce!.home![k] : 9))) - 1e-6, "a spare lands with or after its cell's pixel");
}

// A card arrives from the right as a heap: every pixel starts off the right edge, the left edge of the card leaves first,
// and all land on their own cell in their own colour.
{
  const cols = 30, rows = 10, card = pix([[2, 4, 1], [3, 4, 2], [12, 6, 3]]), h = planHeap(card, cols, rows, 0);
  for (let i = 0; i < card.n; i++) assert.ok(h.sx[i] >= cols && h.sy[i] >= 0 && h.sy[i] < rows && h.cs[i] === card.c[i]);
  assert.ok(h.delay[0] < h.delay[2]);
  const px = new Uint32Array(cols * rows);
  const o = { x: 0, y: 0 };
  for (let i = 0; i < card.n; i++) { posAt(h, i, 1, o); assert.deepEqual([o.x, o.y], [card.x[i], card.y[i]]); }
  // Landed pixels are not drawn (the real card shows there), and every one landed lies inside heapFront.
  flyInto(h, 1, px, cols, rows);
  assert.ok(px.every((v) => v === 0));
  for (let v = 0; v <= 1.0001; v += 0.01) for (let i = 0; i < card.n; i++)
    if (posAt(h, i, v, o) >= 1) assert.ok((card.x[i] - 2) / 10 <= heapFront(v) + 1e-6, `front at ${v}`);
}
const contact = pix([[10, 10, 5], [11, 10, 5], [12, 10, 5]]), c = planDeposit(landed(planBurst(left, 3, cols, rows)), contact, cols, rows);
  assert.ok(Array.from(c.sx).every((x) => x >= 0 && x < cols) && Array.from(c.sy).every((y) => y >= 0 && y < rows));
}

// Bento → method: the cobalt pixels build the title, exactly one per title cell; the others vanish where they stand.
{
  const cols = 20, rows = 10, blue = 0xffff2e00, grey = 0xff888888;
  const src = pix([[1, 1, blue], [2, 1, grey], [3, 1, grey], [4, 1, blue]]), title = pix([[10, 5, 7], [11, 5, 7], [12, 5, 7]]);
  const f = planFade(src, title, (c) => c === blue, 0);
  assert.equal(f.n, title.n + 2); // three title cells + the two grey pixels fading
  for (let i = 0; i < title.n; i++) assert.equal(f.cs[i], blue);
  const px = new Uint32Array(cols * rows);
  flyInto(f, 0, px, cols, rows);
  assert.equal(px[1 * cols + 2], grey); // still there at the start
  px.fill(0);
  flyInto(f, 0.99, px, cols, rows);
  assert.equal(px[1 * cols + 2] | px[1 * cols + 3], 0); // gone before the end, in place
  px.fill(0);
  flyInto(f, 1, px, cols, rows);
  assert.deepEqual([px[5 * cols + 10], px[5 * cols + 11], px[5 * cols + 12]], [7, 7, 7]);
}


// Pressure burst: bounces stay inside the walls, then every contact cell gets exactly its pixel.
{
  assert.equal(fold(-3, 10), 3);
  assert.equal(fold(13, 10), 7);
  assert.equal(fold(25, 10), 5);
  const cols = 40, rows = 20, cells = pix([[20, 10, 9], [21, 10, 9]]), dst = pix([[2, 2, 5], [30, 15, 6], [35, 3, 7]]);
  const b = planBounce(cells, dst, cols, rows, 0), o = { x: 0, y: 0 };
  assert.equal(b.n, dst.n);
  for (let t = 0; t <= 1.0001; t += 0.02) for (let i = 0; i < b.n; i++) {
    posAt(b, i, t, o);
    assert.ok(o.x >= 0 && o.x <= cols - 1 && o.y >= 0 && o.y <= rows - 1, `inside at ${t}`);
  }
  // Never still before it is home: every step moves it (no pixel waits, then comes in at the end).
  const q = { x: 0, y: 0 };
  for (let i = 0; i < b.n; i++) for (let t = 0.02; t < 0.5; t += 0.02) {
    posAt(b, i, t - 0.02, o);
    posAt(b, i, t, q);
    assert.ok(Math.hypot(q.x - o.x, q.y - o.y) > 0.05, `moving at ${t}`);
  }
  const px = new Uint32Array(cols * rows);
  flyInto(b, 1, px, cols, rows);
  assert.deepEqual([px[2 * cols + 2], px[15 * cols + 30], px[3 * cols + 35]], [5, 6, 7]);
}

// Strong blast: pixels stay inside the walls, multiply there up to exactly `count`; a clone shows only from its birth,
// on a wall, where its parent hit it.
{
  const cols = 30, rows = 20, z = pix([[14, 9, 1], [15, 9, 2], [14, 10, 3], [15, 10, 4]]), sh = planShatter([z], 10, cols, rows, 0), o = { x: 0, y: 0 };
  assert.equal(sh.n, 10);
  assert.equal(landed(sh).n, 10);
  for (let t = 0; t <= 1.0001; t += 0.05) for (let i = 0; i < sh.n; i++) {
    posAt(sh, i, t, o);
    assert.ok(o.x >= 0 && o.x <= cols - 1 && o.y >= 0 && o.y <= rows - 1, `inside at ${t}`);
  }
  for (let k = 4; k < 10; k++) {
    const born = sh.bounce!.born![k];
    assert.ok(born > 0 && born < 1);
    posAt(sh, k, born, o);
    assert.ok([o.x, o.y].some((v, a) => Math.abs(v) < 1e-3 || Math.abs(v - (a ? rows - 1 : cols - 1)) < 1e-3), "born on a wall");
  }
  const px = new Uint32Array(cols * rows);
  flyInto(sh, 0, px, cols, rows);
  assert.deepEqual([...px].filter(Boolean).sort(), [1, 2, 3, 4]); // at the start only the zone's own pixels, no clone
  assert.equal(planShatter([z], 2, cols, rows, 0).n, 4); // never fewer than its own pixels
}

// A rule two cells thick (a 1 px border astride two cell rows) is drawn one cell thick; a vertical stroke keeps its cells.
{
  const z = pix([[1, 3, 1], [2, 3, 1], [3, 3, 1], [1, 4, 1], [2, 4, 1], [3, 4, 1], [8, 1, 2], [8, 2, 2], [8, 3, 2]]), t = thinRows(z);
  assert.deepEqual(Array.from(t.x, (x, i) => `${x},${t.y[i]}`), ["1,3", "2,3", "3,3", "8,1", "8,2", "8,3"]);
}

// The bounce zone never shrinks: late in the flight, the pixels still bouncing spread over most of the stage.
{
  const cols = 100, rows = 60, cells = pix(Array.from({ length: 400 }, (_, i) => [45 + (i % 10), 28 + Math.floor(i / 100), 1] as [number, number, number]));
  const dst = pix(Array.from({ length: 400 }, (_, i) => [10 + (i % 40), 50 + Math.floor(i / 40) % 5, 2] as [number, number, number]));
  const b = planBounce(cells, dst, cols, rows, 0), o = { x: 0, y: 0 };
  for (const t of [0.3, 0.5, 0.65]) {
    let x0 = cols, x1 = 0, y0 = rows, y1 = 0;
    for (let i = 0; i < b.n; i++) if (posAt(b, i, t, o) === 0) { x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); y0 = Math.min(y0, o.y); y1 = Math.max(y1, o.y); }
    assert.ok(x1 - x0 > cols * 0.8 && y1 - y0 > rows * 0.8, `bounce zone at ${t}: ${x1 - x0}×${y1 - y0}`);
  }
}

console.log("pixel.test: ok");
