export const SCENES = ["cow", "tree", "barn"] as const;

/** One-ink engraved scene inside an oval (opening, footer, form reuse it). */
export function Scene({ kind = "cow", className = "" }: { kind?: (typeof SCENES)[number]; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 160 110" className={`fill-none stroke-primary ${className}`} strokeWidth="1.3" strokeLinecap="round">
      {/* hatched hills */}
      <path d="M0 82C30 64 60 70 84 78S130 70 160 60" />
      {[10, 26, 42, 58].map((x) => <path key={x} d={`M${x} ${86 - x / 10}l8 -4`} strokeWidth="0.8" />)}
      {kind === "cow" && (
        <g>
          <path d="M58 70h42c4 0 6-4 6-8V54c0-4-3-6-7-6H66c-4 0-8 3-8 7Z" />
          <path d="M106 52l8-4 4 6-6 4M62 70v10M70 70v10M92 70v10M100 70v10M58 56c-6 2-8 8-6 14" />
          <path d="M74 50c4 6 12 6 16 0" strokeWidth="0.8" />
        </g>
      )}
      {kind === "tree" && (
        <g>
          <path d="M80 80V52M80 62l-8-6M80 58l9-7" />
          <path d="M60 46c-6-14 8-26 20-22 10-10 30-2 26 12 10 6 4 22-10 20-6 8-24 8-30 0-10 2-16-4-6-10Z" />
          {[[70, 38], [86, 34], [96, 44], [76, 48]].map(([x, y], k) => <path key={k} d={`M${x} ${y}l4 3`} strokeWidth="0.8" />)}
        </g>
      )}
      {kind === "barn" && (
        <g>
          <path d="M54 78V52l26-18 26 18v26ZM54 52h52" />
          <path d="M72 78V62h16v16M72 62l16 16M88 62 72 78M76 44h8v6h-8Z" />
          {[60, 66, 94, 100].map((x) => <path key={x} d={`M${x} 56v18`} strokeWidth="0.8" />)}
        </g>
      )}
    </svg>
  );
}

/** Faint toile repeat: the scattered sprig behind the vignettes (opening, footer). A CSS mask, so no SVG id repeats on a page. */
const SPRIG = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='96'><path d='M20 70c6-10 14-14 22-12M30 62c-2-8 2-14 8-16M30 62c-8-2-12-8-10-14M84 30c6-10 14-14 22-12M94 22c-2-8 2-14 8-16M94 22c-8-2-12-8-10-14' fill='none' stroke='black' stroke-width='1'/></svg>")}")`;

export function ToileField({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`pointer-events-none absolute inset-0 bg-primary/25 ${className}`} style={{ maskImage: SPRIG, WebkitMaskImage: SPRIG }} />;
}
