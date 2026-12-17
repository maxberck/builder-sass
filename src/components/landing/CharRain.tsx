"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { noise } from "./pixel";

const CW = 11, CH = 18; // character cell, CSS px
const TEXT = "SUR MESURE · VOTRE DOMAINE · VOUS MODIFIEZ · TEXTES · PHOTOS · HORAIRES · CARTE · ";

const FALL = 0.6; // share of the course one character spends falling

/**
 * Top edge of the footer: the dark band above it breaks into mono characters. Driven by the scroll: nothing falls
 * until the page scrolls on past the contact; over the next ~70 svh each character falls from high above (gravity,
 * staggered per column) and freezes in its cell: dark cells (ink block, light letter) near the top, scattered
 * letters lower down. Scrolling back up lifts them again. Reduced motion: drawn settled. `ink` = the band colour
 * above, `paper` = the footer background.
 */
export function CharRain({ ink, paper, className }: { ink: string; paper: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paint = useRef<(p: number) => void>(() => {});
  // From its top at the bottom of the screen (the stage above just let go) to its top at 30 % of it.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.3"] });
  const raf = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", () => {
    raf.current ||= requestAnimationFrame(() => { raf.current = 0; paint.current(scrollYProgress.get()); });
  });
  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let course = 1, cells: { x: number; y: number; ch: string; block: boolean; delay: number }[] = [], w = 0, h = 0;
    const font = `500 12px ${getComputedStyle(cv).getPropertyValue("--font-mono") || "monospace"}`;

    const layout = () => {
      w = cv.offsetWidth;
      h = cv.offsetHeight;
      const dpr = devicePixelRatio || 1;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / CW), rows = Math.floor(h / CH);
      cells = [];
      for (let c = 0; c < cols; c++) {
        // Solid depth of this column: stepped in groups of 3 columns, plus a ragged extra.
        const solid = 1 + Math.floor(noise(Math.floor(c / 3), 7) * rows * 0.45) + (noise(c, 3) > 0.6 ? 1 : 0);
        for (let r = 0; r < rows; r++) {
          const below = r - solid;
          const block = below < 0, keep = block || noise(c, r) < 0.42 * Math.exp(-below / 2.2);
          if (!keep) continue;
          const ch = TEXT[(r * cols + c) % TEXT.length];
          cells.push({ x: c * CW, y: r * CH, ch: ch === " " && !block ? "·" : ch, block, delay: noise(c, 11) * 0.7 + r * 0.03 });
        }
      }
      course = 0.7 + rows * 0.03 + FALL;
    };

    /** Course progress p (0..1). The solid top row is always there, so the seam with the band above never gaps. */
    const draw = (p: number) => {
      const t = p * course;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      ctx.fillRect(0, 0, w, CH);
      ctx.font = font;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      for (const k of cells) {
        const s = Math.max(0, t - k.delay);
        if (s === 0) continue;
        const fall = Math.min(1, s / FALL);
        // Gravity: y offset shrinks with the square of remaining time; long drops from well above the band.
        const y = k.y - (1 - fall) ** 2 * (k.y + CH * 8);
        if (k.block) {
          ctx.fillStyle = ink;
          ctx.fillRect(k.x, y, CW, CH);
          ctx.fillStyle = paper;
        } else ctx.fillStyle = ink;
        ctx.fillText(k.ch, k.x + CW / 2, y + CH / 2 + 1);
      }
    };

    paint.current = (p) => draw(reduce ? 1 : p);
    const ro = new ResizeObserver(() => { layout(); paint.current(scrollYProgress.get()); });
    ro.observe(cv);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
    // scrollYProgress is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ink, paper]);
  return <canvas ref={ref} aria-hidden className={`block w-full ${className ?? ""}`} />;
}
