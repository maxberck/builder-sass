import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The night at the grill (Köz signature, Maximalism): an opening that leads with the ember log. From lg a full-width strip of
// the night's hours sits on top, each cell a measured column of ember heat (°C / peak, the one mark), the °C in the display
// face, the lavash batches and the adana skewers turned that hour; a flagged cell (last order) inverts. Under it the photo
// (7 columns) and the name. Phone order: name, photo, strip, line and buttons (the strip stays in the second screen).
export type NightHour = { hour: string; celsius: number; lavash: string; adana: number; flag: string };
export type MangalFact = { label: string; value: string };
export type MangalProps = {
  stamp: string;
  heading: string;
  subheading: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: string;
  imageAlt: string;
  facts: MangalFact[];
  logTitle: string;
  hours: NightHour[];
  /** Top of the scale in °C: a column at this heat fills its cell. */
  peak: number;
  tone: Tone;
} & Editable;

/** Ember column height in % of the cell for `c` °C on a 0 → `peak` scale (0–100, junk = 0). */
export const emberPct = (c: unknown, peak: unknown) => {
  const n = Number(c), p = Number(peak);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(100, Math.round((n / (Number.isFinite(p) && p > 0 ? p : 900)) * 100));
};
const degrees = (c: unknown) => (Number.isFinite(Number(c)) ? Math.round(Number(c)) : 0);

