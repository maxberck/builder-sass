import type { ComponentConfig } from "@measured/puck";
import { pickVariant, variantOptions } from "./tones";

// Header treatments (structure, not color): see .claude/rules/design-pipeline.md for which site uses which.
const VARIANTS = [
  ["bar", "Bar (brand left, links right)"],
  ["minimal", "Minimal (spaced caps, hairline)"],
  ["centered", "Centered (brand over links)"],
  ["ribbon", "Ribbon (info strip + bar)"],
  ["overlay", "Overlay (transparent over a full-bleed hero)"],
] as const;
export type NavbarVariant = (typeof VARIANTS)[number][0];

export type NavbarProps = { variant?: NavbarVariant; brand: string; tagline?: string; links: { label: string; href: string }[] };

export const navbarVariant = (p: Pick<NavbarProps, "variant">) => pickVariant(p.variant, VARIANTS.map((v) => v[0]));

function Links({ links, className, linkClass = "hover:text-primary" }: { links: NavbarProps["links"]; className: string; linkClass?: string }) {
  return (
    <ul className={className}>
      {links.map((l, i) => (
        <li key={i}>
          <a href={l.href} className={linkClass}>{l.label}</a>
        </li>
      ))}
    </ul>
  );
}

export function Navbar(props: NavbarProps) {
  const { brand, tagline, links } = props;
  switch (navbarVariant(props)) {
    case "minimal":
      return (
        <nav className="border-b border-border bg-background px-6 py-6 text-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
            <span className="site-heading text-base tracking-[0.35em] uppercase">{brand}</span>
            <Links links={links} className="flex flex-wrap gap-x-8 gap-y-1 text-xs tracking-[0.2em] uppercase" />
          </div>
        </nav>
      );
    case "centered":
      return (
        <nav className="bg-background px-6 pt-8 pb-0 text-center text-foreground">
          <span className="site-heading block text-3xl sm:text-4xl">{brand}</span>
          {tagline && <p className="mt-1 text-xs tracking-[0.3em] text-muted-foreground uppercase">{tagline}</p>}
          <Links
            links={links}
            className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-x-5 gap-y-2 border-y border-foreground/70 py-3 text-xs tracking-wide uppercase sm:gap-x-8 sm:text-sm"
          />
        </nav>
      );
    case "ribbon":
      return (
        <header className="text-foreground">
          {tagline && <p className="bg-primary px-6 py-2 text-center text-xs font-medium tracking-wide text-primary-foreground">{tagline}</p>}
          <nav className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border bg-card px-6 py-5">
            <span className="site-heading text-2xl italic">{brand}</span>
            <Links
              links={links}
              className="flex flex-wrap gap-1 text-sm sm:gap-2"
              linkClass="inline-block rounded-[var(--radius)] px-2 py-1.5 hover:bg-muted sm:px-3"
            />
          </nav>
        </header>
      );
    case "overlay":
      // Sits on the next block (meant for a full-bleed ShowcaseHero); the site root is `relative`. Its own black/55 backing
      // keeps white text >= 4.8:1 even when a client puts it above a light block.
      return (
        <nav className="absolute inset-x-0 top-0 z-10 flex bg-black/55 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-5 text-white">
          <span className="site-heading text-xl">{brand}</span>
          <Links links={links} className="flex flex-wrap gap-x-6 gap-y-1 text-sm" linkClass="underline-offset-4 hover:underline" />
        </nav>
      );
    default:
      return (
        <nav className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-background px-6 py-4 text-foreground">
          <span className="whitespace-nowrap text-lg font-semibold">{brand}</span>
          <Links links={links} className="flex flex-wrap gap-x-5 gap-y-1 text-sm" />
        </nav>
      );
  }
}

export const NavbarConfig: ComponentConfig<NavbarProps> = {
  // Structural block: clients edit text/links but can't move or remove it.
  permissions: { delete: false, drag: false, duplicate: false },
  fields: {
    variant: { type: "select", label: "Style", options: variantOptions(VARIANTS) },
    brand: { type: "text", label: "Brand", contentEditable: true },
    tagline: { type: "text", label: "Tagline (centered / ribbon)", contentEditable: true },
    links: {
      type: "array",
      label: "Links",
      arrayFields: { label: { type: "text", contentEditable: true }, href: { type: "text" } },
      getItemSummary: (item) => item.label || "Link",
    },
  },
  defaultProps: { variant: "bar", brand: "My Business", links: [{ label: "Contact", href: "#contact" }] },
  render: Navbar,
};
