import { puckConfig, type Components, type PuckData } from "../config/puck.config";
import { THEMES } from "../components/puck-blocks/tokens/themes";
import { siteMotion, siteOrnaments } from "../components/puck-blocks/tokens/motion";
import { BLOCK_TYPES, slotRulesOf } from "../config/slots";
import { validateSlotTree } from "./slot-tree";
import { editorSlug, unsafeUrl } from "../app/editor/[siteId]/slug";

// Builds valid Puck pages from code (contract: .claude/rules/puck-components.md). Writing them stays the caller's job
// (Prisma upsert + updateTag(sitePageTag(...)), as prisma/seed-restaurants.ts does): savePage refuses new structure.

// A slot prop (Band.content, Grid.items...) takes nested specs; every other prop stays typed.
export type BlockSpec = { [K in keyof Components]: [K, { [P in keyof Components[K]]?: Components[K][P] | BlockSpec[] }] }[keyof Components];
export type PageSpec = { slug: string; title: string; description?: string; theme?: string; motion?: string; ornaments?: string };
export type BuiltPage = { slug: string; data: PuckData };

/** One node: shallow `{ ...defaultProps, ...props }`, then each slot of the type becomes its children (`<id>-<slot>-<j>`). Depth is bounded by validatePage. */
function node(type: keyof Components, props: Record<string, unknown>, id: string): { type: string; props: Record<string, unknown> } {
  const out: Record<string, unknown> = { ...puckConfig.components[type].defaultProps, ...props, id };
  const rules = slotRulesOf(type);
  for (const slot of rules ? Object.keys(rules) : []) {
    const kids = Object.hasOwn(props, slot) ? props[slot] : [];
    out[slot] = Array.isArray(kids) ? (kids as BlockSpec[]).map(([t, p], j) => node(t, p, `${id}-${slot}-${j}`)) : [];
  }
  return { type, props: out };
}

/** Navbar first, Footer last (defaults added when missing; only the first of each is kept), ids `<prefix>-<type>-<i>`. */
export function buildPage(prefix: string, page: PageSpec, items: BlockSpec[]): BuiltPage {
  const nav = items.find(([t]) => t === "Navbar") ?? ["Navbar", {}];
  const footer = items.find(([t]) => t === "Footer") ?? ["Footer", {}];
  const ordered = [nav, ...items.filter(([t]) => t !== "Navbar" && t !== "Footer"), footer];
  const content = ordered.map(([type, props], i) => node(type, props, `${prefix}-${type}-${i}`)) as PuckData["content"];
  const { slug, title, description = "", theme, motion, ornaments } = page;
  return {
    slug,
    data: {
      root: {
        props: {
          title,
          description,
          // Unknown theme = no theme key: the page renders the base styles, as themeStyle() does at render time.
          theme: theme && Object.hasOwn(THEMES, theme) ? theme : undefined,
          motion: siteMotion(motion),
          ornaments: siteOrnaments(ornaments),
        },
      },
      content,
      zones: {},
    },
  };
}

/** Every page shares the site's root props; ids get the slug in their prefix so they stay unique across the site. */
export function buildSite(prefix: string, root: Omit<PageSpec, "slug" | "title">, pages: (PageSpec & { content: BlockSpec[] })[]): BuiltPage[] {
  return pages.map(({ content, ...page }) =>
    buildPage(page.slug === "/" ? prefix : `${prefix}${page.slug.replaceAll("/", "-")}`, { ...root, ...page }, content),
  );
}

/** Throws before persistence on what savePage or the renderer would refuse or break on. */
export function validatePage(slug: string, data: PuckData): void {
  if (editorSlug(slug) !== slug) throw new Error(`Slug non canonique : ${slug}`);
  validateSlotTree(data, BLOCK_TYPES);
  const bad = unsafeUrl(data);
  if (bad !== null) throw new Error(`Lien non autorisé : ${bad}`);
}
