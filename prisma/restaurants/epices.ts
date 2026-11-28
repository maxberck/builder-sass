import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Chaussée de Wavre 214\n1050 Ixelles";
const MAP = osm("Chaussée de Wavre 214, 1050 Ixelles");
const PHONE = "+32 2 640 18 52";
const EMAIL = "sofreh@chambre-epices.example";
const HOURS = [
  { days: "Mercredi – Samedi", time: "18:30 – 22:30" },
  { days: "Dimanche", time: "12:00 – 15:00" },
  { days: "Lundi – Mardi", time: "Fermé" },
];

const DISHES = [
  { name: "Ghormeh sabzi", note: "Herbes revenues une heure, haricots rouges, agneau", price: "21 €", parts: [{ spice: "Fenugrec", share: 3 }, { spice: "Citron séché", share: 3 }, { spice: "Curcuma", share: 2 }, { spice: "Poivre noir", share: 1 }] },
  { name: "Khoresh fesenjan", note: "Noix moulues, mélasse de grenade, poulet", price: "23 €", parts: [{ spice: "Cannelle", share: 2 }, { spice: "Cardamome", share: 1 }, { spice: "Curcuma", share: 1 }, { spice: "Rose séchée", share: 1 }] },
  { name: "Tahdig au safran", note: "La croûte du riz, servie retournée", price: "9 €", parts: [{ spice: "Safran", share: 1 }, { spice: "Cumin", share: 1 }] },
  { name: "Kashk-e bademjan", note: "Aubergines fumées, kashk, menthe frite", price: "12 €", parts: [{ spice: "Menthe séchée", share: 3 }, { spice: "Curcuma", share: 1 }, { spice: "Ail frit", share: 2 }] },
];

