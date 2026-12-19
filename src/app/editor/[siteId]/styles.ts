import { aestheticOf } from "@/components/puck-blocks/tokens/aesthetics";
import { motionField } from "@/components/puck-blocks/tokens/motion";
import { themeField } from "@/components/puck-blocks/tokens/themes";
import { puckConfig } from "@/config/puck.config";
import { ROOT_STYLE_PROPS, STYLE_PROPS } from "@/lib/style-keys";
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

/** Only the options whose "<type>.<prop>.<value>" key is allowed (`allowed` null: all); a field left without option disappears.
 *  A block's default (its first option) always stays: a block without a value renders it and the server accepts it. Page fields have none. */
function keep(field: StyleField, type: string, allowed?: ReadonlySet<string> | null): StyleField[] {
  if (!allowed) return [field];
  const options = field.options.filter((o, i) => allowed.has(`${type}.${field.prop}.${o.value}`) || (!field.page && i === 0));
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
    styles: fields.flatMap((f) => f.options.map((o) => ({ key: `${type}.${f.prop}.${o.value}`, name: o.name, aesthetic: o.aesthetic }))),
  });
  return [group("root", PAGE_FIELDS), ...Object.keys(puckConfig.components).map((t) => group(t, styleFields(t)))].filter((g) => g.styles.length);
}

/** The sidebar's selects offer the same styles as the carousel (same rules as `styleFields`: the block's default stays). */
export function restrictStyles<C extends Record<string, { fields?: Record<string, unknown> }>, R extends { fields?: Record<string, unknown> }>(
  components: C, root: R, allowed: ReadonlySet<string>,
): { components: C; root: R } {
  const cut = (type: string, fields: Record<string, unknown> | undefined) =>
    fields && Object.fromEntries(Object.entries(fields).map(([prop, f]) => {
      const options = (f as Field).options;
      const styled = options && ([...STYLE_PROPS, ...ROOT_STYLE_PROPS] as string[]).includes(prop);
      return [prop, styled ? { ...(f as object), options: options.filter((o, i) => allowed.has(`${type}.${prop}.${String(o.value)}`) || (type !== "root" && i === 0)) } : f];
    }));
  return {
    components: Object.fromEntries(Object.entries(components).map(([t, c]) => [t, { ...c, fields: cut(t, c.fields) }])) as C,
    root: { ...root, fields: cut("root", root.fields) } as R,
  };
}
