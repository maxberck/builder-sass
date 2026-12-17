"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { canPin, onResize } from "./Dissolve";
import { FakePage } from "./FakePage";
import { PixelDisplayText, type TextPixels } from "./motion";
import { journeyAt, mix, noise, planGather, posAt, type Plan } from "./pixel";

// Slogan pixels (CSS px) and colours: cobalt dots on black, a dark-blue 3D extrusion, white under the mouse.
const STEP = 2, DOT = 1.5, DEPTH = 6;
const REACH = 0.6; // spread of the slogan pixels' depths: the nearest grow as (picked dot's scale)^1.6
const SAVED = "socle-scroll"; // sessionStorage: the home page's scroll on leaving it
const BLACK = "#0a0a0a", SIDE = "#000f5c", WHITE = "#ffffff";
const ease = (t: number) => t * t * (3 - 2 * t);
const idle = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 30));

/** The slogan's pixels ready to fly: arrival plan (local px), draw order, colours packed for the pixel buffer. */
/** Packed colours: extrusion, face, dot, and the dot's half / quarter covered edge (it is 1.5 px, as the landed text draws it). */
type Ink = [number, number, number, number, number];
type Flight = { src: TextPixels; plan: Plan; order: Int32Array; ink: Ink; x0: number; y0: number; pick: number; depth: Float32Array; near: Int32Array; ox: number; oy: number };

/** CSS colour → packed little-endian RGBA, as an ImageData's Uint32 view holds it. */
function pack(css: string) {
  const g = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!g) return 0;
  g.fillStyle = css;
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return ((255 << 24) | (b << 16) | (gr << 8) | r) >>> 0;
}

/**
 * One slogan pixel with its relief, written straight into a pixel buffer (`u`, `w`×`h`), top-left at buffer (x, y),
 * `k` buffer px per CSS px. The extrusion (copies 1..DEPTH px down-right) is one span per CSS row, then the face,
 * then the dot: nine small rectangles, the shapes PixelDisplayText draws, so the landed text matches it.
 */
