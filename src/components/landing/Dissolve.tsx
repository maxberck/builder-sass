"use client";

import { useEffect, useRef } from "react";
import { noise } from "./pixel";

const CELL = 2; // CSS px: the biggest pixel any landing transition shows
const LEVELS = 120; // repaints over a full 0 → 1 cover
const REDUCE = "(prefers-reduced-motion: reduce)";
// Pinned scenes need a screen tall enough for a whole panel; shorter ones (phone landscape) get the plain flow.
export const canPin = () => !matchMedia(REDUCE).matches && innerHeight >= 560;

/**
 * `resize` listener that skips the mobile URL bar showing or hiding (touch, same width, height off by < 160 px): it
 * fires mid-scroll, the pinned heights are in svh so nothing moves, and a full resync there drops frames.
 */
export function onResize(fn: () => void) {
  let w = innerWidth, h = innerHeight;
  const on = () => {
    if (innerWidth === w && Math.abs(innerHeight - h) < 160 && matchMedia("(pointer: coarse)").matches) return;
    w = innerWidth;
    h = innerHeight;
    fn();
  };
  addEventListener("resize", on, { passive: true });
  return () => removeEventListener("resize", on);
}

/**
 * 2 px pixel cover on a canvas that fills its parent: `paint(f)` covers a share `f` (0..1) of the cells in
 * `color` (any CSS colour, var() included), in a fixed order. By default that order is noise; `bias` > 0 makes
 * the bottom cover first and the top clear first; `wave` replaces it (one value in 0..1 per cell, as sideWave). One canvas pixel per cell (pixelated); repaints only when
 * the quantized `f` changes.
 */
export function useDissolve(color: string, bias = 0, wave?: (cols: number, rows: number) => Float32Array) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const grid = useRef<{ img: ImageData; px: Uint32Array; order: Float32Array; ink: number; level: number } | null>(null);
  const want = useRef(0); // last requested cover, replayed once the canvas is sized

  const paint = (f: number) => {
    want.current = f;
    const g = grid.current, ctx = canvas.current?.getContext("2d");
    if (!g || !ctx) return;
    const level = Math.round(Math.min(1, Math.max(0, f)) * LEVELS);
    if (level === g.level) return;
    g.level = level;
    const t = level / LEVELS;
    for (let i = 0; i < g.order.length; i++) g.px[i] = g.order[i] < t ? g.ink : 0;
    ctx.putImageData(g.img, 0, 0);
  };

  useEffect(() => {
    const cv = canvas.current, box = cv?.parentElement, ctx = cv?.getContext("2d", { willReadFrequently: true });
    if (!cv || !box || !ctx) return;
    const fit = () => {
      const cols = Math.ceil(box.offsetWidth / CELL), rows = Math.ceil(box.offsetHeight / CELL);
      if (!cols || !rows) return;
      cv.width = cols;
      cv.height = rows;
      cv.style.width = `${cols * CELL}px`;
      cv.style.height = `${rows * CELL}px`;
      cv.style.color = color;
      ctx.fillStyle = getComputedStyle(cv).color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, gr, b] = ctx.getImageData(0, 0, 1, 1).data;
      const order = wave?.(cols, rows) ?? new Float32Array(cols * rows);
      if (!wave) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) order[y * cols + x] = Math.min(0.9999, noise(x, y) * (1 - bias) + (1 - y / rows) * bias);
      const img = ctx.createImageData(cols, rows);
      grid.current = { img, px: new Uint32Array(img.data.buffer), order, ink: (255 << 24) | (b << 16) | (gr << 8) | r, level: -1 };
      paint(want.current);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [color, bias, wave]);

  /**
   * The whole cover in one piece at opacity `f` (0..1): a background change between two close colours (#fff ↔ #f5f5f5)
   * that should hardly show, where a pixel dissolve reads as noise (user feedback 2026-12-17).
   */
  const fade = (f: number) => {
    const o = String(Math.min(1, Math.max(0, f)));
    paint(f > 0 ? 1 : 0);
    if (canvas.current && canvas.current.style.opacity !== o) canvas.current.style.opacity = o;
  };

  return { canvas, paint, fade };
}

/** Canvas of a pixel cover or flight, pinned to the top left of its stage. */
export const Cover = ({ canvas, className }: { canvas: React.RefObject<HTMLCanvasElement | null>; className?: string }) => (
  <canvas ref={canvas} aria-hidden className={`pointer-events-none absolute top-0 left-0 [image-rendering:pixelated] ${className ?? ""}`} />
);
