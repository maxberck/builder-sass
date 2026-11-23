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
  // lierre (contact sheet 2026-11-22)
  pastryCase: "1583338917451-face2751d8d5",
  pastryDisplay: "1767379755386-1b213fb63c07",
  berryTart: "1620980776848-84ac10194945",
  tartlets: "1670819916757-e8d5935a6c65",
  macaronsCase: "1760124056928-a9960b1b1dd2",
  lemonTart: "1768236360495-8c32c6645590",
  creamPuffCase: "1643311927292-46c6478ad4e8",
  chocCake: "1607257882338-70f7dd2ae344",
  stainedCeiling: "1787943454462-6e3566b608c6",
  viennoiserie: "1762032313029-7d799c618eae",
  teaCake: "1712478023355-8a3037a37c43",
  croissantsPile: "1623334044303-241021148842",
  pastriesTray: "1535229573109-d04520917965",
  // bouillon midi
  phoBeef: "1766050586763-723571af4dde",
  phoChop: "1631709497146-a239ef373cf1",
  phoGreens: "1597345637412-9fd611e758f3",
  banhMiBoard: "1715925717150-2a6d181d8846",
  banhMiHands: "1771397540336-1a889447bf5b",
  springRolls: "1768701544400-dfa8ca509d10",
  herbPlatter: "1511910849309-0dffb8785146",
  nightStreet: "1599060052009-24d6d0b0161c",
  neonDoor: "1624075250557-9e020cecaaf6",
  noodleBowl: "1731460202531-bf8389d565f7",
  mint: "1618130070080-91f4d55a2383",
  phoBanhMi: "1777828831189-333dd10e5970",
  // alpage
  cheeseShelves: "1764207594001-32e4519ebf5d",
  cellarAging: "1786284999895-e77d099fb1ec",
  cheeseCounter: "1722718461923-c69728f7640b",
  fondueBread: "1765099271832-258bee41458b",
  fonduePot: "1754910568188-6f303fd38d81",
  raclettePotato: "1760445530213-bd887eec98fa",
  cheeseWine: "1589881133595-a3c085cb731d",
  cheeseSliced: "1627935722051-395636b0d8a5",
  whiteWine: "1597905722448-a1df7c00000a",
  alpineVillage: "1780269197849-ee31eacad11f",
  cheeseStack: "1631379578550-7038263db699",
  // cantine du canal
  pumpkinSoup: "1757489345059-31d51e241a3e",
  orangeSoup: "1476718406336-bb5a9690ee2a",
  stewPot: "1775229910950-0b7a99bf8674",
  riceMilk: "1777613112969-d7511ddfbe15",
  chickpeaBowl: "1771074168450-11e3f8b7aa53",
  saladBowl: "1512621776951-a57141f2eefd",
  quiche: "1767065584177-9ceb902eec7a",
  canteenLine: "1788230548191-9e1ba2942569",
  yellowChairs: "1728514529583-f972162d655d",
  plateLunch: "1623428454608-4acacfbfb68b",
  lentils: "1763368392508-3d4bddfdd20a",
  greenSoup: "1613844237701-8f3664fc2eff",
  // cendre
  grillDark: "1670819916552-67698b1c86ae",
  emberGlow: "1757773046827-aadb24de6046",
  charredLog: "1583248352195-d3a8e766edf2",
  veggiesFlame: "1741907979325-61a4a0a1bcff",
  auberginesFire: "1499234399055-175d0ba12153",
  leeks: "1784043436392-528eb29a2843",
  leeksRoots: "1631364918796-b5cf912d661d",
  celeriac: "1762385608451-05a11e640b78",
  beetroot: "1744028982670-67ca067bedfa",
  whiteAsparagus: "1779798201345-bf48c68dc089",
  squash: "1509622905150-fa66d3906e09",
  // la fosse
  brisketPink: "1774923097632-c98e17b7e842",
  brisketPaper: "1785302733826-820398044351",
  brisketCarving: "1529692236671-f1f6cf9683ba",
  brisketBark: "1623174025518-b49000fb653d",
  bbqTray: "1710951594159-761505625824",
  offsetSmoker: "1705509444124-d908cae21ef8",
  pulledPorkSub: "1761712826051-b873907fb5d3",
  ribsGrate: "1679711246825-1f2bd51b16d0",
  ribsPickles: "1761712826171-609bcf1d02af",
  coleslawBowl: "1781019450251-26e5ef42e089",
  splitLogs: "1761655622268-3707c5467749",
  pecanPie: "1767065584339-5d58fb4d8a04",
  grillFlames: "1627947063935-55577ec3c2e1",
  // maison ghislain
  chocBoxOpen: "1481391319762-47dff72954d9",
  pralineRows: "1682120501920-7ce18b00237a",
  chocFigures: "1702744217578-109f77831534",
  chocCase: "1623053045271-e53d909ef33b",
  giftBox: "1769775264026-fbc4e974dea8",
  trufflesTray: "1757450317518-9d385619f5ee",
  trufflesPaper: "1763700667398-24ae7f2289fc",
  chocPour: "1760445528687-3528e6e5ea73",
  cocoaPod: "1781453641222-5eefaed81436",
  chocBarNibs: "1638194645412-1d0b4c53ffed",
  pralineBox: "1548741487-18d363dc4469",
  // brûlerie de la batte
  coolingTray: "1773118360501-00f979fd9322",
  roasterBowl: "1777383505116-4c736a35ad38",
  greenBeans: "1703646619157-eb553d16d402",
  coffeeCherries: "1515694590185-73647ba02c10",
  espressoTop: "1510591509098-f4fdc6d0ff04",
  pourOver: "1759259639356-7c6e74eed1ec",
  beansBag: "1562051036-e0eea191d42f",
  brassMachine: "1783870291612-2367081cd662",
  brassGears: "1783870291134-d1831131ee0a",
  cuppingBoard: "1497935586351-b67a49e012bf",
  // pistil
  strawberryCone: "1497034825429-c343d7c6a68f",
  pistachioScoops: "1782861162217-a69b974cacb6",
  chocScoop: "1562790879-dfde82829db0",
  coneSky: "1782381513962-6395e8ea4de1",
  coneHand: "1780821731312-e1dc97e052e6",
  raspberrySorbet: "1783803522392-cc9503471c7d",
  strawberryCones: "1633933358116-a27b902fad35",
  iceShopFront: "1783125386360-032ca7ba4605",
  greenSoftServe: "1554630981-a73ffb5ed6f8",
  apricotScoops: "1570197788417-0e82375c9371",
  sprinkleCones: "1629385701021-fcd568a743e8",
  // le péristyle
  bottleWall: "1505075106905-fb052892c116",
  tulipBlack: "1644085159560-8b6745fc8b60",
  beerTapsRow: "1567696911980-2eed69a46042",
  pintPour: "1777558578003-e65755409d8e",
  tapPour: "1766589220698-c150265d4825",
  grandPlace: "1548092304-e0205cb0031b",
  tulipTable: "1632173517757-1e87c79de596",
  darkBottles: "1681422668808-9a9e8b156545",
  cafeCounter: "1563808642296-39d7022e2de1",
  tartineHerve: "1462837019796-6f0204b48d95",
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
