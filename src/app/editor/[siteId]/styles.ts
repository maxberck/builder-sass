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
export function styleFields(type: string, allowed?: ReadonlySet<string> | null): StyleField[] {
  const fields = (puckConfig.components as Record<string, { fields?: Record<string, Field> }>)[type]?.fields;
  return TABS.flatMap(([prop, tab]) => {
    const options = fields?.[prop]?.options;
    if (!options) return [];
    const named = options.map((o, i) => {
      const value = String(o.value), a = aestheticOf(type, value);
      return { value, name: STYLE_NAMES[value] ?? value, aesthetic: a?.name, rank: i && a ? a.rank : -1 };
    });
    return keep({ prop, tab, options: named.sort((a, b) => a.rank - b.rank).map(({ value, name, aesthetic }) => ({ value, name, aesthetic })) }, type, allowed);
  });
}

/** Only the options whose "<type>.<prop>.<value>" key is allowed (`allowed` null: all); a field left without option disappears. */
function keep(field: StyleField, type: string, allowed?: ReadonlySet<string> | null): StyleField[] {
  if (!allowed) return [field];
  const options = field.options.filter((o) => allowed.has(`${type}.${field.prop}.${o.value}`));
  return options.length ? [{ ...field, options }] : [];
}

// « Nordique (Japandi) » → « Nordique ».
const pageOptions = (options: readonly { value: string; label: string }[]) => options.map((o) => ({ value: o.value, name: o.label.split(" (")[0] }));

/** Page-wide choices, in every block's carousel (all of them: see pageFields). */
export const PAGE_FIELDS: StyleField[] = [
  { prop: "theme", tab: "Thème", page: true, options: pageOptions(themeField.options) },
  { prop: "motion", tab: "Motion", page: true, options: pageOptions(motionField.options) },
];

export const pageFields = (allowed?: ReadonlySet<string> | null): StyleField[] => PAGE_FIELDS.flatMap((f) => keep(f, "root", allowed));

/** Every style of the site editor, for the admin's unlock list: key and French name, by block type ("root" first). */
export function styleCatalog(): { type: string; styles: { key: string; name: string; aesthetic?: string }[] }[] {
  const group = (type: string, fields: StyleField[]) => ({
    type,
    styles: fields.flatMap((f) => f.options.map((o) => ({ key: `${type}.${f.prop}.${o.value}`, name: `${f.tab} · ${o.name}`, aesthetic: o.aesthetic }))),
  });
  return [group("root", PAGE_FIELDS), ...Object.keys(puckConfig.components).map((t) => group(t, styleFields(t)))].filter((g) => g.styles.length);
}
