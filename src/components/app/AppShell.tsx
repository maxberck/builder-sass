import type { ReactNode } from "react";
import { KeyRound, LayoutGrid, LogOut, Palette, Radar, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { logoutAction } from "@/app/login/actions";
import { Dock } from "@/components/app/Dock";
import { BRAND, focus } from "@/components/landing/ui";
import { segments, segmentState } from "@/components/ui/pills";
import { homePath, type Session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Item = { href: string; label: string };
// The first item is the landing view: keep it equal to homePath(role).
const NAV: Record<Session["role"], (Item & { icon: ReactNode })[]> = {
  ADMIN: [
    { href: "/admin/sites", label: "catalogue", icon: <LayoutGrid /> },
    { href: "/admin/clients", label: "clients", icon: <Users /> },
    { href: "/admin/scraper", label: "prospection", icon: <Radar /> },
    { href: "/admin/styles", label: "styles", icon: <Palette /> },
  ],
  CLIENT: [
    { href: "/dashboard", label: "mes sites", icon: <LayoutGrid /> },
    { href: "/dashboard/profil", label: "profil", icon: <UserRound /> },
  ],
};

function Segments({ items, current }: { items: Item[]; current: string }) {
  return items.map((n) => {
    const A = n.href.startsWith("/editor/") ? "a" : Link; // see PageLinks
    return (
      <li key={n.href}>
        <A href={n.href} className={segmentState} aria-current={n.href === current ? "page" : undefined}>{n.label}</A>
      </li>
    );
  });
}

/** Frame of every dashboard page: grey canvas, logo, dock, container and h1. Not a guard: the page calls require*() itself. */
export async function AppShell({ role, current, heading, tail, intro, site, children }: {
  role: Session["role"];
  current: string;
  heading: string;
  tail: string;
  intro?: string;
  /** Site-scoped pages: adds the site's own row of links. */
  site?: { id: string; name: string; proposal?: boolean };
  children: ReactNode;
}) {
  const received = role === "ADMIN" ? await prisma.order.count({ where: { status: "RECEIVED" } }) : 0;
  return (
    // Grey canvas, so the secondary text is darker here: 4.5:1 on it too.
    <div className="min-h-dvh bg-muted text-foreground [--muted-foreground:oklch(0.5_0_0)] max-md:pb-20 md:pl-18">
      <a href="#contenu" className={`sr-only rounded-full bg-foreground px-4 py-3 text-background focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 ${focus}`}>
        Aller au contenu
      </a>
      <header className="mx-auto flex max-w-6xl px-4 py-5 sm:px-6">
        <Link href={homePath(role)} className={`flex items-center gap-2.5 rounded-lg ${focus}`} aria-label={`${BRAND.name}, ${NAV[role][0].label}`}>
          <span aria-hidden className="grid size-8 place-items-center rounded-[0.6rem] bg-foreground">
            <span className="h-2.5 w-4 rounded-b-[3px] border-2 border-t-0 border-background" />
          </span>
          <span className="text-lg font-bold uppercase tracking-tight">{BRAND.name}</span>
        </Link>
      </header>
      <Dock
        label="Navigation principale"
        side="left"
        items={[
          ...NAV[role].map((n) => ({
            ...n,
            current: n.href === current,
            ...(received > 0 && n.href === "/admin/clients" && { badge: { count: received, label: `${received} commande${received > 1 ? "s reçues" : " reçue"}` } }),
          })),
          { href: "/change-password", label: "mot de passe", icon: <KeyRound />, current: current === "/change-password" },
          { label: "se déconnecter", icon: <LogOut />, action: logoutAction, danger: true },
        ]}
      />

      <main id="contenu" className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pt-10">
        <h1 className="text-3xl font-semibold tracking-tight text-balance break-words sm:text-4xl">
          {heading} <span className="text-muted-foreground">{tail}</span>
        </h1>
        {intro && <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{intro}</p>}
        {site && (
          <nav aria-label={`Site ${site.name}`} className="mt-6">
            <ul className={segments}>
              <Segments
                current={current}
                items={[
                  { href: `/editor/${site.id}`, label: "Modifier" },
                  { href: `/dashboard/sites/${site.id}/domains`, label: "Domaines" },
                  { href: `/dashboard/sites/${site.id}/messages`, label: "Messages" },
                  ...(site.proposal ? [{ href: `/dashboard/sites/${site.id}/proposition`, label: "Proposition" }] : []),
                ]}
              />
            </ul>
          </nav>
        )}
        <div className="mt-10 space-y-12">{children}</div>
      </main>
    </div>
  );
}
