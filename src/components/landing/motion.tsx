"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, type Transition, type Variant } from "framer-motion";

// Same curve kovalseo.com uses everywhere; no springs.
const EASE = [0.35, 0, 0.15, 1] as const;
const VIEW = { once: true, margin: "0px 0px -12% 0px" } as const;

// Transitions live on the element (not the variant) so reduced motion only zeroes durations:
// server and client markup stay identical, no hydration mismatch.
const ITEM = {
  fade: { hidden: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0 }, t: { duration: 0.45, ease: EASE } },
  // Rows fill left-to-right, like Koval's clip-path wipes.
  wipe: { hidden: { clipPath: "inset(0 100% 0 0)" }, shown: { clipPath: "inset(0 0% 0 0)" }, t: { duration: 0.5, ease: EASE } },
  // Connector lines draw top-down, linear like Koval's stroke reveals.
  draw: { hidden: { scaleY: 0 }, shown: { scaleY: 1 }, t: { duration: 0.34, ease: "linear" } },
} satisfies Record<string, { hidden: Variant; shown: Variant; t: Transition }>;
const INSTANT = { duration: 0 };

type Props = { children?: ReactNode; className?: string };

/** Block that fades up once when scrolled into view; nested `RevealItem`s follow, staggered. */
export function Reveal({ children, className, stagger = 0, ...rest }: Props & { stagger?: number}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={VIEW}
      variants={{ hidden: ITEM.fade.hidden, shown: ITEM.fade.shown }}
      transition={reduce ? INSTANT : { ...ITEM.fade.t, staggerChildren: stagger }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** List item animated by its parent `Reveal`. */
export function RevealItem({ children, className, kind = "fade", ...rest }: Props & { kind?: keyof typeof ITEM; "aria-hidden"?: boolean}) {
  const reduce = useReducedMotion();
  const { t, ...variants } = ITEM[kind];
  return (
    <motion.li className={className} variants={variants} transition={reduce ? INSTANT : t} style={kind === "draw" ? { originY: 0 } : undefined} {...rest}>
      {children}
    </motion.li>
  );
}

/** Sticky header that gains a hairline once the page scrolls. */
export function StickyHeader({ children, className }: Props) {
  const { scrollY } = useScroll();
  const [stuck, setStuck] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setStuck(y > 8));
  return (
    <header
      data-stuck={stuck || undefined}
      className={`header-ramp sticky top-0 z-20 border-b border-transparent bg-background transition-colors duration-300 ease-crisp data-stuck:border-foreground motion-reduce:transition-none ${className ?? ""}`}
    >
      {children}
    </header>
  );
}

// Raster grid (CSS px): page dots every 3px, loupe dots every 6px; the loupe snaps to the 6px grid.
const GRID = 6;
// Pixel lens: 6px cells inside radius r of the 192px loupe box, rim dithered in a checkerboard. Fixed size.
function lens(r: number) {
  let d = "";
  for (let y = -96; y < 96; y += GRID)
    for (let x = -96; x < 96; x += GRID) {
      const dist = Math.hypot(x + GRID / 2, y + GRID / 2);
      if (dist < r - 12 || (dist < r && ((x + y) / GRID) % 2 === 0)) d += `M${x + 96} ${y + 96}h${GRID}v${GRID}h-${GRID}z`;
    }
  return `path("${d}")`;
}
const LENS = lens(64);
const FINE_POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Fixed dot raster behind the page, plus a fixed-size lens that follows the mouse on the raster grid and shows
 * the same ink coverage as larger dots (never darker). It tracks identically over text, controls and empty space.
 * Mouse only: never runs on touch or with reduced motion.
 */
export function Raster() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const mq = matchMedia(FINE_POINTER);
    if (!el) return;
    let x = 0, y = 0, on = false, raf = 0;
    const paint = () => {
      raf = 0;
      el.style.transform = `translate3d(${x - 96}px, ${y - 96}px, 0)`;
      el.toggleAttribute("data-on", on);
    };
    const queue = () => { raf ||= requestAnimationFrame(paint); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = Math.round(e.clientX / GRID) * GRID;
      y = Math.round(e.clientY / GRID) * GRID;
      on = mq.matches;
      queue();
    };
    const leave = () => { on = false; queue(); };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    mq.addEventListener("change", leave);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      mq.removeEventListener("change", leave);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div aria-hidden className="raster" />
      <div ref={ref} aria-hidden className="loupe" style={{ clipPath: LENS }} />
    </>
  );
}

/**
 * Right-edge scroll rail: a 2px thumb spans the visible part of the page, square marks sit at each
 * section's position (filled = current) and name themselves on hover. `mix-blend-difference` keeps it
 * legible over light and dark sections alike.
 */
