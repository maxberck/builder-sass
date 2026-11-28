import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue du Waux-Hall 9\n4900 Spa";
const MAP = osm("Rue du Waux-Hall 9, 4900 Spa");
const PHONE = "+32 87 77 41 06";
const EMAIL = "table@brume.example";
const HOURS = [
  { days: "Mercredi – Samedi", time: "19:30, un seul service" },
  { days: "Dimanche", time: "12:30, un seul service" },
  { days: "Lundi – Mardi", time: "Fermé" },
];

const COURSES = [
  { name: "Eau de source", ingredient: "Concombre, oseille", producer: "Potager de Marie, Sart", note: "Un bouillon froid, presque transparent, servi dans un verre.", swatch: "#dfe8d8" },
  { name: "Truite", ingredient: "Truite de la Hoëgne", producer: "Luc, pisciculture de Hockai", note: "Fumée au bouleau, crème de raifort.", swatch: "#ecd9cc" },
  { name: "Céleri", ingredient: "Céleri-rave en croûte de sel", producer: "Ferme du Tiège", note: "Cuit trois heures, râpé de noisette.", swatch: "#e8e2cc" },
  { name: "Pigeonneau", ingredient: "Pigeon des Fagnes", producer: "Élevage Pirard, Jalhay", note: "Rosé, jus à la myrtille sauvage.", swatch: "#dcc6cf" },
  { name: "Fromage", ingredient: "Herve affiné quatre semaines", producer: "Fromagerie de Battice", note: "Une seule tranche, poire tapée.", swatch: "#efe3c4" },
  { name: "Brume", ingredient: "Lait ribot, sureau", producer: "Ferme du Tiège", note: "Le dessert qui donne son nom à la maison : une mousse froide, presque rien.", swatch: "#eef0ec" },
  { name: "Mignardise", ingredient: "Bruyère, miel des Fagnes", producer: "Rucher de Solwaster", note: "", swatch: "#e2d4e4" },
];

