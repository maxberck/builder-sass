"use client";

import { useEffect, useRef } from "react";
import { clamp01, lit, noise, phaseAt, stair } from "./pixel";

/** sessionStorage key: the intro plays once per tab session. `public/intro-gate.js` reads it before first paint. */
const SEEN = "socle-intro";

const grey = (l: number) => `rgb(${l * 255},${l * 255},${l * 255})`;
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

/** Hand sprites (scripts/intro-hands.ts): white dots on transparent, one PNG pixel per dot, both crops on the same rows. */
const HANDS = [
  { src: "/intro/hand-left.png", tip: 0.965 }, // Adam: fingertip near the right edge
  { src: "/intro/hand-right.png", tip: 0.015 }, // God: fingertip at the left edge
] as const;
const TIP_ROW = 42; // fingertips' row in both sprites

/** Lit dots of a sprite, as [x, y, order] with a stable random order in [0, 1) for the point-by-point light-up. */
function spriteDots(img: HTMLImageElement, tip: number) {
  const o = offscreen(img.width, img.height);
  o.drawImage(img, 0, 0);
  const px = o.getImageData(0, 0, img.width, img.height).data, dots: [number, number, number][] = [];
  for (let y = 0; y < img.height; y++)
    for (let x = 0; x < img.width; x++) {
      if (px[(y * img.width + x) * 4 + 3] <= 128) continue;
      // The arm thins out towards its cut end (the side away from the fingertip), like the ref's sparse edges.
      const out = clamp01(((tip < 0.5 ? x : img.width - 1 - x) / img.width - 0.68) / 0.32);
      if (noise(x, y + 577) > out * 0.92) dots.push([x, y, noise(x + 911, y)]);
    }
  return { w: img.width, h: img.height, dots };
}

