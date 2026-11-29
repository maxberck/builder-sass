import type { ComponentConfig } from "@measured/puck";
import { MapPin, Phone, Mail } from "lucide-react";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, headingField, Heading, pickVariant, variantOptions, type Tone } from "./tones";

const LAYOUTS = [
  ["card", "Card (boxed hours table)"],
  ["ruled", "Ruled (hairline rows, no box)"],
  ["board", "Board (inverse panel, mono figures)"],
] as const;
export type HoursLayout = (typeof LAYOUTS)[number][0];
export const hoursLayout = (p: { layout?: unknown }) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

// Practical info: opening hours table + address, phone, email and a map link.
export type HoursAndAddressProps = {
  layout?: HoursLayout;
  heading: string;
  hours: { days: string; time: string }[];
  address: string;
  phone: string;
  email: string;
  mapUrl: string;
  note: string;
  tone: Tone;
  headingLevel?: "h2" | "h1";
} & Editable;

const blankHours = { days: "Jours", time: "" };

export function HoursAndAddress(props: HoursAndAddressProps) {
  const { heading, hours, address, phone, email, mapUrl, note, tone, puck, id } = props;
  const editing = puck?.isEditing && id;
  const t = TONES[tone] ?? TONES.default;
  const layout = hoursLayout(props);
  const table = {
    card: { dl: `divide-y divide-current/10 rounded-[var(--radius)] border px-6 ${t.card}`, dt: "font-medium", dd: `tabular-nums ${t.muted}` },
    ruled: { dl: "divide-y divide-current/25 border-y border-current/25", dt: "text-xs font-medium uppercase tracking-[0.18em]", dd: "tabular-nums" },
    // Inverse board: foreground/background pair (>= 4.5:1 in every preset), no opacity on the text.
    board: { dl: "divide-y divide-background/20 rounded-[var(--radius)] bg-foreground px-6 font-mono text-sm text-background", dt: "uppercase", dd: "tabular-nums" },
  }[layout];
  const link = "underline-offset-4 hover:underline";
  return (
    <section className={`px-6 py-20 ${t.section}`}>
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          {heading && <Heading level={props.headingLevel} className="text-3xl text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-[2.75rem]">{heading}</Heading>}
          {note && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{note}</p>}
          <address className="mt-8 space-y-3 not-italic">
            {address && (
              <p className="flex gap-3">
                <MapPin className="mt-1 size-4 shrink-0" aria-hidden />
                <span className="whitespace-pre-line">
                  {mapUrl ? <a href={mapUrl} className={link} target="_blank" rel="noopener noreferrer">{address}</a> : address}
                </span>
              </p>
            )}
            {phone && (
              <p className="flex gap-3">
                <Phone className="mt-1 size-4 shrink-0" aria-hidden />
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={link}>{phone}</a>
              </p>
            )}
            {email && (
              <p className="flex gap-3">
                <Mail className="mt-1 size-4 shrink-0" aria-hidden />
                <a href={`mailto:${email}`} className={link}>{email}</a>
              </p>
            )}
          </address>
        </div>
        <dl className={`self-start ${table.dl}`}>
          {hours.map((h, i) => (
            <div key={i} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
              <dt className={table.dt}>{h.days}</dt>
              <dd className={table.dd}>{h.time}</dd>
              {editing && <ItemActions id={id} prop="hours" index={i} />}
            </div>
          ))}
          {editing && <div className="py-4"><ItemActions id={id} prop="hours" blank={blankHours} addLabel="+ Ajouter une ligne" /></div>}
        </dl>
      </div>
    </section>
  );
}

export const HoursAndAddressConfig: ComponentConfig<HoursAndAddressProps> = {
  fields: {
    layout: { type: "select", label: "Hours style", options: variantOptions(LAYOUTS) },
    heading: { type: "text", label: "Heading", contentEditable: true },
    note: { type: "textarea", label: "Note (e.g. booking policy)", contentEditable: true },
    hours: {
      type: "array",
      label: "Opening hours",
      arrayFields: { days: { type: "text", label: "Days", contentEditable: true }, time: { type: "text", label: "Hours", contentEditable: true } },
      defaultItemProps: blankHours,
      getItemSummary: (item) => item.days || "Jours",
    },
    address: { type: "textarea", label: "Address", contentEditable: true },
    mapUrl: { type: "text", label: "Map link" },
    phone: { type: "text", label: "Phone" },
    email: { type: "text", label: "Email" },
    tone: toneField,
    headingLevel: headingField,
  },
  defaultProps: {
    layout: "card",
    heading: "Horaires & accès",
    note: "",
    hours: [
      { days: "Mardi – Samedi", time: "12:00 – 14:00 · 19:00 – 22:00" },
      { days: "Dimanche – Lundi", time: "Fermé" },
    ],
    address: "Rue de l'Exemple 1\n1000 Bruxelles",
    mapUrl: "",
    phone: "",
    email: "",
    tone: "default",
  },
  render: HoursAndAddress,
};
