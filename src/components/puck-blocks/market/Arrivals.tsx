import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// Today's catch as a harbour arrivals board (Marée Basse signature): dark board, mono, tabular times.
// Mobile hides the boat/port columns and repeats them under the catch, so the table never scrolls sideways.
export type ArrivalsProps = {
  eyebrow: string;
  heading: string;
  intro: string;
  rows: { time: string; boat: string; port: string; catch: string; status: string }[];
  footnote: string;
  tone: Tone;
} & Editable;

const blankRow = { time: "", boat: "", port: "", catch: "Nouvel arrivage", status: "" };
const soldOut = (status: string) => /épuis/i.test(status);

export function Arrivals({ eyebrow, heading, intro, rows, footnote, tone, puck, id }: ArrivalsProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = rows.filter((r) => r.catch || r.boat);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-4 py-20 sm:px-6 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-5xl">
        {eyebrow && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {shown.length > 0 && (
        <div className="motion-card mx-auto mt-10 max-w-5xl rounded-[var(--radius)] bg-foreground p-4 text-background sm:p-8">
          <table className="w-full font-mono text-sm tabular-nums sm:text-base">
            <thead className="sr-only sm:table-header-group">
              <tr className="text-left text-xs tracking-[0.2em] uppercase">
                <th className="pb-3 font-normal">Heure</th>
                <th className="pb-3 font-normal">Bateau</th>
                <th className="pb-3 font-normal">Port</th>
                <th className="pb-3 font-normal">Prise</th>
                <th className="pb-3 text-right font-normal">État</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r, i) => (
                <tr key={i} className="border-t border-background/25 align-top">
                  <td className="py-3 pr-3 sm:pr-6">
                    <span className="inline-block rounded-sm bg-background/15 px-2 py-1 text-base font-bold sm:text-xl">{r.time}</span>
                  </td>
                  <td className="hidden py-4 pr-6 sm:table-cell">{r.boat}</td>
                  <td className="hidden py-4 pr-6 sm:table-cell">{r.port}</td>
                  <td className="py-3 pr-3 sm:py-4 sm:pr-6">
                    <span className={soldOut(r.status) ? "line-through" : ""}>{r.catch}</span>
                    {(r.boat || r.port) && <span className="mt-1 block text-xs sm:hidden">{[r.boat, r.port].filter(Boolean).join(" · ")}</span>}
                    {editing && <ItemActions id={id} prop="rows" index={rows.indexOf(r)} />}
                  </td>
                  <td className="py-3 text-right text-xs tracking-[0.15em] uppercase sm:py-4">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <div className="mx-auto mt-4 max-w-5xl"><ItemActions id={id} prop="rows" blank={blankRow} addLabel="+ Ajouter un arrivage" /></div>}
      {footnote && <p className={`mx-auto mt-6 max-w-5xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const ArrivalsConfig: ComponentConfig<ArrivalsProps> = {
  label: "Arrivages du jour",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    rows: {
      type: "array",
      label: "Arrivals (in order of the day)",
      arrayFields: {
        time: { type: "text", label: "Time", contentEditable: true },
        boat: { type: "text", label: "Boat / supplier" },
        port: { type: "text", label: "Port / origin" },
        catch: { type: "text", label: "Catch", contentEditable: true },
        status: { type: "text", label: "Status (« Épuisé » strikes the catch)" },
      },
      defaultItemProps: blankRow,
      getItemSummary: (item) => [item.time, item.catch].filter(Boolean).join(" · ") || "Arrivage",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Ce matin",
    heading: "Arrivages du jour",
    intro: "",
    rows: [{ time: "06 h 00", boat: "Bateau", port: "Port", catch: "Prise du jour", status: "Arrivé" }],
    footnote: "",
    tone: "default",
  },
  render: Arrivals,
};
