import type { CSSProperties } from "react";

// Site-wide presets picked in the Puck root. They override the shadcn tokens on the page wrapper,
// so every block (written against bg-background, text-primary…) follows the restaurant's identity.
// Fonts come from next/font variables declared in src/app/fonts.ts.
export const REQUIRED_THEME_VARS = [
  "--background", "--foreground", "--card", "--card-foreground", "--primary", "--primary-foreground",
  "--muted", "--muted-foreground", "--border", "--input", "--ring", "--radius", "--site-heading", "--site-body",
] as const;

// `--site-word` (wide heading faces only): how many ems ten letters take (« Commanders »). globals.css caps phone and tablet headings with it, so a
// long word, or two words tied by glue() (tones.ts), fits the line whatever the style. Add it to a face wider than 6.5.
type ThemeVars = Partial<Record<(typeof REQUIRED_THEME_VARS)[number] | "--site-word", string>>;

const sans = "var(--font-instrument), ui-sans-serif, system-ui, sans-serif";

export const THEMES = {
  default: {},
  // Nordic fine dining: bone paper, ink, sage. Square corners, light serif display.
  nordique: {
    "--background": "#f3f1ec", "--foreground": "#1d211f", "--card": "#fbfaf7", "--card-foreground": "#1d211f",
    "--primary": "#3f5546", "--primary-foreground": "#f3f1ec", "--muted": "#e7e4dc", "--muted-foreground": "#585e59",
    "--border": "#d9d5cb", "--input": "#cfcabe", "--ring": "#3f5546", "--radius": "0rem",
    "--site-heading": "var(--font-fraunces), Georgia, serif", "--site-body": sans,
  },
  // Rustic trattoria: cream, espresso, terracotta. Soft corners, high-contrast serif.
  trattoria: {
    "--background": "#f6eee2", "--foreground": "#2b1d14", "--card": "#fffaf2", "--card-foreground": "#2b1d14",
    "--primary": "#a63f24", "--primary-foreground": "#fff7ee", "--muted": "#ecdcc5", "--muted-foreground": "#65503f",
    "--border": "#dcc7aa", "--input": "#cdb595", "--ring": "#a63f24", "--radius": "0.75rem",
    "--site-heading": "var(--font-playfair), Georgia, serif", "--site-body": "var(--font-lora), Georgia, serif",
  },
  // Tokyo izakaya: charcoal night, rice-paper text, lantern vermilion (ink text on it: white fails 4.5:1 on a near-black page). Square, mincho display.
  izakaya: {
    "--background": "#121112", "--foreground": "#ece6da", "--card": "#1c1a1b", "--card-foreground": "#ece6da",
    "--primary": "#e5533a", "--primary-foreground": "#140b09", "--muted": "#1f1c1c", "--muted-foreground": "#a89f92",
    "--border": "#332e2c", "--input": "#3d3735", "--ring": "#e5533a", "--radius": "0rem",
    "--site-heading": "var(--font-mincho), 'Hiragino Mincho ProN', serif", "--site-body": sans,
  },
  // Wood-fired bakery-bistro: wheat, soot, ember. Generous rounding, chunky grotesque.
  fournil: {
    "--background": "#efe6d6", "--foreground": "#231a12", "--card": "#f8f2e6", "--card-foreground": "#231a12",
    "--primary": "#a8481a", "--primary-foreground": "#fbf4e8", "--muted": "#e3d6bf", "--muted-foreground": "#645240",
    "--border": "#d4c3a5", "--input": "#c6b391", "--ring": "#a8481a", "--radius": "1.25rem",
    "--site-heading": "var(--font-bricolage), ui-sans-serif, sans-serif", "--site-body": sans,
  },
  // Belle-époque brasserie: cream linen, bottle green, brass. Tight corners, display serif.
  brasserie: {
    "--background": "#f4efe3", "--foreground": "#14241c", "--card": "#fbf8f0", "--card-foreground": "#14241c",
    "--primary": "#1f3b2d", "--primary-foreground": "#efe3c2", "--muted": "#e8e0cc", "--muted-foreground": "#4f5a4a",
    "--border": "#cfc5ab", "--input": "#c2b796", "--ring": "#1f3b2d", "--radius": "0.25rem",
    "--site-heading": "var(--font-dm-serif), Georgia, serif", "--site-body": sans,
  },
  // Oyster bar, Cancale (Shopify « Côtier »): sail white, navy ink, deep-sea blue, rope beige. Near-square, condensed harbour-sign caps.
  maree: {
    "--background": "#f2f1ec", "--foreground": "#14202f", "--card": "#fbfaf6", "--card-foreground": "#14202f",
    "--primary": "#1f4e79", "--primary-foreground": "#f6f5f0", "--muted": "#e6dfcf", "--muted-foreground": "#4b5563",
    "--border": "#d3cdbd", "--input": "#c4bdaa", "--ring": "#1f4e79", "--radius": "0.125rem",
    "--site-heading": "var(--font-big-shoulders), Impact, sans-serif", "--site-body": sans,
  },
  // Cave & table, Lyon (« Ardoise et ivoire »): ivory, slate, bordeaux. Square, high-contrast luxury serif.
  vermeil: {
    "--background": "#f4f0e7", "--foreground": "#22262a", "--card": "#fbf8f1", "--card-foreground": "#22262a",
    "--primary": "#6b1f2a", "--primary-foreground": "#f6efe2", "--muted": "#e7e0d2", "--muted-foreground": "#55595d",
    "--border": "#d5ccbb", "--input": "#c7bca7", "--ring": "#6b1f2a", "--radius": "0rem",
    "--site-heading": "var(--font-cormorant), Georgia, serif", "--site-body": sans,
  },
  // Bookshop tea room, Ixelles (Light Academia): linen, walnut ink, faded ink blue. Book serif + text serif.
  cabinet: {
    "--background": "#f3ecdf", "--foreground": "#2b2119", "--card": "#faf5ec", "--card-foreground": "#2b2119",
    "--primary": "#2c4766", "--primary-foreground": "#f6f0e4", "--muted": "#e7dcc8", "--muted-foreground": "#5f5244",
    "--border": "#d8cbb4", "--input": "#cbbb9f", "--ring": "#2c4766", "--radius": "0.25rem",
    "--site-heading": "var(--font-eb-garamond), Georgia, serif", "--site-body": "var(--font-lora), Georgia, serif",
  },
  // Lebanese canteen, Marseille (Bohemian): warm sand, ink, za'atar olive. Soft corners, chunky display serif.
  sumac: {
    "--background": "#f1e4cf", "--foreground": "#2a1f17", "--card": "#f8eedd", "--card-foreground": "#2a1f17",
    "--primary": "#4f5a24", "--primary-foreground": "#f8f1e2", "--muted": "#e6d4b6", "--muted-foreground": "#5e4b37",
    "--border": "#d8c29f", "--input": "#cbb38c", "--ring": "#4f5a24", "--radius": "0.75rem",
    "--site-heading": "var(--font-gloock), Georgia, serif", "--site-body": sans,
  },
  // Friterie, Liège (Mid-Century): cream, ink, diner teal, mustard band. Round corners, sign-painter script.
  friterie: {
    "--background": "#f7eedc", "--foreground": "#1f1a14", "--card": "#fff8ea", "--card-foreground": "#1f1a14",
    "--primary": "#126b66", "--primary-foreground": "#fff8ea", "--muted": "#efd27c", "--muted-foreground": "#5a4a33",
    "--border": "#e0cfa8", "--input": "#d3bf92", "--ring": "#126b66", "--radius": "1rem",
    "--site-word": "7.2", "--site-heading": "var(--font-shrikhand), Georgia, serif", "--site-body": sans,
  },
  // Pâtisserie, Saint-Gilles (Art Nouveau): ivory, ivy green from the Horta ironwork, biscuit. Soft corners, ornamental display.
  lierre: {
    "--background": "#f3eee3", "--foreground": "#1e2a20", "--card": "#faf7ef", "--card-foreground": "#1e2a20",
    "--primary": "#3f5e34", "--primary-foreground": "#f8f4ea", "--muted": "#e8dcc6", "--muted-foreground": "#5a4e3d",
    "--border": "#d6c9b0", "--input": "#c9b99c", "--ring": "#3f5e34", "--radius": "1rem",
    "--site-heading": "var(--font-federant), Georgia, serif", "--site-body": "var(--font-eb-garamond), Georgia, serif",
  },
  // Night phở counter, Gare du Midi (Utilitarian): concrete grey, ink, safety orange from the floor tape. 0px, stencil caps.
  bouillon: {
    "--background": "#e3e1db", "--foreground": "#161819", "--card": "#f1f0ec", "--card-foreground": "#161819",
    "--primary": "#a8380a", "--primary-foreground": "#fbf7f2", "--muted": "#d2cfc6", "--muted-foreground": "#45463f",
    "--border": "#b9b5ab", "--input": "#a9a59b", "--ring": "#a8380a", "--radius": "0rem",
    "--site-heading": "var(--font-stardos), Impact, sans-serif", "--site-body": sans,
  },
  // Cheese cellar & raclette bar, Ixelles (Swiss International): paper white, black, one signal red. 0px, one grotesque.
  alpage: {
    "--background": "#f6f5f1", "--foreground": "#111111", "--card": "#fdfdfb", "--card-foreground": "#111111",
    "--primary": "#c8101e", "--primary-foreground": "#ffffff", "--muted": "#e9e7e1", "--muted-foreground": "#4f4f4f",
    "--border": "#d4d2cc", "--input": "#bdbbb4", "--ring": "#c8101e", "--radius": "0rem",
    "--site-heading": "var(--font-inter-tight), Arial, sans-serif", "--site-body": "var(--font-inter-tight), Arial, sans-serif",
  },
  // Weekday canteen, Molenbeek (Memphis): cream, black outlines, magenta trays, canteen-yellow. Pill radius, chunky display.
  canal: {
    "--background": "#fbf2e2", "--foreground": "#141414", "--card": "#fffaf1", "--card-foreground": "#141414",
    "--primary": "#a3134f", "--primary-foreground": "#fff6f8", "--muted": "#f6d35b", "--muted-foreground": "#4a3b0a",
    "--border": "#141414", "--input": "#141414", "--ring": "#a3134f", "--radius": "1.5rem",
    "--site-word": "8.2", "--site-heading": "var(--font-dela-gothic), Impact, sans-serif", "--site-body": "var(--font-work-sans), ui-sans-serif, sans-serif",
  },
  // Ten seats around a wood fire (Wabi Sabi): ash, bone, ember (ink text on it). Near-square, soft heavy serif.
  cendre: {
    "--background": "#1b1917", "--foreground": "#ebe4d8", "--card": "#24211e", "--card-foreground": "#ebe4d8",
    "--primary": "#d9773a", "--primary-foreground": "#1b1917", "--muted": "#2b2723", "--muted-foreground": "#aaa092",
    "--border": "#3a352f", "--input": "#4a443c", "--ring": "#d9773a", "--radius": "0.25rem",
    "--site-word": "7.0", "--site-heading": "var(--font-young-serif), Georgia, serif", "--site-body": sans,
  },
  // Smokehouse, Anderlecht (South West): kraft paper, soot ink, brick-ember from the pit lining. 0px, heavy slab.
  fosse: {
    "--background": "#efe3cf", "--foreground": "#22170f", "--card": "#f7eedd", "--card-foreground": "#22170f",
    "--primary": "#8f2f14", "--primary-foreground": "#fbf3e6", "--muted": "#e2d1b3", "--muted-foreground": "#5c4630",
    "--border": "#cdb894", "--input": "#bfa77f", "--ring": "#8f2f14", "--radius": "0rem",
    "--site-word": "7.8", "--site-heading": "var(--font-bevan), Rockwell, serif", "--site-body": sans,
  },
  // 70 % chocolate field, praline (dark text on it).
  ghislain: {
    "--background": "#2a1813", "--foreground": "#f3e6d8", "--card": "#372621", "--card-foreground": "#f3e6d8",
    "--primary": "#e3b98a", "--primary-foreground": "#14100c", "--muted": "#3f2f2b", "--muted-foreground": "#b7a89d",
    "--border": "#52413a", "--input": "#66564e", "--ring": "#e3b98a", "--radius": "0.125rem",
    "--site-heading": "var(--font-im-fell), Georgia, serif", "--site-body": "var(--font-eb-garamond), Georgia, serif",
  },
  // Coffee roaster, Liège (Steampunk): coal, steam white, brass from the 1931 drum plate (ink text on it). Engraved small caps.
  batte: {
    "--background": "#16130f", "--foreground": "#ede3cf", "--card": "#201c16", "--card-foreground": "#ede3cf",
    "--primary": "#c08a3e", "--primary-foreground": "#16130f", "--muted": "#262119", "--muted-foreground": "#ab9e86",
    "--border": "#3a3226", "--input": "#4a4031", "--ring": "#c08a3e", "--radius": "0.375rem",
    "--site-word": "7.1", "--site-heading": "var(--font-spectral-sc), Georgia, serif", "--site-body": "var(--font-crimson), Georgia, serif",
  },
  // Pistachio, mint leaf.
  pistil: {
    "--background": "#e2eed2", "--foreground": "#15221c", "--card": "#f0f6e8", "--card-foreground": "#15221c",
    "--primary": "#1f5b4a", "--primary-foreground": "#e2eed2", "--muted": "#d4e0c5", "--muted-foreground": "#525f53",
    "--border": "#b9c5ae", "--input": "#a4b19b", "--ring": "#1f5b4a", "--radius": "1.25rem",
    "--site-heading": "var(--font-fredoka), ui-rounded, sans-serif", "--site-body": "var(--font-nunito), ui-rounded, sans-serif",
  },
  // Bluestone, slate.
  peristyle: {
    "--background": "#d3d7d4", "--foreground": "#161c1d", "--card": "#e9ebea", "--card-foreground": "#161c1d",
    "--primary": "#23424a", "--primary-foreground": "#d3d7d4", "--muted": "#c6cac7", "--muted-foreground": "#494e4e",
    "--border": "#adb2af", "--input": "#9a9f9d", "--ring": "#23424a", "--radius": "0rem",
    "--site-word": "7.3", "--site-heading": "var(--font-cinzel), 'Trajan Pro', serif", "--site-body": "var(--font-lora), Georgia, serif",
  },
  // Graphite on drawing paper.
  plomb: {
    "--background": "#e8eaed", "--foreground": "#17191d", "--card": "#f4f4f6", "--card-foreground": "#17191d",
    "--primary": "#3a4150", "--primary-foreground": "#e8eaed", "--muted": "#d9dbde", "--muted-foreground": "#56585b",
    "--border": "#bec0c3", "--input": "#a9abaf", "--ring": "#3a4150", "--radius": "0rem",
    "--site-heading": "var(--font-kalam), 'Comic Neue', cursive", "--site-body": "var(--font-newsreader), Georgia, serif",
  },
  // Karaoke tavern in Saint-Gilles (Kitsch): souvenir pink, plum ink, plastic-flower fuchsia. Soft round corners, souvenir script.
  bibelot: {
    "--background": "#fdf0f3", "--foreground": "#2a1630", "--card": "#fffafb", "--card-foreground": "#2a1630",
    "--primary": "#c2006a", "--primary-foreground": "#fffafb", "--muted": "#f8dbe6", "--muted-foreground": "#6a3a5c",
    "--border": "#eec7d6", "--input": "#dfa9bf", "--ring": "#c2006a", "--radius": "1rem",
    "--site-heading": "var(--font-lobster-two), 'Brush Script MT', cursive", "--site-body": "var(--font-nunito), ui-rounded, sans-serif",
  },
  // Roman pizza by weight in Antwerp (Bauhaus): primary triad. Red = primary, yellow = muted, blue = ring (Teglia blocks use it). 0px.
  teglia: {
    "--background": "#f3efe4", "--foreground": "#141414", "--card": "#fbf8f0", "--card-foreground": "#141414",
    "--primary": "#c8261b", "--primary-foreground": "#fbf8f0", "--muted": "#f2c230", "--muted-foreground": "#3d3a33",
    "--border": "#d6cfbd", "--input": "#141414", "--ring": "#1d4f9c", "--radius": "0rem",
    "--site-heading": "var(--font-josefin), 'Futura', sans-serif", "--site-body": "var(--font-work-sans), ui-sans-serif, sans-serif",
  },
  // Congolese maquis in Matonge (Mixed Media): night wall, poster paper, palm-oil yellow (ink text on it), banana-leaf green. Condensed poster type.
  liboke: {
    "--background": "#16130e", "--foreground": "#f3ead8", "--card": "#221d15", "--card-foreground": "#f3ead8",
    "--primary": "#e3a72f", "--primary-foreground": "#16130e", "--muted": "#233a26", "--muted-foreground": "#c9c0ad",
    "--border": "#3a3226", "--input": "#4a4033", "--ring": "#e3a72f", "--radius": "0.125rem",
    "--site-heading": "var(--font-anton), Impact, sans-serif", "--site-body": "var(--font-atkinson), ui-sans-serif, sans-serif",
  },
  // Tea room over the flea market (Shabby Chic): chipped white, faded rose, duck-egg blue. Soft corners, high-contrast display serif.
  gueridon: {
    "--background": "#f7f2ec", "--foreground": "#3a3034", "--card": "#fffdf9", "--card-foreground": "#3a3034",
    "--primary": "#85505f", "--primary-foreground": "#fffdf9", "--muted": "#dfe9e4", "--muted-foreground": "#4e5a55",
    "--border": "#e4d8cc", "--input": "#d3c5b6", "--ring": "#85505f", "--radius": "0.5rem",
    "--site-heading": "var(--font-gilda), Didot, serif", "--site-body": "var(--font-crimson), Georgia, serif",
  },
  // Indian tiffin counter (Filigree): turmeric paper, indigo ink, peacock-tile teal, gold filigree ring. Near-square, Rozha display.
  chandni: {
    "--background": "#f6efdc", "--foreground": "#1e1b3a", "--card": "#fbf7ec", "--card-foreground": "#1e1b3a",
    "--primary": "#0e5a5f", "--primary-foreground": "#f6efdc", "--muted": "#ebe0c4", "--muted-foreground": "#4f4a5e",
    "--border": "#d9c9a0", "--input": "#c9b789", "--ring": "#9a7a33", "--radius": "0.125rem",
    "--site-heading": "var(--font-rozha), Georgia, serif", "--site-body": "var(--font-hind), ui-sans-serif, sans-serif",
  },
  // Korean pocha (Pixel Art): night field, tarp orange (ink text on it), soju-bottle green ring. Square, pixel display.
  pojang: {
    "--background": "#14161f", "--foreground": "#f2efe6", "--card": "#1c1f2b", "--card-foreground": "#f2efe6",
    "--primary": "#ff7a2f", "--primary-foreground": "#14161f", "--muted": "#202434", "--muted-foreground": "#a9adbd",
    "--border": "#353a4d", "--input": "#41475c", "--ring": "#46b874", "--radius": "0rem",
    "--site-heading": "var(--font-pixelify), ui-monospace, monospace", "--site-body": "var(--font-gothic-a1), ui-sans-serif, sans-serif",
  },
  // Trompe-l'œil tasting table (Surrealism): cloud white, blue-hour sky, day-sky muted, apple-green ring. Square, didone display.
  nuage: {
    "--background": "#eef2f4", "--foreground": "#16181d", "--card": "#f8fafb", "--card-foreground": "#16181d",
    "--primary": "#2b5a86", "--primary-foreground": "#f4f6f8", "--muted": "#d6e4ef", "--muted-foreground": "#3d4a57",
    "--border": "#c3ced8", "--input": "#aebbc7", "--ring": "#4a7a2a", "--radius": "0rem",
    "--site-heading": "var(--font-bodoni), Didot, serif", "--site-body": "var(--font-albert), ui-sans-serif, sans-serif",
  },
  // Bamboo steamer field, pu-erh olive.
  vapeur: {
    "--background": "#e3d7a0", "--foreground": "#1c1d0c", "--card": "#f1ebd0", "--card-foreground": "#1c1d0c",
    "--primary": "#3a3f12", "--primary-foreground": "#e3d7a0", "--muted": "#d5ca96", "--muted-foreground": "#524f34",
    "--border": "#bbb282", "--input": "#a79f74", "--ring": "#3a3f12", "--radius": "0.5rem",
    "--site-word": "8.3", "--site-heading": "var(--font-unbounded), ui-sans-serif, sans-serif", "--site-body": "var(--font-figtree), ui-sans-serif, sans-serif",
  },
  // Cocktail cellar under a 14th-c. vault (Gothic): stone night, parchment text, candle amber (ink text on it). Square, blackletter display.
  ogive: {
    "--background": "#16141a", "--foreground": "#ece4d4", "--card": "#1f1c24", "--card-foreground": "#ece4d4",
    "--primary": "#d9963a", "--primary-foreground": "#16141a", "--muted": "#241f2a", "--muted-foreground": "#aba197",
    "--border": "#3a3340", "--input": "#463e4d", "--ring": "#d9963a", "--radius": "0rem",
    "--site-heading": "var(--font-grenze), 'Times New Roman', serif", "--site-body": "var(--font-alegreya), Georgia, serif",
  },
  // Baroque tasting room (Volute): damask cream, crimson velvet of the banquettes, antique gold. Square, Caslon display + text.
  volute: {
    "--background": "#f4ece0", "--foreground": "#2b1a14", "--card": "#fbf5ea", "--card-foreground": "#2b1a14",
    "--primary": "#8e1b2c", "--primary-foreground": "#fbf0e0", "--muted": "#e8dbc4", "--muted-foreground": "#5e4637",
    "--border": "#d8c4a4", "--input": "#c4ab84", "--ring": "#8a6a1f", "--radius": "0rem",
    "--site-heading": "var(--font-caslon-display), 'Times New Roman', serif", "--site-body": "var(--font-caslon-text), Georgia, serif",
  },
  // Press yellow, comic-shop blue.
  bulle: {
    "--background": "#ffe169", "--foreground": "#14130f", "--card": "#fff0b4", "--card-foreground": "#14130f",
    "--primary": "#123a8c", "--primary-foreground": "#ffe169", "--muted": "#efd363", "--muted-foreground": "#5a512a",
    "--border": "#d0b857", "--input": "#b8a34e", "--ring": "#123a8c", "--radius": "0rem",
    "--site-heading": "var(--font-bangers), Impact, sans-serif", "--site-body": "var(--font-archivo), ui-sans-serif, sans-serif",
  },
  // Late-night grill under a graffiti wall (Graffiti): concrete night, acid-green spray (ink text on it), pink ring. Square.
  bombe: {
    "--background": "#1b1c1e", "--foreground": "#ecebe6", "--card": "#232528", "--card-foreground": "#ecebe6",
    "--primary": "#b8f03c", "--primary-foreground": "#141414", "--muted": "#26282b", "--muted-foreground": "#a8a9a3",
    "--border": "#3b3e42", "--input": "#4a4d52", "--ring": "#ff5aa8", "--radius": "0rem",
    "--site-heading": "var(--font-sedgwick), 'Comic Sans MS', cursive", "--site-body": "var(--font-barlow), ui-sans-serif, sans-serif",
  },
  // Japanese bakery (Kawaii): strawberry-milk paper, plum ink, strawberry pink, mint, matcha ring. Very soft radius.
  usagi: {
    "--background": "#fff4f1", "--foreground": "#3a2731", "--card": "#fffaf8", "--card-foreground": "#3a2731",
    "--primary": "#b8325a", "--primary-foreground": "#fffaf8", "--muted": "#d8f1e4", "--muted-foreground": "#67525c",
    "--border": "#f0d3d6", "--input": "#e4bcc2", "--ring": "#3d7f57", "--radius": "1.25rem",
    "--site-word": "7.4", "--site-heading": "var(--font-mochiy), ui-rounded, sans-serif", "--site-body": "var(--font-mplus-rounded), ui-rounded, sans-serif",
  },
  // Natural-wine bar kept like a travel album (Scrapbook): kraft album paper, ballpoint blue, wine-red ring. Typewriter heads.
  album: {
    "--background": "#efe5d1", "--foreground": "#2a2420", "--card": "#faf5ea", "--card-foreground": "#2a2420",
    "--primary": "#2c4a78", "--primary-foreground": "#f8f3e8", "--muted": "#e2d4b8", "--muted-foreground": "#5a4f43",
    "--border": "#cdbb98", "--input": "#b9a47c", "--ring": "#8a2d38", "--radius": "0.125rem",
    "--site-heading": "var(--font-special-elite), 'Courier New', monospace", "--site-body": "var(--font-karla), ui-sans-serif, sans-serif",
  },
  // Sites 36-45 (2026-11-28, brand-color-typography-director PaletteSpecs in the commit).
  // Tasting room in Spa (Ethereal): morning-mist paper, Fagnes slate, heather ring. Thin Italiana heads.
  brume: {
    "--background": "#eef0ed", "--foreground": "#2a3033", "--card": "#f7f8f5", "--card-foreground": "#2a3033",
    "--primary": "#4d5f72", "--primary-foreground": "#f3f4f1", "--muted": "#dde3e2", "--muted-foreground": "#525d63",
    "--border": "#d2d9d7", "--input": "#bcc6c7", "--ring": "#7e6f93", "--radius": "0.75rem",
    "--site-heading": "var(--font-italiana), 'Didot', serif", "--site-body": "var(--font-manrope), ui-sans-serif, sans-serif",
  },
  // Pumpkin field, roasted-crust brown.
  bavard: {
    "--background": "#f2c14e", "--foreground": "#1d1a12", "--card": "#f8e0a6", "--card-foreground": "#1d1a12",
    "--primary": "#6e2a00", "--primary-foreground": "#f2c14e", "--muted": "#e3b54a", "--muted-foreground": "#504220",
    "--border": "#c7a042", "--input": "#b28f3c", "--ring": "#6e2a00", "--radius": "1rem",
    "--site-word": "6.6", "--site-heading": "var(--font-luckiest), 'Arial Black', sans-serif", "--site-body": "var(--font-lexend), ui-sans-serif, sans-serif",
  },
  // Georgian supra and qvevri cellar (Constructivism): newsprint, agitprop red, black, amber ring. Condensed caps, 0px.
  supra: {
    "--background": "#eee5d4", "--foreground": "#161413", "--card": "#f8f2e6", "--card-foreground": "#161413",
    "--primary": "#bf241b", "--primary-foreground": "#fbf3e6", "--muted": "#dccfb7", "--muted-foreground": "#4b4335",
    "--border": "#161413", "--input": "#161413", "--ring": "#9a5d14", "--radius": "0rem",
    "--site-heading": "var(--font-oswald), 'Arial Narrow', sans-serif", "--site-body": "var(--font-plex-sans), ui-sans-serif, sans-serif",
  },
  // Portuguese pastelaria (Azulejo): tin-glaze white, cobalt, custard ring. Fat didone heads.
  andorinha: {
    "--background": "#f4f1e8", "--foreground": "#13284a", "--card": "#fbf9f3", "--card-foreground": "#13284a",
    "--primary": "#1f4fa3", "--primary-foreground": "#f6f3ea", "--muted": "#dfe6f1", "--muted-foreground": "#384867",
    "--border": "#c5d0e3", "--input": "#9cadcd", "--ring": "#a86f14", "--radius": "0.25rem",
    "--site-heading": "var(--font-abril), 'Bodoni 72', serif", "--site-body": "var(--font-mulish), ui-sans-serif, sans-serif",
  },
  // Brushed aluminium, racing blue.
  velocita: {
    "--background": "#ccd5da", "--foreground": "#0f1619", "--card": "#e6eaec", "--card-foreground": "#0f1619",
    "--primary": "#0a4f8c", "--primary-foreground": "#ccd5da", "--muted": "#bfc8cc", "--muted-foreground": "#484f53",
    "--border": "#a6afb3", "--input": "#939ca0", "--ring": "#0a4f8c", "--radius": "0rem",
    "--site-heading": "var(--font-exo), ui-sans-serif, sans-serif", "--site-body": "var(--font-public-sans), ui-sans-serif, sans-serif",
  },
  // Gua bao counter open late (Risograph): riso paper, fluorescent-pink ink, navy, riso-blue ring.
  gua: {
    "--background": "#f1ece1", "--foreground": "#1f1d3a", "--card": "#faf7f0", "--card-foreground": "#1f1d3a",
    "--primary": "#c21d62", "--primary-foreground": "#fff5f8", "--muted": "#d9e5ef", "--muted-foreground": "#383d5a",
    "--border": "#d1c9ba", "--input": "#b3a996", "--ring": "#1d6db5", "--radius": "0.375rem",
    "--site-word": "9", "--site-heading": "var(--font-rubik-mono), 'Arial Black', sans-serif", "--site-body": "var(--font-rubik), ui-sans-serif, sans-serif",
  },
  // Dark spruce field, rose-jam pink (dark text on it).
  kogut: {
    "--background": "#12301f", "--foreground": "#f3ead8", "--card": "#203c2c", "--card-foreground": "#f3ead8",
    "--primary": "#f2a7b5", "--primary-foreground": "#14100c", "--muted": "#2a4535", "--muted-foreground": "#b0b2a0",
    "--border": "#3f5544", "--input": "#556856", "--ring": "#f2a7b5", "--radius": "0.5rem",
    "--site-word": "6.8", "--site-heading": "var(--font-yeseva), 'Georgia', serif", "--site-body": "var(--font-cabin), ui-sans-serif, sans-serif",
  },
  // Orchard night, cider gold (dark text on it).
  pommeraie: {
    "--background": "#1f3324", "--foreground": "#f2ecd9", "--card": "#2c3f31", "--card-foreground": "#f2ecd9",
    "--primary": "#f0c35a", "--primary-foreground": "#14100c", "--muted": "#35473a", "--muted-foreground": "#b9baa8",
    "--border": "#495848", "--input": "#5e6a5a", "--ring": "#f0c35a", "--radius": "0.125rem",
    "--site-heading": "var(--font-goudy), 'Goudy Old Style', serif", "--site-body": "var(--font-source-sans), ui-sans-serif, sans-serif",
  },
  // Thai kitchen open late (Psychedelia): aubergine night, saffron orange with ink text, turquoise ring.
  som: {
    "--background": "#1c1426", "--foreground": "#f3e9d8", "--card": "#271c34", "--card-foreground": "#f3e9d8",
    "--primary": "#ff8a3d", "--primary-foreground": "#1c1426", "--muted": "#2e2239", "--muted-foreground": "#cdbdd9",
    "--border": "#4a3a5c", "--input": "#5c4a70", "--ring": "#3fd0b0", "--radius": "1.5rem",
    "--site-heading": "var(--font-righteous), ui-rounded, sans-serif", "--site-body": "var(--font-outfit), ui-sans-serif, sans-serif",
  },
  // Tasting room (Cubism, analytic palette): stone ochre, umber, grey-green ring. Syne heads, 0px.
  facette: {
    "--background": "#ece8e1", "--foreground": "#1e1f22", "--card": "#f5f2ec", "--card-foreground": "#1e1f22",
    "--primary": "#6b4a2b", "--primary-foreground": "#f3ede3", "--muted": "#d9d2c5", "--muted-foreground": "#4e473d",
    "--border": "#bdb5a6", "--input": "#9b9281", "--ring": "#4f6b6a", "--radius": "0rem",
    "--site-word": "8.8", "--site-heading": "var(--font-syne), ui-sans-serif, sans-serif", "--site-body": "var(--font-literata), Georgia, serif",
  },
  // Market-hall buvette (Fauvism): vermilion awning, ultramarine-black ink, cadmium-yellow muted, viridian ring. Paytone One + Sora, 1rem cut-outs.
  buvette: {
    "--background": "#fbf1dd", "--foreground": "#1f1a3a", "--card": "#fff8ea", "--card-foreground": "#1f1a3a",
    "--primary": "#c4321a", "--primary-foreground": "#fff8ea", "--muted": "#f6d36b", "--muted-foreground": "#3d2f12",
    "--border": "#1f1a3a", "--input": "#1f1a3a", "--ring": "#17725a", "--radius": "1rem",
    "--site-word": "7.0", "--site-heading": "var(--font-paytone), ui-rounded, sans-serif", "--site-body": "var(--font-sora), ui-sans-serif, sans-serif",
  },
  // Wheat straw, crust brown.
  mouture: {
    "--background": "#ead9a4", "--foreground": "#21190b", "--card": "#f4ecd2", "--card-foreground": "#21190b",
    "--primary": "#5a3d0c", "--primary-foreground": "#ead9a4", "--muted": "#dccc99", "--muted-foreground": "#574d34",
    "--border": "#c2b385", "--input": "#ae9f76", "--ring": "#5a3d0c", "--radius": "0.125rem",
    "--site-word": "7.3", "--site-heading": "var(--font-baskerville), Georgia, serif", "--site-body": "var(--font-raleway), ui-sans-serif, sans-serif",
  },
  // Iranian table (Persian Miniature): miniature paper, lapis lazuli, gold ring, saffron muted. Marcellus + Vazirmatn, 0px.
  epices: {
    "--background": "#f4e9d6", "--foreground": "#1e1b36", "--card": "#fbf4e6", "--card-foreground": "#1e1b36",
    "--primary": "#22407a", "--primary-foreground": "#fbf4e6", "--muted": "#ead6a6", "--muted-foreground": "#4a3b1c",
    "--border": "#c9ad72", "--input": "#a88a4d", "--ring": "#9a7215", "--radius": "0rem",
    "--site-heading": "var(--font-marcellus), Georgia, serif", "--site-body": "var(--font-vazirmatn), ui-sans-serif, sans-serif",
  },
  // Harbour tavern (Op Art): off-white and black stripes, lighthouse red. Syncopate + Space Grotesk, 0px.
  phare: {
    "--background": "#f2f0ea", "--foreground": "#121212", "--card": "#fbfaf6", "--card-foreground": "#121212",
    "--primary": "#b8102a", "--primary-foreground": "#fbfaf6", "--muted": "#e1ded5", "--muted-foreground": "#46443f",
    "--border": "#121212", "--input": "#121212", "--ring": "#121212", "--radius": "0rem",
    "--site-word": "9.5", "--site-heading": "var(--font-syncopate), ui-sans-serif, sans-serif", "--site-body": "var(--font-space-grotesk), ui-sans-serif, sans-serif",
  },
  // Glass-workshop wine bar (Cyanotype): Prussian-blue field, paper-white prints, orange-wine amber ring. Old Standard TT + Red Hat Text.
  verre: {
    "--background": "#123660", "--foreground": "#eef2f4", "--card": "#173f6d", "--card-foreground": "#eef2f4",
    "--primary": "#f3ead6", "--primary-foreground": "#123660", "--muted": "#1b4777", "--muted-foreground": "#bfd0e2",
    "--border": "#3c6493", "--input": "#5a80ab", "--ring": "#e0a645", "--radius": "0.125rem",
    "--site-heading": "var(--font-old-standard), Georgia, serif", "--site-body": "var(--font-red-hat), ui-sans-serif, sans-serif",
  },
  // Plum paper, murasaki.
  saisons: {
    "--background": "#e9e2ea", "--foreground": "#1e1521", "--card": "#f4f0f4", "--card-foreground": "#1e1521",
    "--primary": "#5b2a5e", "--primary-foreground": "#e9e2ea", "--muted": "#dbd4dc", "--muted-foreground": "#5b525d",
    "--border": "#c0b9c2", "--input": "#aca4ae", "--ring": "#5b2a5e", "--radius": "0rem",
    "--site-word": "6.8", "--site-heading": "var(--font-yuji), 'Hiragino Mincho ProN', serif", "--site-body": "var(--font-zen-kaku), ui-sans-serif, sans-serif",
  },
  // North Sea at 6 a.m., batter yellow (dark text on it).
  friture: {
    "--background": "#0f2a33", "--foreground": "#e8eef0", "--card": "#1d373f", "--card-foreground": "#e8eef0",
    "--primary": "#f0b429", "--primary-foreground": "#14100c", "--muted": "#273f47", "--muted-foreground": "#a7b3b7",
    "--border": "#3a5159", "--input": "#50656c", "--ring": "#f0b429", "--radius": "0rem",
    "--site-word": "8.5", "--site-heading": "var(--font-ultra), Georgia, serif", "--site-body": "var(--font-overpass), ui-sans-serif, sans-serif",
  },
  // Blueberry milk, myrtille purple.
  laiterie: {
    "--background": "#e6e3f0", "--foreground": "#1f1930", "--card": "#f2f1f8", "--card-foreground": "#1f1930",
    "--primary": "#4a2f7a", "--primary-foreground": "#e6e3f0", "--muted": "#d8d5e3", "--muted-foreground": "#5b566a",
    "--border": "#bebbca", "--input": "#aaa6b6", "--ring": "#4a2f7a", "--radius": "0.5rem",
    "--site-heading": "var(--font-della-respira), Georgia, serif", "--site-body": "var(--font-questrial), ui-sans-serif, sans-serif",
  },
  // Station counter (Plakatstil): poster paper, railway green, poster-yellow muted, signal-red ring. Bungee + Hanken Grotesk, 0px.
  rail: {
    "--background": "#efe9dc", "--foreground": "#151515", "--card": "#f8f4ea", "--card-foreground": "#151515",
    "--primary": "#0d6343", "--primary-foreground": "#f8f4ea", "--muted": "#f1c932", "--muted-foreground": "#2e2608",
    "--border": "#151515", "--input": "#151515", "--ring": "#b8241b", "--radius": "0rem",
    "--site-word": "7.4", "--site-heading": "var(--font-bungee), ui-sans-serif, sans-serif", "--site-body": "var(--font-hanken), ui-sans-serif, sans-serif",
  },
  // Sambre slate paper, azure.
  clos: {
    "--background": "#dfe4ea", "--foreground": "#131722", "--card": "#eff2f4", "--card-foreground": "#131722",
    "--primary": "#1b3a8a", "--primary-foreground": "#dfe4ea", "--muted": "#d1d6dc", "--muted-foreground": "#50545e",
    "--border": "#b6bbc2", "--input": "#a2a6ae", "--ring": "#1b3a8a", "--radius": "0rem",
    "--site-heading": "var(--font-almendra), Georgia, serif", "--site-body": "var(--font-gelasio), Georgia, serif",
  },
  // Ostend fumoir (Documentary Photography): smoke-grey print paper, oak-smoked herring skin, North Sea blue rules. Square, condensed caption heads over a text serif.
  fumoir: {
    "--background": "#eceae4", "--foreground": "#1b1d1f", "--card": "#f5f3ee", "--card-foreground": "#1b1d1f",
    "--primary": "#8a4514", "--primary-foreground": "#f5f3ee", "--muted": "#dcd8ce", "--muted-foreground": "#4a4d50",
    "--border": "#c9c4b8", "--input": "#b5afa2", "--ring": "#2f5d73", "--radius": "0rem",
    "--site-heading": "var(--font-archivo-narrow), 'Arial Narrow', sans-serif", "--site-body": "var(--font-plex-serif), Georgia, serif",
  },
  // Tournai fermentation canteen (Micrographics): brine paper, beet magenta, dill-green ring for data marks. Mono heads, quiet grotesque body.
  fermenterie: {
    "--background": "#f1efe6", "--foreground": "#16201a", "--card": "#f8f7f1", "--card-foreground": "#16201a",
    "--primary": "#8c1d4f", "--primary-foreground": "#f8f7f1", "--muted": "#e3e0d3", "--muted-foreground": "#4b5249",
    "--border": "#cfcbbb", "--input": "#bdb8a6", "--ring": "#4c7a2e", "--radius": "0rem",
    "--site-heading": "var(--font-geist-mono), ui-monospace, monospace", "--site-body": "var(--font-geist), ui-sans-serif, sans-serif",
  },
  // Beersel lambic café (Colour Field): kriek maroon field, gueuze straw primary with dark text, kriek red ring. Square, soft grotesque over a text serif.
  lambic: {
    "--background": "#2a1416", "--foreground": "#f2e6d8", "--card": "#3d1c1f", "--card-foreground": "#f2e6d8",
    "--primary": "#e0a33a", "--primary-foreground": "#231012", "--muted": "#3a1d1f", "--muted-foreground": "#d4bfae",
    "--border": "#5a3236", "--input": "#6e4045", "--ring": "#e2584e", "--radius": "0rem",
    "--site-heading": "var(--font-familjen), ui-sans-serif, sans-serif", "--site-body": "var(--font-source-serif), Georgia, serif",
  },
  // Folx-les-Caves mushroom cave (Scanography): scanner-bed black, mushroom-cap beige primary with dark text, lichen ring. Square, condensed serif display.
  grotte: {
    "--background": "#0e0e0d", "--foreground": "#ece8df", "--card": "#181816", "--card-foreground": "#ece8df",
    "--primary": "#d9c8a9", "--primary-foreground": "#141311", "--muted": "#1c1b19", "--muted-foreground": "#b3ada1",
    "--border": "#34332f", "--input": "#46443f", "--ring": "#9cb383", "--radius": "0rem",
    "--site-heading": "var(--font-instrument-serif), Georgia, serif", "--site-body": "var(--font-onest), ui-sans-serif, sans-serif",
  },
  // Bottle petrol on ice.
  dosage: {
    "--background": "#dce5e4", "--foreground": "#0f1a1c", "--card": "#eef2f2", "--card-foreground": "#0f1a1c",
    "--primary": "#12404a", "--primary-foreground": "#dce5e4", "--muted": "#ced7d6", "--muted-foreground": "#4c5758",
    "--border": "#b3bcbc", "--input": "#9ea8a8", "--ring": "#12404a", "--radius": "0rem",
    "--site-heading": "var(--font-jost), 'Futura', sans-serif", "--site-body": "var(--font-spline), ui-sans-serif, sans-serif",
  },
  // Salmon newsprint, teal ink.
  edition: {
    "--background": "#f4d6c2", "--foreground": "#1c1715", "--card": "#faeae0", "--card-foreground": "#1c1715",
    "--primary": "#0b4f5c", "--primary-foreground": "#f4d6c2", "--muted": "#e5c9b6", "--muted-foreground": "#5d5049",
    "--border": "#c9b09f", "--input": "#b39d8e", "--ring": "#0b4f5c", "--radius": "0.125rem",
    "--site-heading": "var(--font-noto-serif-display), Didot, serif", "--site-body": "var(--font-libre-franklin), ui-sans-serif, sans-serif",
  },
  // Dinant gelato lab (Soft Utility): oat paper, pistachio sage, apricot ring. Soft 1rem radius, one rounded grotesque family pair.
  glacier: {
    "--background": "#f3efe8", "--foreground": "#2b2926", "--card": "#f9f6f0", "--card-foreground": "#2b2926",
    "--primary": "#46634f", "--primary-foreground": "#f9f6f0", "--muted": "#e8e2d7", "--muted-foreground": "#58534c",
    "--border": "#d9d2c4", "--input": "#c8bfae", "--ring": "#b0612c", "--radius": "1rem",
    "--site-heading": "var(--font-jakarta), ui-sans-serif, sans-serif", "--site-body": "var(--font-dm-sans), ui-sans-serif, sans-serif",
  },
  // Brussels early-market café (Direct Flash Editorial): 4 a.m. night, flash yellow with dark text, crate-blue ring. Square, black grotesque heads.
  matinal: {
    "--background": "#121315", "--foreground": "#f1f0ec", "--card": "#232428", "--card-foreground": "#f1f0ec",
    "--primary": "#f2d34b", "--primary-foreground": "#141414", "--muted": "#1d1e21", "--muted-foreground": "#b9b7b0",
    "--border": "#3a3b40", "--input": "#4a4b51", "--ring": "#3fa7d6", "--radius": "0rem",
    "--site-word": "7.3", "--site-heading": "var(--font-archivo-black), Impact, sans-serif", "--site-body": "var(--font-schibsted), ui-sans-serif, sans-serif",
  },
  // Durbuy tasting room (Exaggerated Type): limestone, Ardennes moss, oak-bark ring. Square, very condensed display over an old-style text face.
  durbuy: {
    "--background": "#e9e4da", "--foreground": "#1c1a17", "--card": "#f2eee6", "--card-foreground": "#1c1a17",
    "--primary": "#2f3b2a", "--primary-foreground": "#f2eee6", "--muted": "#dcd5c7", "--muted-foreground": "#4e4a42",
    "--border": "#cbc3b2", "--input": "#b7ae9b", "--ring": "#8a4f22", "--radius": "0rem",
    "--site-heading": "var(--font-league-gothic), 'Arial Narrow', sans-serif", "--site-body": "var(--font-cardo), Georgia, serif",
  },
  // Scallion green on flour-green paper.
  lamian: {
    "--background": "#e2e8d6", "--foreground": "#15201a", "--card": "#f0f4ea", "--card-foreground": "#15201a",
    "--primary": "#1f5a35", "--primary-foreground": "#e2e8d6", "--muted": "#d4dac9", "--muted-foreground": "#525c52",
    "--border": "#b9c0b0", "--input": "#a4ac9e", "--ring": "#1f5a35", "--radius": "0.125rem",
    "--site-word": "7.4", "--site-heading": "var(--font-besley), 'Clarendon', serif", "--site-body": "var(--font-commissioner), ui-sans-serif, sans-serif",
  },
  // Hydrographic paper, marine inks, beacon ochre for data marks (ring darkened from #c97a16 to hold 3:1 on the muted band).
  maregraphe: {
    "--background": "#f4f7fa", "--foreground": "#0a1f33", "--card": "#fbfcfd", "--card-foreground": "#0a1f33",
    "--primary": "#0057b8", "--primary-foreground": "#f4f7fa", "--muted": "#e3eaf1", "--muted-foreground": "#3b5168",
    "--border": "#b7c5d3", "--input": "#6f849a", "--ring": "#a86410", "--radius": "0.125rem",
    "--site-heading": "var(--font-inter-tight), Arial, sans-serif", "--site-body": "var(--font-source-sans), ui-sans-serif, sans-serif",
  },
  // Bookbinder's atelier (Maison Delacroix): aubergine goatskin field, wine-lees bands, powder-paper text, matte brass for rules,
  // numerals and the action (brass on the page 6.1:1 but APCA Lc 46: display sizes and labels only, never body). No blue anywhere.
  delacroix: {
    "--background": "#23141c", "--foreground": "#f5efef", "--card": "#3f2433", "--card-foreground": "#f5efef",
    "--primary": "#b59449", "--primary-foreground": "#23141c", "--muted": "#361e2b", "--muted-foreground": "#cfc1c5",
    "--border": "#5a3a4a", "--input": "#7a5868", "--ring": "#b59449", "--radius": "0.125rem",
    "--site-word": "6.8", "--site-heading": "var(--font-gloock), Didot, serif", "--site-body": "var(--font-raleway), ui-sans-serif, sans-serif",
  },
  // Daylight tasting room, Tournai (Light and Space): cool limewash field lit by a north window, honed pierre bleue de Tournai
  // as the one ink (the counter slab). No warm accent, no red. Square, 2 px rules; Zen Kaku gothic heads over a Newsreader text serif.
  clepsydre: {
    "--background": "#dfe8e9", "--foreground": "#0f1e24", "--card": "#ecf2f2", "--card-foreground": "#0f1e24",
    "--primary": "#294b5a", "--primary-foreground": "#ecf2f2", "--muted": "#cddadc", "--muted-foreground": "#2f4952",
    "--border": "#a9bcc0", "--input": "#8ea4a9", "--ring": "#294b5a", "--radius": "0rem",
    "--site-heading": "var(--font-zen-kaku), 'Hiragino Kaku Gothic ProN', sans-serif", "--site-body": "var(--font-newsreader), Georgia, serif",
  },
  // Night ocakbaşı by the Gare du Midi (Maximalism): şalgam field (black-carrot juice poured with every adana), ayran ink,
  // sumac-onion rose primary (dark text on it), copper-hood ring for the ember marks. 0 radius, 2 px rules, condensed black caps.
  koz: {
    "--background": "#2e0a24", "--foreground": "#f8ece9", "--card": "#3d1131", "--card-foreground": "#f8ece9",
    "--primary": "#f4a6c0", "--primary-foreground": "#2e0a24", "--muted": "#47153a", "--muted-foreground": "#efd6e0",
    "--border": "#6b2c58", "--input": "#7e3a69", "--ring": "#ec9a57", "--radius": "0rem",
    "--site-heading": "var(--font-big-shoulders), Impact, sans-serif", "--site-body": "var(--font-hanken), ui-sans-serif, sans-serif",
  },
} satisfies Record<string, ThemeVars>;

