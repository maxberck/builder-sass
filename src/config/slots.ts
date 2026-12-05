// Slot grammar, the single source for the Puck slot fields and the server gate. No React import: slug.ts ships to the client.
export type SlotRule = { allow: readonly string[]; min: number; max: number };

export const LEAVES = ["Prose", "Media", "Quote", "Fact"] as const;

export const SLOT_RULES: Readonly<Record<string, Readonly<Record<string, SlotRule>>>> = {
  Band: { content: { allow: ["Grid", "Split", "Switcher", ...LEAVES], min: 1, max: 4 } },
  Grid: { items: { allow: LEAVES, min: 1, max: 6 } },
  Switcher: { items: { allow: LEAVES, min: 2, max: 4 } },
  Split: { main: { allow: LEAVES, min: 1, max: 3 }, aside: { allow: LEAVES, min: 1, max: 3 } },
};

/** Types that only live inside a slot, never in the page's root `content`. */
export const SLOT_ONLY: readonly string[] = ["Grid", "Split", "Switcher", ...LEAVES];

export const MAX_SLOT_DEPTH = 2;
export const MAX_PAGE_NODES = 120;
export const MAX_JSON_DEPTH = 32;
export const MAX_ID_LENGTH = 100;

export const slotRulesOf = (type: string) => (Object.hasOwn(SLOT_RULES, type) ? SLOT_RULES[type] : undefined);