function stamp(u: Uint32Array, w: number, h: number, x: number, y: number, k: number, dp: number, [side, face, dot, half, quarter]: Ink, faced = true) {
  const rect = (x0: number, y0: number, x1: number, y1: number, c: number) => {
    const l = Math.max(0, Math.round(x + x0 * k)), r = Math.min(w, Math.round(x + x1 * k)), t = Math.max(0, Math.round(y + y0 * k)), b = Math.min(h, Math.round(y + y1 * k));
    for (let yy = t; yy < b; yy++) for (let i = yy * w + l, e = yy * w + r; i < e; i++) u[i] = c;
  };
  // Without its face (the camera's move in, no relief left), no relief strip either: scaled up, its one-px tail read as
  // a dark square stuck to every dot, the text looking warped.
  if (faced || dp) for (let r = 1; r < dp + STEP; r++) rect(Math.max(1, r - 1), r, Math.min(dp, r) + STEP, r + 1, side);
  if (faced) rect(0, 0, STEP, STEP, face); // the face only hides reliefs behind it: skipped (it is the buffer's fill) when none is drawn
  // The dot as the landed text's antialiased fillRect shows it: whole buffer px, then its partly covered edge. Rounding
  // it up to a full face made flying dots a lighter blue than the same dots at rest.
  const d = DOT * k, n = Math.floor(d), e = d - n > 0.25 ? 1 : 0;
  const px = (x0: number, y0: number, x1: number, y1: number, c: number) => rect(x0 / k, y0 / k, x1 / k, y1 / k, c);
  if (e) { px(n, 0, n + 1, n, half); px(0, n, n, n + 1, half); px(n, n, n + 1, n + 1, quarter); }
  px(0, 0, n, n, dot);
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Offset of `el` inside `root`, summed over offsetParents (transform-free). */
function offsetIn(el: HTMLElement, root: HTMLElement) {
  let x = 0, y = 0, n: HTMLElement | null = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
  return { x, y };
}

/**
 * Home-page hero and journey, one pinned stage (`journeyAt` in pixel.ts). The hero copy sits beside a mock site
 * (FakePage, clickable). Scrolling zooms into the black title pixel nearest the mock site's centre until it is
 * the screen; the slogan's pixels fly in from the whole screen, each keeping its dark-blue 3D extrusion, and land
 * as the text: small cobalt pixels (white under the mouse once landed); then the cobalt pixel nearest the centre of
 * the screen bursts at the viewer, pushing the others ahead of it, until cobalt fills the screen, and the next scene
 * (#produit) starts on that cobalt. Flights and burst stamp every pixel (relief, face,
 * dot, device-pixel aligned) into one pixel buffer of a full-screen canvas: one putImageData per frame. The slogan is a real heading. Without JS, with reduced motion
 * or on a short screen: hero and mock site, then the slogan on a black band, in plain flow.
 */
export function Journey({ hero, labelledBy, page, slogan }: { hero: ReactNode; labelledBy: string; page: ComponentProps<typeof FakePage>; slogan: string }) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const pixels = useRef<TextPixels | null>(null);
  const target = useRef<{ qx: number; qy: number; lx: number; ly: number; size: number } | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const fly = useRef<Flight | null>(null);
  // Share of the section's scroll spent reading a hero taller than the screen (phones) before the pin.
  const lead = useRef(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  /**
   * Built at rest (idle), never in a scroll frame: where every slogan pixel sits on the pinned screen (offsets only,
   * no layout read per frame), its arrival flight from anywhere on the screen, the dive's pixel (the cobalt dot
   * nearest the screen centre) and a sprite of one pixel with its extrusion, so a pixel keeps its relief in flight.
   */
  const build = (): Flight | null => {
    const src = pixels.current, t = text.current, sc = screen.current;
    if (!src || !t || !sc || !t.offsetWidth) return null;
    const o = offsetIn(t, layer.current ?? sc), x0 = o.x - src.pad, y0 = o.y - src.pad, n = src.x.length, vw = innerWidth, vh = innerHeight;
    const plan = planGather({ n, x: Int16Array.from(src.x), y: Int16Array.from(src.y), c: new Uint32Array(n) }, vw, vh, 5);
    for (let i = 0; i < n; i++) { plan.sx[i] -= x0; plan.sy[i] -= y0; } // from anywhere on the screen, in slogan px
    // Back to front along the extrusion (x + y), so no pixel's relief ever covers a face drawn before it.
    const order = Int32Array.from({ length: n }, (_, i) => i).sort((a, b) => src.x[a] + src.y[a] - src.x[b] - src.y[b]);
    let pick = 0, best = Infinity;
    for (let i = 0; i < n; i++) {
      const d = (x0 + src.x[i] + DOT / 2 - vw / 2) ** 2 + (y0 + src.y[i] + DOT / 2 - vh / 2) ** 2;
      if (d < best) { best = d; pick = i; }
    }
    const face = pack(BLACK), dot = pack(getComputedStyle(t).color);
    const ink: Ink = [pack(SIDE), face, dot, mix(face, dot, 0.5), mix(face, dot, 0.25)];
    // Depth of each pixel for the camera's move in: 1 = the picked dot's, up to 1 + REACH nearer the viewer (they grow
    // and part faster); drawn far to near, the picked dot last.
    const depth = Float32Array.from({ length: n }, (_, i) => (i === pick ? 1 : 1 + REACH * noise(i, 17)));
    const near = Int32Array.from({ length: n }, (_, i) => i).filter((i) => i !== pick).sort((a, b) => depth[a] - depth[b]);
    return { src, plan, order, ink, x0, y0, pick, depth, near, ox: x0 + src.x[pick] + DOT / 2, oy: y0 + src.y[pick] + DOT / 2 };
  };
  const flight = () => (fly.current?.src === pixels.current && fly.current) || (fly.current = build());

  /**
   * The slogan on black, every pixel stamped with its relief into one buffer: flying in (arrival progress `t`), or
   * seen as the camera moves in (`burst` 0..1) on the picked cobalt dot, which drifts to the screen centre, while
   * the pixels come at the viewer: each sits at its own depth, so its scale is the dot's raised to its depth; nearer
   * ones grow and part faster, the text breaks up, and every pixel's size matches its distance (user feedback
   * 2026-12-17), until the dot is the screen. Scale exponential in burst: one steady speed from the first frame.
   */
  const buf = useRef<{ img: ImageData; u: Uint32Array } | null>(null);
  const show = (t: number, burst = 0) => {
    const c = cv.current, g = c?.getContext("2d"), f = flight();
    if (!c || !g || !f) return;
    // Capped at 2: a full-screen buffer at DPR 3 (phones) is 2.25× the pixels to fill and upload every frame.
    const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
    if (c.width !== W || c.height !== H || buf.current?.img.width !== W || buf.current.img.height !== H) {
      c.width = W;
      c.height = H;
      const img = g.createImageData(W, H);
      buf.current = { img, u: new Uint32Array(img.data.buffer) };
    }
    const sc = burst ? ((Math.hypot(innerWidth, innerHeight) * 1.3) / DOT) ** burst : 1;
    const m = ease(Math.min(1, burst / 0.6)), cx = lerp(f.ox, innerWidth / 2, m), cy = lerp(f.oy, innerHeight / 2, m);
    const { img, u } = buf.current!, at = { x: 0, y: 0 };
    u.fill(f.ink[1]);
    const list = burst ? f.near : f.order;
    for (let j = 0; j <= list.length; j++) {
      // In the move in, the picked dot last, on top of the rest.
      if (j === list.length && !burst) break;
      const i = j < list.length ? list[j] : f.pick;
      let x: number, y: number, dp: number, s = 1;
      if (burst) {
        // Top-left of the pixel, scaled (by its depth) about the picked dot's centre (ox, oy), that centre on (cx, cy).
        s = sc ** f.depth[i];
        x = cx + (f.x0 + f.src.x[i] - f.ox) * s;
        y = cy + (f.y0 + f.src.y[i] - f.oy) * s;
        dp = Math.round(DEPTH * Math.max(0, 1 - burst * 6)); // a relief behind a lone dot reads as a smear
      } else {
        const v = posAt(f.plan, i, t, at);
        if (v <= 0) continue; // a pixel shows once it sets off
        dp = Math.round(DEPTH * Math.max(0, (v - 0.85) / 0.15)); // no relief alone, it grows as the dot lands
        x = f.x0 + at.x;
        y = f.y0 + at.y;
      }
      const k = dpr * s;
      x *= dpr;
      y *= dpr;
      if (x + (STEP + DEPTH) * k <= 0 || y + (STEP + DEPTH) * k <= 0 || x >= W || y >= H) continue;
      stamp(u, W, H, x, y, k, dp, f.ink, !burst || dp > 0);
    }
    g.putImageData(img, 0, 0);
  };

  /** The zoom's target pixel and where it sits, measured on the untransformed frame. */
  const aim = (f: HTMLDivElement) => {
    const fig = f.querySelector("figure");
    if (!fig) return null;
    f.style.transform = "";
    const fb = fig.getBoundingClientRect(), mx = fb.left + fb.width / 2, my = fb.top + fb.height / 2;
    const dist = (e: HTMLElement) => { const r = e.getBoundingClientRect(); return (r.left + r.width / 2 - mx) ** 2 + (r.top + r.height / 2 - my) ** 2; };
    const px = [...f.querySelectorAll<HTMLElement>("[data-px]")].sort((a, b) => dist(a) - dist(b))[0];
    if (!px) return null;
    const q = offsetIn(px, f), size = px.offsetWidth, b = (f.offsetParent as HTMLElement).getBoundingClientRect();
    return { qx: q.x + size / 2, qy: q.y + size / 2, size, lx: b.left + f.offsetLeft, ly: b.top + f.offsetTop };
  };

  const paint = (p: number) => {
    const el = ref.current, f = frame.current, l = layer.current, t = text.current, c = cv.current;
    if (!el?.hasAttribute("data-live") || !f || !l || !t || !c) return;
    const k = lead.current, j = journeyAt(k ? Math.max(0, (p - k) / (1 - k)) : p), vw = innerWidth, vh = innerHeight;

    // 1. Into the black title pixel nearest the mock site's centre, until it is the screen. Picked and measured once
    // when the zoom starts (the screen is pinned, so it holds): no layout read in the following frames. Linear in
    // scroll (the scale is exponential, so the zoom keeps one speed from the first pixel of scroll); the pixel reaches
    // the screen centre within the first 45 %, so the zoom runs straight into the middle.
    if (!j.zoom) {
      target.current = null;
      f.style.transform = f.style.pointerEvents = "";
    } else if ((target.current ??= aim(f))) {
      const a = target.current, z = j.zoom, m = ease(Math.min(1, z / 0.45));
      const s = ((Math.hypot(vw, vh) / a.size) * 1.1) ** z, tx = lerp(a.lx + a.qx, vw / 2, m), ty = lerp(a.ly + a.qy, vh / 2, m);
      f.style.transform = `translate(${tx - a.lx - a.qx * s}px, ${ty - a.ly - a.qy * s}px) scale(${s})`;
      f.style.pointerEvents = z > 0.01 ? "none" : "";
    }

    // 2. The slogan's pixels fly in from the whole screen, each with its relief, and land as the text.
    l.style.visibility = j.zoom >= 1 ? "visible" : "hidden";
    l.style.pointerEvents = j.reveal >= 1 && !j.dive ? "auto" : "none";
    const flying = j.zoom >= 1 && (j.reveal < 1 || j.dive > 0);
    t.style.visibility = flying ? "hidden" : "";
    c.style.visibility = flying ? "visible" : "hidden";
    if (flying && !j.dive) show(j.reveal);

    // 3. The cobalt dot nearest the screen centre (picked at rest) bursts at the viewer until it is the screen.
    if (j.dive) show(1, j.dive);
    if (flood.current) flood.current.style.opacity = String(j.flood);
  };
  useMotionValueEvent(scrollYProgress, "change", paint);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const live = canPin();
      el.toggleAttribute("data-live", live);
      // Pinned from the first pixel of scroll: pulled up under the sticky header (its screen clears it, pt-28).
      el.style.marginTop = "";
      el.style.marginTop = live ? `${-Math.round(el.getBoundingClientRect().top + scrollY)}px` : "";
      // A hero taller than the screen (phones: copy above the mock site) is read first: the screen is as tall as its
      // content and pins by its bottom (negative sticky top), so the zoom starts once the mock site is in view; the
      // black layer and the flood keep to the visible screen (its bottom).
      const sc = screen.current!, inner = sc.firstElementChild as HTMLElement, vh = innerHeight;
      for (const n of [sc, layer.current, flood.current]) if (n) n.style.top = n.style.height = "";
      const over = live ? Math.max(0, Math.ceil(inner.offsetTop + inner.offsetHeight + 24 - vh)) : 0;
      if (over) {
        Object.assign(sc.style, { height: `${vh + over}px`, top: `${-over}px` });
        for (const n of [layer.current, flood.current]) if (n) Object.assign(n.style, { top: `${over}px`, height: `${vh}px` });
      }
      el.style.height = live ? `calc(250svh + ${over}px)` : ""; // journeyAt's segments are tuned to 150svh of pin
      lead.current = over ? over / (el.offsetHeight - vh) : 0;
      target.current = fly.current = null;
      if (live) return paint(scrollYProgress.get());
      for (const n of [frame.current, layer.current, text.current, cv.current]) if (n) Object.assign(n.style, { transform: "", pointerEvents: "", visibility: "" });
      if (flood.current) flood.current.style.opacity = "0";
    };
    sync();
    // The slogan's flight is built at rest, once its pixels exist (fonts loaded), then again after a resize.
    let gone = false;
    const prep = () => idle(() => {
      if (gone || !el.hasAttribute("data-live") || fly.current) return;
      if (!(fly.current = build())) setTimeout(prep, 400);
    });
    prep();
    const stopResize = onResize(() => { sync(); prep(); });
    // Reload and back/forward land where the visitor was: the browser's own restoration runs before the pull-up
    // above and lands one header lower (at the top of the page: already into the zoom).
    history.scrollRestoration = "manual";
    const save = () => sessionStorage.setItem(SAVED, String(Math.round(scrollY)));
    addEventListener("pagehide", save);
    const nav = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    const y = Number(sessionStorage.getItem(SAVED));
    if ((nav === "reload" || nav === "back_forward") && !location.hash && y > 0) requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)));
    return () => { gone = true; stopResize(); removeEventListener("pagehide", save); };
    // paint reads refs only; scrollYProgress is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={ref} aria-labelledby={labelledBy} className="group/j relative">
      <div ref={screen} className="relative group-data-live/j:sticky group-data-live/j:top-0 group-data-live/j:h-svh group-data-live/j:overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-4 pt-10 sm:px-6 md:pt-16 group-data-live/j:pt-28 lg:group-data-live/j:pt-32">
          <div ref={frame} className="relative grid origin-top-left gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10">
            <div>{hero}</div>
            <FakePage {...page} className="h-[clamp(16rem,38svh,28rem)] lg:h-[min(62svh,540px)] lg:min-h-[26rem]" />
          </div>
        </div>
        {/* Plain flow: a black band under the hero. Live: the whole stage, shown once the zoom has filled it with black. */}
        <div ref={layer} className="relative mt-16 grid place-items-center overflow-x-clip bg-[#0a0a0a] px-4 py-24 sm:px-6 group-data-live/j:invisible group-data-live/j:absolute group-data-live/j:inset-0 group-data-live/j:mt-0 group-data-live/j:py-0">
          <div ref={text} className="w-full max-w-7xl text-center text-[12.5vw] leading-[0.95] font-bold tracking-tight text-cobalt lg:text-[156px]">
            <PixelDisplayText text={slogan} step={STEP} dot={DOT} depth={DEPTH} face={BLACK} side={SIDE} hot={WHITE} radius={22} push={0.7} pixelsRef={pixels} />
          </div>
          <canvas ref={cv} aria-hidden className="pointer-events-none invisible absolute inset-0 size-full" />
        </div>
        <div ref={flood} aria-hidden className="pointer-events-none absolute inset-0 bg-cobalt opacity-0" />
      </div>
    </section>
  );
}