export function ScrollRail({ marks }: { marks: { id: string; label: string }[] }) {
  const thumb = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<number[]>([]);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const els = marks.map((m) => document.getElementById(m.id));
    let raf = 0;
    const measure = () => {
      const h = document.documentElement.scrollHeight;
      setAt(els.map((e) => (e ? (e.getBoundingClientRect().top + scrollY) / h : 0)));
    };
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight;
      if (thumb.current) {
        thumb.current.style.top = `${(scrollY / h) * 100}%`;
        thumb.current.style.height = `${(innerHeight / h) * 100}%`;
      }
      const line = innerHeight * 0.4;
      setCurrent(Math.max(0, els.findLastIndex((e) => e && e.getBoundingClientRect().top <= line)));
    };
    const queue = () => { raf ||= requestAnimationFrame(update); };
    const resize = () => { measure(); queue(); };
    resize();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", resize, { passive: true });
    return () => {
      removeEventListener("scroll", queue);
      removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [marks]);
  const end = current === marks.length - 1 || undefined;
  return (
    <>
    <nav
      aria-label="Sur cette page"
      data-end={end}
      className="rail fixed top-24 right-2 bottom-6 z-30 hidden w-4 text-white mix-blend-difference md:block"
    >
      <span aria-hidden className="absolute inset-y-0 right-[7.5px] w-px bg-current/25" />
      {marks.map((m, i) => (
        <a
          key={m.id}
          href={`#${m.id}`}
          aria-current={i === current ? "location" : undefined}
          style={{ top: `calc(${(at[i] ?? 0) * 100}% - 8px)`, "--i": i } as CSSProperties}
          className="group absolute right-0 grid size-4 place-items-center focus-visible:outline-2 focus-visible:outline-current"
        >
          <span aria-hidden className="rail-mark size-2 border border-current/50 group-aria-[current]:border-current group-aria-[current]:bg-current group-hover:bg-current" />
          <span className="pointer-events-none absolute right-6 hidden bg-current px-2 py-0.5 font-mono text-xs whitespace-nowrap group-hover:block group-focus-visible:block">
            <span className="text-black">{m.label}</span>
          </span>
        </a>
      ))}
    </nav>
    {/* Cobalt progress hairline + current mark, unblended so they stay true #002eff over light and dark. */}
    <div aria-hidden data-end={end} className="rail-accent pointer-events-none fixed top-24 right-2 bottom-6 z-30 hidden w-4 md:block">
      <span ref={thumb} className="rail-thumb absolute right-[7px] w-0.5 bg-cobalt" />
      {at.length > 0 && <span className="rail-dot absolute right-1 size-2 bg-cobalt" style={{ top: `calc(${at[current] * 100}% - 4px)` }} />}
    </div>
    </>
  );
}

/**
 * Footer that arrives: while it scrolls in, its content trails the page (`--tide` 1 → 0 drives `.tide`), and
 * once half of it is on screen `data-arrived` flips so `.arrive` children wipe in. Both are CSS, so reduced
 * motion just drops the transform/transition and server and client markup match.
 */
