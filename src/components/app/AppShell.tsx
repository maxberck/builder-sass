import type { ReactNode } from "react";
import Link from "next/link";
import { logoutAction } from "@/app/login/actions";
import { StickyHeader } from "@/components/landing/motion";
import { BRAND, chipState, Fill, focus, SectionTitle } from "@/components/landing/ui";
import { Button } from "@/components/ui/button";
import { homePath, type Session } from "@/lib/auth";

type Item = { href: string; label: string };
// The first item is the landing view: keep it equal to homePath(role).
const NAV: Record<Session["role"], Item[]> = {
  ADMIN: [
    { href: "/admin/sites", label: "catalogue" },
    { href: "/admin/clients", label: "clients" },
    { href: "/admin/scraper", label: "prospection" },
  ],
  CLIENT: [{ href: "/dashboard", label: "mes sites" }],
};

function Chips({ items, current }: { items: Item[]; current: string }) {
  return items.map((n) => {
    const A = n.href.startsWith("/editor/") ? "a" : Link; // see PageLinks
    return (
      <li key={n.href}>
        <A href={n.href} className={chipState} aria-current={n.href === current ? "page" : undefined}>
          <Fill>
            <span aria-hidden className={n.href === current ? "" : "text-cobalt"}>/</span>
            {n.label}
          </Fill>
        </A>
      </li>
    );
  });
}

/** Frame of every dashboard page: the landing's header, container and h1. Not a guard: the page calls require*() itself. */
export function AppShell({ role, current, heading, tail, intro, site, children }: {
  role: Session["role"];
  current: string;
  heading: string;
  tail: string;
  intro?: string;
  /** Site-scoped pages: adds the site's own row of links. */
  site?: { id: string; name: string };
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh text-foreground">
      <a href="#contenu" className={`sr-only bg-foreground px-4 py-3 text-background focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 ${focus}`}>
        Aller au contenu
      </a>
      {/* Not sticky below md: the wrapped nav would eat a landscape phone screen. */}
      <StickyHeader className="max-md:relative">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link href={homePath(role)} className={`flex items-center gap-2.5 ${focus}`} aria-label={`${BRAND.name}, ${NAV[role][0].label}`}>
            <span aria-hidden className="grid size-8 place-items-center bg-foreground">
              <span className="h-3 w-5 border-2 border-t-0 border-background" />
            </span>
            <span className="text-lg font-bold uppercase tracking-tight">{BRAND.name}</span>
          </Link>
          <nav aria-label="Navigation principale">
            <ul className="flex flex-wrap items-center gap-2">
              <Chips items={[...NAV[role], { href: "/change-password", label: "mot de passe" }]} current={current} />
              <li>
                <form action={logoutAction}>
                  <Button type="submit" size="sm" variant="outline">Se déconnecter</Button>
                </form>
              </li>
            </ul>
          </nav>
        </div>
      </StickyHeader>

      <main id="contenu" className="mx-auto max-w-6xl px-4 pt-10 pb-24 sm:px-6 md:pt-16">
        <SectionTitle id="page-title" as="h1" heading={heading} tail={tail} />
        {intro && <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{intro}</p>}
        {site && (
          <nav aria-label={`Site ${site.name}`} className="mt-6">
            <ul className="flex flex-wrap gap-2">
              <Chips
                current={current}
                items={[
                  { href: `/editor/${site.id}`, label: "modifier" },
                  { href: `/dashboard/sites/${site.id}/domains`, label: "domaines" },
                  { href: `/dashboard/sites/${site.id}/messages`, label: "messages" },
                ]}
              />
            </ul>
          </nav>
        )}
        <div className="mt-10 space-y-16">{children}</div>
      </main>
    </div>
  );
}
