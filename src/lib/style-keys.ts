// Pure (no server-only, no Prisma): the editor's StyleCarousel imports it too.
import type { Data } from "@measured/puck";
import { SLOT_RULES } from "@/config/slots";
import { demoData, featuredDemos } from "@/lib/demo";

export const STYLE_PROPS = ["variant", "layout", "tone"] as const;
export const ROOT_STYLE_PROPS = ["theme", "motion"] as const;

type Node = { type: string; props?: Record<string, unknown> };

/** Every style a page uses, as "<Block>.<prop>.<value>" ("root.<prop>.<value>" for the page root); descends into slots. */
function walk(data: Partial<Data> | undefined, visit: (key: string) => void) {
  const rootProps = (data?.root?.props ?? {}) as Record<string, unknown>;
  for (const p of ROOT_STYLE_PROPS) if (typeof rootProps[p] === "string" && rootProps[p]) visit(`root.${p}.${rootProps[p]}`);
  const blocks = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const b of list as Node[]) {
      if (!b || typeof b.type !== "string") continue;
      const props = b.props ?? {};
      for (const p of STYLE_PROPS) if (typeof props[p] === "string" && props[p]) visit(`${b.type}.${p}.${props[p]}`);
      for (const slot of Object.keys(Object.hasOwn(SLOT_RULES, b.type) ? SLOT_RULES[b.type] : {})) blocks(props[slot]);
    }
  };
  blocks(data?.content);
}

export function styleKeys(data: Partial<Data> | undefined): Set<string> {
  const keys = new Set<string>();
  walk(data, (k) => keys.add(k));
  return keys;
}

/** What the 5 public demos render: always available to every client. */
export const FEATURED_STYLE_KEYS: ReadonlySet<string> = new Set(
  featuredDemos.flatMap((restaurant) => restaurant.pages.flatMap((page) => [...styleKeys(demoData({ restaurant, page }))])),
);

/** First style of the page that is not in `allowed`, or null. */
export function firstForbidden(data: Data, allowed: ReadonlySet<string>): string | null {
  let found: string | null = null;
  walk(data, (k) => {
    if (found === null && !allowed.has(k)) found = k;
  });
  return found;
}
