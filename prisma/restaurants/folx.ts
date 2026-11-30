import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue des Grottes 3\n1350 Folx-les-Caves";
const MAP = osm("Folx-les-Caves, 1350 Orp-Jauche");
const PHONE = "+32 19 63 41 28";
const EMAIL = "table@caves-de-folx.example";
const HOURS = [
  { days: "Samedi – dimanche", time: "12:00 – 15:00" },
  { days: "Vendredi", time: "18:30 – 21:30" },
  { days: "Lundi – jeudi", time: "Fermé (cueillette)" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Réserver",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

export const folx: RestaurantSeed = {
  id: "demo-resto-folx",
  name: "Les Caves de Folx",
  domain: "caves-de-folx.localhost",
  theme: "grotte",
  motion: "calm",
  signature: "Typologie",
  showcase: {
    style: "Scanography",
    city: "Folx-les-Caves",
    concept: "Champignonnière et table du week-end",
    layers: ["typologie en grille de cadres carrés égaux, légendes en tableau", "lit de scanner noir, filets gris, aucune ombre", "Instrument Serif italique, Onest, noms latins en italique"],
    character: "Chaque champignon de la cave posé sur le même fond noir et numéroté comme une typologie : nom, nom latin, substrat, jours de pousse et poids de la cueillette.",
    heroImage: img(P.oysterCluster, 900),
  },
  pages: sitePages(
    "folx",
    {
      variant: "centered",
      brand: "Les Caves de Folx",
      links: [{ label: "La cave", href: "/" }, { label: "La table", href: "/carte" }, { label: "Les galeries", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "scanbed",
      brand: "Les Caves de Folx",
      address: ADDRESS,
      facts: [
        { label: "Galeries", value: "4 km creusés dans le tuffeau" },
        { label: "Température", value: "11 °C, 90 % d'humidité" },
        { label: "Espèces", value: "six, en rotation" },
        { label: "Gare", value: "Jodoigne, 12 min en voiture" },
      ],
      note: "On cueille le lundi et le jeudi, à la lampe frontale.",
      text: "© 2026 Les Caves de Folx",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Les Caves de Folx — champignonnière et table, Folx-les-Caves",
        description: "Champignonnière dans les galeries de tuffeau de Folx-les-Caves : pleurotes, shiitakés et pholiotes cueillis le matin, table le week-end.",
        sections: [
          ["ShowcaseHero", {
            layout: "scan",
            badge: "Folx-les-Caves · galeries de tuffeau",
            heading: "Les Caves de Folx",
            subheading: "Six champignons poussent à 11 °C dans les galeries creusées depuis l'époque romaine. On les cueille le jeudi, on les cuisine le week-end, à la table posée à l'entrée.",
            primaryLabel: "Réserver le week-end",
            primaryHref: "/contact",
            secondaryLabel: "La table",
            secondaryHref: "/carte",
            images: [{ url: img(P.oysterCluster, 1600), alt: "Une grappe de pleurotes grises en gros plan" }],
            note: "pleurote grise · 220 g · cueillie jeudi 6 h",
            board: [
              { name: "Galeries", price: "11 °C" },
              { name: "Cueillette", price: "lundi, jeudi" },
              { name: "Table", price: "samedi, dimanche midi" },
            ],
            tone: "default",
          }],
          ["Menu", {
            tone: "default",
            eyebrow: "Ce week-end",
            heading: "À la table",
            intro: "Trois plats, tous autour de la cueillette de jeudi.",
            layout: "cards",
            items: [
              { section: "Ce week-end", name: "Croûte aux pleurotes", description: "pleurotes grises poêlées, crème, pain de campagne grillé", price: "14 €", allergens: "gluten, lait", pairing: "", image: img(P.slicedMushBlack, 800) },
              { section: "Ce week-end", name: "Risotto aux shiitakés", description: "riz carnaroli, shiitakés de bûche, vieux fromage", price: "21 €", allergens: "lait", pairing: "", image: img(P.risotto, 800) },
              { section: "Ce week-end", name: "Pleurotes royales rôties", description: "rôties entières au beurre noisette, jus de volaille", price: "19 €", allergens: "lait, céleri", pairing: "", image: img(P.kingOyster, 800) },
            ],
            footnote: "La carte complète est sur la page La table.",
          }],
          ["Typologie", {
            tone: "muted",
            eyebrow: "Typologie",
            heading: "Ce qui pousse dans la cave",
            intro: "Chaque espèce photographiée de la même façon, sur le même fond, le jour de sa cueillette.",
            specimens: [
              { name: "Pleurote grise", latin: "Pleurotus ostreatus", substrate: "paille de froment", fruiting: "9 jours", weight: "220 g la grappe", image: img(P.oysterCluster, 800), imageAlt: "Une grappe de pleurotes grises" },
              { name: "Pleurote royale", latin: "Pleurotus eryngii", substrate: "sciure de hêtre", fruiting: "21 jours", weight: "90 g pièce", image: img(P.kingOyster, 800), imageAlt: "Des pleurotes royales aux pieds épais" },
              { name: "Pleurote rose", latin: "Pleurotus djamor", substrate: "paille, salle à 24 °C", fruiting: "7 jours", weight: "150 g la grappe", image: img(P.pinkOyster, 800), imageAlt: "Une grappe de pleurotes roses" },
              { name: "Shiitaké", latin: "Lentinula edodes", substrate: "bûches de chêne", fruiting: "90 jours", weight: "40 g pièce", image: img(P.shiitakePile, 800), imageAlt: "Un tas de shiitakés frais" },
              { name: "Champignon de couche", latin: "Agaricus bisporus", substrate: "fumier composté", fruiting: "18 jours", weight: "25 g pièce", image: img(P.mushWhiteBlack, 800), imageAlt: "Des champignons blancs sur un fond noir" },
              { name: "Pholiote du peuplier", latin: "Cyclocybe aegerita", substrate: "sciure de peuplier", fruiting: "28 jours", weight: "180 g la touffe", image: img(P.mushBlack1, 800), imageAlt: "Des champignons à chapeau brun sur un fond noir" },
            ],
            footnote: "Vente à la cave le samedi de 10 h à 12 h, 18 € le kilo, toutes espèces.",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La table — Les Caves de Folx",
        description: "La table du week-end des Caves de Folx : croûte aux pleurotes, risotto aux shiitakés, pleurotes royales rôties, desserts de la ferme.",
        sections: [
          ["Gallery", {
            tone: "muted",
            frame: "plain",
            headingLevel: "h1",
            heading: "La table",
            intro: "La cueillette de jeudi, sur fond noir, avant d'entrer en cuisine.",
            layout: "grid",
            images: [
              { url: img(P.mushBlack2, 900), caption: "Un pied de pleurote royale" },
              { url: img(P.mushBlack3, 900), caption: "Pholiotes, la touffe du jeudi" },
              { url: img(P.shiitakeCooked, 900), caption: "Shiitakés saisis, sauce soja" },
            ],
          }],
          ["Menu", {
            tone: "default",
            eyebrow: "Samedi – dimanche midi, vendredi soir",
            heading: "La carte",
            intro: "Les champignons sont cueillis le jeudi ; le reste vient des fermes de la Hesbaye.",
            layout: "cards",
            items: [
              { section: "Entrées", name: "Bouillon de pied de champignon", description: "pieds rôtis, oignon brûlé, herbes", price: "8 €", allergens: "céleri", pairing: "", image: img(P.slicedMushBlack, 800) },
              { section: "Entrées", name: "Croûte aux pleurotes", description: "pleurotes grises, crème, pain de campagne", price: "14 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Plats", name: "Risotto aux shiitakés", description: "carnaroli, shiitakés, vieux fromage", price: "21 €", allergens: "lait", pairing: "", image: img(P.risotto, 800) },
              { section: "Plats", name: "Pleurotes royales rôties", description: "beurre noisette, jus de volaille, purée de céleri", price: "19 €", allergens: "lait, céleri", pairing: "", image: img(P.kingOyster, 800) },
              { section: "Plats", name: "Pintade aux pholiotes", description: "pintade de Hesbaye, pholiotes, lardons", price: "24 €", allergens: "lait", pairing: "", image: "" },
              { section: "Dessert", name: "Tarte au riz", description: "la tarte de la ferme voisine, servie tiède", price: "6 €", allergens: "gluten, lait, œuf", pairing: "", image: "" },
            ],
            footnote: "Végétarien : le risotto et la croûte. Champignons crus à emporter le samedi matin.",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Les galeries — Les Caves de Folx",
        description: "Les galeries de tuffeau de Folx-les-Caves, creusées pour la pierre, devenues champignonnière au XIXe siècle et rouvertes en 2021.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Les galeries", "Quatre kilomètres de tuffeau", "Une pierre tendre, extraite pour les fermes de la région, puis laissée aux champignons.", P.caveLight, "La lumière du jour entre par l'ouverture d'une grotte"), layout: "overlay" }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "Les galeries",
            heading: "Pourquoi sous terre",
            body: "Sous terre, il fait 11 °C et 90 % d'humidité en été comme en hiver. Un champignon n'a besoin de rien d'autre : ni lumière, ni chauffage.\n\nJulien Paquot a rouvert trois salles en 2021. Il cultive sur paille, sur sciure et sur bûches de chêne, et cueille à la lampe frontale.",
            signature: "Julien Paquot",
            imageUrl: img(P.oysterGloves, 1400),
            imageAlt: "Des mains gantées de bleu tiennent une poignée de pleurotes",
            imageSide: "left",
          }],
          ["Features", {
            layout: "years",
            heading: "Trois âges de la cave",
            items: [
              { title: "Antiquité", description: "On extrait la pierre ; les galeries s'étendent sur 4 km." },
              { title: "1886", description: "Un champignonniste installe ses couches dans la galerie nord." },
              { title: "2021", description: "Julien rouvre trois salles et la table du week-end." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Les Caves de Folx",
        description: "Réserver la table du week-end aux Caves de Folx, rue des Grottes à Folx-les-Caves.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Réserver", "Rue des Grottes 3", "L'entrée est au pied de la falaise ; garez-vous sur le parking des grottes.", P.caveTunnel, "Une galerie souterraine éclairée qui s'enfonce dans la roche"), layout: "centered" }],
          ["ContactForm", {
            tone: "muted",
            layout: "darkbed",
            anchorId: "reserver",
            heading: "La table du week-end",
            intro: "Vingt-quatre couverts, deux services le samedi. On confirme dans la journée.",
            highlights: [
              { title: "Table", description: "jusqu'au jeudi soir pour le week-end." },
              { title: "Visite des salles", description: "samedi 11 h, 8 €, 40 minutes." },
              { title: "Champignons crus", description: "au kilo, à retirer le samedi." },
            ],
            showPhone: true,
            submitLabel: "Réserver",
          }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "ruled",
            heading: "La cave",
            note: "Il fait 11 °C dans la salle : on prête des plaids.",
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
