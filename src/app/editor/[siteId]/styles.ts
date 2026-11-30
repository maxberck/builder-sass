import { puckConfig } from "@/config/puck.config";
import { STYLE_NAMES } from "./styleNames";

type Field = { options?: readonly { value: unknown }[] };
export type StyleField = { prop: string; tab: string; options: { value: string; name: string }[] };

const TABS = [["variant", "Style"], ["layout", "Style"], ["tone", "Couleur"]] as const;

/** Style fields of a block type, as the carousel shows them (none: no carousel). */
export function styleFields(type: string): StyleField[] {
  const fields = (puckConfig.components as Record<string, { fields?: Record<string, Field> }>)[type]?.fields;
  return TABS.flatMap(([prop, tab]) => {
    const options = fields?.[prop]?.options;
    return options ? [{ prop, tab, options: options.map((o) => ({ value: String(o.value), name: STYLE_NAMES[String(o.value)] ?? String(o.value) })) }] : [];
  });
}
