import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The toasts (Supra signature, Constructivism): a Georgian supra follows the tamada's fixed order of toasts. Each toast is one
// step of a staircase climbing to the right at lg (Lissitzky's diagonal), a red parallelogram with its number, then to whom, the
// qvevri wine poured and the dish served with it. Below lg the steps stack. Hover: dramatic preset (the step lights up).
export type Toast = { to: string; wine: string; dish: string; note: string };
export type ToastsProps = { eyebrow: string; heading: string; intro: string; toasts: Toast[]; footnote: string; tone: Tone } & Editable;

/** Constructivist parallelogram (red bars, number plates, footer and form headers). */
export const SLANT = "[clip-path:polygon(10%_0,100%_0,90%_100%,0_100%)]";
/** Long diagonal bar behind a block (decorative, rotated, never carries text). */
export const DIAGONAL = "pointer-events-none absolute h-6 w-[140%] -rotate-[14deg] bg-primary";

const blank: Toast = { to: "Nouveau toast", wine: "", dish: "", note: "" };

export function Toasts({ eyebrow, heading, intro, toasts, footnote, tone, puck, id }: ToastsProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (toasts ?? []).filter((x) => x.to);
  const editing = puck?.isEditing && id;
  return (
    <section className={`relative overflow-hidden px-6 py-20 sm:py-24 ${t.section}`}>
      <span aria-hidden data-ornament="" className={`${DIAGONAL} top-24 -left-1/4 hidden opacity-15 lg:block`} />
      <div className="relative mx-auto max-w-6xl">
        <header className="max-w-xl">
          {eyebrow && <p data-ornament="shape" className={`w-fit bg-foreground px-4 py-1 text-sm font-semibold tracking-[0.2em] text-background uppercase ${SLANT}`}>{eyebrow}</p>}
          {heading && <h2 className="mt-4 text-6xl leading-[0.9] font-bold text-balance uppercase sm:text-7xl">{heading}</h2>}
          {intro && <p className={`mt-5 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 space-y-3">
            {list.map((x, i) => (
              <li
                key={i}
                style={{ ["--i" as string]: i }}
                className="motion-card grid grid-cols-[4.5rem_1fr] items-stretch gap-4 lg:ml-[min(calc(var(--i)*6%),40%)]"
              >
                <span data-ornament="shape" className={`grid place-items-center bg-primary text-4xl font-bold text-primary-foreground tabular-nums ${SLANT}`} aria-hidden>{i + 1}</span>
                <div className="border-b-[3px] border-current py-2">
                  <p className="sr-only">Toast {i + 1} :</p>
                  <h3 className="site-heading text-2xl leading-tight font-bold uppercase">{x.to}</h3>
                  <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
                    {x.wine && <span><span className="font-semibold uppercase">Vin</span> {x.wine}</span>}
                    {x.dish && <span><span className="font-semibold uppercase">Plat</span> {x.dish}</span>}
                  </p>
                  {x.note && <p className={`mt-1 text-sm text-pretty ${t.muted}`}>{x.note}</p>}
                  {editing && <ItemActions id={id} prop="toasts" index={toasts.indexOf(x)} />}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="toasts" blank={blank} addLabel="+ Ajouter un toast" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const ToastsConfig: ComponentConfig<ToastsProps> = {
  label: "Suite de toasts",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    toasts: {
      type: "array",
      label: "Toasts (in the tamada's order)",
      arrayFields: {
        to: { type: "text", label: "To", contentEditable: true },
        wine: { type: "text", label: "Wine poured", contentEditable: true },
        dish: { type: "text", label: "Dish served", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.to || "Toast",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La supra",
    heading: "Les toasts",
    intro: "",
    toasts: [{ to: "À la paix", wine: "Rkatsiteli, qvevri", dish: "Pkhali aux noix", note: "" }, { to: "Aux parents", wine: "Saperavi", dish: "Khinkali", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Toasts,
};
