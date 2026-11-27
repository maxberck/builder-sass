import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Hendrik Conscienceplein 6\n2000 Antwerpen";
const MAP = osm("Hendrik Conscienceplein 6, 2000 Antwerpen");
const PHONE = "+32 3 233 18 40";
const EMAIL = "table@volute.example";
const HOURS = [
  { days: "Mercredi – Samedi", time: "Dîner, un service à 19 h 30" },
  { days: "Dimanche", time: "Déjeuner, un service à 12 h 30" },
  { days: "Lundi – Mardi", time: "Fermé" },
];

const COURSES = [
  { act: "I", name: "Huître de Zélande", note: "Pomme Jonagold, raifort, glace d'eau de mer.", image: img(P.oysterBlack, 900), imageAlt: "Huître ouverte posée sur un fond noir", size: "grand" as const },
  { act: "II", name: "Homard de l'Oosterschelde", note: "Beurre noisette, chou-rave, corail.", image: img(P.lobsterButter, 900), imageAlt: "Deux moitiés de homard cuit nappées de beurre", size: "petit" as const },
  { act: "III", name: "Céleri en croûte de sel", note: "Truffe de Bourgogne, jaune confit.", image: "", imageAlt: "", size: "petit" as const },
  { act: "IV", name: "Turbot", note: "Sauce mousseline, salicorne.", image: img(P.plateRed, 900), imageAlt: "Assiette gastronomique dressée sur fond sombre", size: "moyen" as const },
  { act: "V", name: "Pigeonneau de Bresse", note: "Grenade, betterave, jus au genièvre.", image: img(P.pomegranateBlack, 900), imageAlt: "Grenade ouverte, graines rouges sur fond noir", size: "moyen" as const },
  { act: "VI", name: "Herve affiné huit semaines", note: "Pain d'épices d'Anvers.", image: "", imageAlt: "", size: "petit" as const },
  { act: "VII", name: "Grenade et chocolat", note: "Callebaut 70 %, glace au lait d'amande.", image: img(P.pomegranateSpoon, 900), imageAlt: "Graines de grenade versées d'une cuillère en argent sur du velours", size: "grand" as const },
];

