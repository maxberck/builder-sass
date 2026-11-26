"use client";

import { useRef, useState, type ReactNode } from "react";

/** Slide reached by a key press from `index` (null = key not handled). Pure, tested in signatures.test.ts. */
export function reelStep(index: number, key: string, count: number): number | null {
  const last = Math.max(0, count - 1);
  if (key === "ArrowRight") return Math.min(last, index + 1);
  if (key === "ArrowLeft") return Math.max(0, index - 1);
  if (key === "Home") return 0;
  if (key === "End") return last;
  return null;
}

/** Slide whose left edge sits closest to the scroll position (offsets relative to the first slide). */
export function nearestSlide(scrollLeft: number, offsets: number[]): number {
  let best = 0;
  offsets.forEach((o, i) => {
    if (Math.abs(o - scrollLeft) < Math.abs(offsets[best] - scrollLeft)) best = i;
  });
  return best;
}

const pad = (n: number) => String(n).padStart(2, "0");
// Same gutter as the heading column (mx-auto max-w-6xl px-6), so the first photo lines up under the heading.
const GUTTER = "pl-[max(1.5rem,calc((100%-72rem)/2+1.5rem))] scroll-pl-[max(1.5rem,calc((100%-72rem)/2+1.5rem))]";
const BTN =
  "grid size-10 place-items-center border border-current/40 text-lg transition-colors hover:border-current hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-30 rounded-[var(--radius)]";

/** Horizontal scroll-snap reel: tabular counter, prev/next buttons, arrow keys, native touch scroll. */
export function GalleryReel({ label, count, header, children }: { label: string; count: number; header: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const go = (i: number) => {
    const el = track.current;
    const slide = el?.children[i] as HTMLElement | undefined;
    if (!el || !slide) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: slide.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: reduce ? "auto" : "smooth" });
    setIndex(i);
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const first = (el.children[0] as HTMLElement | undefined)?.offsetLeft ?? 0;
    // At the end of the track the last slides cannot reach the left edge: count the last one as reached.
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setIndex(end ? count - 1 : nearestSlide(el.scrollLeft, [...el.children].map((c) => (c as HTMLElement).offsetLeft - first)));
  };

  return (
    <>
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-6">
        <div className="min-w-0">{header}</div>
        {count > 1 && (
          <div className="flex items-center gap-3">
            <p className="site-heading mr-2 text-sm tabular-nums" aria-live="polite">
              <span className="text-lg">{pad(index + 1)}</span> <span className="opacity-60">/ {pad(count)}</span>
            </p>
            <button type="button" className={BTN} aria-label="Photo précédente" disabled={index === 0} onClick={() => go(index - 1)}>
              <span aria-hidden>←</span>
            </button>
            <button type="button" className={BTN} aria-label="Photo suivante" disabled={index >= count - 1} onClick={() => go(index + 1)}>
              <span aria-hidden>→</span>
            </button>
          </div>
        )}
      </div>
      <div
        ref={track}
        tabIndex={0}
        role="region"
        aria-roledescription="carrousel"
        aria-label={label}
        onScroll={onScroll}
        onKeyDown={(e) => {
          const next = reelStep(index, e.key, count);
          if (next === null) return;
          e.preventDefault();
          go(next);
        }}
        className={`mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pr-6 pb-4 [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${GUTTER}`}
      >
        {children}
      </div>
    </>
  );
}
