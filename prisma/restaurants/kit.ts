import type { Components } from "../../src/config/puck.config";
import type { ThemePreset } from "../../src/components/puck-blocks/themes";
import type { SiteMotion } from "../../src/components/puck-blocks/motion";

// Shared helpers for the restaurant demo seed (prisma/seed-restaurants.ts).

export type Block = { [K in keyof Components]: { type: K; props: Components[K] & { id: string } } }[keyof Components];
export type DemoPage = { slug: string; title: string; description: string; content: Block[] };
/** `showcase` feeds the landing #modeles card (copied from the site's LayoutSpec, see .claude/rules/design-pipeline.md). */
export type RestaurantSeed = {
  id: string;
  name: string;
  domain: string;
  theme: ThemePreset;
  /** Root `motion` preset, picked in the LayoutSpec with the style (uxplanet-style-architect §5). */
  motion: SiteMotion;
  /** Signature centerpiece (`type` or `type:layout`), used by this site only (uxplanet-style-architect §4b, restaurants.test.ts lock 2). */
  signature: string;
  showcase: { style: string; character: string; heroImage: string };
  pages: DemoPage[];
};

/** One Puck content item; ids are stable (`<prefix>-<type>-<n>`) so re-seeding produces identical JSON. */
export function blocks(prefix: string, items: { [K in keyof Components]: [K, Components[K]] }[keyof Components][]): Block[] {
  return items.map(([type, props], i) => ({ type, props: { ...props, id: `${prefix}-${type}-${i}` } }) as Block);
}

