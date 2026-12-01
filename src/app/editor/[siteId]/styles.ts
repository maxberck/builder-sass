import { aestheticOf } from "@/components/puck-blocks/tokens/aesthetics";
import { motionField } from "@/components/puck-blocks/tokens/motion";
import { themeField } from "@/components/puck-blocks/tokens/themes";
import { puckConfig } from "@/config/puck.config";
import { STYLE_NAMES } from "./styleNames";

type Field = { options?: readonly { value: unknown }[] };
/** `aesthetic`: « Suisse », « Bento »… (variants only). */
type StyleOption = { value: string; name: string; aesthetic?: string };
/** `page`: a root prop, for the whole page. */
export type StyleField = { prop: string; tab: string; page?: true; options: StyleOption[] };

const TABS = [["variant", "Style"], ["layout", "Style"], ["tone", "Couleur"]] as const;

/** Style fields of a block type, as the carousel and the sidebar show them (none: no carousel): the block's default first (a
 *  block without a value renders it), then grouped by aesthetic. */
export function styleFields(type: string): StyleField[] {
  const fields = (puckConfig.components as Record<string, { fields?: Record<string, Field> }>)[type]?.fields;
  return TABS.flatMap(([prop, tab]) => {
    const options = fields?.[prop]?.options;
    if (!options) return [];
    const named = options.map((o, i) => {
      const value = String(o.value), a = aestheticOf(type, value);
      return { value, name: STYLE_NAMES[value] ?? value, aesthetic: a?.name, rank: i && a ? a.rank : -1 };
    });
    return [{ prop, tab, options: named.sort((a, b) => a.rank - b.rank).map(({ value, name, aesthetic }) => ({ value, name, aesthetic })) }];
  });
}

// « Nordique (Japandi) » → « Nordique ».
const pageOptions = (options: readonly { value: string; label: string }[]) => options.map((o) => ({ value: o.value, name: o.label.split(" (")[0] }));

/** Page-wide choices, in every block's carousel. */
export const PAGE_FIELDS: StyleField[] = [
  { prop: "theme", tab: "Thème", page: true, options: pageOptions(themeField.options) },
  { prop: "motion", tab: "Motion", page: true, options: pageOptions(motionField.options) },
];
