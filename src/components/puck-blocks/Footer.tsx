import type { ComponentConfig } from "@measured/puck";
import { pickVariant, variantOptions } from "./tones";

const VARIANTS = [
  ["simple", "Simple (centered line)"],
  ["columns", "Columns (brand, address, contact)"],
  ["wordmark", "Wordmark (oversized brand)"],
] as const;
export type FooterVariant = (typeof VARIANTS)[number][0];

export type FooterProps = { variant?: FooterVariant; brand?: string; address?: string; text: string; email: string };

export const footerVariant = (p: Pick<FooterProps, "variant">) => pickVariant(p.variant, VARIANTS.map((v) => v[0]));

export function Footer(props: FooterProps) {
  const { brand, address, text, email } = props;
  const mail = email && <a href={`mailto:${email}`} className="hover:text-primary">{email}</a>;
  switch (footerVariant(props)) {
    case "columns":
      return (
        <footer className="border-t border-border bg-card px-6 py-12 text-sm text-card-foreground">
          <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
            <p className="site-heading text-2xl">{brand}</p>
            {address && <p className="whitespace-pre-line text-muted-foreground">{address}</p>}
            <div className="space-y-2 text-muted-foreground sm:text-right">
              {mail && <p>{mail}</p>}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "wordmark":
      return (
        <footer className="overflow-hidden bg-background px-6 pt-12 pb-6 text-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
            <p>{text}</p>
            {mail}
          </div>
          {/* Decorative: the brand is already announced by the navbar. */}
          <p aria-hidden className="site-heading mx-auto mt-8 max-w-6xl text-[clamp(3rem,13vw,11rem)] leading-[0.85] break-words">{brand}</p>
        </footer>
      );
    default:
      return (
        <footer className="border-t border-border bg-muted px-6 py-8 text-center text-sm text-muted-foreground">
          <p>{text}</p>
          {mail && <span className="mt-2 inline-block">{mail}</span>}
        </footer>
      );
  }
}

export const FooterConfig: ComponentConfig<FooterProps> = {
  // Structural block: clients edit text but can't move or remove it.
  permissions: { delete: false, drag: false, duplicate: false },
  fields: {
    variant: { type: "select", label: "Style", options: variantOptions(VARIANTS) },
    brand: { type: "text", label: "Brand (columns / wordmark)" },
    address: { type: "textarea", label: "Address (columns)" },
    text: { type: "text", label: "Text" },
    email: { type: "text", label: "Contact email" },
  },
  defaultProps: { variant: "simple", text: `© ${new Date().getFullYear()} My Business`, email: "" },
  render: Footer,
};
