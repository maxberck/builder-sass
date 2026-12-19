// Read-only previews of the restaurant demo sites at /demo/<site>/<page>, on the app domain.
// Built from the in-repo seed data (prisma/restaurants), never from the DB: the app domain carries the admin
// cookie, so it must not render client-editable Puck content (see the host check in src/app/%5Fsites).
import type { PuckData } from "@/config/puck.config";
import { RESTAURANTS } from "../../prisma/restaurants";
import type { DemoPage, RestaurantSeed } from "../../prisma/restaurants/kit";

export const demoSiteKey = (r: RestaurantSeed) => r.domain.replace(/\.localhost$/, "");
export const demoHref = (r: RestaurantSeed) => `/demo/${demoSiteKey(r)}`;
export const trialHref = (r: RestaurantSeed) => `/essai?modele=${demoSiteKey(r)}`;
export const orderHref = (r?: RestaurantSeed) => (r ? `/commander?modele=${demoSiteKey(r)}` : "/commander");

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

/** Read-only copy of Puck blocks served under `base` (/demo/<site>, /preview/<token>): links moved under it, form submit off. */
export function previewContent<T extends { type: string; props: object }>(content: T[], base: string): T[] {
  return prefixDemoLinks(content, base).map((b) => (b.type === "ContactForm" ? { ...b, props: { ...b.props, preview: true } } : b));
}

/** Puck data for one demo page, shaped like prisma/seed-restaurants.ts writes it, with links and form made preview-safe. */
export function demoData({ restaurant, page }: { restaurant: RestaurantSeed; page: DemoPage }): PuckData {
  const content = previewContent(page.content, `/demo/${demoSiteKey(restaurant)}`);
  return { root: { props: { title: page.title, description: page.description, theme: restaurant.theme, motion: restaurant.motion, ornaments: "none" } }, content } as PuckData;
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
 * Landing #exemples shows 5 curated demos, one per motion preset, distinct styles, light and dark fields.
 * Only these 5 are public (`isFeaturedDemo`); the other 60 stay admin-only at /demo/<key> (closed base).
 */
export const FEATURED_DEMO_IDS = [
  "demo-resto-nordique", // Japandi, bone paper, calm
  "demo-resto-kuro", // Tenebrism, black field, dramatic
  "demo-resto-braise", // Neo-Brutalism, brutal
  "demo-resto-marais", // Art Deco, deco
  "demo-resto-canal", // Popping Colors, warm
] as const;
const featured = new Set<string>(FEATURED_DEMO_IDS);
export const featuredDemos = RESTAURANTS.filter((r) => featured.has(r.id));
/** The five models as the trial picker shows them (plain data: it crosses to a client component). */
export const trialModels = featuredDemos.map((r) => ({ id: r.id, name: r.name, style: r.showcase.style, image: r.showcase.heroImage }));
export const isFeaturedDemo = (restaurantId: string) => featured.has(restaurantId);

/** Featured demo from its route key (`demoSiteKey`, e.g. "kuro-izakaya"); anything else is null. Used by /commander?modele=. */
export function modelFromKey(key: unknown): { id: string; key: string; name: string } | null {
  if (typeof key !== "string") return null;
  const r = featuredDemos.find((d) => demoSiteKey(d) === key);
  return r ? { id: r.id, key, name: r.name } : null;
}

/** Name shown for a stored model id: null = "Autre style", an id gone from the seed shows raw. */
export function modelName(demoId: string | null): string {
  if (demoId === null) return "Autre style";
  return RESTAURANTS.find((r) => r.id === demoId)?.name ?? demoId;
}