export const brume: RestaurantSeed = {
  id: "demo-resto-brume",
  name: "Brume",
  domain: "brume.localhost",
  theme: "brume",
  motion: "warm",
  signature: "Spectrum",
  showcase: {
    style: "Ethereal",
    city: "Spa",
    concept: "Table de dégustation, 14 couverts",
    layers: ["colonne centrée, beaucoup d'air, une idée par écran", "brume pâle sans cadre, lavis de couleur, coins doux", "Italiana fine à grande taille, Manrope, petites capitales espacées"],
    character: "La photo se dissout dans une brume de papier, le nom flotte au-dessus ; puis le menu comme un nuancier de lavis pâles, une couleur par service, prise à son ingrédient.",
    heroImage: img(P.mistForest, 900),
  },
  pages: sitePages(
    "brume",
    {
      variant: "centered",
      brand: "Brume",
      links: [{ label: "La table", href: "/" }, { label: "Le menu", href: "/carte" }, { label: "La maison", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "mist",
      brand: "Brume",
      address: ADDRESS,
      facts: [{ label: "Couverts", value: "14, une seule table d'hôtes" }, { label: "Menu", value: "7 services, 95 €" }, { label: "Accords", value: "5 verres, 55 €" }, { label: "Parking", value: "Place Royale, à 3 minutes" }],
      note: "Les jours de brouillard sur les Fagnes, on ouvre les fenêtres un quart d'heure avant le service.",
      text: "© 2026 Brume",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Brume — table de dégustation, Spa",
        description: "Table de dégustation de 14 couverts rue du Waux-Hall à Spa : un menu de sept services autour des producteurs des Fagnes, un seul service le soir.",
        sections: [
          ["ShowcaseHero", {
            layout: "haze",
            badge: "Spa · 14 couverts",
            heading: "Brume",
            subheading: "Sept services pâles et précis, pris aux producteurs des Fagnes, à une seule table, un seul service à 19 h 30.",
            primaryLabel: "Réserver une place",
            primaryHref: "/contact",
            secondaryLabel: "Le menu",
            secondaryHref: "/carte",
            images: [{ url: img(P.mistForest, 1800), alt: "Forêt de sapins dans la brume du matin" }],
            board: [
              { name: "Ce mois-ci", price: "Truite fumée au bouleau" },
              { name: "Places", price: "14 par soir" },
              { name: "Menu", price: "95 €" },
            ],
            tone: "default",
          }],
          ["Features", {
            layout: "numbered",
            heading: "Comment se passe la soirée",
            items: [
              { title: "19 h 30", description: "Tout le monde s'assied en même temps, à la grande table de chêne." },
              { title: "Sept services", description: "Environ deux heures et demie. On annonce chaque assiette, une phrase, pas plus." },
              { title: "22 h", description: "Le café et la mignardise au salon, près du poêle." },
            ],
          }],
          ["Spectrum", {
            eyebrow: "Le menu d'automne",
            heading: "Sept couleurs",
            intro: "Chaque service a la couleur de son ingrédient principal. Le menu se lit de gauche à droite, du premier verre au dernier.",
            courses: COURSES,
            price: "95 € · accords 55 €",
            footnote: "Végétarien sur demande, à la réservation.",
            tone: "muted",
          }],
          ["Story", {
            layout: "split",
            eyebrow: "En cuisine",
            heading: "Hélène Dardenne, seule au passe",
            body: "Hélène a cuisiné huit ans à Liège avant de revenir à Spa, dans la maison de sa grand-mère, à huit minutes à pied du Pouhon Pierre-le-Grand.\n\nElle travaille avec six producteurs, tous à moins de vingt kilomètres. Quand l'un d'eux n'a rien, le service change, et la couleur aussi.",
            signature: "Hélène",
            imageUrl: img(P.tweezersGreens, 1400),
            imageAlt: "Une cheffe dresse de petites feuilles vertes à la pince",
            imageSide: "right",
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Le menu — Brume, Spa",
        description: "Le menu de sept services de Brume à Spa, les accords, l'alternative végétarienne et les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Menu unique",
            heading: "Le menu",
            intro: "Un seul menu pour toute la table. Les allergies se signalent à la réservation, pas au service.",
            layout: "columns",
            items: [
              { section: "Sept services · 95 €", name: "Eau de source", description: "Bouillon froid de concombre, oseille", price: "", allergens: "", pairing: "", image: "" },
              { section: "Sept services · 95 €", name: "Truite de la Hoëgne", description: "Fumée au bouleau, crème de raifort", price: "", allergens: "poisson, lait, moutarde", pairing: "", image: "" },
              { section: "Sept services · 95 €", name: "Céleri en croûte de sel", description: "Noisette, beurre noisette", price: "", allergens: "fruits à coque, lait", pairing: "", image: "" },
              { section: "Sept services · 95 €", name: "Pigeonneau des Fagnes", description: "Jus à la myrtille sauvage", price: "", allergens: "céleri, sulfites", pairing: "", image: "" },
              { section: "Sept services · 95 €", name: "Herve, poire tapée", description: "Affiné quatre semaines", price: "", allergens: "lait", pairing: "", image: "" },
              { section: "Sept services · 95 €", name: "Brume", description: "Mousse de lait ribot, sureau", price: "", allergens: "lait, œufs", pairing: "", image: "" },
              { section: "À côté", name: "Accords, cinq verres", description: "Vins de Wallonie et du Rhin", price: "55 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "À côté", name: "Accords sans alcool", description: "Infusions froides, jus de pomme de Sart", price: "32 €", allergens: "", pairing: "", image: "" },
              { section: "À côté", name: "Menu végétarien", description: "La truite et le pigeon remplacés", price: "85 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Le menu change avec les producteurs, environ toutes les six semaines.",
            tone: "default",
          }],
          ["Spectrum", {
            eyebrow: "En couleurs",
            heading: "Le même menu",
            intro: "",
            courses: COURSES.slice(0, 5),
            price: "",
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La maison — Brume, Spa",
        description: "Brume occupe depuis 2024 la maison familiale d'Hélène Dardenne rue du Waux-Hall à Spa : une table, six producteurs, un service.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "quote",
            eyebrow: "Depuis 2024",
            heading: "Une maison, une table",
            body: "On a gardé une seule table parce qu'on voulait voir tout le monde manger.\n\nLa maison était celle de ma grand-mère. Le salon est resté le salon, la grande table de chêne vient de sa ferme de Sart.",
            signature: "Hélène Dardenne",
            imageUrl: "",
            imageAlt: "",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "chronology",
            heading: "La maison",
            items: [
              { title: "1931", description: "La grand-mère d'Hélène achète la maison rue du Waux-Hall." },
              { title: "2016", description: "Hélène part cuisiner à Liège, huit ans." },
              { title: "2024", description: "Brume ouvre, quatorze couverts, un seul service." },
            ],
          }],
          ["Gallery", {
            frame: "hairline",
            heading: "Les assiettes",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.pearsPlate, 900), caption: "Poires de Sart, assiette du fromage" },
              { url: img(P.plateCandle, 900), caption: "Mignardise au miel des Fagnes" },
              { url: img(P.platingHerbs, 900), caption: "Le passe, à 21 h" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Brume, Spa",
        description: "Réserver une place à la table de Brume, rue du Waux-Hall 9 à Spa : un service à 19 h 30 du mercredi au samedi, le dimanche à midi.",
        sections: [
          ["HoursAndAddress", {
            layout: "ruled",
            headingLevel: "h1",
            heading: "Rue du Waux-Hall 9",
            note: "À huit minutes à pied du Pouhon Pierre-le-Grand. Sonnez à la porte verte, pas à la grille.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
          ["ContactForm", {
            layout: "veil",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Les réservations ouvrent le premier de chaque mois pour le mois suivant.",
            highlights: [
              { title: "Une place", description: "1 à 6 personnes, acompte de 30 €." },
              { title: "La table entière", description: "14 personnes, le dimanche, deux mois avant." },
              { title: "Allergies", description: "à préciser ici, 72 h avant au plus tard." },
            ],
            showPhone: true,
            submitLabel: "Demander une place",
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
