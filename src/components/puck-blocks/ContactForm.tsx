import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "./tones";

// Adapted from Astryx "contact-form": intro + highlight cards + flat single-column form, one submit.
// shortcut: submits as a plain HTML form (mailto: or an external form endpoint), no server-side lead capture yet.
export type ContactFormProps = {
  anchorId: string;
  heading: string;
  intro: string;
  highlights: { title: string; description: string }[];
  recipientEmail: string;
  formEndpoint: string;
  showPhone: boolean;
  submitLabel: string;
  tone: Tone;
};

const input = "w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ContactForm({ anchorId, heading, intro, highlights, recipientEmail, formEndpoint, showPhone, submitLabel, tone }: ContactFormProps) {
  const t = TONES[tone] ?? TONES.default;
  const action = formEndpoint || (recipientEmail ? `mailto:${recipientEmail}` : undefined);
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
        <form action={action} method="post" encType={formEndpoint ? undefined : "text/plain"} className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            Name
            <input name="name" required autoComplete="name" className={input} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Email
            <input name="email" type="email" required autoComplete="email" className={input} />
          </label>
          {showPhone && (
            <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
              Phone
              <input name="phone" type="tel" autoComplete="tel" className={input} />
            </label>
          )}
          <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
            Message
            <textarea name="message" required rows={5} className={input} />
          </label>
          <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground ring-1 ring-primary-foreground/20 hover:bg-primary/80 sm:col-span-2">
            {submitLabel}
          </button>
        </form>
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
    recipientEmail: { type: "text", label: "Recipient email (mailto fallback)" },
    formEndpoint: { type: "text", label: "Form endpoint URL (optional, overrides email)" },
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
    heading: "Let's talk",
    intro: "Tell us about your project and we'll get back to you within 24 hours.",
    highlights: [
      { title: "Fast reply", description: "Answer within one business day." },
      { title: "Tailored", description: "A quote adapted to your needs." },
      { title: "No commitment", description: "Free first consultation." },
    ],
    recipientEmail: "",
    formEndpoint: "",
    showPhone: true,
    submitLabel: "Send message",
    tone: "default",
  },
  render: ContactForm,
};
