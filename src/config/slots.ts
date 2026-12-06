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

/** Every registered block type, React-free so server gates (pages.ts, proposals.ts) never load puck.config. Kept equal to puckConfig.components by puck-builder.test.ts: add new blocks here too. */
export const BLOCK_TYPES: readonly string[] = [
  "Navbar", "Hero", "ShowcaseHero", "Features", "Gallery", "ProductGrid", "ContactForm", "Footer", "Menu", "Story",
  "HoursAndAddress", "Manifesto", "Courses", "SplitScene", "Bento", "Arrivals", "WineList", "Spread", "Sauces",
  "Coda", "Vitrine", "Specs", "Affinage", "Timetable", "Almanac", "Pit", "Strata", "RoastCurve", "FlavourMap",
  "Glassware", "Plating", "Jukebox", "Teglia", "Route", "Lots", "Tiffin", "Sprites", "Trompe", "TickSheet",
  "Offices", "Salon", "Planche", "Tally", "Stickers", "Album", "Spectrum", "Cast", "Toasts", "Azulejos",
  "Cronometro", "Zine", "Tree", "Orchard", "Lineup", "Facets", "Etals", "Herbier", "Advieh", "Quarts", "Pose",
  "Kigo", "Criee", "Pastorale", "Affiches", "Armorial", "Fumage", "Bocaux", "Foudres", "Typologie", "Dosage",
  "Dossier", "Edition", "Degres", "Pellicule", "Mots", "Calibres", "Convives", "Additions", "Maregramme", "Annuaire", "Clepsydre", "Mangal",
  "Grid", "Split", "Switcher", "Band", ...LEAVES,
];

export const MAX_SLOT_DEPTH = 2;
export const MAX_PAGE_NODES = 120;
export const MAX_JSON_DEPTH = 32;
export const MAX_ID_LENGTH = 100;

export const slotRulesOf = (type: string, rules: typeof SLOT_RULES = SLOT_RULES) => (Object.hasOwn(rules, type) ? rules[type] : undefined);