/** Unsplash CDN URL. Every id below was HEAD-checked (200) and eyeballed on a contact sheet for topic fit. */
export const img = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const PHOTOS = {
  // fine dining / nordique
  finePlateCandles: "1414235077428-338989a2e8c0",
  chefTweezers: "1577219491135-ce391730fb2c",
  brightDiningRoom: "1550966871-3ed3cdb5ed0c",
  salmonPlated: "1560717845-968823efbee1",
  fishPlate: "1476224203421-9ac39bcb3327",
  pannaCotta: "1488477181946-6428a0291777",
  fjordTerrace: "1559339352-11d035aa65de",
  wineVineyard: "1506377247377-2a5b3b417ebb",
  // trattoria
  margherita: "1574071318508-1cdbab80d002",
  pizzaBoard: "1565299624946-b28f40a0ae38",
  carbonara: "1612874742237-6526221588e3",
  cacioPepe: "1588013273468-315fd88ea34c",
  vongole: "1595295333158-4742f28fbd85",
  pappardelle: "1611270629569-8b357cb88da9",
  shrimpSpaghetti: "1563379926898-05f4575a45d8",
  polpette: "1529042410759-befb1204b468",
  tiramisu: "1571877227200-a0d98ea607e9",
  redWineToast: "1510812431401-41d2bd2722f3",
  warmDiner: "1533777857889-4be7c70b33f7",
  gardenPatio: "1600093463592-8e36ae95ef56",
  longTable: "1592861956120-e524fc739696",
  // izakaya
  lanternAlley: "1554797589-7241bb691973",
  darkLampRoom: "1590846406792-0adc7f938f1d",
  nigiriBlack: "1617196034796-73dfa7b1fd56",
  nigiriChopsticks: "1615361200141-f45040f367be",
  japanesePlates: "1515669097368-22e68427d265",
  ramenEgg: "1557872943-16a5ac26437e",
  ramenBowl: "1569718212165-3a8278d5f624",
  ramenChopsticks: "1526318896980-cf78c088247c",
  baoSteamer: "1563245372-f21724e3856d",
  gyoza: "1496116218417-1a781b1c416c",
  sushiPlatter: "1611143669185-af224c5e3252",
  wagashi: "1627308595229-7830a5c91f9f",
  whiskyPour: "1470337458703-46ad1756a187",
  darkBar: "1514933651103-005eec06c04b",
  // fournil
  ryeLoaves: "1509440159596-0249088772ff",
  slicedLoaf: "1549931319-a545dcf3bc73",
  sourdoughBoule: "1586444248902-2f64eddc13df",
  croissant: "1555507036-ab1f4038808a",
  breadAssortment: "1608198093002-ad4e005484ec",
  baguettes: "1597079910443-60c43fc4f729",
  bakeryDisplay: "1517433670267-08bbd4be890f",
  fireChef: "1600565193348-f74bd3c7ccdf",
  steakCastIron: "1615937657715-bc7b4b7962c1",
  porkChop: "1432139555190-58524dae6a55",
  rareSteak: "1588168333986-5078d3ae3976",
  industrialRoom: "1555396273-367ea4eb4db5",
  latteArt: "1509042239860-f550ce710b93",
  eggToast: "1482049016688-2d3e1b311543",
  // brasserie
  brasserieFloor: "1559329007-40df8a9345d8",
  bistroBooth: "1537047902294-62a40c20a6ae",
  darkDiningRoom: "1517248135467-4c7edcad34c4",
  steakFrites: "1600891964092-4316c288032e",
  fishOnIce: "1615141982883-c7ad0e69fd62",
  fishCreamPan: "1485921325833-c519f76c4927",
  salmonCream: "1574484284002-952d92456975",
  warmBar: "1572116469696-31de0f17cc34",
  brigade: "1428515613728-6b4607e44363",
  parisBridge: "1499856871958-5b9627545d1a",
  frenchToast: "1528735602780-2552fd46c7af",
  // marée (contact sheet 2026-11-22)
  oystersIce: "1729269520998-b1f8dac743c2",
  oystersBoard: "1729269576823-e326a1378ae7",
  oysterShells: "1774041673172-3b870cccf45f",
  oystersPlate: "1715249792962-5359b4b17f21",
  calmSea: "1468581264429-2548ef9eb732",
  tidalFlats: "1779982617823-0eec10c1dd0c",
  boatGulls: "1634675041632-2435d922ece3",
  harbourBoats: "1784908926970-54e5c141a03b",
  fishStall: "1775476794742-00e59e943219",
  musselsHerbs: "1757972367630-fbfcec63bb41",
  clams: "1763575392558-7a83929678fd",
  // vermeil
  cellarDark: "1765850258613-9e671f59a9ad",
  bottlesRack: "1611575189074-9dfbbceb258a",
  redWinePour: "1553361371-9b22f78e8b1d",
  candleRoom: "1774509625509-8c452b51649e",
  candleDiners: "1778694277039-5cbf0b9a1fcf",
  longTableNight: "1786209677036-1580ca1b280d",
  charcuterie: "1781714534279-64925cf24164",
  corks: "1632928945607-e4f8c7524707",
  // cabinet
  bookCafe: "1758610605872-3195caed0bdd",
  bookRoom: "1631692994170-3a4e809ec69a",
  bookshopBright: "1787813583995-624301da90fc",
  teaBookFlowers: "1519682577862-22b62b24e493",
  teaPourFloral: "1759530539862-5f8ce627d930",
  teapotBlack: "1601230469955-ca57578ba056",
  scones: "1783374950121-4e58b6b7a839",
  sconesJam: "1611337848619-0a468832fcea",
  libraryWindow: "1764728671460-34931d8261f5",
  openBookCandle: "1674476803343-2a2c7678d367",
  // sumac
  mezzeOverhead: "1767114915974-3481fa23cbb0",
  mezzeTable: "1743674453093-592bed88018e",
  mezzeWood: "1748540459503-19efc015143b",
  mezzeFeast: "1746274394124-141a1d1c5af3",
  hummus: "1637949385162-e416fb15b2ce",
  hummusPita: "1697126248475-a537cc5cce28",
  falafel: "1786174045076-1cd880429ef1",
  kibbeh: "1786174044931-d395bf77e58e",
  tabbouleh: "1786174044919-c2119725afa1",
  pita: "1640625314547-aee9a7696589",
  grillPlatter: "1555939594-58d7cb561ad1",
  baklava: "1761828122856-8703baac8e86",
  hummusEggplant: "1771574206132-74f127909c02",
  // friterie
  friesCup: "1630384060421-cb20d0e0649d",
  friesMayo: "1598679253544-2c97992403ea",
  friesClose: "1688978181542-87a886a16fbe",
  friesPaper: "1518013431117-eb1465fa5752",
  friesTray: "1768252452214-38f555002147",
  kioskNight: "1795032062017-51ee1921c40f",
  dinerChairs: "1545590732-69af42c96555",
  burgerFries: "1597564684442-b603ab8dcdcf",
  mayoCup: "1562114808-b4b33cf60f4f",
  friteStreet: "1793775037350-d860b41dbb39",
} as const;

export const osm = (address: string) => `https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`;

/** Wraps page sections with the site's (identical) Navbar and Footer. */
export function sitePages(
  prefix: string,
  nav: Components["Navbar"],
  footer: Components["Footer"],
  pages: { slug: string; title: string; description: string; sections: Parameters<typeof blocks>[1] }[],
): DemoPage[] {
  return pages.map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    content: blocks(`${prefix}${p.slug === "/" ? "-home" : p.slug.replace("/", "-")}`, [["Navbar", nav], ...p.sections, ["Footer", footer]]),
  }));
}

export const NAV_LINKS = [
  { label: "Accueil", href: "/" },
  { label: "La carte", href: "/carte" },
  { label: "Notre maison", href: "/histoire" },
  { label: "Réserver", href: "/contact" },
];
