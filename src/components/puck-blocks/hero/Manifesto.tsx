import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { rowAlign, ctaWith, buttonField, alignField, type ButtonStyle, type CtaAlign } from "@/components/puck-blocks/tokens/buttons";

// Opening made of type only: huge stacked words across the full width, one line of context, one action,
// and an optional ticker (CSS marquee, static under reduced motion; see .site-ticker in globals.css).
export type ManifestoProps = {
  lines: { text: string }[];
  sub: string;
  ctaLabel: string;
  ctaHref: string;
  ticker: { text: string }[];
  ctaStyle?: ButtonStyle;
  ctaAlign?: CtaAlign;
  tone: Tone;
} & Editable;

function TickerRun({ items }: { items: string[] }) {
  return items.map((text, i) => (
    <span key={i} className="flex shrink-0 items-center gap-6 pr-6">
      {text}
      <span aria-hidden>✱</span>
    </span>
  ));
}

export function Manifesto({ lines, sub, ctaLabel, ctaHref, ticker, tone, ctaStyle, ctaAlign, puck, id }: ManifestoProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = lines.filter((l) => l.text);
  const editing = puck?.isEditing && id;
  const tick = ticker.filter((l) => l.text).map((l) => l.text);
  return (
    <section className={`overflow-hidden ${t.section}`}>
      <div className="px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
        {shown.length > 0 && (
          <h1 className="site-heading text-[min(var(--site-cap,99rem),clamp(3.25rem,13vw,9.5rem))] leading-[0.95] break-words uppercase">
            {shown.map((l, i) => (
              <span key={i} className="block">
                {l.text}
                {editing && <> <ItemActions id={id} prop="lines" index={lines.indexOf(l)} /></>}
              </span>
            ))}
          </h1>
        )}
        {editing && <ItemActions id={id} prop="lines" blank={{ text: "Nouvelle ligne" }} addLabel="+ Ajouter une ligne" />}
        <div className={`mt-8 flex flex-col gap-6 border-t-4 border-current pt-6 sm:flex-row sm:items-end ${rowAlign(ctaAlign, "sm:justify-between")}`}>
          {sub && <p className="max-w-xl text-lg font-medium text-pretty sm:text-xl">{sub}</p>}
          {ctaLabel && (
            <a href={ctaHref} className={ctaWith("shrink-0 self-start sm:self-auto", ctaStyle, "motion-cta inline-flex shrink-0 items-center gap-2 self-start border-2 border-current bg-primary px-6 py-3 font-bold text-primary-foreground uppercase sm:self-auto")}>
              {ctaLabel}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
          )}
        </div>
      </div>
      {tick.length > 0 && (
        <div className="site-ticker border-y-4 border-current py-3 font-mono text-sm font-bold uppercase">
          <div className="site-ticker-track flex w-max">
            <div className="site-ticker-run flex">
              <TickerRun items={tick} />
            </div>
            <div aria-hidden="true" className="site-ticker-copy site-ticker-run flex">
              <TickerRun items={tick} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export const ManifestoConfig: ComponentConfig<ManifestoProps> = {
  label: "Manifeste",
  fields: {
    lines: {
      type: "array",
      label: "Big lines (one word or short phrase each)",
      arrayFields: { text: { type: "text", label: "Line", contentEditable: true } },
      defaultItemProps: { text: "Nouvelle ligne" },
      getItemSummary: (item) => item.text || "Line",
    },
    sub: { type: "textarea", label: "Sub line", contentEditable: true },
    ctaLabel: { type: "text", label: "Button label", contentEditable: true },
    ctaHref: { type: "text", label: "Button link" },
    ctaStyle: buttonField("Bouton"),
    ctaAlign: alignField,
    ticker: {
      type: "array",
      label: "Ticker (scrolling strip, leave empty to hide)",
      arrayFields: { text: { type: "text", label: "Item" } },
      getItemSummary: (item) => item.text || "Item",
    },
    tone: toneField,
  },
  defaultProps: {
    lines: [{ text: "Dites-le" }, { text: "en grand." }],
    sub: "Une phrase qui dit ce que vous faites, où et quand.",
    ctaLabel: "Nous trouver",
    ctaHref: "#contact",
    ticker: [],
    tone: "default",
  },
  render: Manifesto,
};
