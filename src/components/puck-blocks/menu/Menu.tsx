import type { ComponentConfig } from "@measured/puck";
import type { ReactNode } from "react";
import { ItemActions } from "@/components/puck-blocks/editing";
import { TONES, toneField, headingField, Heading, type Tone } from "@/components/puck-blocks/tokens/tones";

// Restaurant menu. Dishes are a flat list tagged with a section (easier to edit in Puck than nested arrays);
// the render groups them in first-seen order. Images are shown by "cards" (a dish without one becomes a ruled row under the cards) and
// "lead" (the first two dishes with a photo lead; the whole price list is ruled beside them).
export type MenuItem = { section: string; name: string; description: string; price: string; allergens: string; pairing: string; image?: string };

export type MenuProps = {
  eyebrow: string;
  heading: string;
  intro: string;
  layout: "list" | "columns" | "cards" | "ticket" | "accordion" | "lead" | "gazette";
  /** Injected by Puck at render time (not fields). */
  puck?: { isEditing?: boolean };
  id?: string;
  items: MenuItem[];
  footnote: string;
  tone: Tone;
  headingLevel?: "h2" | "h1";
};

const blankDish: MenuItem = { section: "", name: "Nouveau plat", description: "", price: "", allergens: "", pairing: "", image: "" };

export function groupMenu(items: MenuItem[]) {
  const groups: { title: string; items: MenuItem[] }[] = [];
  for (const item of items) {
    const title = item.section.trim();
    const group = groups.find((g) => g.title === title) ?? groups[groups.push({ title, items: [] }) - 1];
    group.items.push(item);
  }
  return groups;
}

function Meta({ item, muted }: { item: MenuItem; muted: string }) {
  if (!item.allergens && !item.pairing) return null;
  return (
    <p className={`mt-1 text-xs ${muted}`}>
      {item.allergens && <span>Allergènes : {item.allergens}</span>}
      {item.allergens && item.pairing && <span aria-hidden> · </span>}
      {item.pairing && <span className="italic">Accord : {item.pairing}</span>}
    </p>
  );
}

function Row({ item, muted, edit }: { item: MenuItem; muted: string; edit: ReactNode }) {
  return (
    <li className="py-4">
      <div className="flex items-baseline gap-3">
        <h3 className="min-w-0 break-words text-lg font-medium">{item.name}</h3>
        <span aria-hidden className="min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-current/30" />
        {item.price && <span className="max-w-[45%] shrink-0 text-right font-medium tabular-nums">{item.price}</span>}
      </div>
      {item.description && <p className={`mt-1 max-w-prose text-sm ${muted}`}>{item.description}</p>}
      <Meta item={item} muted={muted} />
      {edit}
    </li>
  );
}

