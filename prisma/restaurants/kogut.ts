import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue de Marcinelle 58\n6000 Charleroi";
const MAP = osm("Rue de Marcinelle 58, 6000 Charleroi");
const PHONE = "+32 71 31 26 45";
const EMAIL = "dzien-dobry@kogut.example";
const HOURS = [
  { days: "Mardi – Vendredi", time: "07:00 – 18:00" },
  { days: "Samedi", time: "07:00 – 17:00" },
  { days: "Dimanche", time: "08:00 – 12:30" },
  { days: "Lundi", time: "Fermé" },
];

const LEAVES = [
  { name: "Sernik", note: "Gâteau au fromage blanc twaróg, zeste d'orange", price: "28 € le gâteau", order: "48 h" },
  { name: "Makowiec", note: "Roulé au pavot, miel, raisins", price: "16 € la bûche", order: "24 h" },
  { name: "Szarlotka", note: "Pommes du Hainaut, pâte sablée, cannelle", price: "24 € le gâteau", order: "24 h" },
  { name: "Babka", note: "Brioche marbrée au chocolat, la grande", price: "14 €", order: "24 h" },
  { name: "Pączki, la douzaine", note: "Beignets à la confiture de rose", price: "18 €", order: "la veille" },
  { name: "Tort Kogut", note: "Le gâteau de la maison : génoise, crème au miel, noix, pour 12", price: "42 €", order: "72 h" },
];

