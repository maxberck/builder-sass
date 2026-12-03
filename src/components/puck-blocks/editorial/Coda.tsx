import type { ComponentConfig } from "@measured/puck";
import { alignField, alignRow, buttonField, ctaWith, type ButtonStyle, type CtaAlign } from "@/components/puck-blocks/tokens/buttons";
import { ArrowRight } from "lucide-react";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { glue, TONES, toneField, pickVariant, variantOptions, type Tone } from "@/components/puck-blocks/tokens/tones";

// Pre-footer zone (uxplanet-style-architect §4e): the last section before the Footer, staged by its role.
// calendar  = order lead times by weekday ("Fermé" dims the day)          → role plan
// affluence = when to come: one bar per time slot, `level` 0-100          → role when
// statement = one huge sentence + CTA, items as small facts               → role statement
// rules     = numbered house rules beside the heading                     → role rule
// booking   = one quiet line about how to book, items as small facts      → role plan (monograph rooms)
// punch     = loyalty card, one punched hole per item, the last one offered → role loyalty
// setlist   = tonight's numbered song list: `value` = song, `label` = time, `note` = who sings → role when
const LAYOUTS = [
  ["calendar", "Calendar (week strip of lead times)"],
  ["affluence", "Affluence (bars: when it's busy)"],
  ["statement", "Statement (one big sentence + button)"],
  ["rules", "Rules (numbered house rules)"],
  ["booking", "Booking (one quiet line)"],
  ["punch", "Punch card (loyalty: one hole per item)"],
  ["setlist", "Setlist (numbered songs with times)"],
] as const;
export type CodaLayout = (typeof LAYOUTS)[number][0];

export type CodaItem = { label: string; value: string; note: string; level?: number };
export type CodaProps = {
  layout?: CodaLayout;
  eyebrow: string;
  heading: string;
  body: string;
  items: CodaItem[];
  ctaLabel: string;
  ctaHref: string;
  ctaStyle?: ButtonStyle;
  ctaAlign?: CtaAlign;
  tone: Tone;
} & Editable;

const blankItem: CodaItem = { label: "Nouveau", value: "", note: "" };

export const codaLayout = (p: Pick<CodaProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));
/** Bar height in %, clamped; non-numbers -> 0 (an empty slot, never a bar outside the chart). */
export const codaLevel = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0);
const closed = (v: string) => /fermé/i.test(v);

