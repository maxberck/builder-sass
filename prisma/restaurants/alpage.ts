import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue Lesbroussart 44\n1050 Ixelles";
const MAP = osm("Rue Lesbroussart 44, 1050 Ixelles");
const PHONE = "+32 2 345 18 92";
const EMAIL = "cave@alpage-ixelles.example";
const HOURS = [
  { days: "Mardi – Samedi", time: "Fromagerie 10:00 – 19:00" },
  { days: "Jeudi – Samedi", time: "Bar à raclette 18:30 – 23:00" },
  { days: "Dimanche", time: "Fromagerie 10:00 – 13:00" },
  { days: "Lundi", time: "Fermé" },
];

export const alpage: RestaurantSeed = {
  id: "demo-resto-alpage",
  name: "Alpage",
  domain: "alpage.localhost",
  theme: "alpage",
  motion: "calm",
  signature: "Affinage",
  showcase: {
    style: "Swiss International",
    city: "Ixelles, Bruxelles",
    concept: "Fromagerie et bar à raclette",
    layers: ["grille 12 colonnes visible", "filets, un seul rouge", "une grotesque, fer à gauche"],
    character: "Le nom aligné à gauche sur une grille de douze colonnes, un trait rouge, un index numéroté, puis les fromages placés sur une ligne d'affinage de 0 à 36 mois.",
    heroImage: img(P.cheeseShelves, 900),
  },
  pages: sitePages(
    "alpage",
    { variant: "minimal", brand: "Alpage", links: [{ label: "Accueil", href: "/" }, { label: "Carte", href: "/carte" }, { label: "La cave", href: "/histoire" }, { label: "Réserver", href: "/contact" }] },
    { variant: "grid", brand: "Alpage", address: "Rue Lesbroussart 44\n1050 Ixelles", facts: [{ label: "Fromagerie", value: "Mar – sam 10–19\nDim 10–13" }, { label: "Bar à raclette", value: "Jeu – sam 18:30–23" }, { label: "Cave", value: "11 °C, 92 % d'humidité" }, { label: "Lundi", value: "Fermé" }], note: "", text: "© 2026 Alpage, fromagerie et cave", email: EMAIL },
    [
      {
        slug: "/",
        title: "Alpage — fromagerie, cave et bar à raclette, Ixelles",
        description: "Fromages d'alpage affinés dans notre cave de la rue Lesbroussart, raclette et fondue du jeudi au samedi soir.",
        sections: [
          ["ShowcaseHero", {
            layout: "raster",
            badge: "Fromagerie, cave, bar à raclette",
            heading: "Alpage",
            subheading: "Quarante fromages de montagne, dont douze affinés dans notre cave sous la rue Lesbroussart. Le jeudi, le vendredi et le samedi soir, le comptoir devient un bar à raclette de 22 places.",
            primaryLabel: "Réserver le bar",
            primaryHref: "/contact",
            secondaryLabel: "La carte",
            secondaryHref: "/carte",
            images: [{ url: img(P.cheeseShelves, 1200), alt: "Meules de fromage sur des étagères en bois" }],
            board: [
              { name: "Fromagerie", price: "Mardi – dimanche" },
              { name: "Cave d'affinage", price: "11 °C, 380 meules" },
              { name: "Bar à raclette", price: "Jeudi – samedi, 18 h 30" },
            ],
            tone: "default",
          }],
          ["Affinage", {
            eyebrow: "Dans la cave cette semaine",
            heading: "Du frais au vieux",
            intro: "Chaque fromage est placé selon son âge à la coupe. Le Gruyère d'alpage de 30 mois est retourné à la main tous les mardis.",
            max: 36,
            unit: "mois",
            cheeses: [
              { name: "Tomme vaudoise", months: 1, milk: "Vache crue", origin: "Moudon", note: "Coulante, à manger dans la semaine." },
              { name: "Reblochon fermier", months: 2, milk: "Vache crue", origin: "Thônes", note: "" },
              { name: "Raclette du Valais", months: 5, milk: "Vache crue", origin: "Bagnes", note: "Celle du bar, coupée en demi-meules." },
              { name: "Vacherin fribourgeois", months: 9, milk: "Vache", origin: "Gruyère", note: "Pour la fondue moitié-moitié." },
              { name: "Beaufort d'été", months: 14, milk: "Vache crue", origin: "Haute-Tarentaise", note: "" },
              { name: "Comté", months: 20, milk: "Vache crue", origin: "Fruitière de Mouthe", note: "" },
              { name: "Gruyère d'alpage", months: 30, milk: "Vache crue", origin: "Alpage de Bounavaux", note: "Le plus vieux de la cave, 2 meules par an." },
            ],
            footnote: "Prix au kilo affichés au comptoir, de 24 € (tomme) à 58 € (Gruyère d'alpage).",
            tone: "muted",
          }],
          ["Story", {
            eyebrow: "Le fromager",
            heading: "Douze affineurs, un seul fromager.",
            body: "Joris Van den Bossche a appris l'affinage dans une cave de Bulle avant d'ouvrir Alpage en 2017. Il achète les meules jeunes aux fruitières, les finit sous la rue Lesbroussart et les coupe à la demande, jamais à l'avance.\n\nAu bar, il ne sert que deux fromages chauds : la raclette du Valais et la fondue moitié-moitié. Le reste se mange froid, à la coupe.",
            signature: "Joris Van den Bossche",
            imageUrl: img(P.cheeseStack, 1200),
            imageAlt: "Meules et pointes de fromage empilées",
            imageSide: "right",
            tone: "default",
          }],
          ["Coda", {
            layout: "statement",
            eyebrow: "Bar à raclette",
            heading: "La raclette se racle à table, jamais en cuisine.",
            body: "Une demi-meule par table de quatre, posée sur le racleur. Vous raclez quand vous voulez. Réservation conseillée le vendredi et le samedi.",
            items: [
              { label: "Raclette à volonté", value: "34 € par personne", note: "pommes de terre, cornichons, viande séchée" },
              { label: "Fondue moitié-moitié", value: "29 € par personne", note: "minimum deux" },
            ],
            ctaLabel: "Réserver une table",
            ctaHref: "/contact",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Alpage, Ixelles",
        description: "Raclette, fondue, planches de fromages et vins blancs de montagne du bar d'Alpage, du jeudi au samedi.",
        sections: [
          ["Menu", {
            eyebrow: "Jeudi – samedi, 18 h 30 – 23 h",
            heading: "Le bar",
            intro: "Les prix s'entendent par personne. Les vins sont choisis pour le fromage, pas l'inverse.",
            layout: "list",
            items: [
              { section: "Chaud", name: "Raclette du Valais à volonté", description: "Demi-meule à racler, pommes de terre de Gembloux, cornichons, oignons au vinaigre.", price: "34 €", allergens: "lait", pairing: "Fendant du Valais" },
              { section: "Chaud", name: "Fondue moitié-moitié", description: "Gruyère et vacherin fribourgeois, kirsch, pain au levain.", price: "29 €", allergens: "lait, gluten, sulfites", pairing: "Chasselas de Lavaux" },
              { section: "Froid", name: "Planche de quatre fromages", description: "Choisis par le fromager, du plus jeune au plus vieux.", price: "18 €", allergens: "lait", pairing: "" },
              { section: "Froid", name: "Viande des Grisons", description: "Tranchée à la commande, 80 g.", price: "14 €", allergens: "", pairing: "" },
              { section: "Verres", name: "Fendant, Valais 2023", description: "", price: "7 €", allergens: "sulfites", pairing: "" },
              { section: "Verres", name: "Chasselas, Lavaux 2022", description: "", price: "8 €", allergens: "sulfites", pairing: "" },
              { section: "Verres", name: "Roussette de Savoie 2022", description: "", price: "7,50 €", allergens: "sulfites", pairing: "" },
              { section: "Pour finir", name: "Meringues de Gruyère, double crème", description: "", price: "9 €", allergens: "lait, œuf", pairing: "" },
            ],
            footnote: "Thé noir offert avec la fondue : la tradition le veut, et la digestion aussi.",
            tone: "default",
          }],
          ["Features", {
            layout: "ruled",
            heading: "À la fromagerie",
            items: [
              { title: "Coupe", description: "À la demande, à partir de 100 g. Sous vide sur simple demande." },
              { title: "Plateaux", description: "Pour 6 à 20 personnes, à commander deux jours avant, 9 € par personne." },
              { title: "Location", description: "Appareil à raclette et caquelon prêtés contre caution de 50 €." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La cave — Alpage, Ixelles",
        description: "Une cave voûtée sous la rue Lesbroussart, 380 meules et douze fromages affinés sur place.",
        sections: [
          ["Story", {
            layout: "overlap",
            eyebrow: "Sous la rue Lesbroussart",
            heading: "Une ancienne cave à charbon.",
            body: "La cave voûtée servait à stocker le charbon de l'immeuble jusqu'en 1962. Elle tient naturellement 11 °C ; on a seulement ajouté un humidificateur et des planches d'épicéa brut.\n\nLes meules y restent de deux semaines à deux ans. Chaque mardi, elles sont retournées et frottées à l'eau salée, une à une.",
            signature: "",
            imageUrl: img(P.alpineVillage, 1600),
            imageAlt: "Village alpin dans une vallée verte",
            imageSide: "left",
            tone: "default",
          }],
          ["Gallery", {
            heading: "Ce qui sort de la cave",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.cheeseSliced, 900), caption: "Comté 20 mois" },
              { url: img(P.cheeseStack, 900), caption: "Le comptoir le samedi" },
              { url: img(P.fonduePot, 900), caption: "Fondue au bar" },
              { url: img(P.whiteWine, 900), caption: "Chasselas de Lavaux" },
              { url: img(P.cheeseWine, 900), caption: "Planche de quatre" },
              { url: img(P.cellarAging, 900), caption: "Retournement du mardi" },
            ],
            tone: "muted",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Quatre dates",
            items: [
              { title: "1962", description: "Dernière livraison de charbon dans la cave." },
              { title: "2017", description: "Ouverture de la fromagerie, 18 fromages." },
              { title: "2019", description: "Première meule de Gruyère d'alpage affinée sur place." },
              { title: "2022", description: "Le comptoir devient bar à raclette trois soirs par semaine." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Alpage, Ixelles",
        description: "Réserver une table au bar à raclette, commander un plateau de fromages : Alpage, rue Lesbroussart 14 à Ixelles.",
        sections: [
          ["ContactForm", {
            layout: "index",
            anchorId: "reserver",
            heading: "Réserver ou commander",
            intro: "Donnez le soir, le nombre de personnes et, pour un plateau, le jour de retrait.",
            highlights: [
              { title: "Bar à raclette", description: "jeudi à samedi, tables de 2 à 8." },
              { title: "Plateaux", description: "deux jours avant, dès 6 personnes." },
              { title: "Groupes", description: "le bar entier le mercredi, sur demande." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "default",
          }],
          ["HoursAndAddress", {
            layout: "ruled",
            heading: "Horaires",
            note: "Tram 8, arrêt Washington. Le bar est au rez-de-chaussée, la cave se visite le samedi à 11 h.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
