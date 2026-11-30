import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Lotsestraat 64\n1650 Beersel";
const MAP = osm("Lotsestraat 64, 1650 Beersel");
const PHONE = "+32 2 380 47 19";
const EMAIL = "cave@au-foudre.example";
const HOURS = [
  { days: "Jeudi – vendredi", time: "16:00 – 23:00" },
  { days: "Samedi – dimanche", time: "11:00 – 22:00" },
  { days: "Lundi – mercredi", time: "Fermé" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Réserver une table",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

const CASKS = [
  { number: "Foudre 2", beer: "Lambic d'un an", age: "11 mois", hl: 60, tapping: "pour le faro, en continu", field: "nuit" },
  { number: "Foudre 7", beer: "Lambic de deux ans", age: "22 mois", hl: 38, tapping: "assemblage de janvier", field: "creme" },
  { number: "Foudre 3", beer: "Lambic de trois ans", age: "34 mois", hl: 44, tapping: "assemblage de janvier", field: "paille" },
  { number: "Foudre 11", beer: "Kriek sur griottes", age: "6 mois sur fruits", hl: 22, tapping: "avril", field: "griotte" },
];

export const foudre: RestaurantSeed = {
  id: "demo-resto-foudre",
  name: "Au Foudre",
  domain: "au-foudre.localhost",
  theme: "lambic",
  motion: "dramatic",
  signature: "Foudres",
  showcase: {
    style: "Colour Field",
    city: "Beersel",
    concept: "Café de lambic et cave d'assemblage",
    layers: ["champs empilés pleine largeur, hauteur proportionnelle au volume", "aplats griotte, paille, crème et nuit, sans bord ni ombre", "Familjen Grotesk, Source Serif, volumes en chiffres tabulaires"],
    character: "La cave racontée comme une toile de champs colorés : chaque foudre est une bande de la couleur de sa bière, aussi haute que ses hectolitres, avec son âge et sa prochaine mise en perce écrits dessus.",
    heroImage: img(P.caveBarrelsArched, 900),
  },
  pages: sitePages(
    "foudre",
    {
      variant: "overlay",
      brand: "Au Foudre",
      links: [{ label: "Le café", href: "/" }, { label: "Au verre", href: "/carte" }, { label: "La cave", href: "/histoire" }, { label: "Venir", href: "/contact" }],
    },
    {
      variant: "fields",
      brand: "Au Foudre",
      address: ADDRESS,
      facts: [
        { label: "Brassage", value: "d'octobre à avril seulement" },
        { label: "Foudres", value: "onze, de 12 à 60 hl" },
        { label: "Train", value: "gare de Beersel, 12 min à pied" },
        { label: "Château", value: "les douves à 900 m à pied" },
      ],
      note: "Le lambic ne se brasse pas l'été : l'air est trop chaud pour la fermentation spontanée.",
      text: "© 2026 Au Foudre",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Au Foudre — café de lambic, Beersel",
        description: "Café de lambic à Beersel : gueuze, kriek et faro tirés de onze foudres, tartines au plattekaas, du jeudi au dimanche.",
        sections: [
          ["ShowcaseHero", {
            layout: "field",
            badge: "Beersel · Pajottenland",
            heading: "Au Foudre",
            subheading: "Onze foudres de chêne sous le café, de la gueuze assemblée sur place et une kriek sur griottes. Ouvert du jeudi au dimanche, la cave se visite le samedi à 14 h.",
            primaryLabel: "Réserver une table",
            primaryHref: "/contact",
            secondaryLabel: "Au verre",
            secondaryHref: "/carte",
            images: [{ url: img(P.caveBarrelsArched, 1600), alt: "Une longue cave voûtée bordée de grands tonneaux de bois" }],
            board: [
              { name: "Foudres", price: "11" },
              { name: "Gueuze", price: "1, 2 et 3 ans" },
              { name: "Brassage", price: "octobre – avril" },
              { name: "Visite", price: "samedi, 14 h" },
            ],
            tone: "default",
          }],
          ["Foudres", {
            tone: "default",
            eyebrow: "Sous le café",
            heading: "Les foudres, du plus jeune au plus vieux",
            intro: "Chaque bande est un foudre : sa hauteur dit son volume, sa couleur la bière qui dort dedans.",
            casks: CASKS,
            footnote: "La gueuze de janvier assemble les foudres 2, 7 et 3 ; elle refermente un an en bouteille.",
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "L'assemblage",
            heading: "Un an, deux ans, trois ans",
            body: "Une gueuze n'est pas brassée : elle est assemblée. Lieve Desmet goûte chaque foudre en janvier et mélange du lambic d'un an, encore vif, avec du lambic de trois ans, plat et profond.\n\nEn bouteille, les sucres du jeune lambic relancent la fermentation. Douze mois plus tard, la bulle est là.",
            signature: "Lieve Desmet, assembleuse",
            imageUrl: img(P.tulipBlack, 1400),
            imageAlt: "Un verre tulipe de bière dorée sur une table noire",
            imageSide: "right",
          }],
          ["Gallery", {
            tone: "default",
            frame: "plain",
            heading: "La cave, samedi 14 h",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.barrelsRacks, 1200), caption: "Les foudres de 22 hl sur leurs berceaux" },
              { url: img(P.barrelsSun, 900), caption: "La porte de la cave ouverte en mai" },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Au verre — Au Foudre, Beersel",
        description: "Gueuze, kriek, faro et lambic jeune au verre chez Au Foudre à Beersel, tartines au plattekaas et fromages du Pajottenland.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Au verre", "Tirés des foudres", "Le lambic jeune se sert plat, à la cruche ; la gueuze et la kriek en bouteille.", P.beerGlassClose, "Gros plan d'un verre de bière dorée"), layout: "facts", board: HOURS.map((h) => ({ name: h.days, price: h.time })) }],
          ["Foudres", {
            tone: "default",
            eyebrow: "En perce cette semaine",
            heading: "Ce qui coule",
            intro: "",
            casks: [CASKS[0], CASKS[3]],
            footnote: "",
          }],
          ["Menu", {
            tone: "muted",
            eyebrow: "Jeudi – dimanche",
            heading: "La carte",
            intro: "Les bières en 25 cl ou à la bouteille de 37,5 cl ; les tartines sur pain de campagne.",
            layout: "gazette",
            items: [
              { section: "Au verre", name: "Lambic jeune", description: "foudre 2, plat, servi à la cruche, 25 cl", price: "3,80 €", allergens: "gluten (orge, froment)", pairing: "", image: "" },
              { section: "Au verre", name: "Faro", description: "lambic adouci au sucre candi, 25 cl", price: "4,20 €", allergens: "gluten (orge, froment)", pairing: "", image: "" },
              { section: "En bouteille", name: "Gueuze de la maison", description: "assemblage 1, 2 et 3 ans, 37,5 cl", price: "9 €", allergens: "gluten (orge, froment)", pairing: "", image: img(P.beerGlassClose, 900) },
              { section: "En bouteille", name: "Kriek sur griottes", description: "300 g de griottes par litre, 37,5 cl", price: "9,50 €", allergens: "gluten (orge, froment)", pairing: "", image: "" },
              { section: "Tartines", name: "Tartine au plattekaas", description: "fromage blanc, radis, oignon nouveau, ciboulette", price: "9 €", allergens: "lait, gluten", pairing: "", image: "" },
              { section: "Tartines", name: "Pottekaas", description: "fromage fermenté au lambic, pain de seigle", price: "10 €", allergens: "lait, gluten", pairing: "", image: "" },
              { section: "Plats", name: "Stoemp aux poireaux, saucisse", description: "le samedi et le dimanche midi", price: "16 €", allergens: "lait, céleri, moutarde", pairing: "", image: "" },
            ],
            footnote: "Gueuze et kriek à emporter : 16 € la bouteille de 75 cl.",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La cave — Au Foudre, Beersel",
        description: "La cave d'Au Foudre à Beersel : onze foudres de chêne, un bac de refroidissement et la fermentation spontanée du lambic.",
        sections: [
          ["ShowcaseHero", { ...STAGE("La cave", "Onze foudres, un bac ouvert", "Le moût refroidit une nuit à l'air libre : c'est là que les levures sauvages entrent.", P.barrelsNumbered, "Des tonneaux en bois empilés et numérotés"), layout: "band" }],
          ["Gallery", {
            tone: "muted",
            frame: "plain",
            heading: "Sous le café",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.barrelsNumbered, 900), caption: "Les numéros à la craie, un par foudre" },
              { url: img(P.cherriesBranch, 900), caption: "Les griottes de juillet, pour la kriek" },
              { url: img(P.caveBarrelsArched, 900), caption: "La voûte, 11 °C l'été" },
            ],
          }],
          ["Features", {
            layout: "chronology",
            heading: "Le café",
            items: [
              { title: "1894", description: "Le café ouvre avec deux tonneaux et un comptoir en zinc." },
              { title: "1971", description: "Le grand-père Desmet rachète onze foudres d'une brasserie qui ferme." },
              { title: "2018", description: "Lieve reprend l'assemblage ; première gueuze à son nom en 2020." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Venir — Au Foudre, Beersel",
        description: "Réserver une table ou la visite de la cave chez Au Foudre, Lotsestraat 64 à Beersel.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Venir", "Lotsestraat 64", "À douze minutes à pied de la gare de Beersel.", P.barrelsSun, "Des tonneaux de bois au soleil devant une cave"), layout: "title" }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "ruled",
            heading: "Le café",
            note: "Les chiens sont les bienvenus en terrasse. La cave reste à 11 °C : prenez un pull pour la visite.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["Gallery", {
            tone: "muted",
            frame: "plain",
            heading: "En arrivant",
            intro: "",
            layout: "strip",
            images: [
              { url: img(P.beerGlassClose, 1200), caption: "La gueuze, servie à 12 °C" },
              { url: img(P.redBeerGlass, 1200), caption: "La kriek, un verre de 25 cl" },
              { url: img(P.barrelsRacks, 1200), caption: "La cave, au bout du couloir" },
            ],
          }],
          ["ContactForm", {
            tone: "default",
            layout: "band",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Une table pour le week-end, la visite du samedi ou une caisse à emporter.",
            highlights: [
              { title: "Table", description: "de 2 à 12 personnes, la veille." },
              { title: "Visite", description: "samedi 14 h, 12 € avec trois verres." },
              { title: "Caisse", description: "12 bouteilles de 75 cl, 180 €." },
            ],
            showPhone: true,
            submitLabel: "Réserver",
          }],
        ],
      },
    ],
  ),
};
