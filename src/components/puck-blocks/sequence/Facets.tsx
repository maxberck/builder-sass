import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { FacetPhoto } from "@/components/puck-blocks/surfaces/facets";

// The facets (Facette signature, Cubism): each course seen from several points at once — its photo cut into four angular
// shards, each shard nudged and toned differently (analytic cubism's greys and ochres), beside the course number, its name and
// its components as angular tags. Rows alternate sides at lg. Hover: deco preset (border turns brass, rule from the centre).
export type Facet = { name: string; components: string; note: string; image: string; imageAlt: string };
export type FacetsProps = { eyebrow: string; heading: string; intro: string; courses: Facet[]; price: string; footnote: string; tone: Tone } & Editable;

/** Components are a comma-separated list (sidebar field): « betterave, chèvre, cassis » → three tags. */
export const facetTags = (v: unknown): string[] => (typeof v === "string" ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);

const blank: Facet = { name: "Nouveau service", components: "", note: "", image: "", imageAlt: "" };

export function Facets({ eyebrow, heading, intro, courses, price, footnote, tone, puck, id }: FacetsProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (courses ?? []).filter((c) => c.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm font-semibold tracking-[0.25em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl font-bold text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-14 space-y-14">
            {list.map((c, i) => (
              <li key={i} className={`motion-card grid items-center gap-6 border-t border-current/25 pt-8 lg:grid-cols-2 lg:gap-14 ${i % 2 ? "lg:[&>figure]:order-2" : ""}`}>
                {c.image ? (
                  <figure className="motion-media overflow-hidden"><FacetPhoto src={c.image} alt={c.imageAlt} /></figure>
                ) : (
                  <figure aria-hidden className="hidden lg:block" />
                )}
                <div>
                  <p className="site-heading text-6xl leading-none font-extrabold text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="site-heading mt-3 text-3xl leading-tight font-bold">{c.name}</h3>
                  {c.note && <p className={`mt-3 max-w-md text-pretty ${t.muted}`}>{c.note}</p>}
                  {facetTags(c.components).length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {facetTags(c.components).map((tag) => (
                        <li key={tag} data-ornament="shape" className="border border-current/40 px-3 py-1 text-sm [clip-path:polygon(6%_0,100%_0,94%_100%,0_100%)]">{tag}</li>
                      ))}
                    </ul>
                  )}
                  {editing && <ItemActions id={id} prop="courses" index={courses.indexOf(c)} />}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="courses" blank={blank} addLabel="+ Ajouter un service" /></div>}
        {(price || footnote) && (
          <div className="mt-14 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t-2 border-current pt-5">
            {price && <p className="site-heading text-3xl font-bold">{price}</p>}
            {footnote && <p className={`text-sm ${t.muted}`}>{footnote}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

export const FacetsConfig: ComponentConfig<FacetsProps> = {
  label: "Assiettes en facettes",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    courses: {
      type: "array",
      label: "Courses (photo cut into facets)",
      arrayFields: {
        name: { type: "text", label: "Course", contentEditable: true },
        components: { type: "text", label: "Components (comma-separated)" },
        note: { type: "textarea", label: "Note", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Image alt" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Service",
    },
    price: { type: "text", label: "Price", contentEditable: true },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le menu",
    heading: "Quatre points de vue",
    intro: "",
    courses: [{ name: "Betterave", components: "betterave crue, chèvre, cassis", note: "", image: "", imageAlt: "" }],
    price: "",
    footnote: "",
    tone: "default",
  },
  render: Facets,
};