export function Coda(props: CodaProps) {
  const { eyebrow, heading, body, ctaLabel, ctaHref, tone, puck, id } = props;
  // Items feed screen-reader text and joins, so they are edited in the sidebar; this editor-only strip adds/removes them.
  const bar = puck?.isEditing && id && (
    <div className="mx-auto mt-8 flex max-w-6xl flex-wrap gap-x-2">
      {(props.items ?? []).map((it, i) => <ItemActions key={i} id={id} prop="items" index={i} removeLabel={`Supprimer « ${it.label || it.value || i + 1} »`} />)}
      <ItemActions id={id} prop="items" blank={blankItem} addLabel="+ Ajouter" />
    </div>
  );
  const t = TONES[tone] ?? TONES.default;
  const items = (props.items ?? []).filter((i) => i.label || i.value);
  const btn = tone === "primary" ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground";
  const cta = ctaLabel && alignRow(
    props.ctaAlign,
    <a href={ctaHref} className={ctaWith("mt-8", props.ctaStyle, `motion-cta mt-8 inline-flex items-center gap-2 rounded-[var(--radius)] px-6 py-3 font-medium hover:opacity-90 ${btn}`, tone === "primary")}>
      {ctaLabel}
      <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
    </a>,
  );
  const head = (cls = "") => (
    <div className={cls}>
      {eyebrow && <p className={`text-xs tracking-[0.25em] uppercase ${t.muted}`}>{eyebrow}</p>}
      {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{glue(heading)}</h2>}
      {body && <p className={`mt-4 max-w-xl text-pretty whitespace-pre-line ${t.muted}`}>{body}</p>}
    </div>
  );

  switch (codaLayout(props)) {
    case "affluence":
      return (
        <section className={`px-6 py-20 ${t.section}`}>
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-end">
            <div>{head()}{cta}</div>
            {items.length > 0 && (
              <ol className="mb-8 flex h-64 items-end gap-2 border-b-[3px] border-current pt-6 sm:gap-3">
                {items.map((it, i) => {
                  const lv = codaLevel(it.level);
                  return (
                    <li key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
                      <span className="sr-only">{`${it.label} : ${it.value || `${lv} %`}${it.note ? `. ${it.note}` : ""}`}</span>
                      {it.value && <span aria-hidden className="mb-1 text-[0.55rem] leading-none font-bold break-all uppercase sm:text-xs">{it.value}</span>}
                      <span aria-hidden data-mark="" className={`motion-card block rounded-t-[var(--radius)] border-[3px] border-b-0 border-current ${lv >= 70 ? "bg-primary" : lv >= 40 ? "bg-muted" : "bg-card"}`} style={{ height: `${lv}%` }} />
                      <span aria-hidden className="mt-2 -mb-7 font-mono text-[0.65rem] tabular-nums sm:text-xs">{it.label}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
          {items.some((i) => i.note) && <p className={`mx-auto mt-12 max-w-6xl text-sm ${t.muted}`}>{items.filter((i) => i.note).map((i) => `${i.label} : ${i.note}`).join(" · ")}</p>}
          {bar}
        </section>
      );
    case "statement":
      return (
        <section className={`px-6 py-24 sm:py-32 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            {eyebrow && <p className="text-sm font-bold"><span aria-hidden className="text-primary">● </span>{eyebrow}</p>}
            {heading && <h2 className="mt-4 text-[min(var(--site-cap,99rem),clamp(2.75rem,9vw,8rem))] leading-[0.88] font-bold tracking-[-0.03em] text-balance">{glue(heading)}</h2>}
            <div className="mt-10 grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                {body && <p className="text-lg text-pretty whitespace-pre-line">{body}</p>}
                {cta}
              </div>
              {items.length > 0 && (
                <dl className="grid gap-4 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
                  {items.map((it, i) => (
                    <div key={i} className="border-t border-current pt-3">
                      <dt className="text-sm font-bold">{it.label}</dt>
                      <dd className="mt-1 whitespace-pre-line tabular-nums">{it.value}</dd>
                      {it.note && <dd className={`mt-1 text-sm ${t.muted}`}>{it.note}</dd>}
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          {bar}
        </section>
      );
    case "rules":
      return (
        <section className={`px-6 py-20 ${t.section}`}>
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.5fr]">
            <div>{head()}{cta}</div>
            {items.length > 0 && (
              <ol className="border-t-2 border-current">
                {items.map((it, i) => (
                  <li key={i} className="grid grid-cols-[3.5rem_1fr] gap-3 border-b border-current/30 py-4">
                    <span className="site-heading text-2xl tabular-nums">{`${i + 1}.`}</span>
                    <div>
                      <p className="font-semibold">{it.label}</p>
                      {it.value && <p className={`mt-1 text-pretty whitespace-pre-line ${t.muted}`}>{it.value}</p>}
                      {it.note && <p className="mt-1 text-xs tracking-[0.15em] uppercase">{it.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {bar}
        </section>
      );
    case "booking":
      return (
        <section className={`px-6 py-28 sm:py-36 ${t.section}`}>
          <div className="mx-auto max-w-5xl">
            <div className="max-w-lg">
              {eyebrow && <p className={`text-sm ${t.muted}`}>{eyebrow}</p>}
              {heading && <h2 className="mt-4 text-3xl leading-snug text-pretty sm:text-4xl">{glue(heading)}</h2>}
              {body && <p className={`mt-6 leading-relaxed text-pretty whitespace-pre-line ${t.muted}`}>{body}</p>}
              {ctaLabel &&
                alignRow(
                  props.ctaAlign,
                  <a href={ctaHref} className={ctaWith("mt-8", props.ctaStyle, "motion-cta mt-8 inline-flex items-center gap-2 border-b border-primary pb-1 hover:text-primary")}>
                    {ctaLabel}
                    <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                  </a>,
                )}
              {items.length > 0 && (
                <dl className={`mt-12 space-y-1 text-sm ${t.muted}`}>
                  {items.map((it, i) => (
                    <div key={i} className="flex flex-wrap gap-x-3">
                      <dt className="text-current">{it.label}</dt>
                      <dd>{[it.value, it.note].filter(Boolean).join(" — ")}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          {bar}
        </section>
      );
    case "punch":
      return (
        <section className={`px-6 py-20 ${t.section}`}>
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              {head()}
              {cta}
            </div>
            {items.length > 0 && (
              <div className="rounded-[var(--radius)] border border-current/40 p-6 sm:p-8">
                <ol className="flex flex-wrap gap-3">
                  {items.map((it, i) => {
                    const last = i === items.length - 1;
                    return (
                      <li key={i} className="grid w-14 justify-items-center gap-1 text-center">
                        <span className={`grid size-12 place-items-center rounded-full border-2 border-dashed font-mono text-sm ${last ? "border-solid border-primary bg-primary text-primary-foreground" : "border-current"}`}>
                          {it.label}
                        </span>
                        {it.value && <span className="text-xs leading-tight whitespace-pre-line">{it.value}</span>}
                        {last && <span className="sr-only">(offert)</span>}
                      </li>
                    );
                  })}
                </ol>
                {items.some((i) => i.note) && <p className={`mt-6 text-sm ${t.muted}`}>{items.filter((i) => i.note).map((i) => i.note).join(" · ")}</p>}
              </div>
            )}
          </div>
          {bar}
        </section>
      );
    case "setlist":
      return (
        <section className={`px-6 py-20 ${t.section}`}>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              {head()}
              {cta}
            </div>
            {items.length > 0 && (
              <ol className="border-t-2 border-current">
                {items.map((it, i) => (
                  <li key={i} className="grid grid-cols-[2.75rem_minmax(0,1fr)_fit-content(40%)] items-baseline gap-3 border-b border-dashed border-current/40 py-3">
                    <span className="site-heading text-2xl text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0">
                      <span className="site-heading block text-lg whitespace-pre-line">{it.value}</span>
                      {it.note && <span className={`block text-sm ${t.muted}`}>{it.note}</span>}
                    </span>
                    <span className="text-sm tabular-nums">{it.label}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {bar}
        </section>
      );
    default:
      // calendar
      return (
        <section className={`px-6 py-20 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            {head("text-center [&>p]:mx-auto")}
            {items.length > 0 && (
              <ol className="mt-12 border-y border-current/30 lg:flex lg:divide-x lg:divide-current/30">
                {items.map((it, i) => (
                  <li key={i} className={`grid grid-cols-[minmax(6rem,min-content)_minmax(0,1fr)] gap-3 border-b border-current/30 py-4 last:border-b-0 lg:flex-1 lg:grid-cols-1 lg:border-b-0 lg:px-4 lg:py-6 lg:text-center ${closed(it.value) ? "opacity-95" : ""}`}>
                    <span className="site-heading text-xl">{it.label}</span>
                    <span>
                      <span className="block text-sm whitespace-pre-line">{it.value}</span>
                      {it.note && <span className={`mt-1 block text-xs ${t.muted}`}>{it.note}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {cta && <div className="text-center">{cta}</div>}
          </div>
          {bar}
        </section>
      );
  }
}

export const CodaConfig: ComponentConfig<CodaProps> = {
  label: "Fin de page",
  fields: {
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "textarea", label: "Heading", contentEditable: true },
    body: { type: "textarea", label: "Text", contentEditable: true },
    items: {
      type: "array",
      label: "Éléments",
      arrayFields: {
        label: { type: "text", label: "Intitulé" },
        value: { type: "textarea", label: "Valeur (« Fermé » grise le jour)" },
        note: { type: "text", label: "Note" },
        level: { type: "number", label: "Niveau (0 à 100)", min: 0, max: 100 },
      },
      defaultItemProps: blankItem,
      getItemSummary: (item) => item.label || "Item",
    },
    ctaLabel: { type: "text", label: "Button label", contentEditable: true },
    ctaHref: { type: "text", label: "Button link" },
    ctaStyle: buttonField("Bouton"),
    ctaAlign: alignField,
    tone: toneField,
  },
  defaultProps: {
    layout: "calendar",
    eyebrow: "Avant de venir",
    heading: "Commandez la veille",
    body: "",
    items: [{ label: "Lundi", value: "Fermé", note: "" }],
    ctaLabel: "",
    ctaHref: "/contact",
    tone: "default",
  },
  render: Coda,
};
