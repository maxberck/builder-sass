import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// Utilitarian spec sheet (Bouillon Midi signature): one ruled row per bowl, a stencil code, the name on embossed label tape,
// components as a mono line, and the specs (weight, time, price) in a tabular column. No boxes: rows and rules only.
export type Spec = { code: string; name: string; components: string; weight: string; time: string; price: string; allergens: string };
export type SpecsProps = { eyebrow: string; heading: string; intro: string; specs: Spec[]; footnote: string; tone: Tone } & Editable;

const blankSpec: Spec = { code: "", name: "Nouveau plat", components: "", weight: "", time: "", price: "", allergens: "" };

export function Specs({ eyebrow, heading, intro, specs, footnote, tone, puck, id }: SpecsProps) {
  const t = TONES[tone] ?? TONES.default;
  const rows = (specs ?? []).filter((s) => s.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-4 py-20 sm:px-6 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="font-mono text-xs uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-5xl uppercase sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {rows.length > 0 && (
        <ol className="mx-auto mt-10 max-w-6xl border-t-[3px] border-current">
          {rows.map((s, i) => (
            <li key={i} className="grid gap-4 border-b-2 border-current py-6 sm:grid-cols-[6rem_1fr] lg:grid-cols-[7rem_1fr_15rem] lg:items-start">
              <span className="site-heading text-4xl leading-none tabular-nums sm:text-5xl">{s.code || String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0">
                {/* Embossed label tape: raised letters on a dark strip. */}
                <h3 className="motion-card inline-block max-w-full bg-foreground px-3 py-1 font-mono text-lg tracking-[0.2em] break-words text-background uppercase shadow-[inset_0_-2px_0_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.25)] [text-shadow:0_1px_0_rgb(255_255_255/0.35)]">
                  {s.name}
                </h3>
                {s.components && <p className="mt-3 font-mono text-sm text-pretty">{s.components}</p>}
                {s.allergens && <p className={`mt-2 text-xs uppercase ${t.muted}`}>Allergènes : {s.allergens}</p>}
                {editing && <ItemActions id={id} prop="specs" index={specs.indexOf(s)} />}
              </div>
              <dl className="grid grid-cols-3 gap-2 font-mono text-sm tabular-nums sm:col-start-2 lg:col-start-auto lg:grid-cols-1 lg:gap-1">
                {[["Poids", s.weight], ["Temps", s.time], ["Prix", s.price]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="border-l-2 border-current pl-2 lg:flex lg:justify-between lg:border-l-0 lg:border-b lg:border-current/30 lg:pb-1 lg:pl-0">
                    <dt className={`text-xs uppercase ${t.muted}`}>{k}</dt>
                    <dd className={k === "Prix" ? "font-bold" : ""}>{v}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="specs" blank={blankSpec} addLabel="+ Ajouter un plat" /></div>}
      {footnote && <p className={`mx-auto mt-6 max-w-6xl font-mono text-xs ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const SpecsConfig: ComponentConfig<SpecsProps> = {
  label: "Fiches techniques",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    specs: {
      type: "array",
      label: "Specs (one row per dish)",
      arrayFields: {
        code: { type: "text", label: "Code (B·07)" },
        name: { type: "text", label: "Name (label tape)", contentEditable: true },
        components: { type: "textarea", label: "Components", contentEditable: true },
        weight: { type: "text", label: "Weight / volume", contentEditable: true },
        time: { type: "text", label: "Time", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        allergens: { type: "text", label: "Allergens", contentEditable: true },
      },
      defaultItemProps: blankSpec,
      getItemSummary: (item) => [item.code, item.name].filter(Boolean).join(" · ") || "Plat",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Fiche technique",
    heading: "Les bols",
    intro: "",
    specs: [{ code: "B·01", name: "Phở bò", components: "Bouillon de bœuf, nouilles de riz, herbes", weight: "750 ml", time: "4 min", price: "14 €", allergens: "" }],
    footnote: "",
    tone: "default",
  },
  render: Specs,
};
