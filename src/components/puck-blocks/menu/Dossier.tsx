import type { ComponentConfig } from "@measured/puck";
import type { ReactNode } from "react";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { pickVariant, variantOptions, TONES, toneField, glue, type Tone } from "@/components/puck-blocks/tokens/tones";

// The house list: dishes with real photographs and measured data (2026-11-30, replaces the drawn signatures). One data shape,
// sixteen grids; each demo is the only one using its layout (Lock 2 compares `type:layout`). `value` + `unit` carry the concept
// (minutes, °C, %, hours, kilos); `group` files an item (farm, month, hour, parcel). Items without a photo stay readable.
const LAYOUTS = [
  ["rows", "Rows (photo, name, big measure)"],
  ["shelf", "Shelf (columns by hour, small photos)"],
  ["farms", "Farms (group heading left, rows right)"],
  ["pricewall", "Price wall (giant prices)"],
  ["parcels", "Parcels (tall photos, then a table)"],
  ["delays", "Delays (bars as long as the lead time)"],
  ["extraction", "Extraction (big percentage, alternating photo)"],
  ["matrix", "Matrix (data table beside a photo)"],
  ["plates", "Plates (large plate photo, parts listed)"],
  ["sequence", "Sequence (numbered courses, offset photos)"],
  ["stats", "Stats (lead photo, numbers per dish)"],
  ["hours", "Hours (day line by baking hour)"],
  ["calendar", "Calendar (columns by month)"],
  ["minutes", "Minutes (one huge photo, list over it)"],
  ["tiers", "Tiers (full-width bands, one per tier)"],
  ["sheet", "Order sheet (codes, quantities, photo column)"],
] as const;
export type DossierLayout = (typeof LAYOUTS)[number][0];
export type DossierItem = { name: string; note: string; price: string; value: string; unit: string; group: string; image: string; imageAlt: string };
export type DossierProps = { layout?: DossierLayout; eyebrow: string; heading: string; intro: string; items: DossierItem[]; footnote: string; tone: Tone } & Editable;

