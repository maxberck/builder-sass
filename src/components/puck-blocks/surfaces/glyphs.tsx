// Rebus pictograms (Panier Vapeur, Rebus #47): small line glyphs that stand for a word. Stroke = currentColor, so they follow
// the theme. Decorative by default; pass a `label` when the glyph replaces a word (it gets role="img" + aria-label).
export const GLYPHS = ["basket", "steam", "dumpling", "bun", "roll", "tart", "rice", "teapot"] as const;
// Pojang pixel frame (0-blur stepped rings), shared by ShowcaseHero:arcade, Footer:hud and ContactForm:dialog so the three stay in sync.
export const STEPS = "shadow-[0_0_0_4px_var(--foreground),0_0_0_8px_var(--background),0_0_0_12px_var(--primary)]";
export type Glyph = (typeof GLYPHS)[number];

export const glyphOf = (v: unknown): Glyph => (GLYPHS.includes(v as Glyph) ? (v as Glyph) : "basket");

const PATHS: Record<Glyph, string> = {
  basket: "M4 11h16M5 11v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6M4 11a8 3 0 0 1 16 0M8 15h8",
  steam: "M8 20c-2-3 2-5 0-8s2-5 0-8M12 20c-2-3 2-5 0-8s2-5 0-8M16 20c-2-3 2-5 0-8s2-5 0-8",
  dumpling: "M3 15c0-5 4-8 9-8s9 3 9 8H3ZM7 9l1 3M11 7.5l.5 3.5M15 8.5l-.5 3.5M18 10l-1.5 2.5",
  bun: "M4 16c0-5 3.5-9 8-9s8 4 8 9H4ZM9 9.5c1 1 1.5 2.5 1.5 4M12 7c0 2 0 4 .5 6M15 9.5c-1 1-1.5 2.5-1.5 4",
  roll: "M3 9h18v6H3zM7 9v6M12 9v6M17 9v6",
  tart: "M4 12h16l-2 6H6l-2-6ZM6 12c0-2 3-3.5 6-3.5s6 1.5 6 3.5",
  rice: "M4 11h16c0 4.5-3.5 8-8 8s-8-3.5-8-8ZM8 11c0-2 1.5-4 4-4s4 2 4 4M9 19h6",
  teapot: "M6 9h10v6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V9ZM16 11h2a2 2 0 0 1 0 4h-2M6 11 3 9M9 9c0-2 1.5-3 2-3s2 1 2 3",
};

export function GlyphIcon({ name, label, className = "size-6" }: { name: Glyph; label?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