export function Menu({ eyebrow, heading, intro, layout, items, footnote, tone, puck, id, headingLevel }: MenuProps) {
  const t = TONES[tone] ?? TONES.default;
  const groups = groupMenu(items.filter((i) => i.name));
  // Editor-only item controls (null on public renders). Indexes match the raw array: render props keep its order.
  const editing = puck?.isEditing && id;
  const edit = (item: MenuItem) => editing && <ItemActions id={id} prop="items" index={items.indexOf(item)} />;
  const add = (g: { title: string }) =>
    editing && <ItemActions id={id} prop="items" blank={{ ...blankDish, section: g.title }} addLabel="+ Ajouter un plat" />;
  const leads = items.filter((i) => i.name && i.image).slice(0, 2);
  const sectionTitle = "text-xs font-semibold uppercase tracking-[0.25em]";
  return (
    <section className={`px-6 py-20 ${t.section}`}>
      {(eyebrow || heading || intro) && (
        <header className={`mx-auto mb-12 ${layout === "list" || layout === "ticket" ? "max-w-2xl text-center" : layout === "accordion" ? "max-w-3xl" : "max-w-6xl"}`}>
          {eyebrow && <p className={`${sectionTitle} ${t.muted}`}>{eyebrow}</p>}
          {heading && <Heading level={headingLevel} className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</Heading>}
          {intro && <p className={`mt-4 max-w-2xl text-pretty ${layout === "list" || layout === "ticket" ? "mx-auto" : ""} ${t.muted}`}>{intro}</p>}
        </header>
      )}

      {layout === "accordion" ? (
        // Index you open (Le Petit Bleu): native <details>, no JS. Every section is open in the editor so edits stay visible.
        groups.length > 0 && (
          <div className="mx-auto max-w-3xl border-t border-current/25">
            {groups.map((g, gi) => (
              <details key={gi} open={gi === 0 || !!puck?.isEditing} className="group border-b border-current/25">
                <summary className="flex cursor-pointer list-none items-baseline gap-4 py-5 font-mono text-base tracking-[0.12em] uppercase sm:text-lg [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1 break-words">{g.title || "La carte"}</span>
                  <span className={`text-xs tabular-nums ${t.muted}`}>{String(g.items.length).padStart(2, "0")}</span>
                  <span aria-hidden className="text-2xl leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <ul className="divide-y divide-current/10 pb-6">
                  {g.items.map((item, i) => (
                    <Row key={i} item={item} muted={t.muted} edit={edit(item)} />
                  ))}
                </ul>
                {add(g)}
              </details>
            ))}
          </div>
        )
      ) : layout === "ticket" ? (
        groups.length > 0 && (
          // Printed counter sheet: perforated edges come from the .ticket-perforated mask (globals.css);
          // motion-card sits on an unmasked wrapper so hover shadows are not clipped.
          <div className="motion-card mx-auto max-w-xl">
            <div data-ornament="shape" className="ticket-perforated bg-card px-5 py-10 font-mono text-card-foreground sm:px-10">
              {groups.map((g, gi) => (
                <div key={gi} className={gi ? "mt-8" : ""}>
                  {g.title && <h3 className="border-y-4 border-double border-current py-2 text-center text-xs font-bold tracking-[0.25em] uppercase">{g.title}</h3>}
                  <ul className="divide-y divide-dashed divide-current/40">
                    {g.items.map((item, i) => (
                      <li key={i} className="py-3">
                        <div className="flex items-baseline justify-between gap-4">
                          <h4 className="min-w-0 text-sm font-bold break-words uppercase">{item.name}</h4>
                          {item.price && <span className="shrink-0 text-xl font-bold tabular-nums">{item.price}</span>}
                        </div>
                        {item.description && <p className="mt-1 text-xs leading-relaxed">{item.description}</p>}
                        <Meta item={item} muted="" />
                        {edit(item)}
                      </li>
                    ))}
                  </ul>
                  {add(g)}
                </div>
              ))}
            </div>
          </div>
        )
      ) : layout === "lead" || layout === "gazette" ? (
        // Dish photos lead, the price list stays ruled: `lead` = photos in a left column, `gazette` = photos in a row over 3 columns.
        <div className={`mx-auto grid max-w-6xl gap-12 ${layout === "lead" && leads.length ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" : ""}`}>
          {leads.length > 0 && (
            <div className={layout === "gazette" ? `grid gap-4 ${leads.length > 1 ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : ""}` : "grid content-start gap-8"}>
              {leads.map((item, i) => (
                <figure key={i}>
                  <div className="motion-media overflow-hidden rounded-[var(--radius)] bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                    <img src={item.image} alt={typeof item.name === "string" ? item.name : ""} loading="lazy" className={`w-full object-cover ${layout === "gazette" ? "h-56 sm:h-96" : i ? "aspect-[3/2]" : "aspect-[4/5]"}`} />
                  </div>
                </figure>
              ))}
            </div>
          )}
          <div className={layout === "gazette" ? "grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" : "space-y-10"}>
            {groups.map((g, gi) => (
              <div key={gi} className="min-w-0">
                {g.title && <h3 className={`border-b-2 border-current pb-2 ${sectionTitle}`}>{g.title}</h3>}
                <ul className="divide-y divide-current/15">
                  {g.items.map((item, i) => (
                    <li key={i} className="py-3">
                      <div className="flex items-baseline justify-between gap-4">
                        <h4 className="min-w-0 break-words font-medium">{item.name}</h4>
                        {item.price && <span className="max-w-[50%] shrink-0 text-right font-medium tabular-nums">{item.price}</span>}
                      </div>
                      {item.description && <p className={`mt-1 max-w-prose text-sm ${t.muted}`}>{item.description}</p>}
                      <Meta item={item} muted={t.muted} />
                      {edit(item)}
                    </li>
                  ))}
                </ul>
                {add(g)}
              </div>
            ))}
          </div>
        </div>
      ) : layout === "cards" ? (
        <div className="mx-auto max-w-6xl space-y-14">
          {groups.map((g, gi) => (
            <div key={gi}>
              {g.title && <h3 className={`mb-6 ${sectionTitle}`}>{g.title}</h3>}
              {g.items.some((x) => x.image) && (
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.filter((x) => x.image).map((item, i) => (
                    <li key={i} className={`motion-card motion-media flex flex-col overflow-hidden rounded-[var(--radius)] border ${t.card}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                      <img src={item.image} alt={typeof item.name === "string" ? item.name : ""} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-baseline justify-between gap-4">
                          <h4 className="min-w-0 break-words text-lg font-medium">{item.name}</h4>
                          {item.price && <span className="shrink-0 font-medium tabular-nums">{item.price}</span>}
                        </div>
                        {item.description && <p className={`mt-2 text-sm ${t.muted}`}>{item.description}</p>}
                        <Meta item={item} muted={t.muted} />
                        {edit(item)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {g.items.some((x) => !x.image) && (
                <ul className={`grid gap-x-16 divide-y divide-current/10 border-y border-current/20 lg:grid-cols-2 lg:divide-y-0 ${g.items.some((x) => x.image) ? "mt-6" : ""}`}>
                  {g.items.filter((x) => !x.image).map((item, i) => (
                    <Row key={i} item={item} muted={t.muted} edit={edit(item)} />
                  ))}
                </ul>
              )}
              {add(g)}
            </div>
          ))}
        </div>
      ) : (
        <div className={`mx-auto ${layout === "columns" ? "grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-2" : "max-w-2xl space-y-12"}`}>
          {groups.map((g, gi) => (
            <div key={gi} className="min-w-0">
              {g.title && (
                <h3 className={`border-b border-current/20 pb-3 ${sectionTitle} ${layout === "list" ? "text-center" : ""}`}>{g.title}</h3>
              )}
              <ul className="divide-y divide-current/10">
                {g.items.map((item, i) => (
                  <Row key={i} item={item} muted={t.muted} edit={edit(item)} />
                ))}
              </ul>
              {add(g)}
            </div>
          ))}
        </div>
      )}

      {footnote && <p className={`mx-auto mt-12 max-w-2xl text-center text-xs ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const MenuConfig: ComponentConfig<MenuProps> = {
  label: "Carte",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    layout: {
      type: "select",
      label: "Style",
      options: [
        { label: "Single column (dotted leaders)", value: "list" },
        { label: "Two columns", value: "columns" },
        { label: "Cards with photos", value: "cards" },
        { label: "Dish photos + ruled price list", value: "lead" },
        { label: "Two dish photos over price columns", value: "gazette" },
        { label: "Printed ticket (counter sheet)", value: "ticket" },
        { label: "Accordion index (sections you open)", value: "accordion" },
      ],
    },
    items: {
      type: "array",
      label: "Dishes",
      arrayFields: {
        section: { type: "text", label: "Section (e.g. Entrées)" },
        name: { type: "text", label: "Dish", contentEditable: true },
        description: { type: "textarea", label: "Description", contentEditable: true },
        price: { type: "text", label: "Price (e.g. 24 €)", contentEditable: true },
        allergens: { type: "text", label: "Allergens", contentEditable: true },
        pairing: { type: "text", label: "Wine / drink pairing", contentEditable: true },
        image: { type: "text", label: "URL de l’image" },
      },
      defaultItemProps: blankDish,
      getItemSummary: (item) => [item.section, item.name].filter(Boolean).join(" · ") || "Plat",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
    headingLevel: headingField,
  },
  defaultProps: {
    eyebrow: "La carte",
    heading: "Nos plats",
    intro: "",
    layout: "list",
    items: [
      { section: "Entrées", name: "Velouté de saison", description: "Légumes du marché, huile d'herbes.", price: "12 €", allergens: "lait", pairing: "", image: "" },
      { section: "Plats", name: "Plat du jour", description: "Selon l'arrivage.", price: "24 €", allergens: "", pairing: "", image: "" },
    ],
    footnote: "Prix en euros, service compris. Liste des allergènes disponible sur demande.",
    tone: "default",
  },
  render: Menu,
};