export const kogut: RestaurantSeed = {
  id: "demo-resto-kogut",
  name: "Kogut",
  domain: "kogut.localhost",
  theme: "kogut",
  motion: "deco",
  signature: "Tree",
  showcase: {
    style: "Folk Art (Wycinanki)",
    city: "Charleroi",
    concept: "Boulangerie-pâtisserie polonaise",
    layers: ["axe symétrique : rosace au sommet, feuilles alternées autour d'un tronc", "papier découpé rouge, jaune et vert sur crème, festons, coins 0,5 rem", "Yeseva One, Cabin, délais de commande en pastilles"],
    character: "Une photo ronde dans une rosace de papier découpé, le nom centré en rouge ; puis les gâteaux sur commande accrochés à un arbre de vie symétrique, une feuille par gâteau.",
    heroImage: img(P.cheesecake, 900),
  },
  pages: sitePages(
    "kogut",
    {
      variant: "centered",
      brand: "Kogut",
      links: [{ label: "Piekarnia", href: "/" }, { label: "La carte", href: "/carte" }, { label: "La famille", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "wycinanki",
      brand: "Kogut",
      address: ADDRESS,
      facts: [{ label: "Pain", value: "seigle au levain, 4 €" }, { label: "Pączki", value: "le jeudi gras, 2 000" }, { label: "Paiement", value: "carte, espèces" }, { label: "Métro", value: "Janson, 5 min" }],
      note: "Kogut veut dire coq. Le nôtre est découpé dans du papier rouge, au-dessus de la caisse.",
      text: "© 2026 Kogut",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Kogut — boulangerie polonaise, Charleroi",
        description: "Boulangerie-pâtisserie polonaise rue de Marcinelle à Charleroi : pain de seigle au levain, pączki, sernik et makowiec sur commande.",
        sections: [
          ["ShowcaseHero", {
            layout: "papercut",
            badge: "Piekarnia · Charleroi",
            heading: "Kogut",
            subheading: "Le pain de seigle de Kraków, les pączki à la rose et le sernik de Bogusia, faits ici depuis 1962 par la troisième génération.",
            primaryLabel: "Commander un gâteau",
            primaryHref: "/contact",
            secondaryLabel: "Le comptoir",
            secondaryHref: "/carte",
            images: [{ url: img(P.cheesecake, 900), alt: "Part de gâteau au fromage sur une assiette noire" }],
            board: [
              { name: "Sernik", price: "48 h" },
              { name: "Makowiec", price: "24 h" },
              { name: "Pączki", price: "la veille" },
            ],
            tone: "default",
          }],
          ["Menu", {
            tone: "muted",
            eyebrow: "Au comptoir ce matin",
            heading: "Sans commander",
            intro: "",
            layout: "list",
            items: [
              { section: "Pains", name: "Chleb żytni", description: "Seigle au levain, graines de carvi, 800 g", price: "4 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Pains", name: "Bułka maślana", description: "Petit pain au beurre", price: "0,80 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Douceurs", name: "Pączek à la rose", description: "Beignet, confiture de pétales de rose", price: "1,60 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Douceurs", name: "Drożdżówka", description: "Brioche au fromage blanc et crumble", price: "1,80 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
            ],
            footnote: "",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Trois générations",
            items: [
              { title: "1951", description: "Kazimierz arrive à Marcinelle." },
              { title: "1962", description: "Bogusia et Kazimierz ouvrent Kogut." },
              { title: "2019", description: "Ania reprend le fournil." },
            ],
          }],
          ["Tree", {
            tone: "muted",
            eyebrow: "Sur commande",
            heading: "L'arbre aux gâteaux",
            intro: "Les grands gâteaux se commandent. Chaque feuille porte le délai qu'il nous faut.",
            leaves: LEAVES,
            footnote: "Paiement au retrait. Les boîtes en carton se rapportent, 1 € rendu.",
          }],
          ["Gallery", {
            tone: "default",
            frame: "plain",
            heading: "Au fournil",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.ryeLoaf, 900), caption: "Le seigle, tranché à la demande" },
              { url: img(P.doughnutsTray, 900), caption: "Les pączki, avant le sucre" },
              { url: img(P.swirlBuns, 900), caption: "Les drożdżówki, à 7 h" },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Kogut, Charleroi",
        description: "Pains, viennoiseries, gâteaux polonais et pierogi du samedi chez Kogut à Charleroi : prix et allergènes.",
        sections: [
          ["Menu", {
            tone: "default",
            headingLevel: "h1",
            eyebrow: "Du mardi au dimanche",
            heading: "La carte",
            intro: "Les pains sortent à 7 h et à 11 h. Les pierogi, seulement le samedi.",
            layout: "columns",
            items: [
              { section: "Pains", name: "Chleb żytni", description: "Seigle au levain, carvi, 800 g", price: "4 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Pains", name: "Chałka", description: "Brioche tressée, pavot", price: "3,50 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Douceurs", name: "Pączek à la rose", description: "", price: "1,60 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Douceurs", name: "Sernik, la part", description: "Twaróg, orange", price: "3,80 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Douceurs", name: "Makowiec, la tranche", description: "Pavot, miel", price: "2,60 €", allergens: "gluten, lait, œufs, fruits à coque", pairing: "", image: "" },
              { section: "Le samedi", name: "Pierogi ruskie, les huit", description: "Pomme de terre, twaróg, oignon frit", price: "9 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Le samedi", name: "Pierogi au chou et champignons", description: "Les huit", price: "9,50 €", allergens: "gluten, œufs", pairing: "", image: "" },
            ],
            footnote: "Les pierogi se vendent crus ou cuits, à réchauffer à la poêle.",
          }],
          ["Tree", {
            tone: "muted",
            eyebrow: "Les grands",
            heading: "Sur commande",
            intro: "",
            leaves: LEAVES.slice(0, 4),
            footnote: "",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La famille — Kogut, Charleroi",
        description: "Bogusia et Kazimierz Nowak ont ouvert Kogut à Charleroi en 1962. Leur petite-fille Ania tient le fournil aujourd'hui.",
        sections: [
          ["Story", {
            tone: "default",
            headingLevel: "h1",
            layout: "split",
            eyebrow: "Depuis 1962",
            heading: "De Kraków aux terrils",
            body: "Kazimierz est arrivé en 1951 pour travailler à la mine du Bois du Cazier. Bogusia faisait le pain de seigle pour les familles de la cité, dans le four du coron.\n\nEn 1962, ils ouvrent la boulangerie rue de Marcinelle. Leur petite-fille Ania a repris en 2019, avec les mêmes recettes et le coq de papier découpé au-dessus de la caisse.",
            signature: "Ania Nowak",
            imageUrl: img(P.papercutDancers, 1400),
            imageAlt: "Papier découpé rouge représentant des danseurs folkloriques",
            imageSide: "left",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Kogut, Charleroi",
        description: "Commander un sernik, un makowiec ou des pączki chez Kogut, rue de Marcinelle 58 à Charleroi.",
        sections: [
          ["HoursAndAddress", {
            tone: "default",
            headingLevel: "h1",
            layout: "card",
            heading: "Rue de Marcinelle 58",
            note: "À cinq minutes à pied du métro Janson. Le coq rouge dans la vitrine, vous ne pouvez pas le rater.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["Gallery", {
            tone: "muted",
            frame: "mount",
            heading: "Les papiers découpés",
            intro: "Bogusia découpait un motif par fête. Ils sont tous encadrés dans la salle.",
            layout: "masonry",
            images: [
              { url: img(P.folkFlowers, 900), caption: "Le bouquet de Pâques" },
              { url: img(P.pierogiRaw, 900), caption: "Les pierogi du samedi" },
              { url: img(P.pierogiBowl, 900), caption: "Ruskie, oignon frit" },
            ],
          }],
          ["ContactForm", {
            tone: "default",
            layout: "folk",
            anchorId: "commander",
            heading: "Commander",
            intro: "Dites-nous le gâteau, la date et l'heure de retrait. On confirme par téléphone.",
            highlights: [
              { title: "Sernik", description: "48 h" },
              { title: "Tort Kogut", description: "72 h, pour 12" },
              { title: "Pączki par 50", description: "une semaine" },
            ],
            showPhone: true,
            submitLabel: "Envoyer la commande",
            }],
        ],
      },
    ],
  ),
};
