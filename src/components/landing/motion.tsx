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
export function Reveal({ children, className, stagger = 0, ...rest }: Props & { stagger?: number; "data-spot"?: boolean }) {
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
export function RevealItem({ children, className, kind = "fade", ...rest }: Props & { kind?: keyof typeof ITEM; "aria-hidden"?: boolean; "data-spot"?: boolean }) {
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

// Pixel lens: 8px cells inside radius r of the 192px loupe box, rim dithered in a checkerboard.
function lens(r: number) {
  let d = "";
  for (let y = -96; y < 96; y += 8)
    for (let x = -96; x < 96; x += 8) {
      const dist = Math.hypot(x + 4, y + 4);
      if (dist < r - 16 || (dist < r && ((x + y) / 8) % 2 === 0)) d += `M${x + 96} ${y + 96}h8v8h-8z`;
    }
  return `path("${d}")`;
}
const LENS = { sm: lens(64), lg: lens(96) };
const FINE_POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const INTERACTIVE = "a, button, summary, input, textarea, select, label";

/**
 * Fixed dot raster behind the page, plus a lens that follows the mouse on an 8px grid and shows the
 * same dots magnified. It hides over controls and widens over `[data-loupe-zone]`. Inside a `[data-spot]`
 * element it hands over: it writes the element-local, grid-snapped `--mx/--my` there instead, so only the
 * lens-sized patch under the pointer reacts (`.pixel` / `.spot` in globals.css).
 * Mouse only: never runs on touch or with reduced motion.
 */
export function Raster() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const mq = matchMedia(FINE_POINTER);
    if (!el) return;
    let x = 0, y = 0, on = false, size: keyof typeof LENS = "sm", raf = 0;
    let spot: HTMLElement | null = null, sx = 0, sy = 0;
    const paint = () => {
      raf = 0;
      if (spot) { spot.style.setProperty("--mx", `${sx}px`); spot.style.setProperty("--my", `${sy}px`); }
      el.style.transform = `translate3d(${x - 96}px, ${y - 96}px, 0)`;
      if (el.dataset.size !== size) { el.dataset.size = size; el.style.clipPath = LENS[size]; }
      el.toggleAttribute("data-on", on);
    };
    const queue = () => { raf ||= requestAnimationFrame(paint); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target instanceof Element ? e.target : null;
      x = Math.round(e.clientX / 8) * 8;
      y = Math.round(e.clientY / 8) * 8;
      spot = mq.matches ? (t?.closest<HTMLElement>("[data-spot]") ?? null) : null;
      if (spot) {
        const r = spot.getBoundingClientRect();
        sx = Math.round((e.clientX - r.left) / 8) * 8;
        sy = Math.round((e.clientY - r.top) / 8) * 8;
      }
      on = mq.matches && !spot && !t?.closest(INTERACTIVE);
      size = t?.closest("[data-loupe-zone]") ? "lg" : "sm";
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
      <div ref={ref} aria-hidden className="loupe" />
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
  return (
    <nav
      aria-label="Sur cette page"
      data-end={current === marks.length - 1 || undefined}
      className="rail fixed top-24 right-2 bottom-6 z-30 hidden w-4 text-white mix-blend-difference md:block"
    >
      <span aria-hidden className="absolute inset-y-0 right-[7.5px] w-px bg-current/25" />
      <span ref={thumb} aria-hidden className="rail-thumb absolute right-[7px] w-0.5 bg-current" />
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
