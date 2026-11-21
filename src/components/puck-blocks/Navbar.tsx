import type { ComponentConfig } from "@measured/puck";

export type NavbarProps = { brand: string; links: { label: string; href: string }[] };

export function Navbar({ brand, links }: NavbarProps) {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border bg-background px-6 py-4 text-foreground">
      <span className="whitespace-nowrap text-lg font-semibold">{brand}</span>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {links.map((l, i) => (
          <li key={i}>
            <a href={l.href} className="hover:text-primary">{l.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export const NavbarConfig: ComponentConfig<NavbarProps> = {
  // Structural block: clients edit text/links but can't move or remove it.
  permissions: { delete: false, drag: false, duplicate: false },
  fields: {
    brand: { type: "text", label: "Brand" },
    links: {
      type: "array",
      label: "Links",
      arrayFields: { label: { type: "text" }, href: { type: "text" } },
      getItemSummary: (item) => item.label || "Link",
    },
  },
  defaultProps: { brand: "My Business", links: [{ label: "Contact", href: "#contact" }] },
  render: Navbar,
};