export type ThemePreset = keyof typeof THEMES;

/** Inline CSS variables for a preset; unknown or missing theme = {} (global look, pre-theme pages unchanged). */
export const themeStyle = (theme: string | undefined): CSSProperties =>
  (theme && Object.hasOwn(THEMES, theme) ? THEMES[theme as ThemePreset] : {}) as CSSProperties;

export const themeField = {
  type: "select" as const,
  label: "Thème",
  options: [
    { label: "Défaut", value: "default" },
    { label: "Nordique (Japandi)", value: "nordique" },
    { label: "Trattoria (Cottagecore)", value: "trattoria" },
    { label: "Izakaya (Tenebrism)", value: "izakaya" },
    { label: "Fournil (Néo-brutalisme)", value: "fournil" },
    { label: "Brasserie (Art déco)", value: "brasserie" },
    { label: "Marée (Nautique)", value: "maree" },
    { label: "Vermeil (Luxury Typography)", value: "vermeil" },
    { label: "Cabinet (Light Academia)", value: "cabinet" },
    { label: "Sumac (Bohème)", value: "sumac" },
    { label: "Friterie (Mid-Century)", value: "friterie" },
    { label: "Lierre (Photos in Custom Shapes)", value: "lierre" },
    { label: "Bouillon (Utilitarian)", value: "bouillon" },
    { label: "Alpage (Swiss International)", value: "alpage" },
    { label: "Canal (Popping Colors)", value: "canal" },
    { label: "Cendre (Wabi Sabi)", value: "cendre" },
    { label: "Fosse (Western)", value: "fosse" },
    { label: "Ghislain (Quiet Luxury)", value: "ghislain" },
    { label: "Batte (Industrial Loft)", value: "batte" },
    { label: "Pistil (Still Visuals)", value: "pistil" },
    { label: "Péristyle (Stripped Classicism)", value: "peristyle" },
    { label: "Plomb (Precisionism)", value: "plomb" },
    { label: "Bibelot (Receipt Prints)", value: "bibelot" },
    { label: "Teglia (Bauhaus)", value: "teglia" },
    { label: "Liboké (Oversized)", value: "liboke" },
    { label: "Guéridon (Grandmillennial)", value: "gueridon" },
    { label: "Chandni (Craft Modernism)", value: "chandni" },
    { label: "Pojang (Tech Spec)", value: "pojang" },
    { label: "Nuage (Split Imagery)", value: "nuage" },
    { label: "Vapeur (Neo Swiss)", value: "vapeur" },
    { label: "Ogive (Architectural Expressionism)", value: "ogive" },
    { label: "Volute (Luxury Minimal)", value: "volute" },
    { label: "Bulle (Supergraphics)", value: "bulle" },
    { label: "Bombe (Swiss Punk)", value: "bombe" },
    { label: "Usagi (Japanese Graphic)", value: "usagi" },
    { label: "Album (Mail Art)", value: "album" },
    { label: "Brume (Architectural Minimalism)", value: "brume" },
    { label: "Bavard (Dopamine Decor)", value: "bavard" },
    { label: "Supra (Constructivisme)", value: "supra" },
    { label: "Andorinha (Critical Regionalism)", value: "andorinha" },
    { label: "Velocità (Futurisme)", value: "velocita" },
    { label: "Gua (Risographie)", value: "gua" },
    { label: "Kogut (Organic Modern)", value: "kogut" },
    { label: "Pommeraie (Modern Farmhouse)", value: "pommeraie" },
    { label: "Sôm (New Wave)", value: "som" },
    { label: "Facette (Photographic Joiners)", value: "facette" },
    { label: "Buvette (Fauvisme)", value: "buvette" },
    { label: "Mouture (Tactile Design)", value: "mouture" },
    { label: "Épices (Neo-Modernism)", value: "epices" },
    { label: "Phare (Flat Design)", value: "phare" },
    { label: "Verre (Cyanotype)", value: "verre" },
    { label: "Saisons (Structuralism)", value: "saisons" },
    { label: "Friture (Coastal)", value: "friture" },
    { label: "Laiterie (Shaker)", value: "laiterie" },
    { label: "Rail (Popping Products)", value: "rail" },
    { label: "Clos (Monolithic)", value: "clos" },
    { label: "Fumoir (Photographie documentaire)", value: "fumoir" },
    { label: "Fermenterie (Micrographie)", value: "fermenterie" },
    { label: "Lambic (Color Field)", value: "lambic" },
    { label: "Grotte (Scanographie)", value: "grotte" },
    { label: "Dosage (Poésie concrète)", value: "dosage" },
    { label: "Édition (Éditorial)", value: "edition" },
    { label: "Glacier (Soft Utility)", value: "glacier" },
    { label: "Matinal (Flash direct)", value: "matinal" },
    { label: "Durbuy (Typographie expressive)", value: "durbuy" },
    { label: "Lamian (Spécimen typographique)", value: "lamian" },
    { label: "Marégraphe (École d'Ulm)", value: "maregraphe" },
    { label: "Delacroix (Fine Press)", value: "delacroix" },
    { label: "Clepsydre (Light and Space)", value: "clepsydre" },
    { label: "Köz (Maximalisme)", value: "koz" },
  ],
};