const load = (src: string) => new Promise<HTMLImageElement>((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

/** Eye in cell units, lids `open` 0..1, pupil offset (px, py) in -1..1. Drawn from primitives, then dithered. */
function drawEye(o: CanvasRenderingContext2D, w: number, h: number, open: number, px: number, py: number) {
  const cx = w / 2, cy = h * 0.56, ex = w * 0.34, top = h * 0.36 * open, bot = h * 0.26 * open;
  o.fillStyle = grey(0.66);
  o.fillRect(0, 0, w, h);
  const vg = o.createRadialGradient(cx, cy, h * 0.25, cx, cy, w * 0.62);
  vg.addColorStop(0, "rgba(255,255,255,0.2)");
  vg.addColorStop(1, "rgba(0,0,0,0.6)");
  o.fillStyle = vg;
  o.fillRect(0, 0, w, h);
  // Lid crease.
  o.strokeStyle = grey(0.28);
  o.lineWidth = h * 0.03;
  o.beginPath();
  o.moveTo(cx - ex * 1.08, cy - h * 0.04);
  o.quadraticCurveTo(cx, cy - h * 0.66, cx + ex * 1.08, cy - h * 0.04);
  o.stroke();
  const almond = () => {
    o.beginPath();
    o.moveTo(cx - ex, cy);
    o.bezierCurveTo(cx - ex * 0.5, cy - top * 1.3, cx + ex * 0.5, cy - top * 1.3, cx + ex, cy);
    o.bezierCurveTo(cx + ex * 0.5, cy + bot * 1.3, cx - ex * 0.5, cy + bot * 1.3, cx - ex, cy);
  };
  if (open > 0.05) {
    o.save();
    almond();
    o.clip();
    const sc = o.createRadialGradient(cx, cy, h * 0.05, cx, cy, ex);
    sc.addColorStop(0, grey(1));
    sc.addColorStop(1, grey(0.62));
    o.fillStyle = sc;
    o.fillRect(0, 0, w, h);
    const ix = cx + px * ex * 0.28, iy = cy + py * h * 0.05, ir = h * 0.21;
    const ig = o.createRadialGradient(ix, iy, ir * 0.3, ix, iy, ir);
    ig.addColorStop(0, grey(0.18));
    ig.addColorStop(0.6, grey(0.48));
    ig.addColorStop(1, grey(0.1));
    o.fillStyle = ig;
    o.beginPath();
    o.arc(ix, iy, ir, 0, Math.PI * 2);
    o.fill();
    o.strokeStyle = grey(0.22);
    o.lineWidth = 0.7;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 18) {
      o.beginPath();
      o.moveTo(ix + Math.cos(a) * ir * 0.5, iy + Math.sin(a) * ir * 0.5);
      o.lineTo(ix + Math.cos(a) * ir * 0.95, iy + Math.sin(a) * ir * 0.95);
      o.stroke();
    }
    o.fillStyle = grey(0);
    o.beginPath();
    o.arc(ix, iy, ir * 0.45, 0, Math.PI * 2);
    o.fill();
    o.fillStyle = grey(1);
    o.beginPath();
    o.arc(ix - ir * 0.32, iy - ir * 0.34, ir * 0.2, 0, Math.PI * 2);
    o.arc(ix - ir * 0.02, iy - ir * 0.1, ir * 0.09, 0, Math.PI * 2);
    o.fill();
    // Upper lid shadow on the white.
    const ls = o.createLinearGradient(0, cy - top, 0, cy);
    ls.addColorStop(0, "rgba(0,0,0,0.55)");
    ls.addColorStop(1, "rgba(0,0,0,0)");
    o.fillStyle = ls;
    o.fillRect(0, 0, w, cy);
    o.restore();
  }
  // Lash line and lashes along the upper curve (cubic Bézier sampled by hand).
  o.strokeStyle = grey(0.05);
  o.lineWidth = h * 0.028;
  almond();
  o.stroke();
  o.lineWidth = Math.max(1, h * 0.012);
  for (let i = 1; i < 24; i++) {
    const t = i / 24, m = 1 - t;
    const x = m ** 3 * (cx - ex) + 3 * m * m * t * (cx - ex * 0.5) + 3 * m * t * t * (cx + ex * 0.5) + t ** 3 * (cx + ex);
    const y = cy - 3 * m * t * (m + t) * top * 1.3;
    const len = h * (0.05 + 0.04 * Math.sin(t * Math.PI));
    o.beginPath();
    o.moveTo(x, y);
    o.lineTo(x + (t - 0.5) * len * 1.2, y - len);
    o.stroke();
  }
}

/** Reads an offscreen canvas back as 1-bit cells (ordered dither) and paints the cells that match `on`. */
function paintDither(src: CanvasRenderingContext2D, cols: number, rows: number, dst: CanvasRenderingContext2D, cell: number, size: number, ink: string, on: boolean, fade = 1) {
  const px = src.getImageData(0, 0, cols, rows).data;
  dst.fillStyle = ink;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const l = 1 - (1 - px[(y * cols + x) * 4] / 255) * fade;
      if (lit(l, x, y) === on) dst.fillRect(x * cell, y * cell, size, size);
    }
}

