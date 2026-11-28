import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Sint-Jacobsnieuwstraat 9\n9000 Gand";
const MAP = osm("Sint-Jacobsnieuwstraat 9, 9000 Gent");
const PHONE = "+32 9 225 61 38";
const EMAIL = "table@maison-des-saisons.example";
const HOURS = [
  { days: "Mercredi – Samedi", time: "19:00 – 23:00" },
  { days: "Samedi midi", time: "12:30 – 15:00" },
  { days: "Dimanche – Mardi", time: "Fermé" },
];

const SEASONS = [
  { ko: "Les premières gelées", dates: "23 – 27 oct.", course: "Céleri en croûte de sel", note: "Cuit trois heures, ouvert à table." },
  { ko: "Pluie fine en passant", dates: "28 oct. – 1er nov.", course: "Bouillon de champignons", note: "Pieds-de-mouton de la forêt de Merelbeke." },
  { ko: "Les érables rougissent", dates: "2 – 6 nov.", course: "Chevreuil, betterave", note: "" },
  { ko: "Le camélia s'ouvre", dates: "7 – 11 nov.", course: "Poire pochée, saké", note: "Poires de Saint-Rémy, cueillies le 30 octobre." },
];

export const saisons: RestaurantSeed = {
  id: "demo-resto-saisons",
  name: "Maison des Saisons",
  domain: "maison-des-saisons.localhost",
  theme: "saisons",
  motion: "calm",
  signature: "Kigo",
  showcase: {
    style: "Ukiyo-e",
    city: "Gand",
    concept: "Table de dégustation, un menu tous les cinq jours",
    layers: ["un cadre au trait, une image large et un cartouche de titre vertical", "washi, bleu de Prusse en dégradé bokashi, sceau vermillon, traits noirs, 0 px", "Yuji Syuku pour les noms, Zen Kaku Gothic, dates en petites capitales"],
    character: "La photo sous un ciel dégradé, encadrée d'un trait noir, le nom sur un cartouche vertical avec son sceau rouge ; puis le menu suspendu en tanzaku, une bande par micro-saison.",
    heroImage: img(P.kaisekiRed, 900),
  },
  pages: sitePages(
    "saisons",
    {
      variant: "minimal",
      brand: "Maison des Saisons",
      links: [{ label: "La maison", href: "/" }, { label: "Le menu", href: "/carte" }, { label: "Hanne", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "seal",
      brand: "Maison des Saisons",
      address: ADDRESS,
      facts: [{ label: "Menu", value: "6 services, 92 €" }, { label: "Accords", value: "4 verres, 48 €" }, { label: "Couverts", value: "18" }, { label: "Change", value: "tous les cinq jours" }],
      note: "Soixante-douze saisons dans l'année ; on en cuisine une à la fois.",
      text: "© 2026 Maison des Saisons",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Maison des Saisons — table de dégustation, Gand",
        description: "Table de dégustation à Gand : un menu de six services qui change tous les cinq jours, au rythme des soixante-douze micro-saisons, dix-huit couverts.",
        sections: [
          ["ShowcaseHero", {
            layout: "woodblock",
            badge: "Gand · 18 couverts",
            heading: "Maison des Saisons",
            subheading: "L'année japonaise compte soixante-douze saisons de cinq jours. Hanne en cuisine une à la fois : six services, un menu qui change tous les cinq jours.",
            primaryLabel: "Réserver",
            primaryHref: "/contact",
            secondaryLabel: "Le menu",
            secondaryHref: "/carte",
            images: [{ url: img(P.kaisekiRed, 1600), alt: "Petits plats japonais sur un plateau laqué rouge" }],
            board: [
              { name: "Kō en cours", price: "Les premières gelées" },
              { name: "Jusqu'au", price: "27 octobre" },
              { name: "Menu", price: "92 €" },
            ],
            tone: "default",
          }],
          ["Kigo", {
            eyebrow: "Les soixante-douze saisons",
            heading: "Ce qui pousse cette semaine",
            intro: "Chaque kō donne son nom à un service. Le sceau rouge marque celui qu'on sert ce soir.",
            seasons: SEASONS,
            current: 1,
            footnote: "Le menu complet compte six services ; les deux premiers sont des bouchées qui changent chaque soir.",
            tone: "muted",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Une soirée",
            items: [
              { title: "19 h", description: "Tout le monde s'assoit en même temps, au comptoir de cèdre." },
              { title: "20 h 30", description: "Le quatrième service, le seul chaud du bout à l'autre." },
              { title: "22 h", description: "Le thé, et le nom du prochain kō." },
            ],
          }],
          ["ContactForm", {
            layout: "tanzaku",
            anchorId: "reserver",
            heading: "Réserver une saison",
            intro: "Les réservations ouvrent pour les trois kō suivants, soit quinze jours à l'avance.",
            highlights: [
              { title: "Le comptoir", description: "2 à 4, quinze jours avant." },
              { title: "Le samedi midi", description: "menu de quatre, 58 €." },
              { title: "Allergies", description: "à dire en réservant." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Le menu — Maison des Saisons, Gand",
        description: "Le menu de six services de la Maison des Saisons à Gand, les accords, la version végétarienne et les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Du 23 au 27 octobre",
            heading: "Le menu",
            intro: "Six services en trois heures. Les produits viennent de moins de quarante kilomètres, sauf le saké et le kombu.",
            layout: "list",
            items: [
              { section: "Six services · 92 €", name: "Deux bouchées", description: "Ce que le marché du vendredi a donné", price: "", allergens: "selon le jour", pairing: "", image: "" },
              { section: "Six services · 92 €", name: "Céleri en croûte de sel", description: "Beurre noisette, kombu", price: "", allergens: "céleri, lait", pairing: "", image: "" },
              { section: "Six services · 92 €", name: "Bouillon de champignons", description: "Pieds-de-mouton, dashi", price: "", allergens: "poisson, soja", pairing: "", image: "" },
              { section: "Six services · 92 €", name: "Chevreuil, betterave", description: "Rôti sur l'os, sauce au miso", price: "", allergens: "soja, sulfites", pairing: "", image: "" },
              { section: "Six services · 92 €", name: "Poire pochée, saké", description: "Crème de riz", price: "", allergens: "lait", pairing: "", image: "" },
              { section: "À côté", name: "Accords, quatre verres", description: "Saké, vins de Flandre", price: "48 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "À côté", name: "Accords sans alcool", description: "Thés infusés à froid, kombucha", price: "32 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Version végétarienne au même prix : le chevreuil devient potimarron rôti.",
            tone: "default",
          }],
          ["Gallery", {
            frame: "hairline",
            heading: "Ce kō, en assiettes",
            intro: "",
            layout: "strip",
            images: [
              { url: img(P.kaisekiRice, 1200), caption: "Le riz, en fin de repas" },
              { url: img(P.darkPlateGreens, 1200), caption: "Les deux bouchées" },
              { url: img(P.saucePourMeat, 1200), caption: "Le chevreuil, sauce au miso" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Hanne — Maison des Saisons, Gand",
        description: "Hanne De Clercq a cuisiné quatre ans à Kyoto avant d'ouvrir la Maison des Saisons à Gand en 2022, dix-huit couverts près de la Saint-Jacques.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "split",
            eyebrow: "De Kyoto à Gand",
            heading: "Cuisiner cinq jours à la fois",
            body: "Hanne De Clercq a passé quatre ans dans une cuisine de Kyoto où le menu changeait avec chaque micro-saison. Revenue à Gand, elle a gardé le calendrier et changé les produits : la gelée blanche sur les céleris de Lochristi, les érables du parc de la Citadelle.\n\nLa maison compte dix-huit places au comptoir de cèdre, à quatre minutes à pied de l'église Saint-Jacques.",
            signature: "Hanne De Clercq",
            imageUrl: img(P.chefTattoo, 1400),
            imageAlt: "Cuisinier qui dresse une assiette à la pince",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Les règles de la maison",
            items: [
              { title: "Un seul service", description: "Tout le monde commence à 19 h." },
              { title: "Pas de carte", description: "Un menu, celui du kō en cours." },
              { title: "Les téléphones", description: "Dans la petite boîte de cèdre sous le comptoir, si vous voulez." },
            ],
          }],
          ["Gallery", {
            frame: "mount",
            heading: "La maison",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.whiteBowls, 900), caption: "Les bols d'Ann, céramiste à Gavere" },
              { url: img(P.mapleRed, 900), caption: "L'érable de la cour, en novembre" },
              { url: img(P.plumBlossom, 900), caption: "Le prunier, en février" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Maison des Saisons, Gand",
        description: "Réserver une place à la Maison des Saisons, Sint-Jacobsnieuwstraat 9 à Gand, du mercredi au samedi.",
        sections: [
          ["ContactForm", {
            layout: "tanzaku",
            headingLevel: "h1",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "On réserve pour les trois kō à venir. Un acompte de 30 € par personne est demandé pour les tables de quatre.",
            highlights: [
              { title: "Le comptoir", description: "2 à 4, quinze jours avant." },
              { title: "La maison entière", description: "18 personnes, un mois avant." },
              { title: "Un bon cadeau", description: "valable un an, une saison au choix." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
            tone: "muted",
          }],
          ["HoursAndAddress", {
            layout: "card",
            heading: "Sint-Jacobsnieuwstraat 9",
            note: "Quatre minutes à pied de l'église Saint-Jacques. La porte en bois sans enseigne, le sceau rouge sur la sonnette.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
        ],
      },
    ],
  ),
};
