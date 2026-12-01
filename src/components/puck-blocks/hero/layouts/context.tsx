import type { ReactNode } from "react";
import type { ShowcaseHeroProps } from "@/components/puck-blocks/hero/ShowcaseHero";
import type { TONES } from "@/components/puck-blocks/tokens/tones";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

// What the layout files share: the block's props and the parts several layouts draw. An opening collapses to a single column
// without a photo; `head` is an inner page's header (`data-header="plain"` makes an overlay Navbar above it solid).
export function heroContext(p: ShowcaseHeroProps, shown: Img[], t: Tone) {
  const [a, b, c] = shown;
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  const head = (inner: ReactNode, cls: string) => <section data-header="plain" className={`${cls} ${t.section}`}>{inner}</section>;
  const badge = p.badge && <p className={`text-sm font-medium ${p.tone === "default" ? "text-primary" : ""}`}>{p.badge}</p>;
  const h1 = (cls: string) => <h1 className={`min-w-0 text-balance break-words ${cls}`}>{p.heading}</h1>;
  const sub = (cls = "") => p.subheading && <p className={`max-w-prose text-lg text-pretty ${t.muted} ${cls}`}>{p.subheading}</p>;
  const rows = (cls = "") =>
    lines.length > 0 && (
      <dl className={`divide-y divide-current/20 border-y border-current/20 ${cls}`}>
        {lines.map((l, i) => (
          <div key={i} className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="min-w-0">{l.name}</dt>
            <dd className="max-w-[60%] shrink-0 text-right font-medium whitespace-pre-line tabular-nums">{l.price}</dd>
          </div>
        ))}
      </dl>
    );
  const wrap = (inner: ReactNode, cls = "px-6 py-12 sm:py-20") => <section className={`${cls} ${t.section}`}>{inner}</section>;
  const numbers = (cls = "") =>
    lines.length > 0 && (
      <dl className={cls}>
        {lines.map((l, i) => (
          <div key={i}>
            <dd className="site-heading text-4xl leading-none tabular-nums sm:text-5xl">{l.price}</dd>
            <dt className={`mt-2 text-sm ${t.muted}`}>{l.name}</dt>
          </div>
        ))}
      </dl>
    );
  const pic = (img: Img | undefined, cls: string) =>
    img && (
      <div className="motion-media min-w-0 overflow-hidden bg-muted">
        <img src={img.url} alt={img.alt} className={`w-full object-cover ${cls}`} />
      </div>
    );
  const cols = (cls = "") =>
    lines.length > 0 && (
      <dl className={`grid gap-x-8 gap-y-4 sm:grid-cols-3 ${cls}`}>
        {lines.map((l, i) => (
          <div key={i} className="border-t border-current/30 pt-3">
            <dt className={`text-sm ${t.muted}`}>{l.name}</dt>
            <dd className="site-heading text-2xl whitespace-pre-line tabular-nums">{l.price}</dd>
          </div>
        ))}
      </dl>
    );
  return { p, shown, t, lines, img, head, badge, h1, sub, rows, wrap, numbers, pic, a, cols, b, c };
}
export type HeroContext = ReturnType<typeof heroContext>;