const blankHour: NightHour = { hour: "00 h", celsius: 700, lavash: "", adana: 0, flag: "" };
const blankFact: MangalFact = { label: "Info", value: "" };
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Mangal({ stamp, heading, subheading, primaryLabel, primaryHref, secondaryLabel, secondaryHref, image, imageAlt, facts, logTitle, hours, peak, tone, puck, id }: MangalProps) {
  const t = TONES[tone] ?? TONES.default;
  const editing = puck?.isEditing && id;
  const log = (hours ?? []).filter((h) => h.hour);
  const rows = (facts ?? []).filter((f) => f.label || f.value);
  return (
    <section className={`overflow-clip ${t.section}`}>
      <div className="mx-auto grid max-w-7xl gap-y-8 px-4 pt-6 pb-12 sm:px-6 lg:grid-cols-12 lg:gap-x-10 lg:pt-0 lg:pb-16">
        <div className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:pt-8">
          {stamp && <p className="font-mono text-xs tracking-[0.2em] uppercase tabular-nums">{stamp}</p>}
          <h1 className="site-heading mt-2 text-[min(var(--site-cap,99rem),clamp(5rem,24vw,13rem))] leading-[0.82] font-black break-words uppercase">{glue(heading)}</h1>
          {rows.length > 0 && (
            <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t-2 border-current pt-3 [&>*]:min-w-min [&>*]:flex-[1_1_26%]">
              {rows.map((f, i) => (
                <div key={i}>
                  <dt className={`font-mono text-[0.7rem] tracking-[0.18em] uppercase ${t.muted}`}>{f.label}</dt>
                  <dd className="site-heading text-2xl leading-tight font-bold tabular-nums">{f.value}{editing && <ItemActions id={id} prop="facts" index={(facts ?? []).indexOf(f)} />}</dd>
                </div>
              ))}
            </dl>
          )}
          {editing && <ItemActions id={id} prop="facts" blank={blankFact} addLabel="+ Ajouter une info" />}
        </div>
        {image && (
          <div className="motion-media overflow-hidden lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:mt-8">
            <img src={image} alt={imageAlt} className="aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-full lg:min-h-[28rem]" />
          </div>
        )}
        {log.length > 0 && (
          <div className="min-w-0 lg:col-span-12 lg:row-start-1">
            {logTitle && <h2 className="font-mono text-xs tracking-[0.2em] uppercase lg:pt-4">{logTitle}</h2>}
            <ol className="mt-2 grid grid-cols-4 border-y-2 border-current sm:grid-cols-8">
              {log.map((h, i) => {
                const flagged = Boolean(h.flag);
                return (
                  <li key={i} className={`motion-card flex min-w-0 flex-col border-current/40 px-2 py-3 not-last:border-r sm:px-3 max-sm:[&:nth-child(4n)]:border-r-0 max-sm:[&:nth-child(n+5)]:border-t ${flagged ? "bg-primary text-primary-foreground" : ""}`}>
                    <p className="font-mono text-xs tabular-nums">{h.hour}</p>
                    <div aria-hidden data-mark className="mt-2 flex h-12 items-end sm:h-20">
                      <span className={`block w-full ${flagged ? "bg-primary-foreground" : "bg-ring"}`} style={{ height: `${emberPct(h.celsius, peak)}%` }} />
                    </div>
                    <p className="site-heading mt-2 text-3xl leading-none font-black tabular-nums sm:text-4xl xl:text-5xl">
                      {degrees(h.celsius)}<span className="text-base font-bold"> °C</span>
                    </p>
                    {h.lavash && <p className="mt-2 text-xs leading-snug text-pretty">lavash {h.lavash}</p>}
                    {Number(h.adana) > 0 && <p className="mt-1 font-mono text-xs tabular-nums">{Number(h.adana)} adana</p>}
                    {flagged && <p className="mt-2 text-xs font-bold leading-snug uppercase">{h.flag}</p>}
                    {editing && <ItemActions id={id} prop="hours" index={(hours ?? []).indexOf(h)} />}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {editing && <ItemActions id={id} prop="hours" blank={blankHour} addLabel="+ Ajouter une heure" />}
        <div className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-start-3 lg:self-end">
          {subheading && <p className="max-w-prose text-lg leading-relaxed text-pretty">{subheading}</p>}
          {(primaryLabel || secondaryLabel) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {primaryLabel && (
                <a href={primaryHref} className={`motion-cta inline-flex min-h-11 items-center gap-2 bg-primary px-6 py-3 font-bold tracking-wide text-primary-foreground uppercase ${focus}`}>
                  {primaryLabel}
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </a>
              )}
              {secondaryLabel && (
                <a href={secondaryHref} className={`inline-flex min-h-11 items-center border-2 border-current px-6 py-3 font-bold tracking-wide uppercase hover:border-ring ${focus}`}>
                  {secondaryLabel}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export const MangalConfig: ComponentConfig<MangalProps> = {
  label: "Nuit au mangal",
  fields: {
    stamp: { type: "text", label: "Ligne d'horaires", contentEditable: true },
    heading: { type: "text", label: "Nom", contentEditable: true },
    facts: {
      type: "array",
      label: "Chiffres sous le nom",
      arrayFields: { label: { type: "text", label: "Libellé", contentEditable: true }, value: { type: "text", label: "Valeur", contentEditable: true } },
      defaultItemProps: blankFact,
      getItemSummary: (item) => item.label || "Info",
    },
    image: { type: "text", label: "Photo (URL)" },
    imageAlt: { type: "text", label: "Texte alternatif de la photo" },
    logTitle: { type: "text", label: "Titre du relevé", contentEditable: true },
    hours: {
      type: "array",
      label: "Relevé de la nuit (une ligne par heure)",
      arrayFields: {
        hour: { type: "text", label: "Heure", contentEditable: true },
        celsius: { type: "number", label: "Braise (°C)", min: 0 },
        lavash: { type: "text", label: "Lavash sortis", contentEditable: true },
        adana: { type: "number", label: "Adana tournées", min: 0 },
        flag: { type: "text", label: "Mention (inverse la case)", contentEditable: true },
      },
      defaultItemProps: blankHour,
      getItemSummary: (item) => item.hour || "Heure",
    },
    peak: { type: "number", label: "Haut de l'échelle (°C)", min: 1 },
    subheading: { type: "textarea", label: "Texte", contentEditable: true },
    primaryLabel: { type: "text", label: "Bouton principal", contentEditable: true },
    primaryHref: { type: "text", label: "Lien du bouton principal" },
    secondaryLabel: { type: "text", label: "Second bouton", contentEditable: true },
    secondaryHref: { type: "text", label: "Lien du second bouton" },
    tone: toneField,
  },
  defaultProps: {
    stamp: "Ouvert 22:00 – 05:00",
    heading: "Mangal",
    subheading: "Le feu, l'heure et ce qui sort du four.",
    primaryLabel: "La carte",
    primaryHref: "/carte",
    secondaryLabel: "",
    secondaryHref: "",
    image: "",
    imageAlt: "",
    facts: [{ label: "Charbon", value: "18 kg" }],
    logTitle: "La braise, heure par heure",
    hours: [
      { hour: "22 h", celsius: 640, lavash: "22:05", adana: 30, flag: "" },
      { hour: "23 h", celsius: 780, lavash: "", adana: 50, flag: "" },
    ],
    peak: 900,
    tone: "default",
  },
  render: Mangal,
};