function sizeCanvas(cv: HTMLCanvasElement, w: number, h: number) {
  const dpr = devicePixelRatio || 1, ctx = cv.getContext("2d")!;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = `${w}px`;
  cv.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function offscreen(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d", { willReadFrequently: true })!;
}

/**
 * Opening sequence over the landing: two dithered hands meet around a retro window, the camera dives into it,
 * an eye opens in a Windows-95-style window and blinks, cobalt pixels flood the screen from the eye, then
 * retreat in stepped blocks to reveal the page (the header slides in once `data-play` drops, globals.css).
 * Server-rendered hidden; `public/intro-gate.js` sets `data-play` before first paint unless reduced motion, already seen
 * this session, or no JS. Skippable (button, Escape).
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const handL = useRef<HTMLCanvasElement>(null);
  const handR = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const eye = useRef<HTMLCanvasElement>(null);
  const grid = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, st = stage.current, hl = handL.current, hr = handR.current, fr = frame.current, wn = win.current, ec = eye.current, gc = grid.current;
    if (!el || !st || !hl || !hr || !fr || !wn || !ec || !gc || !el.hasAttribute("data-play")) return;

    const W = innerWidth, H = innerHeight, small = W < 768;
    const speed = small ? 0.55 : 1, cell = small ? 2 : 3, gcell = small ? 16 : 24;
    const cobalt = getComputedStyle(el).getPropertyValue("--accent-cobalt").trim() || "#002eff";

    // Retro frame between the fingertips, centred.
    const fw = Math.min(W * (small ? 0.62 : 0.32), 360), fh = fw * 0.68;
    Object.assign(fr.style, { width: `${fw}px`, height: `${fh}px`, left: `${(W - fw) / 2}px`, top: `${(H - fh) / 2}px` });

    // Hands: one canvas each, sized to its sprite at `dot` px per dot, fingertips either side of the centre.
    const dot = Math.max(2, fw / 108), gap = fw * 0.04;
    let sprites: { ctx: CanvasRenderingContext2D; w: number; dots: [number, number, number][] }[] = [];
    const lightHands = (e: number) => {
      for (const s of sprites) {
        s.ctx.clearRect(0, 0, s.w * dot, 200 * dot);
        s.ctx.fillStyle = "#fff";
        for (const [x, y, k] of s.dots) if (k < e) s.ctx.fillRect(x * dot, y * dot, dot * 0.86, dot * 0.86);
      }
    };
    const ready = Promise.all(HANDS.map((h) => load(h.src))).then((imgs) => {
      sprites = imgs.map((img, i) => {
        const sp = spriteDots(img, HANDS[i].tip), cv = i ? hr : hl, ctx = sizeCanvas(cv, sp.w * dot, sp.h * dot);
        const tipX = HANDS[i].tip * sp.w * dot, left = i ? W / 2 + gap - tipX : W / 2 - gap - tipX;
        Object.assign(cv.style, { left: `${left}px`, top: `${H / 2 - TIP_ROW * dot}px` });
        return { ctx, w: sp.w, dots: sp.dots };
      });
    });

    // Win95 window with the eye.
    const ww = Math.min(W * 0.9, 640), eh = Math.round((ww - 12) * 0.6);
    wn.style.width = `${ww}px`;
    const ecols = Math.floor((ww - 12) / cell), erows = Math.floor(eh / cell), eo = offscreen(ecols, erows);
    const ectx = sizeCanvas(ec, ecols * cell, erows * cell);

    const gctx = sizeCanvas(gc, W, H);
    const gcols = Math.ceil(W / gcell), grows = Math.ceil(H / gcell), maxD = Math.hypot(W, H) / 2;

    let t = 0, last = performance.now(), raf = 0, px = 0, py = 0, done = false, flooded = false;
    const zoomTo = Math.max(W / fw, H / fh) * 1.25;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      try { sessionStorage.setItem(SEEN, "1"); } catch { /* private mode: replay next time */ }
      el.removeAttribute("data-play");
    };

    const drawGrid = (keep: (c: number, r: number) => boolean) => {
      gctx.clearRect(0, 0, W, H);
      for (let r = 0; r < grows; r++)
        for (let c = 0; c < gcols; c++) {
          if (!keep(c, r)) continue;
          gctx.fillStyle = cobalt;
          gctx.fillRect(c * gcell + 1, r * gcell + 1, gcell - 1, gcell - 1);
          if (noise(c, r) > 0.84) {
            gctx.fillStyle = "rgba(255,255,255,0.55)";
            gctx.fillRect(c * gcell + gcell / 3, r * gcell + gcell / 3, gcell / 3, gcell / 3);
          }
        }
    };

    const frameTick = (now: number) => {
      t += Math.min(0.05, (now - last) / 1000); // a hidden tab resumes where it paused
      last = now;
      const { phase, p } = phaseAt(t, speed);
      if (phase === "hands") {
        const e = easeOut(p);
        hl.style.transform = `translateX(${(e - 1) * 35}%)`;
        hr.style.transform = `translateX(${(1 - e) * 35}%)`;
        lightHands(0.15 + e * 0.9); // dots light up point by point as the hands come in
        const q = clamp01((p - 0.35) / 0.6);
        fr.style.clipPath = `inset(0 ${Math.round((1 - q) * 8) * 12.5}% 0 0)`; // draws in 8 steps
      } else if (phase === "zoom") {
        if (hl.style.transform !== "none") lightHands(2);
        hl.style.transform = hr.style.transform = "none";
        fr.style.clipPath = "none";
        st.style.transform = `scale(${1 + (zoomTo - 1) * easeInOut(p)})`;
        st.style.opacity = p > 0.9 ? "0" : "1";
        const q = clamp01((p - 0.65) / 0.35);
        wn.style.opacity = q > 0 ? "1" : "0";
        wn.style.transform = `translate(-50%, -50%) scale(${0.55 + 0.45 * easeOut(q)})`;
      } else if (phase === "eye") {
        st.style.opacity = "0";
        wn.style.opacity = "1";
        wn.style.transform = "translate(-50%, -50%)";
        const appear = clamp01(p / 0.3);
        const open = p < 0.3 ? easeOut(appear) : p > 0.6 && p < 0.9 ? 1 - Math.sin(((p - 0.6) / 0.3) * Math.PI) : 1;
        drawEye(eo, ecols, erows, open, px, py);
        ectx.fillStyle = "#fff";
        ectx.fillRect(0, 0, ecols * cell, erows * cell);
        paintDither(eo, ecols, erows, ectx, cell, cell, "#000", false, appear);
      } else if (phase === "fill") {
        const b = wn.getBoundingClientRect(), ox = b.left + b.width / 2, oy = b.top + b.height / 2;
        drawGrid((c, r) => Math.hypot(c * gcell + gcell / 2 - ox, r * gcell + gcell / 2 - oy) / maxD < p * 1.25 - noise(c, r) * 0.25);
      } else if (phase === "reveal") {
        if (!flooded) {
          flooded = true;
          st.style.display = wn.style.display = "none";
          el.style.background = "transparent"; // the landing shows through the grid gaps, then the blocks go
        }
        drawGrid((c, r) => stair(c, r, grows, 4) >= p * 1.05);
      } else return finish();
      raf = requestAnimationFrame(frameTick);
    };

    const pointer = (e: PointerEvent) => {
      const b = ec.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / (b.width / 2)));
      py = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / (b.height / 2)));
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); };
    const skip = el.querySelector<HTMLButtonElement>("[data-skip]");
    addEventListener("pointermove", pointer, { passive: true });
    addEventListener("keydown", key);
    skip?.addEventListener("click", finish);
    // Wait for the hand sprites (a few hundred bytes); if they fail, the sequence runs without hands.
    let gone = false;
    ready.catch(() => {}).finally(() => {
      if (gone) return;
      last = performance.now();
      raf = requestAnimationFrame(frameTick);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", pointer);
      removeEventListener("keydown", key);
      skip?.removeEventListener("click", finish);
    };
  }, []);

  return (
    <>
      {/* The gate script adds data-play before hydration: that attribute is expected to differ. */}
      <div id="intro" ref={root} className="intro" suppressHydrationWarning>
        <div aria-hidden>
          <div ref={stage} className="intro-stage">
            <canvas ref={handL} className="intro-canvas" />
            <canvas ref={handR} className="intro-canvas" />
            <div ref={frame} className="intro-frame">
              <div className="intro-frame-bar">
                <span>SOCLE.EXE</span>
                <span className="flex gap-0.5"><i>_</i><i>□</i><i>×</i></span>
              </div>
            </div>
          </div>
          <div ref={win} className="intro-win">
            <div className="intro-win-bar">
              <span className="flex items-center gap-1.5"><span className="intro-win-icon" />Votre site</span>
              <span className="flex gap-0.5"><i>_</i><i>□</i><i>×</i></span>
            </div>
            <div className="intro-win-menu">
              <span><u>F</u>ichier</span><span><u>É</u>dition</span><span><u>A</u>ffichage</span><span><u>A</u>ide</span>
            </div>
            <canvas ref={eye} className="intro-win-view" />
            <div className="intro-win-status"><span>1 objet(s)</span><span /></div>
          </div>
          <canvas ref={grid} className="intro-grid" />
        </div>
        <button type="button" data-skip className="intro-skip">
          Passer l’intro
        </button>
      </div>
      {/* Arms #intro before first paint: runs synchronously right after it. Inert type in the browser: React never runs a
          script it renders there and warns about it (Next guide preventing-flash-before-hydration). */}
      {/* eslint-disable-next-line @next/next/no-sync-scripts -- 300-byte same-origin gate; async would flash the page before the intro */}
      <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} src="/intro-gate.js" suppressHydrationWarning />
    </>
  );
}
