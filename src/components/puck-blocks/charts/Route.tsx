import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { glue, TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The route (Liboké signature): the menu as one metro-style line from city to city, one dish per stop.
// Vertical line below lg; at lg a horizontal line with the city names set at an angle above each station (metro-map labels)
// and the dish under it. The last stop is the terminus (filled station). Stops are evenly spaced: order, not distance.
export type RouteStop = { city: string; dish: string; note: string; price: string };
export type RouteProps = { eyebrow: string; heading: string; intro: string; line: string; stops: RouteStop[]; footnote: string; tone: Tone } & Editable;

const blankStop: RouteStop = { city: "Nouvel arrêt", dish: "", note: "", price: "" };

export function Route({ eyebrow, heading, intro, line, stops, footnote, tone, puck, id }: RouteProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (stops ?? []).filter((s) => s.city || s.dish);
  const editing = puck?.isEditing && id;
  return (
    <section className={`overflow-hidden px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="font-mono text-xs uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-5xl uppercase text-balance sm:text-6xl">{glue(heading)}</h2>}
        {line && <p className="mt-4 inline-block rounded-full bg-primary px-4 py-1 font-bold text-primary-foreground">{line}</p>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="relative mx-auto mt-12 max-w-6xl before:absolute before:top-3 before:bottom-3 before:left-[0.56rem] before:w-1.5 before:bg-primary lg:grid lg:auto-cols-fr lg:grid-flow-col lg:before:top-[7.56rem] lg:before:right-[calc(50%/var(--n))] lg:before:bottom-auto lg:before:left-[calc(50%/var(--n))] lg:before:h-1.5 lg:before:w-auto"
          style={{ ["--n" as string]: list.length }}>
          {list.map((s, i) => {
            const terminus = i === list.length - 1;
            return (
              <li key={i} className="relative pb-10 pl-10 lg:pb-0 lg:pl-0 lg:text-center">
                <p className="site-heading text-2xl uppercase lg:flex lg:h-28 lg:items-end lg:justify-center lg:text-xl">
                  <span className="inline-block lg:origin-bottom-left lg:translate-x-1/2 lg:-rotate-[35deg] lg:whitespace-nowrap">{s.city}</span>
                </p>
                <span aria-hidden data-mark="" className={`absolute top-1 left-0 size-6 rounded-full border-4 border-primary lg:static lg:mx-auto lg:mt-0 lg:block ${terminus ? "bg-primary" : "bg-background"}`} />
                <div className="mt-1 lg:mt-4 lg:px-2">
                  <p className="font-bold">{s.dish}</p>
                  {s.note && <p className={`mt-1 text-sm text-pretty ${t.muted}`}>{s.note}</p>}
                  {s.price && <p className="mt-1 font-mono text-sm text-primary">{s.price}</p>}
                  {editing && <ItemActions id={id} prop="stops" index={stops.indexOf(s)} />}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="stops" blank={blankStop} addLabel="+ Ajouter un arrêt" /></div>}
      {footnote && <p className={`mx-auto mt-10 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const RouteConfig: ComponentConfig<RouteProps> = {
  label: "Ligne de métro",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    line: { type: "text", label: "Line sign (Ligne 1 · A → B)", contentEditable: true },
    stops: {
      type: "array",
      label: "Stops (in order)",
      arrayFields: {
        city: { type: "text", label: "City / stop", contentEditable: true },
        dish: { type: "text", label: "Dish", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blankStop,
      getItemSummary: (item) => item.city || item.dish || "Arrêt",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La ligne",
    heading: "D'une ville à l'autre",
    intro: "",
    line: "",
    stops: [{ city: "Kinshasa", dish: "Liboké de poisson", note: "", price: "" }],
    footnote: "",
    tone: "default",
  },
  render: Route,
};