export const epices: RestaurantSeed = {
  id: "demo-resto-epices",
  name: "Chambre d'Épices",
  domain: "chambre-epices.localhost",
  theme: "epices",
  motion: "deco",
  signature: "Advieh",
  showcase: {
    style: "Persian Miniature",
    city: "Ixelles",
    concept: "Table iranienne, ragoûts et riz au safran",
    layers: ["axe central, panneaux encadrés comme les textes d'une miniature", "double filet or, marges lapis, aplats sans ombre, 0 px", "Marcellus, Vazirmatn, petites capitales espacées"],
    character: "La photo dans un panneau enluminé, filet d'or et marge lapis, le nom centré au-dessus ; puis chaque plat décomposé en son advieh, une bande de parts comme un mélange qu'on pèse.",
    heroImage: img(P.persianSpread, 900),
  },
  pages: sitePages(
    "epices",
    {
      variant: "minimal",
      brand: "Chambre d'Épices",
      links: [{ label: "La chambre", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Shirin", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "tazhib",
      brand: "Chambre d'Épices",
      address: ADDRESS,
      facts: [{ label: "Mélanges", value: "pesés le mercredi" }, { label: "Couverts", value: "34" }, { label: "Tram", value: "arrêt Germoir, 2 min" }],
      note: "On pile les épices le mercredi matin. Le reste de la semaine, la pièce du fond sent la cardamome.",
      text: "© 2026 Chambre d'Épices",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Chambre d'Épices — table iranienne, Ixelles",
        description: "Table iranienne chaussée de Wavre à Ixelles : ragoûts mijotés, tahdig au safran et mélanges d'épices pilés sur place chaque mercredi.",
        sections: [
          ["ShowcaseHero", {
            layout: "miniature",
            badge: "Ixelles · depuis 2023",
            heading: "Chambre d'Épices",
            subheading: "Ragoûts iraniens mijotés quatre heures, riz au safran, et l'advieh de la maison pilé chaque mercredi dans la pièce du fond.",
            primaryLabel: "Réserver",
            primaryHref: "/contact",
            secondaryLabel: "La carte",
            secondaryHref: "/carte",
            images: [{ url: img(P.persianSpread, 1600), alt: "Table garnie de plats iraniens, riz, ragoûts et herbes" }],
            board: [
              { name: "Ragoûts", price: "19 – 23 €" },
              { name: "Tahdig", price: "9 €" },
              { name: "Thé", price: "3,50 €" },
            ],
            tone: "default",
          }],
          ["Advieh", {
            eyebrow: "L'advieh de la maison",
            heading: "Ce qu'il y a dedans",
            intro: "Chaque ragoût a son mélange. On le pèse en parts, comme Shirin l'a appris à Ispahan, et on l'écrit ici.",
            dishes: DISHES,
            footnote: "Les mélanges se vendent aussi en sachet de 40 g, 6 €.",
            tone: "muted",
          }],
          ["Story", {
            layout: "overlap",
            eyebrow: "La pièce du fond",
            heading: "Shirin pile le mercredi",
            body: "Le mercredi à 9 h, Shirin Tehrani torréfie le cumin, broie la cardamome et fait sécher les citrons au four. À midi, les bocaux sont pleins pour la semaine.\n\nLe safran arrive en pistils, jamais en poudre : on l'infuse dans l'eau chaude une heure avant de le verser sur le riz.",
            signature: "Shirin Tehrani",
            imageUrl: img(P.spiceJarsDark, 1600),
            imageAlt: "Bocaux d'épices vus du dessus sur fond sombre",
            imageSide: "left",
            tone: "default",
          }],
          ["Gallery", {
            frame: "mount",
            heading: "À table",
            intro: "",
            layout: "masonry",
            images: [
              { url: img(P.tahdigCrust, 900), caption: "Le tahdig, retourné devant vous" },
              { url: img(P.teaPour, 900), caption: "Le thé, servi à la fin" },
              { url: img(P.saffronThreads, 900), caption: "Les pistils de safran" },
              { url: img(P.sofrehTable, 900), caption: "La grande table, le dimanche" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Chambre d'Épices, Ixelles",
        description: "La carte de Chambre d'Épices à Ixelles : ragoûts, riz, mezze et desserts iraniens, avec les prix et les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Mercredi – dimanche",
            heading: "La carte",
            intro: "Les ragoûts viennent avec un riz au safran. Le tahdig se commande à part, il y en a vingt par soir.",
            layout: "cards",
            items: [
              { section: "Ragoûts", name: "Ghormeh sabzi", description: "Herbes, haricots rouges, agneau, citron séché", price: "21 €", allergens: "", pairing: "", image: img(P.herbStew, 800) },
              { section: "Ragoûts", name: "Khoresh fesenjan", description: "Noix, mélasse de grenade, poulet", price: "23 €", allergens: "fruits à coque", pairing: "", image: img(P.pomegranateSeeds, 800) },
              { section: "Ragoûts", name: "Gheymeh", description: "Pois cassés, bœuf, pommes paille", price: "19 €", allergens: "", pairing: "", image: img(P.stewBread, 800) },
              { section: "Riz", name: "Tahdig au safran", description: "La croûte du riz, vingt par soir", price: "9 €", allergens: "lait", pairing: "", image: img(P.saffronRice, 800) },
              { section: "Riz", name: "Javaher polo", description: "Riz aux joyaux : épine-vinette, pistaches, écorces", price: "11 €", allergens: "fruits à coque", pairing: "", image: img(P.jewelledRice, 800) },
              { section: "À partager", name: "Kashk-e bademjan", description: "Aubergines fumées, kashk, menthe frite", price: "12 €", allergens: "lait", pairing: "", image: "" },
              { section: "À partager", name: "Mast-o khiar", description: "Yaourt, concombre, rose séchée", price: "7 €", allergens: "lait", pairing: "", image: "" },
            ],
            footnote: "Plats sans gluten, sauf le pain. Allergies à signaler à la réservation.",
            tone: "default",
          }],
          ["Advieh", {
            eyebrow: "Les mélanges",
            heading: "Deux ragoûts, deux advieh",
            intro: "",
            dishes: DISHES.slice(0, 2),
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Shirin — Chambre d'Épices, Ixelles",
        description: "Shirin Tehrani a grandi à Ispahan et ouvert Chambre d'Épices en 2023, chaussée de Wavre, à deux minutes de l'arrêt Germoir.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "split",
            eyebrow: "D'Ispahan à Ixelles",
            heading: "La chambre de sa grand-mère",
            body: "À Ispahan, la grand-mère de Shirin gardait ses épices dans une pièce à part, fermée à clé. Les enfants n'y entraient que pour aider à piler.\n\nShirin est arrivée à Bruxelles en 2009, a cuisiné dix ans dans une cantine de la rue de la Paix, puis a ouvert sa propre table en 2023, avec une pièce du fond qui ferme à clé.",
            signature: "Shirin Tehrani",
            imageUrl: img(P.teaGlass, 1400),
            imageAlt: "Verre de thé sur une nappe aux motifs colorés",
            imageSide: "right",
            tone: "default",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Quelques dates",
            items: [
              { title: "1986", description: "Naissance de Shirin à Ispahan." },
              { title: "2009", description: "Arrivée à Bruxelles." },
              { title: "2023", description: "Chambre d'Épices ouvre, trente-quatre couverts." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Chambre d'Épices, Ixelles",
        description: "Réserver une table chez Chambre d'Épices, chaussée de Wavre 214 à Ixelles, du mercredi au dimanche.",
        sections: [
          ["HoursAndAddress", {
            headingLevel: "h1",
            layout: "ruled",
            heading: "Chaussée de Wavre 214",
            note: "Deux minutes à pied de l'arrêt Germoir. La porte bleue entre la librairie et le cordonnier.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
          ["ContactForm", {
            layout: "shamseh",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Les tables se réservent jusqu'à la veille. Le dimanche midi, on sert à la grande table de douze.",
            highlights: [
              { title: "Une table", description: "2 à 6, jusqu'à la veille." },
              { title: "Le dimanche", description: "grande table de 12, un menu, 38 €." },
              { title: "Nowruz", description: "le dîner du 20 mars, réservations dès février." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