export function ArrivingFooter({ children, className, ...rest }: Props & { "aria-labelledby"?: string }) {
  const ref = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const arrived = useInView(ref, { amount: 0.5 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => inner.current?.style.setProperty("--tide", String(1 - p)));
  return (
    <footer ref={ref} data-arrived={arrived ? "yes" : "no"} className={`overflow-hidden ${className ?? ""}`} {...rest}>
      <div ref={inner} className="tide">{children}</div>
    </footer>
  );
}

// Pixel display text: grid step / square size (CSS px) and the spring that brings pixels home.
const STEP = 3, DOT = 2, SPRING = 0.08, DAMP = 0.8;
// The hole edge settles at d = K·radius / (radius + K), K = push / SPRING; the cobalt ring fills d → radius.

/**
 * Display text built from a 3px grid of 2px squares on a DPR-aware canvas. Pixels near the mouse are pushed
 * away (with a little jitter) and flash cobalt, then spring back to the grid. The glyphs are sampled from a
 * hidden copy of the real text, at the exact DOM position of each character, so layout, wrapping and
 * tracking come from CSS. That copy shows instead on touch, with reduced motion, and before JS runs.
 * `radius` (CSS px) is the cursor's reach, `push` its strength (hole size); `decorative` drops the screen-reader heading (use inside an aria-hidden parent).
 */
export function PixelDisplayText({ text, as: Tag = "h2", decorative, radius = 44, push = 1.6, className }: { text: string; as?: "h1" | "h2" | "p"; decorative?: boolean; radius?: number; push?: number; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const glyphs = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = wrap.current, src = glyphs.current, cv = canvas.current, ctx = cv?.getContext("2d");
    if (!el || !src || !cv || !ctx) return;
    const mq = matchMedia(FINE_POINTER);
    let hx = new Float32Array(0), hy = hx, ox = hx, oy = hx, vx = hx, vy = hx;
    let n = 0, w = 0, h = 0, pad = 0, mx = 0, my = 0, inside = false, ready = false, gone = false, raf = 0, ink = "", cobalt = "";

    const hot = (i: number) => Math.abs(ox[i]) + Math.abs(oy[i]) > 0.6;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      for (let i = 0; i < n; i++) if (!hot(i)) ctx.fillRect(hx[i] + ox[i], hy[i] + oy[i], DOT, DOT);
      ctx.fillStyle = cobalt;
      for (let i = 0; i < n; i++) if (hot(i)) ctx.fillRect(hx[i] + ox[i], hy[i] + oy[i], DOT, DOT);
    };
    const tick = () => {
      raf = 0;
      let moving = false;
      for (let i = 0; i < n; i++) {
        if (inside) {
          const ex = hx[i] + ox[i] - mx, ey = hy[i] + oy[i] - my, d2 = ex * ex + ey * ey;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2) || 1, f = (1 - d / radius) * push;
            const j = Math.min(f, 1.6); // jitter stays small even with a strong push
            vx[i] += (ex / d) * f + (Math.random() - 0.5) * j;
            vy[i] += (ey / d) * f + (Math.random() - 0.5) * j;
          }
        }
        vx[i] = (vx[i] - ox[i] * SPRING) * DAMP;
        vy[i] = (vy[i] - oy[i] * SPRING) * DAMP;
        ox[i] += vx[i];
        oy[i] += vy[i];
        // Snap home once settled so resting pixels sit exactly on the grid.
        if (Math.abs(ox[i]) + Math.abs(oy[i]) + Math.abs(vx[i]) + Math.abs(vy[i]) < 0.05) ox[i] = oy[i] = vx[i] = vy[i] = 0;
        else moving = true;
      }
      draw();
      if (moving || inside) raf = requestAnimationFrame(tick);
    };
    const queue = () => { raf ||= requestAnimationFrame(tick); };

    const build = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!ready || !mq.matches) return el.removeAttribute("data-live");
      const cs = getComputedStyle(src), box = el.getBoundingClientRect(), node = src.firstChild;
      if (!node) return;
      pad = Math.ceil(parseFloat(cs.fontSize) * 0.3); // room for glyphs that overflow the line box
      w = Math.ceil(box.width) + pad * 2;
      h = Math.ceil(box.height) + pad * 2;
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const upper = cs.textTransform === "uppercase", str = node.textContent ?? "", range = document.createRange();
      for (let i = 0; i < str.length; i++) {
        if (!str[i].trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getClientRects()[0];
        if (!r) continue;
        const ch = upper ? str[i].toUpperCase() : str[i];
        // A text rect's top is the font's content-area top, i.e. baseline minus the font ascent.
        o.fillText(ch, r.left - box.left + pad, r.top - box.top + pad + o.measureText(ch).fontBoundingBoxAscent);
      }
      const alpha = o.getImageData(0, 0, w, h).data, xs: number[] = [], ys: number[] = [];
      for (let y = 0; y + 1 < h; y += STEP) for (let x = 0; x + 1 < w; x += STEP) if (alpha[((y + 1) * w + x + 1) * 4 + 3] > 127) { xs.push(x); ys.push(y); }
      n = xs.length;
      hx = Float32Array.from(xs);
      hy = Float32Array.from(ys);
      ox = new Float32Array(n); oy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
      const dpr = devicePixelRatio || 1;
      cv.width = w * dpr;
      cv.height = h * dpr;
      Object.assign(cv.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${w}px`, height: `${h}px` });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink = cs.color;
      cobalt = getComputedStyle(el).getPropertyValue("--accent-cobalt").trim() || "#002eff";
      draw();
      el.setAttribute("data-live", "");
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !el.hasAttribute("data-live")) return;
      const box = el.getBoundingClientRect();
      mx = e.clientX - box.left + pad;
      my = e.clientY - box.top + pad;
      inside = true;
      queue();
    };
    const leave = () => { inside = false; queue(); };
    const ro = new ResizeObserver(build);
    ro.observe(el);
    document.fonts.ready.then(() => { if (!gone) { ready = true; build(); } });
    mq.addEventListener("change", build);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      gone = true;
      ro.disconnect();
      mq.removeEventListener("change", build);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [text, radius, push]);
  return (
    <div ref={wrap} className={`group relative ${className ?? ""}`}>
      {!decorative && <Tag className="sr-only">{text}</Tag>}
      <span ref={glyphs} aria-hidden className="block group-data-live:invisible">{text}</span>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute hidden group-data-live:block" />
    </div>
  );
}
