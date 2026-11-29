import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Zeedijk 112\n8670 Oostduinkerke";
const MAP = osm("Zeedijk 112, 8670 Oostduinkerke");
const PHONE = "+32 58 51 22 47";
const EMAIL = "quart@taverne-du-phare.example";
const HOURS = [
  { days: "Mercredi – Dimanche", time: "17:00 – 01:00" },
  { days: "Cuisine", time: "17:30 – 00:00" },
  { days: "Lundi – Mardi", time: "Fermé" },
];

const WATCHES = [
  { from: "17 h 30", to: "20 h", dish: "Croquettes de crevettes grises", drink: "Blonde de la côte", note: "Les crevettes arrivent à 16 h, pêchées à cheval sur la plage." },
  { from: "20 h", to: "22 h", dish: "Moules au céleri, frites", drink: "Blanc de la Moselle", note: "" },
  { from: "22 h", to: "minuit", dish: "Soupe de poisson, rouille", drink: "Triple du Westhoek", note: "Le dernier service de cuisine." },
  { from: "minuit", to: "1 h", dish: "Tartine de crevettes", drink: "Genièvre de Houtland", note: "Froid, au bar seulement." },
];

export const phare: RestaurantSeed = {
  id: "demo-resto-phare",
  name: "Taverne du Phare",
  domain: "taverne-du-phare.localhost",
  theme: "phare",
  motion: "brutal",
  signature: "Quarts",
  showcase: {
    style: "Op Art",
    city: "Oostduinkerke",
    concept: "Taverne de digue, crevettes grises jusqu'à 1 h",
    layers: ["bandes pleine largeur, un panneau plein par quart de nuit", "rayures noires et blanches qui se resserrent, moiré, cadres 2 px, 0 px", "Syncopate large en capitales, Space Grotesk, heures en mono"],
    character: "Une photo ronde au centre de rayures qui se tordent, le nom en capitales larges ; puis la nuit découpée en quarts de veille, des bandes de rayures de plus en plus serrées.",
    heroImage: img(P.lighthouseDunes, 900),
  },
  pages: sitePages(
    "phare",
    {
      variant: "ribbon",
      brand: "Taverne du Phare",
      tagline: "Cuisine jusqu'à minuit · bar jusqu'à 1 h · fermé lundi et mardi",
      links: [{ label: "La taverne", href: "/" }, { label: "La carte", href: "/carte" }, { label: "La digue", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "moire",
      brand: "Taverne du Phare",
      address: ADDRESS,
      facts: [{ label: "Crevettes", value: "pêchées à cheval, servies le jour même" }, { label: "Bar", value: "28 places" }, { label: "Tram", value: "arrêt Oostduinkerke Bad, 3 min" }, { label: "Chiens", value: "oui, au bar" }],
      note: "Le phare s'allume avant nous. On éteint après lui.",
      text: "© 2026 Taverne du Phare",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Taverne du Phare — taverne de digue, Oostduinkerke",
        description: "Taverne sur la digue d'Oostduinkerke : crevettes grises pêchées à cheval, moules et soupe de poisson jusqu'à minuit, bar jusqu'à 1 h.",
        sections: [
          ["ShowcaseHero", {
            layout: "moire",
            badge: "Sur la digue · 28 places au bar",
            heading: "Taverne du Phare",
            subheading: "Crevettes grises pêchées à cheval le matin, croquettes le soir. La cuisine tourne jusqu'à minuit, le bar jusqu'à 1 h.",
            primaryLabel: "Réserver",
            primaryHref: "/contact",
            secondaryLabel: "La carte",
            secondaryHref: "/carte",
            images: [{ url: img(P.lighthouseDunes, 1200), alt: "Phare rayé au-dessus des dunes" }],
            board: [
              { name: "Cuisine", price: "→ 0 h" },
              { name: "Bar", price: "→ 1 h" },
              { name: "Croquettes", price: "16 €" },
            ],
            tone: "default",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Les règles du bord",
            items: [
              { title: "Au bar, on ne réserve pas", description: "Vingt-huit places, premier arrivé, premier servi." },
              { title: "Les croquettes partent vite", description: "Quand la crevette du jour est finie, on passe à la soupe." },
              { title: "Le dernier verre", description: "Annoncé à 0 h 45 par la cloche de bord." },
            ],
          }],
          ["Quarts", {
            tone: "muted",
            eyebrow: "La nuit, par quarts",
            heading: "Du premier feu au dernier verre",
            intro: "On compte la soirée comme le gardien de phare : par quarts. À chaque quart son assiette et son verre.",
            watches: WATCHES,
            footnote: "Les quarts suivent la cuisine : après minuit, on ne sert plus que froid.",
          }],
          ["Menu", {
            tone: "default",
            eyebrow: "Après 22 h",
            heading: "La carte de nuit",
            intro: "Quand la cuisine ralentit, trois assiettes restent jusqu'à minuit.",
            layout: "columns",
            items: [
              { section: "Jusqu'à minuit", name: "Soupe de poisson", description: "Rouille, croûtons", price: "14 €", allergens: "poisson, crustacés, gluten, œufs", pairing: "", image: "" },
              { section: "Jusqu'à minuit", name: "Croquettes de crevettes", description: "Deux pièces, citron", price: "16 €", allergens: "crustacés, gluten, lait, œufs", pairing: "", image: "" },
              { section: "Jusqu'à 1 h", name: "Tartine de crevettes", description: "Pain gris, beurre, ciboulette", price: "12 €", allergens: "crustacés, gluten, lait", pairing: "", image: "" },
              { section: "Jusqu'à 1 h", name: "Fromage de la côte", description: "Une tranche, moutarde", price: "8 €", allergens: "lait, moutarde", pairing: "", image: "" },
            ],
            footnote: "",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Taverne du Phare, Oostduinkerke",
        description: "La carte de la Taverne du Phare : crevettes grises, moules, soupe de poisson, bières et genièvres de la côte, avec les allergènes.",
        sections: [
          ["Menu", {
            tone: "default",
            headingLevel: "h1",
            eyebrow: "Mercredi – dimanche, dès 17 h 30",
            heading: "La carte",
            intro: "La crevette grise vient de la plage d'en face. Le reste vient de la criée de Nieuport, à six kilomètres.",
            layout: "list",
            items: [
              { section: "Crevettes grises", name: "Croquettes de crevettes", description: "Deux pièces, persil frit, citron", price: "16 €", allergens: "crustacés, gluten, lait, œufs", pairing: "", image: "" },
              { section: "Crevettes grises", name: "Tomate-crevettes", description: "Tomate de serre, crevettes décortiquées à la main", price: "19 €", allergens: "crustacés, œufs", pairing: "", image: "" },
              { section: "Crevettes grises", name: "Tartine de crevettes", description: "Pain gris, beurre", price: "12 €", allergens: "crustacés, gluten, lait", pairing: "", image: "" },
              { section: "Plats", name: "Moules au céleri", description: "Un kilo, frites, mayonnaise", price: "24 €", allergens: "mollusques, céleri, œufs", pairing: "", image: "" },
              { section: "Plats", name: "Soupe de poisson", description: "Rouille, croûtons, gruyère", price: "14 €", allergens: "poisson, crustacés, gluten, œufs, lait", pairing: "", image: "" },
              { section: "Au bar", name: "Blonde de la côte", description: "25 cl", price: "3,80 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Au bar", name: "Triple du Westhoek", description: "33 cl, 8,5 %", price: "5,50 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Au bar", name: "Genièvre de Houtland", description: "4 cl, au congélateur", price: "4,50 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Les crevettes sont décortiquées à la main l'après-midi : quand il n'y en a plus, il n'y en a plus.",
          }],
          ["Quarts", {
            tone: "muted",
            eyebrow: "Ce soir",
            heading: "Quart par quart",
            intro: "",
            watches: WATCHES.slice(0, 3),
            footnote: "",
          }],
          ["Gallery", {
            tone: "default",
            frame: "hard",
            heading: "La marée basse",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.greyShrimp, 900), caption: "La pêche de 16 h" },
              { url: img(P.tidalFlat, 900), caption: "La plage en face, à marée basse" },
              { url: img(P.musselsPot, 900), caption: "Un kilo de moules" },
            ],
            }],
        ],
      },
      {
        slug: "/histoire",
        title: "La digue — Taverne du Phare, Oostduinkerke",
        description: "La Taverne du Phare tient depuis 1958 le rez-de-chaussée d'une maison de la digue d'Oostduinkerke, face aux pêcheurs de crevettes à cheval.",
        sections: [
          ["Story", {
            tone: "default",
            headingLevel: "h1",
            layout: "split",
            eyebrow: "Depuis 1958",
            heading: "Face aux pêcheurs à cheval",
            body: "Deux fois par semaine à marée basse, les pêcheurs entrent dans la mer à cheval et traînent leurs filets dans les vagues. La taverne leur achète la pêche à 16 h, sur la digue.\n\nWard Vermeulen a repris le comptoir de son oncle en 2019. Il a gardé les tabourets, repeint les volets en noir et blanc, comme le phare.",
            signature: "Ward Vermeulen",
            imageUrl: img(P.shrimpRiders, 1400),
            imageAlt: "Cavaliers sur une plage de la mer du Nord à marée basse",
            imageSide: "left",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Taverne du Phare, Oostduinkerke",
        description: "Réserver une table à la Taverne du Phare, Zeedijk 112 à Oostduinkerke, du mercredi au dimanche dès 17 h.",
        sections: [
          ["ContactForm", {
            tone: "muted",
            headingLevel: "h1",
            layout: "checker",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Les tables se réservent, le bar non. Pour les groupes, la salle du fond accueille seize personnes.",
            highlights: [
              { title: "Une table", description: "2 à 8, jusqu'à 17 h le jour même." },
              { title: "La salle du fond", description: "16 personnes, une semaine avant." },
              { title: "Crevettes à emporter", description: "500 g décortiquées, la veille avant 18 h." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Sur la digue",
            items: [
              { title: "1958", description: "Ouverture, six tables et un bar." },
              { title: "1990", description: "Les croquettes entrent à la carte." },
              { title: "2019", description: "Ward reprend, le bar passe à 28 places." },
            ],
          }],
          ["HoursAndAddress", {
            tone: "muted",
            layout: "board",
            heading: "Zeedijk 112",
            note: "Sur la digue, à trois minutes du tram. Les volets rayés noir et blanc.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
        ],
      },
    ],
  ),
};
