import type { ComponentConfig } from "@measured/puck";
import { ContactFormFields } from "./ContactFormFields";
import { TONES, toneField, type Tone } from "./tones";

// Adapted from Astryx "contact-form": intro + highlight cards + flat single-column form, one submit.
// Submissions go to POST /api/contact and land in the site owner's dashboard inbox (ContactMessage).
export type ContactFormProps = {
  anchorId: string;
  heading: string;
  intro: string;
  highlights: { title: string; description: string }[];
  showPhone: boolean;
  submitLabel: string;
  tone: Tone;
  /** Set by the /demo preview route only (not an editor field): the form shows but can't submit. */
  preview?: boolean;
};

const input = "w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ContactForm({ anchorId, heading, intro, highlights, showPhone, submitLabel, tone, preview }: ContactFormProps) {
  const t = TONES[tone] ?? TONES.default;
  return (
    <section id={anchorId || undefined} className={`px-6 py-16 ${t.section}`}>
      <div className="mx-auto flex max-w-2xl flex-col gap-8">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{heading}</h2>
          {intro && <p className={`mt-3 ${t.muted}`}>{intro}</p>}
        </div>
        {highlights.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {highlights.map((h, i) => (
              <div key={i} className={`rounded-xl border p-4 ${t.card}`}>
                <p className="font-semibold">{h.title}</p>
                <p className={`mt-1 text-sm ${t.muted}`}>{h.description}</p>
              </div>
            ))}
          </div>
        )}
        <ContactFormFields
          showPhone={showPhone}
          submitLabel={submitLabel}
          preview={preview}
          inputClass={input}
          // On the brand band a bg-primary button would vanish into the section: invert it.
          buttonClass={tone === "primary" ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/80"}
        />
      </div>
    </section>
  );
}

export const ContactFormConfig: ComponentConfig<ContactFormProps> = {
  fields: {
    anchorId: { type: "text", label: "Anchor id (for #links)" },
    heading: { type: "text", label: "Heading" },
    intro: { type: "textarea", label: "Intro" },
    highlights: {
      type: "array",
      label: "Highlights",
      arrayFields: { title: { type: "text" }, description: { type: "textarea" } },
      getItemSummary: (item) => item.title || "Highlight",
    },
    showPhone: {
      type: "radio",
      label: "Phone field",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    submitLabel: { type: "text", label: "Submit label" },
    tone: toneField,
  },
  defaultProps: {
    anchorId: "contact",
    heading: "Parlons de votre projet",
    intro: "Décrivez votre besoin, nous revenons vers vous sous 24 heures.",
    highlights: [
      { title: "Réponse rapide", description: "Retour sous un jour ouvrable." },
      { title: "Sur mesure", description: "Un devis adapté à votre besoin." },
      { title: "Sans engagement", description: "Premier échange gratuit." },
    ],
    showPhone: true,
    submitLabel: "Envoyer le message",
    tone: "default",
  },
  render: ContactForm,
};
