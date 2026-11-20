import type { ComponentConfig } from "@measured/puck";

export type FooterProps = { text: string; email: string };

export function Footer({ text, email }: FooterProps) {
  return (
    <footer className="border-t border-border bg-muted px-6 py-8 text-center text-sm text-muted-foreground">
      <p>{text}</p>
      {email && (
        <a href={`mailto:${email}`} className="mt-2 inline-block hover:text-primary">{email}</a>
      )}
    </footer>
  );
}

export const FooterConfig: ComponentConfig<FooterProps> = {
  // Structural block: clients edit text but can't move or remove it.
  permissions: { delete: false, drag: false, duplicate: false },
  fields: {
    text: { type: "text", label: "Text" },
    email: { type: "text", label: "Contact email" },
  },
  defaultProps: { text: `© ${new Date().getFullYear()} My Business`, email: "" },
  render: Footer,
};
