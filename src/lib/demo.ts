// Read-only previews of the restaurant demo sites at /demo/<site>/<page>, on the app domain.
// Built from the in-repo seed data (prisma/restaurants), never from the DB: the app domain carries the admin
// cookie, so it must not render client-editable Puck content (see the host check in src/app/%5Fsites).
import type { PuckData } from "@/config/puck.config";
import { RESTAURANTS } from "../../prisma/restaurants";
import type { DemoPage, RestaurantSeed } from "../../prisma/restaurants/kit";

export const demoSiteKey = (r: RestaurantSeed) => r.domain.replace(/\.localhost$/, "");
export const demoHref = (r: RestaurantSeed) => `/demo/${demoSiteKey(r)}`;

export function findDemoPage(site: string, slug: string[] | undefined): { restaurant: RestaurantSeed; page: DemoPage } | null {
  const restaurant = RESTAURANTS.find((r) => demoSiteKey(r) === site);
  const path = "/" + (slug ?? []).join("/");
  const page = restaurant?.pages.find((p) => p.slug === path);
  return restaurant && page ? { restaurant, page } : null;
}

/** Deep copy where every `href`/`*Href` that is a same-site path ("/x", not "//x") is moved under `base`. */
export function prefixDemoLinks<T>(value: T, base: string): T {
  if (Array.isArray(value)) return value.map((v) => prefixDemoLinks(v, base)) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [
      k,
      /href$/i.test(k) && typeof v === "string" && v.startsWith("/") && !v.startsWith("//")
        ? base + (v === "/" ? "" : v)
        : prefixDemoLinks(v, base),
    ]),
  ) as T;
}

/** Puck data for one demo page, shaped like prisma/seed-restaurants.ts writes it, with links and form made preview-safe. */
export function demoData({ restaurant, page }: { restaurant: RestaurantSeed; page: DemoPage }): PuckData {
  const content = prefixDemoLinks(page.content, `/demo/${demoSiteKey(restaurant)}`).map((b) =>
    b.type === "ContactForm" ? { ...b, props: { ...b.props, preview: true } } : b,
  );
  return { root: { props: { title: page.title, description: page.description, theme: restaurant.theme, motion: restaurant.motion } }, content } as PuckData;
}

/**
 * Which #modeles cards span two columns, per breakpoint, so the grid never ends on (or leaves) an empty cell.
 * md = 2 columns: the first card, plus the last one when the count is even.
 * lg = 3 columns: the first card; n % 3 = 1 → also the last; n % 3 = 0 (n ≥ 9) → also cards n-6 and n-1
 * (each sits after one single card, so every row is 3 singles or single + wide).
 */
export function wideCard(i: number, n: number): { md: boolean; lg: boolean } {
  const md = i === 0 || (n % 2 === 0 && i === n - 1);
  const r = n % 3;
  const lg = r === 2 ? i === 0 : r === 1 ? i === 0 || i === n - 1 : n >= 9 && (i === 0 || i === n - 6 || i === n - 1);
  return { md, lg };
}

/**
 * Landing #modeles shows a curated set, not every demo: the widest range of styles, light and dark fields,
 * and all five motion presets. Every other demo stays routable at /demo/<site> and is linked in one line below the grid.
 */
export const FEATURED_DEMO_IDS = [
  "demo-resto-nordique", // Japandi, bone paper, calm
  "demo-resto-kuro", // Tenebrism, black field, dramatic
  "demo-resto-braise", // Neo-Brutalism, brutal
  "demo-resto-marais", // Art Deco, deco
  "demo-resto-lierre", // Art Nouveau, deco
  "demo-resto-alpage", // Swiss International, calm
  "demo-resto-canal", // Memphis, warm
  "demo-resto-fosse", // South West, brutal
  "demo-resto-pistil", // Pointillism, warm
] as const;
const featured = new Set<string>(FEATURED_DEMO_IDS);
export const featuredDemos = RESTAURANTS.filter((r) => featured.has(r.id));
export const otherDemos = RESTAURANTS.filter((r) => !featured.has(r.id));