export const volute: RestaurantSeed = {
  id: "demo-resto-volute",
  name: "Volute",
  domain: "volute.localhost",
  theme: "volute",
  motion: "deco",
  signature: "Salon",
  showcase: {
    style: "Baroque",
    city: "Anvers",
    concept: "Table de dégustation en sept tableaux",
    layers: ["accrochage de salon, cadres de tailles mêlées sur un axe centré", "cadres dorés sculptés, mur damassé, velours cramoisi", "Caslon display et texte, petites capitales, chiffres romains"],
    character: "La photo accrochée dans un cadre doré sculpté sur un mur damassé, le nom entre deux volutes ; puis le menu accroché comme une galerie du XVIIe, un tableau par plat avec son cartel.",
    heroImage: img(P.stillLifeFruit, 900),
  },
  pages: sitePages(
    "volute",
    {
      variant: "centered",
      brand: "Volute",
      links: [{ label: "La table", href: "/" }, { label: "Le menu", href: "/carte" }, { label: "La maison", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "velvet",
      brand: "Volute",
      address: ADDRESS,
      facts: [{ label: "Dîner", value: "mercredi – samedi, 19 h 30" }, { label: "Déjeuner", value: "dimanche, 12 h 30" }, { label: "Menu", value: "sept tableaux, 145 €" }, { label: "Couverts", value: "18" }],
      note: "Face à l'église Saint-Charles-Borromée. Les cloches sonnent à 19 h 30 ; nous aussi.",
      text: "© 2026 Volute",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Volute — table de dégustation baroque, Anvers",
        description: "Table de dégustation face à l'église Saint-Charles-Borromée à Anvers : sept tableaux, 18 couverts, un seul service à 19 h 30, menu 145 €.",
        sections: [
          ["ShowcaseHero", {
            layout: "gilt",
            badge: "Table de dégustation · Anvers",
            heading: "Volute",
            subheading: "Sept plats servis comme on accroche une galerie, face à l'église Saint-Charles-Borromée. Dix-huit couverts, un seul service à 19 h 30.",
            primaryLabel: "Réserver la table",
            primaryHref: "/contact",
            secondaryLabel: "Les sept tableaux",
            secondaryHref: "/carte",
            images: [{ url: img(P.stillLifeFruit, 1200), alt: "Nature morte : fruits, verre et drapé sur une table sombre" }],
            board: [
              { name: "I", price: "Huître de Zélande" },
              { name: "IV", price: "Turbot, sauce mousseline" },
              { name: "VII", price: "Grenade et chocolat" },
            ],
            tone: "default",
          }],
          ["Salon", {
            eyebrow: "Le menu",
            heading: "Sept tableaux",
            intro: "On les sert dans l'ordre de l'accrochage, de l'huître au chocolat. Comptez trois heures.",
            courses: COURSES,
            price: "145 € · accords 75 €",
            footnote: "Le menu change avec la marée de Zélande et la chasse ; le prix, non.",
            tone: "muted",
          }],
          ["Story", {
            eyebrow: "En cuisine",
            heading: "Joris peint avec un pinceau à pâtisserie.",
            body: "Joris Van Acker a cuisiné huit ans à Gand, puis deux à Lyon chez un traiteur de gibier. Il dresse chaque assiette comme une nature morte de Snyders : un fruit coupé, une pièce de gibier, du noir autour.\n\nLa salle a été le salon d'un marchand de soie en 1680. Les moulures sont d'origine, les lustres aussi.",
            signature: "Joris Van Acker",
            imageUrl: img(P.chandelierRoom, 1400),
            imageAlt: "Salle à manger sombre sous un lustre orné",
            imageSide: "left",
            tone: "default",
          }],
          ["ContactForm", {
            layout: "gilt",
            anchorId: "table",
            heading: "Réserver la table",
            intro: "Les réservations ouvrent le 1er du mois pour le mois suivant. Dites-nous la date et ce que vous ne mangez pas.",
            highlights: [
              { title: "Le 1er du mois", description: "ouverture des réservations du mois suivant." },
              { title: "Allergies", description: "à la réservation, pas à table." },
              { title: "La table entière", description: "18 personnes, le mardi." },
            ],
            showPhone: true,
            submitLabel: "Demander une table",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Le menu — Volute, Anvers",
        description: "Le menu de Volute à Anvers : sept tableaux à 145 €, accords mets-vins à 75 €, allergènes indiqués pour chaque plat.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "145 € · accords 75 €",
            heading: "Le menu en sept tableaux",
            intro: "Un seul menu pour toute la salle. Les allergies se signalent à la réservation, pas à table.",
            layout: "columns",
            items: [
              { section: "Le premier mur", name: "I · Huître de Zélande", description: "Pomme Jonagold, raifort, glace d'eau de mer", price: "", allergens: "mollusques", pairing: "", image: "" },
              { section: "Le premier mur", name: "II · Homard de l'Oosterschelde", description: "Beurre noisette, chou-rave, corail", price: "", allergens: "crustacés, lait", pairing: "", image: "" },
              { section: "Le premier mur", name: "III · Céleri en croûte de sel", description: "Truffe de Bourgogne, jaune confit", price: "", allergens: "céleri, œufs", pairing: "", image: "" },
              { section: "Le second mur", name: "IV · Turbot", description: "Sauce mousseline, salicorne", price: "", allergens: "poisson, œufs, lait", pairing: "", image: "" },
              { section: "Le second mur", name: "V · Pigeonneau de Bresse", description: "Grenade, betterave, jus au genièvre", price: "", allergens: "sulfites", pairing: "", image: "" },
              { section: "Le second mur", name: "VI · Herve affiné huit semaines", description: "Pain d'épices d'Anvers", price: "", allergens: "lait, gluten", pairing: "", image: "" },
              { section: "Le second mur", name: "VII · Grenade et chocolat", description: "Callebaut 70 %, glace au lait d'amande", price: "", allergens: "lait, fruits à coque (amandes), soja", pairing: "", image: "" },
            ],
            footnote: "Menu 145 €. Accords en sept verres 75 €, sans alcool 45 €.",
            tone: "default",
          }],
          ["Salon", {
            eyebrow: "Accrochage",
            heading: "Dans l'ordre",
            intro: "",
            courses: COURSES.slice(0, 4),
            price: "",
            footnote: "",
            tone: "muted",
          }],
          ["Features", {
            layout: "ruled",
            heading: "À table",
            items: [
              { title: "Un service", description: "Toute la salle commence à 19 h 30 ; les retardataires prennent le menu là où il en est." },
              { title: "Le pain", description: "Levain de seigle cuit l'après-midi, servi au troisième tableau." },
              { title: "Les accords", description: "Sept verres, dont un genièvre de Hasselt au cinquième." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La maison — Volute, Anvers",
        description: "Le salon d'un marchand de soie de 1680 sur le Hendrik Conscienceplein, devenu table de dégustation en 2025 : l'histoire de Volute à Anvers.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            eyebrow: "La maison",
            heading: "Un salon de 1680, face aux Jésuites",
            body: "L'église Saint-Charles-Borromée est achevée en 1621. Soixante ans plus tard, un marchand de soie fait bâtir en face une maison à volutes ; son salon du premier étage est devenu notre salle.\n\nNous avons gardé les moulures, le plafond peint et les deux lustres. Les chaises sont neuves : celles de 1680 n'acceptaient pas trois heures de dîner.",
            signature: "",
            imageUrl: img(P.baroqueNave, 1400),
            imageAlt: "Intérieur d'église baroque, tapis rouge et bancs de bois",
            imageSide: "right",
            tone: "default",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Les dates",
            items: [
              { title: "1621", description: "Fin du chantier de l'église Saint-Charles-Borromée." },
              { title: "1680", description: "La maison du marchand de soie est bâtie en face." },
              { title: "1914", description: "Le salon devient une étude de notaire." },
              { title: "2025", description: "Volute ouvre, dix-huit couverts." },
            ],
          }],
          ["Gallery", {
            frame: "mount",
            heading: "La salle et la cuisine",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.stillLifeCake, 1400), caption: "Le dessert, photographié comme un tableau" },
              { url: img(P.giltCarving, 900), caption: "Le cadre doré du salon, d'origine" },
              { url: img(P.lobsterIce, 900), caption: "Les homards de l'Oosterschelde, le mardi" },
              { url: img(P.antwerpSpire, 900), caption: "La tour de la cathédrale, à huit minutes à pied" },
              { url: img(P.pomegranateBlack, 900), caption: "Grenade pour le cinquième tableau" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Volute, Anvers",
        description: "Réserver une table chez Volute, Hendrik Conscienceplein 6 à Anvers : dîner du mercredi au samedi, déjeuner le dimanche, ouverture des réservations le 1er du mois.",
        sections: [
          ["ContactForm", {
            layout: "gilt",
            headingLevel: "h1",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Les réservations ouvrent le 1er du mois pour le mois suivant. Pour la table entière, écrivez-nous trois semaines avant.",
            highlights: [
              { title: "Dîner", description: "mercredi – samedi, 19 h 30." },
              { title: "Dimanche", description: "déjeuner à 12 h 30." },
              { title: "La table entière", description: "18 personnes, le mardi." },
            ],
            showPhone: true,
            submitLabel: "Demander une table",
            tone: "default",
          }],
          ["HoursAndAddress", {
            layout: "card",
            heading: "Hendrik Conscienceplein 6",
            note: "La place piétonne derrière la Meir. Sonnez à la porte verte ; la salle est au premier, sans ascenseur.",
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
