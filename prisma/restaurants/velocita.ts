import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Bruul 77\n2800 Malines";
const MAP = osm("Bruul 77, 2800 Mechelen");
const PHONE = "+32 15 43 90 27";
const EMAIL = "banco@velocita.example";
const HOURS = [
  { days: "Lundi – Vendredi", time: "06:45 – 20:00" },
  { days: "Samedi", time: "08:00 – 20:00" },
  { days: "Dimanche", time: "Fermé" },
];

const DRINKS = [
  { name: "Espresso", seconds: 25, note: "Debout, sucre à part.", price: "1,80 €" },
  { name: "Ristretto", seconds: 18, note: "Moitié moins d'eau, autant de café.", price: "1,80 €" },
  { name: "Macchiato", seconds: 32, note: "Une cuillère de mousse.", price: "2 €" },
  { name: "Cappuccino", seconds: 48, note: "Avant 11 h seulement, comme à Milan.", price: "2,80 €" },
  { name: "Americano", seconds: 40, note: "", price: "2,40 €" },
  { name: "Spritz al bitter", seconds: 55, note: "De 17 h à 20 h, avec deux tramezzini offerts.", price: "8 €" },
];

const BAR = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Au comptoir",
  primaryHref: "/",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

export const velocita: RestaurantSeed = {
  id: "demo-resto-velocita",
  name: "Velocità",
  domain: "velocita.localhost",
  theme: "velocita",
  motion: "brutal",
  signature: "Cronometro",
  showcase: {
    style: "Futurism",
    city: "Malines",
    concept: "Bar à espresso debout et aperitivo",
    layers: ["plein cadre, obliques : la vitesse avant la grille", "aluminium et bleu de course, 0 px", "Exo 2 oblique extra-gras, Public Sans, secondes en mono"],
    character: "La photo du comptoir sous des lignes de vitesse, le nom oblique et énorme ; puis chaque boisson chronométrée sur un cadran, en secondes.",
    heroImage: img(P.espressoMachine, 900),
  },
  pages: sitePages(
    "velocita",
    {
      variant: "action",
      brand: "Velocità",
      links: [{ label: "Il banco", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Les Rossi", href: "/histoire" }, { label: "Contact", href: "/contact" }],
      actionLabel: "Au comptoir",
      actionHref: "/contact",
    },
    {
      variant: "oneline",
      brand: "Velocità",
      address: ADDRESS,
      facts: [{ label: "Moyenne", value: "41 s par café" }, { label: "Machine", value: "3 groupes, levier, 1987" }, { label: "Tabourets", value: "aucun" }, { label: "Gare", value: "Malines-Nekkerspoel, 9 min" }],
      note: "On boit debout. Ceux qui veulent s'asseoir, il y a le banc devant l'église.",
      text: "© 2026 Velocità",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Velocità — bar à espresso debout, Malines",
        description: "Bar à espresso debout sur le Bruul à Malines : un espresso en 25 secondes au comptoir, cornetti le matin, spritz et tramezzini de 17 h à 20 h.",
        sections: [
          ["ShowcaseHero", {
            layout: "velocity",
            badge: "Malines · al banco",
            heading: "Velocità",
            subheading: "Un espresso servi en vingt-cinq secondes, bu debout au comptoir. Le matin des cornetti, le soir un spritz et deux tramezzini.",
            primaryLabel: "Le chrono",
            primaryHref: "/carte",
            secondaryLabel: "Les horaires",
            secondaryHref: "/contact",
            images: [{ url: img(P.espressoMachine, 1800), alt: "Espresso coulant d'une machine en acier dans un petit verre" }],
            board: [
              { name: "Ouvert", price: "6 h 45" },
              { name: "Espresso", price: "25 s" },
              { name: "Aperitivo", price: "17 h – 20 h" },
            ],
            tone: "default",
          }],
          ["Cronometro", {
            tone: "default",
            eyebrow: "Il cronometro",
            heading: "Le chrono",
            intro: "Chaque boisson chronométrée de la commande au comptoir. Marco tient le record : un ristretto en quatorze secondes.",
            lap: 60,
            drinks: DRINKS,
            footnote: "Temps moyens de la semaine dernière, relevés à la main.",
          }],
          ["Gallery", {
            tone: "muted",
            frame: "hard",
            heading: "Une journée au banco",
            intro: "",
            layout: "strip",
            images: [
              { url: img(P.cornettoCappuccino, 1200), caption: "7 h 10, cornetto et cappuccino" },
              { url: img(P.espressoGlass, 1200), caption: "9 h, l'espresso en verre" },
              { url: img(P.tramezzino, 1200), caption: "12 h 30, tramezzino au thon" },
              { url: img(P.cappuccinoPaper, 1200), caption: "15 h, la pause du journal" },
              { url: img(P.negroniOrange, 1200), caption: "18 h, le bitter à l'orange" },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Velocità, Malines",
        description: "Cafés, cornetti, tramezzini et aperitivo au comptoir de Velocità à Malines : prix et allergènes.",
        sections: [
          ["ShowcaseHero", { ...BAR("La carte", "Al banco", "Tout se commande et se boit au comptoir. Prix debout, il n'y en a pas d'autres.", P.espressoGlass, "Espresso tombant dans un verre"), layout: "overlay" }],
          ["Story", {
            tone: "muted",
            layout: "quote",
            eyebrow: "Marco Rossi",
            heading: "Le comptoir",
            body: "Un café, ça se boit en trois gorgées, le temps de dire bonjour et de lire un titre du journal.\n\nOn a enlevé les tabourets la première semaine. Les gens sont restés, debout.",
            signature: "Marco Rossi",
            imageUrl: "",
            imageAlt: "",
            imageSide: "left",
          }],
          ["Menu", {
            tone: "default",
            eyebrow: "Du lundi au samedi",
            heading: "La carte",
            intro: "",
            layout: "gazette",
            items: [
              { section: "Caffè", name: "Espresso", description: "Mélange de Trieste, torréfié à Anvers", price: "1,80 €", allergens: "", pairing: "", image: "" },
              { section: "Caffè", name: "Macchiato", description: "", price: "2 €", allergens: "lait", pairing: "", image: "" },
              { section: "Caffè", name: "Cappuccino", description: "Jusqu'à 11 h", price: "2,80 €", allergens: "lait", pairing: "", image: "" },
              { section: "Caffè", name: "Shakerato", description: "Espresso secoué sur glace, l'été", price: "3,50 €", allergens: "", pairing: "", image: "" },
              { section: "Le matin", name: "Cornetto vuoto", description: "Croissant italien, beurre et zeste", price: "1,90 €", allergens: "gluten, lait, œufs", pairing: "", image: img(P.cornettoCappuccino, 900) },
              { section: "Le matin", name: "Cornetto alla crema", description: "Crème pâtissière au citron", price: "2,40 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Midi", name: "Tramezzino tonno e olive", description: "Pain de mie, thon, olives", price: "4 €", allergens: "gluten, poisson, œufs", pairing: "", image: "" },
              { section: "Midi", name: "Tramezzino prosciutto", description: "Jambon cuit, roquette", price: "4 €", allergens: "gluten, œufs", pairing: "", image: "" },
              { section: "Aperitivo · 17 h – 20 h", name: "Spritz al bitter", description: "Deux tramezzini offerts", price: "8 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Aperitivo · 17 h – 20 h", name: "Bitter et soda", description: "Sans vin, 4 cl", price: "6 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Le chrono s'arrête quand la tasse touche le comptoir.",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Les Rossi — Velocità, Malines",
        description: "Marco et Giulia Rossi ont ouvert Velocità sur le Bruul en 2019, avec une machine à levier de 1987 venue de Turin.",
        sections: [
          ["ShowcaseHero", { ...BAR("Depuis 2019", "Les Rossi", "Une machine à levier de 1987, deux baristas, aucun tabouret.", P.barCounterWood, "Comptoir de bar en bois avec bouteilles et plantes"), layout: "band" }],
          ["Features", {
            layout: "numbered",
            heading: "Les règles du banco",
            items: [
              { title: "Debout", description: "Pas de tabouret, pas de table, pas d'attente." },
              { title: "Le cappuccino s'arrête à 11 h", description: "Après, on vous fait un macchiato, sans discuter." },
              { title: "Le reçu", description: "Sur demande, on le donne avec la monnaie." },
            ],
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "Turin, puis Malines",
            heading: "La machine est arrivée avant nous",
            body: "Marco a servi au comptoir d'un bar de la Porta Nuova pendant dix ans. Quand le bar a fermé, il a racheté la machine à levier de 1987.\n\nElle a voyagé dans une camionnette jusqu'au Bruul, en 2019. Giulia s'occupe des cornetti, cuits dans la cuisine du fond à 6 h.",
            signature: "",
            imageUrl: img(P.cappuccinoBasket, 1400),
            imageAlt: "Cappuccino sur une table, un panier de pains derrière",
            imageSide: "left",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Contact — Velocità, Malines",
        description: "Horaires, adresse et demandes de groupes ou de café pour un bureau chez Velocità, Bruul 77 à Malines.",
        sections: [
          ["ShowcaseHero", { ...BAR("Contact", "Bruul 77", "Ouvert dès 6 h 45 en semaine, l'aperitivo jusqu'à 20 h.", P.espressoMachine, "Machine à espresso en acier"), layout: "title" }],
          ["HoursAndAddress", {
            tone: "muted",
            layout: "ruled",
            heading: "Le comptoir",
            note: "Neuf minutes à pied de la gare de Nekkerspoel, en face de la boulangerie. Pas de réservation : on vient, on boit, on repart.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["ContactForm", {
            tone: "default",
            layout: "fieldrow",
            anchorId: "ecrire",
            heading: "Écrire",
            intro: "Pour les bureaux et les fêtes, pas pour réserver le comptoir (on ne réserve pas).",
            highlights: [
              { title: "Café de bureau", description: "100 espressos livrés en thermos, 24 h avant." },
              { title: "Aperitivo privé", description: "le samedi après 20 h, 30 personnes, deux semaines avant." },
              { title: "Cornetti", description: "par 20, la veille avant midi." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
          }],
        ],
      },
    ],
  ),
};
