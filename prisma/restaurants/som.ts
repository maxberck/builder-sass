import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue Saint-Josse 31\n1210 Saint-Josse-ten-Noode";
const MAP = osm("Rue Saint-Josse 31, 1210 Saint-Josse-ten-Noode");
const PHONE = "+32 2 217 64 09";
const EMAIL = "sawasdee@som.example";
const HOURS = [
  { days: "Mardi – Jeudi", time: "18:30 – 00:30" },
  { days: "Vendredi – Samedi", time: "18:30 – 02:00" },
  { days: "Dimanche – Lundi", time: "Fermé" },
];

const NIGHTS = [
  { day: "Mardi", headliner: "Khao soi", support: "pickles de moutarde, échalotes frites", hours: "18 h 30 – 0 h 30", note: "La soupe de curry jaune de Chiang Mai, nouilles fraîches et nouilles frites." },
  { day: "Mercredi", headliner: "Pad kra pao", support: "œuf frit, riz jasmin", hours: "18 h 30 – 0 h 30", note: "" },
  { day: "Jeudi", headliner: "Gaeng keow wan", support: "aubergines thaïes, basilic", hours: "18 h 30 – 0 h 30", note: "Le curry vert, pilé le matin au mortier." },
  { day: "Vendredi", headliner: "Som tam", support: "poulet grillé, riz gluant", hours: "18 h 30 – 2 h", note: "Piquant au choix, de un à cinq piments." },
  { day: "Samedi", headliner: "Moo ping", support: "jaew, salade de liserons", hours: "18 h 30 – 2 h", note: "Brochettes de porc au lait de coco, grillées au charbon." },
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

export const som: RestaurantSeed = {
  id: "demo-resto-som",
  name: "Sôm",
  domain: "som.localhost",
  theme: "som",
  motion: "dramatic",
  signature: "Lineup",
  showcase: {
    style: "Psychedelia",
    city: "Saint-Josse, Bruxelles",
    concept: "Cuisine thaïe de nuit",
    layers: ["affiche de concert : têtes d'affiche empilées au centre, cadre d'anneaux", "anneaux vibrants orange et turquoise sur nuit aubergine, rayons ronds", "Righteous, Outfit, petites capitales espacées pour les jours"],
    character: "Une photo ronde au centre d'anneaux qui vibrent sur la nuit aubergine, le nom en orange avec son ombre turquoise ; puis la semaine affichée comme un concert, un plat en tête d'affiche par soir.",
    heroImage: img(P.padThaiPlate, 900),
  },
  pages: sitePages(
    "som",
    {
      variant: "overlay",
      brand: "Sôm",
      links: [{ label: "Ce soir", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Pim", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "groove",
      brand: "Sôm",
      address: ADDRESS,
      facts: [{ label: "Piment", value: "de 1 à 5, demandez" }, { label: "Couverts", value: "34, et le comptoir" }, { label: "Bière", value: "thaïe ou lambic, 5 €" }, { label: "Métro", value: "Madou, 6 min" }],
      note: "Sôm veut dire orange, la couleur du curry rouge de Pim.",
      text: "© 2026 Sôm",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Sôm — cuisine thaïe de nuit, Saint-Josse",
        description: "Cuisine thaïe de nuit rue Saint-Josse à Bruxelles : un plat vedette par soir, curry pilé au mortier, ouvert jusqu'à 2 h le week-end.",
        sections: [
          ["ShowcaseHero", {
            layout: "swirl",
            badge: "Saint-Josse · jusqu'à 2 h",
            heading: "Sôm",
            subheading: "Chaque soir un plat en tête d'affiche, pilé et cuit par Pim au wok, jusqu'à 2 h du matin le vendredi et le samedi.",
            primaryLabel: "Réserver ce soir",
            primaryHref: "/contact",
            secondaryLabel: "L'affiche",
            secondaryHref: "/carte",
            images: [{ url: img(P.padThaiPlate, 1000), alt: "Assiette de nouilles sautées à la viande" }],
            board: [
              { name: "Ce soir", price: "khao soi" },
              { name: "Cuisine", price: "jusqu'à 0 h 30" },
            ],
            tone: "default",
          }],
          ["Lineup", {
            eyebrow: "Cette semaine à l'affiche",
            heading: "Le programme",
            intro: "Un plat vedette par soir, servi tant qu'il en reste. Le reste de la carte joue tous les soirs.",
            nights: NIGHTS,
            footnote: "Les vedettes changent tous les quinze jours.",
            tone: "default",
          }],
          ["Story", {
            layout: "quote",
            eyebrow: "Pim",
            heading: "Au wok",
            body: "À Bangkok, on mange le mieux après minuit, sur un tabouret en plastique. Ici les tabourets sont en bois, mais l'heure est la même.\n\nLe curry se pile à 11 h, au mortier de granit. Il faut vingt minutes et deux bras.",
            signature: "Pim Saengchai",
            imageUrl: "",
            imageAlt: "",
            imageSide: "left",
            tone: "muted",
          }],
          ["Menu", {
            eyebrow: "Après minuit",
            heading: "La carte de nuit",
            intro: "Le vendredi et le samedi, de 0 h 30 à 2 h, la cuisine sert ces trois-là.",
            layout: "cards",
            items: [
              { section: "De 0 h 30 à 2 h", name: "Pad thaï aux crevettes", description: "Tamarin, cacahuète, citron vert", price: "15 €", allergens: "crustacés, arachides, œufs, soja, poisson", pairing: "", image: img(P.padThaiLime, 800) },
              { section: "De 0 h 30 à 2 h", name: "Riz sauté au basilic", description: "Œuf frit, piment", price: "13 €", allergens: "œufs, soja, poisson", pairing: "", image: img(P.wokChef, 800) },
              { section: "De 0 h 30 à 2 h", name: "Riz gluant à la mangue", description: "Lait de coco salé", price: "8 €", allergens: "sésame", pairing: "", image: img(P.mangoStickyRice, 800) },
            ],
            footnote: "",
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Sôm, Saint-Josse",
        description: "Currys, salades, wok et desserts thaïs chez Sôm à Saint-Josse, avec le niveau de piment et les allergènes.",
        sections: [
          ["ShowcaseHero", STAGE("La carte", "Tous les soirs", "Le niveau de piment se choisit de 1 à 5. Le 5 se demande deux fois.", P.greenCurry, "Bol de curry vert garni d'herbes")],
          ["Menu", {
            eyebrow: "Mardi – samedi",
            heading: "La carte",
            intro: "",
            layout: "cards",
            items: [
              { section: "Currys", name: "Gaeng keow wan", description: "Curry vert, poulet, aubergines thaïes", price: "17 €", allergens: "poisson, crustacés", pairing: "", image: img(P.greenCurry, 800) },
              { section: "Currys", name: "Khao soi", description: "Curry jaune, nouilles, cuisse de poulet", price: "18 €", allergens: "gluten, poisson, soja", pairing: "", image: "" },
              { section: "Salades", name: "Som tam", description: "Papaye verte, tomates, cacahuètes", price: "12 €", allergens: "arachides, crustacés, poisson", pairing: "", image: img(P.somTam, 800) },
              { section: "Wok", name: "Pad kra pao", description: "Porc haché, basilic sacré, œuf frit", price: "15 €", allergens: "œufs, soja, poisson", pairing: "", image: img(P.wokChef, 800) },
              { section: "Wok", name: "Pad thaï", description: "Crevettes ou tofu", price: "15 €", allergens: "crustacés, arachides, œufs, soja", pairing: "", image: img(P.padThaiLime, 800) },
              { section: "Desserts", name: "Riz gluant à la mangue", description: "Lait de coco salé, sésame", price: "8 €", allergens: "sésame", pairing: "", image: img(P.mangoStickyRice, 800) },
            ],
            footnote: "Tout peut se faire sans sauce poisson, sauf le som tam.",
            tone: "default",
          }],
          ["Lineup", {
            eyebrow: "La quinzaine prochaine",
            heading: "Bientôt",
            intro: "",
            nights: [{ day: "Mardi", headliner: "Tom kha gai", support: "galanga, lait de coco", hours: "", note: "" }, { day: "Vendredi", headliner: "Larb de canard", support: "riz grillé pilé, menthe", hours: "", note: "" }],
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Pim — Sôm, Saint-Josse",
        description: "Pim Saengchai a tenu un stand de nuit à Bangkok avant d'ouvrir Sôm rue Saint-Josse en 2022.",
        sections: [
          ["ShowcaseHero", STAGE("Depuis 2022", "Pim", "Douze ans au stand de sa mère, soi 38, Sukhumvit. Puis Bruxelles.", P.bangkokStall, "Stand de cuisine de rue la nuit à Bangkok")],
          ["Story", {
            layout: "split",
            eyebrow: "Bangkok, puis Saint-Josse",
            heading: "Le stand de la soi 38",
            body: "La mère de Pim cuisinait de 19 h à 3 h, sur un trottoir de Sukhumvit. Pim y a passé douze ans, au wok puis au mortier.\n\nEn 2022, elle ouvre Sôm dans une ancienne friterie de la rue Saint-Josse. Les murs orange et turquoise sont ceux des affiches de concerts que collectionnait son père.",
            signature: "",
            imageUrl: img(P.nightStreetBkk, 1400),
            imageAlt: "Rue animée de Bangkok la nuit, tables dehors",
            imageSide: "right",
            tone: "default",
          }],
          ["Features", {
            layout: "numbered",
            heading: "Le piment, de 1 à 5",
            items: [
              { title: "1 à 2", description: "Pour goûter le plat. Ce qu'on conseille la première fois." },
              { title: "3", description: "Comme Pim le mange un mardi." },
              { title: "4 à 5", description: "Comme à la soi 38. On vous demandera si vous êtes sûr." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Sôm, Saint-Josse",
        description: "Réserver une table chez Sôm, rue Saint-Josse 31 à Bruxelles : ouvert du mardi au samedi, jusqu'à 2 h le week-end.",
        sections: [
          ["ShowcaseHero", STAGE("Réserver", "Rue Saint-Josse 31", "Le comptoir se garde pour ceux qui passent. Les tables se réservent.", P.bangkokStreet, "Personnes attablées près d'un stand de nourriture la nuit")],
          ["HoursAndAddress", {
            layout: "card",
            heading: "Rue Saint-Josse 31",
            note: "Six minutes à pied du métro Madou. Après minuit, sonnez : la porte est fermée, la cuisine non.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "muted",
          }],
          ["ContactForm", {
            layout: "groove",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "On répond avant 17 h pour le soir même.",
            highlights: [
              { title: "Une table", description: "2 à 6, le jour même avant 17 h." },
              { title: "La longue table", description: "jusqu'à 14, trois jours avant." },
              { title: "Après minuit", description: "on ne réserve pas : venez." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "default",
          }],
        ],
      },
    ],
  ),
};
