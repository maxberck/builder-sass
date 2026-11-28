import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue de la Halle 3\n7000 Mons";
const MAP = osm("Rue de la Halle 3, 7000 Mons");
const PHONE = "+32 65 31 48 06";
const EMAIL = "comptoir@buvette-des-halles.example";
const HOURS = [
  { days: "Mardi – Samedi", time: "08:00 – 15:00" },
  { days: "Dimanche", time: "08:00 – 13:00" },
  { days: "Lundi", time: "Fermé" },
];

const STALLS = [
  { stall: "Étal 12", merchant: "Josiane, maraîchère à Ghlin", product: "Poireaux, 6 kg", dish: "Flamiche aux poireaux", price: "18 €" },
  { stall: "Étal 4", merchant: "Didier, éleveur à Jurbise", product: "Deux lapins fermiers", dish: "Lapin aux pruneaux", price: "21 €" },
  { stall: "Étal 7", merchant: "Saïda, poissonnière", product: "Cabillaud de la criée, 3 kg", dish: "Cabillaud, beurre blanc", price: "23 €" },
  { stall: "Étal 1", merchant: "Marc, fromager", product: "Maquée et vieux Mons", dish: "Croquettes au fromage", price: "9 €" },
];

export const buvette: RestaurantSeed = {
  id: "demo-resto-buvette",
  name: "Buvette des Halles",
  domain: "buvette-des-halles.localhost",
  theme: "buvette",
  motion: "warm",
  signature: "Etals",
  showcase: {
    style: "Fauvism",
    city: "Mons",
    concept: "Buvette du marché couvert, un plat par jour",
    layers: ["une rangée d'étals de largeurs inégales, comme la halle vue du comptoir", "aplats purs vermillon, jaune de cadmium et viridian, découpes arrondies, bords festonnés", "Paytone One, Sora, gros numéros d'étal"],
    character: "La photo découpée dans une forme ronde sur des aplats de couleurs pures ; puis chaque plat ramené à l'étal où il a été acheté à 8 h, sous un auvent festonné.",
    heroImage: img(P.stallLeeks, 900),
  },
  pages: sitePages(
    "buvette",
    {
      variant: "bar",
      brand: "Buvette des Halles",
      links: [{ label: "Le comptoir", href: "/" }, { label: "L'ardoise", href: "/carte" }, { label: "La halle", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "cutout",
      brand: "Buvette des Halles",
      address: ADDRESS,
      facts: [{ label: "Plat du jour", value: "dès 11 h 45, jusqu'à épuisement" }, { label: "Comptoir", value: "14 tabourets" }, { label: "Marché", value: "mercredi et samedi" }],
      note: "Le plat change avec les étals. Le lundi, la halle dort et nous aussi.",
      text: "© 2026 Buvette des Halles",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Buvette des Halles — le comptoir du marché couvert, Mons",
        description: "Buvette du marché couvert de Mons : un plat du jour cuisiné avec ce que les étals vendent à 8 h, quatorze tabourets, du mardi au dimanche.",
        sections: [
          ["ShowcaseHero", {
            layout: "fauve",
            badge: "Marché couvert · étal 9",
            heading: "Buvette des Halles",
            subheading: "Un plat par jour, cuisiné avec ce que les étals d'à côté vendent à 8 h. Servi à partir de 11 h 45, tant qu'il y en a.",
            primaryLabel: "L'ardoise du jour",
            primaryHref: "/carte",
            secondaryLabel: "Réserver un tabouret",
            secondaryHref: "/contact",
            images: [{ url: img(P.stallLeeks, 1400), alt: "Poireaux et carottes sur un étal de marché" }],
            board: [
              { name: "Plat du jour", price: "18 – 23 €" },
              { name: "Soupe", price: "6 €" },
              { name: "Café", price: "2,40 €" },
            ],
            tone: "default",
          }],
          ["Etals", {
            eyebrow: "Ce matin aux Halles",
            heading: "D'où vient l'assiette",
            intro: "À 8 h, Nadia fait le tour de la halle avec un cabas. Ce qu'elle rapporte décide de l'ardoise.",
            stalls: STALLS,
            footnote: "L'étal change, le prix suit : il est écrit à la craie à 10 h.",
            tone: "muted",
          }],
          ["Features", {
            layout: "numbered",
            heading: "Comment ça se passe",
            items: [
              { title: "On commande au comptoir", description: "L'ardoise est au-dessus de la tireuse. On paie en commandant." },
              { title: "On crie votre prénom", description: "Comptez douze minutes pour un plat, quatre pour une soupe." },
              { title: "On rapporte son plateau", description: "Il y a quatorze tabourets ; ça tourne plus vite comme ça." },
            ],
          }],
          ["Story", {
            layout: "split",
            eyebrow: "Au piano",
            heading: "Nadia, dix ans au marché",
            body: "Avant la buvette, Nadia vendait des légumes à l'étal 12, celui de Josiane aujourd'hui. Elle connaît le prix du poireau à la semaine près.\n\nElle cuisine sur deux feux et un four, derrière un comptoir de quatre mètres. Le reste de la halle sert de garde-manger.",
            signature: "Nadia Belkacem",
            imageUrl: img(P.vendorGreens, 1400),
            imageAlt: "Une marchande derrière son étal de légumes",
            imageSide: "right",
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "L'ardoise — Buvette des Halles, Mons",
        description: "L'ardoise de la Buvette des Halles à Mons : plat du jour selon les étals, soupe, croquettes, verres et café, avec les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Écrite à 10 h",
            heading: "L'ardoise",
            intro: "Un plat par jour, parfois deux le samedi. Ce qui n'est plus sur l'étal n'est plus sur l'ardoise.",
            layout: "list",
            items: [
              { section: "Le plat du jour", name: "Flamiche aux poireaux", description: "Poireaux de Ghlin, pâte brisée, salade du marché", price: "18 €", allergens: "gluten, œufs, lait", pairing: "", image: "" },
              { section: "Le plat du jour", name: "Lapin aux pruneaux", description: "Lapin fermier de Jurbise, bière brune, purée", price: "21 €", allergens: "gluten, lait, céleri, sulfites", pairing: "", image: "" },
              { section: "Le plat du jour", name: "Cabillaud, beurre blanc", description: "Cabillaud de la criée, poireaux fondus, pommes vapeur", price: "23 €", allergens: "poisson, lait, sulfites", pairing: "", image: "" },
              { section: "Au comptoir", name: "Soupe du jour", description: "Ce qui reste des étals de la veille, et du pain", price: "6 €", allergens: "céleri, gluten", pairing: "", image: "" },
              { section: "Au comptoir", name: "Croquettes au fromage", description: "Deux pièces, maquée et vieux Mons", price: "9 €", allergens: "gluten, œufs, lait", pairing: "", image: "" },
              { section: "Au comptoir", name: "Tartine de maquée", description: "Pain de seigle, radis, ciboulette", price: "7 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Verres", name: "Rouge du Hainaut", description: "Au verre", price: "6 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Verres", name: "Blonde de la région", description: "25 cl, à la pression", price: "4 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Verres", name: "Café", description: "Torréfié à Jemappes", price: "2,40 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Le samedi, la flamiche part avant 13 h. Les allergies se signalent en commandant.",
            tone: "default",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Au comptoir",
            items: [
              { title: "Pas de réservation à midi", description: "Sauf pour six et plus, la veille avant 17 h." },
              { title: "Les chiens", description: "Bienvenus, la halle a un bol d'eau à l'entrée nord." },
              { title: "Le cabas", description: "Ce qui reste à 14 h 30 se vend en barquette, 8 €." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La halle — Buvette des Halles, Mons",
        description: "La Buvette des Halles occupe depuis 2021 l'étal 9 du marché couvert de Mons, ouvert en 1897, à six minutes à pied de la Grand-Place.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "overlap",
            eyebrow: "Étal 9",
            heading: "Une buvette dans la halle",
            body: "La halle ouvre en 1897 sous une charpente de fer. L'étal 9 a vendu du café, des journaux, puis plus rien pendant onze ans.\n\nNadia l'a repris en 2021 avec un comptoir de quatre mètres et une idée : cuisiner le marché à l'endroit même où on l'achète. On est à six minutes à pied de la Grand-Place.",
            signature: "",
            imageUrl: img(P.marketHall, 1600),
            imageAlt: "Allées d'un marché couvert sous une verrière",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "chronology",
            heading: "La halle et nous",
            items: [
              { title: "1897", description: "Ouverture du marché couvert." },
              { title: "2010", description: "L'étal 9 ferme." },
              { title: "2021", description: "La buvette rouvre l'étal, quatorze tabourets." },
            ],
          }],
          ["Gallery", {
            frame: "hard",
            heading: "Les voisins",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.cheeseStall, 900), caption: "Marc, fromager, étal 1" },
              { url: img(P.stallTomatoes, 900), caption: "Les tomates de juillet" },
              { url: img(P.vendorStall, 900), caption: "Le samedi à 9 h" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Buvette des Halles, Mons",
        description: "Réserver à la Buvette des Halles, rue de la Halle 3 à Mons : tables de six et plus, cabas du marché, horaires du comptoir.",
        sections: [
          ["HoursAndAddress", {
            headingLevel: "h1",
            layout: "card",
            heading: "Rue de la Halle 3",
            note: "Entrée nord du marché couvert, deuxième allée à gauche, sous l'auvent rouge.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
          ["ContactForm", {
            layout: "fauve",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "À midi on ne réserve pas, sauf pour les groupes. Pour le reste, écrivez-nous.",
            highlights: [
              { title: "Six et plus", description: "la veille avant 17 h." },
              { title: "Le cabas du samedi", description: "deux plats à emporter, commandés le vendredi." },
              { title: "Un anniversaire", description: "la halle entière le dimanche après 13 h, sur devis." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