const blank: DossierItem = { name: "Nouveau plat", note: "", price: "", value: "", unit: "", group: "", image: "", imageAlt: "" };
export const dossierLayout = (p: Pick<DossierProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

/** Items in first-seen order of their `group`. */
export function byGroup(items: DossierItem[]): [string, DossierItem[]][] {
  const m = new Map<string, DossierItem[]>();
  for (const it of items) m.set(it.group ?? "", [...(m.get(it.group ?? "") ?? []), it]);
  return [...m];
}
/** Bar length in % of the longest numeric `value` (0 when a value is not a number). */
export function share(value: unknown, items: DossierItem[]): number {
  const n = (v: unknown) => (typeof v === "string" ? Math.max(0, Number.parseFloat(v.replace(",", ".")) || 0) : 0);
  const max = Math.max(...items.map((i) => n(i.value)), 0);
  return max > 0 ? Math.round((n(value) / max) * 100) : 0;
}

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Dossier(props: DossierProps) {
  const { eyebrow, heading, intro, footnote, tone, puck, id } = props;
  const t = TONES[tone] ?? TONES.default;
  const items = props.items ?? [];
  const list = items.filter((i) => i.name);
  const layout = dossierLayout(props);
  const editing = puck?.isEditing && id;
  const edit = (it: DossierItem) => editing && <ItemActions id={id} prop="items" index={items.indexOf(it)} />;
  const pic = (it: DossierItem | undefined, cls: string) =>
    it?.image && (
      <div className="motion-media min-w-0 overflow-hidden bg-muted">
        <img src={it.image} alt={it.imageAlt ?? ""} loading="lazy" className={`w-full object-cover ${cls}`} />
      </div>
    );
  const withPhoto = list.filter((i) => i.image);
  const head = (cls = "mb-10", h = "text-4xl leading-none sm:text-5xl") => (
    <header className={cls}>
      {eyebrow && <p className="text-sm font-medium text-primary">{eyebrow}</p>}
      {heading && <h2 className={`mt-2 text-balance ${h}`}>{glue(heading)}</h2>}
      {intro && <p className={`mt-4 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
    </header>
  );
  const measure = (it: DossierItem, cls = "site-heading text-3xl tabular-nums sm:text-5xl") =>
    it.value && <p className={cls}>{it.value}{it.unit && <span className="ml-1 font-sans text-sm font-normal">{it.unit}</span>}</p>;
  const price = (it: DossierItem, cls = "") => it.price && <span className={`shrink-0 font-medium tabular-nums ${cls}`}>{it.price}</span>;

  const body = (): ReactNode => {
    switch (layout) {
      case "rows":
        return (
          <div className="mx-auto max-w-7xl px-6">
            {head()}
            <ol>
              {list.map((it, i) => (
                <li key={i} className="grid items-center gap-5 border-t border-current/30 py-5 sm:grid-cols-[14rem_minmax(0,1fr)_auto] sm:gap-10">
                  {pic(it, "h-40") || <span className="max-sm:hidden" />}
                  <div>
                    <h3 className="text-2xl sm:text-3xl">{it.name}</h3>
                    {it.note && <p className={`mt-1 max-w-prose ${t.muted}`}>{it.note}</p>}
                    {price(it)}
                    {edit(it)}
                  </div>
                  {measure(it)}
                </li>
              ))}
            </ol>
          </div>
        );
      case "shelf":
        return (
          <div className="mx-auto max-w-7xl px-6">
            {head()}
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[4fr_3fr_3fr]">
              {byGroup(list).map(([g, its], k) => (
                <div key={k}>
                  <h3 className="border-b-2 border-current pb-2 text-3xl tabular-nums">{g}</h3>
                  <ul>
                    {its.map((it, i) => (
                      <li key={i} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 border-b border-current/20 py-3">
                        {pic(it, "aspect-square") || <span />}
                        <div>
                          <div className="flex justify-between gap-3"><span className="font-medium">{it.name}</span>{price(it)}</div>
                          {it.note && <p className={`text-sm ${t.muted}`}>{it.note}</p>}
                          {it.value && <p className="text-sm font-medium text-primary">{it.value} {it.unit}</p>}
                          {edit(it)}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        );
      case "farms":
        return (
          <div className="mx-auto max-w-6xl px-6">
            {head()}
            {byGroup(list).map(([g, its], k) => (
              <div key={k} className="grid gap-x-12 gap-y-4 border-t-2 border-current py-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div>
                  <h3 className="text-3xl text-balance">{g}</h3>
                  <div className="mt-4">{pic(its.find((x) => x.image), "h-48")}</div>
                </div>
                <ul className="self-end">
                  {its.map((it, i) => (
                    <li key={i} className="border-b border-current/20 py-3">
                      <div className="flex justify-between gap-4"><span className="text-lg font-medium">{it.name}</span>{price(it)}</div>
                      <p className={`text-sm ${t.muted}`}>{it.value && <>{it.value} {it.unit}{it.note && <span aria-hidden> · </span>}</>}{it.note}</p>
                      {edit(it)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );
      case "pricewall":
        return (
          <>
            {pic(withPhoto[0], "h-56 sm:h-[26rem]")}
            <div className="mx-auto max-w-7xl px-6 pt-10">
              {head()}
              <ol className="grid gap-x-10 sm:grid-cols-2">
                {list.map((it, i) => (
                  <li key={i} className="border-t-2 border-current py-4">
                    <p className="site-heading text-6xl leading-none text-primary tabular-nums sm:text-8xl">{it.price}</p>
                    <p className="mt-2 flex justify-between gap-4"><span className="text-xl font-medium">{it.name}</span>{it.value && <span className="tabular-nums">{it.value} {it.unit}</span>}</p>
                    {it.note && <p className={`text-sm ${t.muted}`}>{it.note}</p>}
                    {edit(it)}
                  </li>
                ))}
              </ol>
            </div>
          </>
        );
      case "parcels":
        return (
          <div className="mx-auto max-w-7xl px-6">
            {head()}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">{withPhoto.slice(0, 3).map((it, i) => <div key={i} className={i === 1 ? "pt-10" : ""}>{pic(it, "h-56 sm:h-[28rem]")}</div>)}</div>
            <div className="mt-8">
              {list.map((it, i) => (
                <div key={i} className="grid gap-x-8 gap-y-1 border-t border-current/30 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)_auto] sm:items-baseline">
                  <h3 className="text-xl">{it.name}</h3>
                  <p>{it.group}{it.note && <span className={`block text-sm ${t.muted}`}>{it.note}</span>}</p>
                  <p className="tabular-nums">{it.value} {it.unit}</p>
                  {price(it)}
                  {edit(it)}
                </div>
              ))}
            </div>
          </div>
        );
      case "delays":
        return (
          <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
            <div>
              {head("", "text-3xl sm:text-4xl")}
              <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-1">{withPhoto.slice(0, 2).map((it, i) => <div key={i}>{pic(it, "h-40 lg:h-56")}</div>)}</div>
            </div>
            <ol>
              {list.map((it, i) => (
                <li key={i} className="border-b border-current/20 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h3 className="text-xl font-medium">{it.name}</h3>{price(it)}</div>
                  <div className="mt-2 flex items-center gap-3">
                    <span aria-hidden className="h-3 bg-primary" style={{ width: `${Math.max(4, share(it.value, list) * 0.75)}%` }} />
                    <span className="site-heading text-xl tabular-nums">{it.value} {it.unit}</span>
                  </div>
                  {it.note && <p className={`mt-1 text-sm ${t.muted}`}>{it.note}</p>}
                  {edit(it)}
                </li>
              ))}
            </ol>
          </div>
        );
      case "extraction":
        return (
          <div className="mx-auto max-w-6xl px-6">
            {head("mb-6 text-center [&_p]:mx-auto")}
            {list.map((it, i) => (
              <div key={i} className="grid items-center gap-6 py-8 lg:grid-cols-2 lg:gap-14">
                <div className={i % 2 ? "lg:order-2" : ""}>{pic(it, "h-60 lg:h-80")}</div>
                <div>
                  {measure(it, "site-heading text-7xl leading-none text-primary tabular-nums sm:text-8xl")}
                  <h3 className="mt-3 text-2xl">{it.name}</h3>
                  {it.group && <p className={`italic ${t.muted}`}>{it.group}</p>}
                  {it.note && <p className="mt-2 max-w-prose">{it.note}</p>}
                  {price(it)}
                  {edit(it)}
                </div>
              </div>
            ))}
          </div>
        );
      case "matrix":
        return (
          <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              {head()}
              <table className="w-full border-collapse text-left text-sm sm:text-base">
                <tbody>
                  {list.map((it, i) => (
                    <tr key={i} className="border-t border-current/30 align-top">
                      <th scope="row" className="py-3 pr-4 font-medium">{it.name}{it.note && <span className={`block text-sm font-normal ${t.muted}`}>{it.note}</span>}{edit(it)}</th>
                      <td className="py-3 pr-4 max-sm:hidden">{it.group}</td>
                      <td className="py-3 pr-4 whitespace-nowrap tabular-nums">{it.value} {it.unit}</td>
                      <td className="py-3 text-right font-medium whitespace-nowrap tabular-nums">{it.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:content-start">{withPhoto.slice(0, 2).map((it, i) => <div key={i}>{pic(it, "h-48 lg:h-72")}</div>)}</div>
          </div>
        );
      case "plates":
        return (
          <div className="mx-auto max-w-7xl px-6">
            {head()}
            {list.map((it, i) => (
              <div key={i} className="grid items-end gap-6 border-t border-current/30 py-8 lg:grid-cols-12">
                <div className={i % 2 ? "lg:col-span-7 lg:col-start-6 lg:row-start-1" : "lg:col-span-7"}>{pic(it, "h-64 sm:h-96")}</div>
                <div className={i % 2 ? "lg:col-span-4 lg:col-start-1 lg:row-start-1" : "lg:col-span-4 lg:col-start-9"}>
                  {it.group && <p className={`text-sm ${t.muted}`}>{it.group}</p>}
                  <h3 className="mt-1 text-3xl text-balance">{it.name}</h3>
                  {it.note && <p className="mt-3 whitespace-pre-line">{it.note}</p>}
                  {measure(it, "mt-4 text-sm font-medium tabular-nums")}
                  {edit(it)}
                </div>
              </div>
            ))}
          </div>
        );
      case "sequence":
        return (
          <div className="mx-auto max-w-6xl px-6">
            {head("mb-12 max-w-xl")}
            <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {list.map((it, i) => (
                <li key={i} className={i % 2 ? "sm:mt-24" : ""}>
                  {pic(it, i % 3 === 0 ? "h-80" : "h-56")}
                  <p className="mt-4 flex items-baseline gap-4"><span className="site-heading text-2xl text-primary">{it.group}</span><span className="site-heading text-2xl text-balance">{it.name}</span></p>
                  {it.note && <p className={`mt-1 ${t.muted}`}>{it.note}</p>}
                  {(it.value || it.price) && <p className="text-sm tabular-nums">{it.value} {it.unit} {it.price}</p>}
                  {edit(it)}
                </li>
              ))}
            </ol>
          </div>
        );
      case "stats":
        return (
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
              {head("mb-0")}
              {pic(withPhoto[0], "h-56 sm:h-80")}
            </div>
            <ol className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((it, i) => (
                <li key={i} className="border-t border-current/40 py-4">
                  <div className="flex items-baseline justify-between gap-4"><h3 className="text-xl font-medium">{it.name}</h3>{price(it)}</div>
                  {measure(it, "site-heading mt-2 text-4xl text-primary tabular-nums")}
                  {it.note && <p className={`mt-1 text-sm ${t.muted}`}>{it.note}</p>}
                  {edit(it)}
                </li>
              ))}
            </ol>
          </div>
        );
      case "hours":
        return (
          <div className="mx-auto max-w-7xl px-6">
            {head()}
            <ol className="border-t-2 border-current">
              {byGroup(list).map(([g, its], k) => (
                <li key={k} className="grid gap-x-10 gap-y-2 border-b border-current/30 py-5 sm:grid-cols-[minmax(9rem,min-content)_minmax(0,1fr)_12rem]">
                  <h3 className="site-heading text-4xl leading-none text-primary tabular-nums">{g}</h3>
                  <ul className="space-y-2">
                    {its.map((it, i) => (
                      <li key={i}>
                        <span className="flex justify-between gap-4"><span className="font-medium">{it.name}</span>{price(it)}</span>
                        {it.note && <span className={`text-sm ${t.muted}`}>{it.note}</span>}
                        {it.value && <span className="ml-2 text-sm font-medium">{it.value} {it.unit}</span>}
                        {edit(it)}
                      </li>
                    ))}
                  </ul>
                  {pic(its.find((x) => x.image), "h-32") || <span />}
                </li>
              ))}
            </ol>
          </div>
        );
      case "calendar":
        return (
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-end">
              {head("mb-0")}
              {pic(withPhoto[0], "h-52")}
            </div>
            <div className="mt-8 grid gap-8 sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
              {byGroup(list).map(([g, its], k) => (
                <div key={k}>
                  <h3 className="border-b-2 border-current pb-2 text-2xl">{g}</h3>
                  <ul>
                    {its.map((it, i) => (
                      <li key={i} className="border-b border-current/20 py-3">
                        <span className="block font-medium">{it.name}</span>
                        <span className="text-sm text-primary">{it.value} {it.unit}</span>
                        {it.note && <span className={`block text-sm ${t.muted}`}>{it.note}</span>}
                        {edit(it)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        );
      case "minutes":
        return (
          <div className="grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">{pic(withPhoto[0], "h-64 sm:h-[28rem]")}</div>
              {withPhoto.slice(1, 3).map((it, i) => <div key={i}>{pic(it, "h-36 sm:h-56")}</div>)}
            </div>
            <div className="px-6 py-10 lg:px-12">
              {head("mb-6")}
              <ol>
                {list.map((it, i) => (
                  <li key={i} className="grid grid-cols-[minmax(4.5rem,min-content)_minmax(0,1fr)_auto] items-baseline gap-3 border-t border-current/30 py-3">
                    {measure(it, "site-heading text-2xl text-primary tabular-nums") || <span />}
                    <span><span className="font-medium">{it.name}</span>{it.note && <span className={`block text-sm ${t.muted}`}>{it.note}</span>}{edit(it)}</span>
                    {price(it)}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        );
      case "tiers":
        return (
          <>
            <div className="mx-auto max-w-7xl px-6">{head()}</div>
            <ol>
              {list.map((it, i) => (
                <li key={i} className={i % 2 ? "bg-card text-card-foreground" : "bg-primary text-primary-foreground"}>
                  <div className="mx-auto grid max-w-7xl items-center gap-4 px-6 py-5 sm:grid-cols-[minmax(6rem,min-content)_minmax(0,1fr)_16rem]">
                    <p className="site-heading text-2xl">{it.group}</p>
                    <div>
                      <h3 className="text-2xl">{it.name}</h3>
                      {it.note && <p className="text-sm">{it.note}</p>}
                      {it.value && <p className="text-sm font-medium tabular-nums">{it.value} {it.unit}</p>}
                      {edit(it)}
                    </div>
                    {pic(it, "h-28") || <span />}
                  </div>
                </li>
              ))}
            </ol>
          </>
        );
      default:
        return (
          <div className="mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              {head()}
              <ol className="border-2 border-current bg-card text-card-foreground">
                {list.map((it, i) => (
                  <li key={i} className="grid grid-cols-[minmax(3rem,min-content)_minmax(0,1fr)_auto] items-baseline gap-x-4 border-b border-current/30 px-4 py-3 last:border-0 sm:grid-cols-[minmax(3rem,min-content)_minmax(0,1fr)_5rem_5rem]">
                    <span className="font-mono text-sm text-primary">{it.group}</span>
                    <span><span className="font-medium">{it.name}</span>{it.note && <span className="block text-sm text-muted-foreground">{it.note}</span>}{edit(it)}</span>
                    {price(it, "text-right")}
                    <span className="text-right text-sm tabular-nums max-sm:col-start-2 max-sm:text-left">{it.value} {it.unit}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:content-start">{withPhoto.slice(0, 3).map((it, i) => <div key={i}>{pic(it, "h-28 lg:h-56")}</div>)}</div>
          </div>
        );
    }
  };
  return (
    <section className={`${layout === "minutes" ? "" : layout === "pricewall" ? "pb-16" : "py-16 sm:py-24"} ${t.section}`}>
      {body()}
      {(footnote || editing) && (
        <div className="mx-auto max-w-7xl px-6">
          {editing && <div className="mt-4"><ItemActions id={id} prop="items" blank={blank} addLabel="+ Ajouter un élément" /></div>}
          {footnote && <p className={`py-6 text-sm ${t.muted}`}>{footnote}</p>}
        </div>
      )}
    </section>
  );
}

export const DossierConfig: ComponentConfig<DossierProps> = {
  label: "Liste maison",
  fields: {
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    items: {
      type: "array",
      label: "Éléments",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        value: { type: "text", label: "Measure (number)" },
        unit: { type: "text", label: "Unit" },
        group: { type: "text", label: "Groupe" },
        image: { type: "text", label: "Photo URL" },
        imageAlt: { type: "text", label: "Photo alt" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Élément",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    layout: "rows",
    eyebrow: "Aujourd'hui",
    heading: "Ce qui sort",
    intro: "",
    items: [{ name: "Plat du jour", note: "", price: "16 €", value: "12", unit: "min", group: "", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Dossier,
};
