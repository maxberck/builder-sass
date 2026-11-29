import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Chaussée de Wavre 412\n1040 Etterbeek";
const MAP = osm("Chaussée de Wavre 412, 1040 Etterbeek");
const PHONE = "+32 2 640 19 52";
const EMAIL = "bom-dia@andorinha.example";
const HOURS = [
  { days: "Mardi – Samedi", time: "07:00 – 18:30" },
  { days: "Dimanche", time: "07:30 – 13:00" },
  { days: "Lundi", time: "Fermé" },
];

const TILES = [
  { name: "Pastel de nata", note: "Pâte feuilletée, crème cuite à 300 °C", price: "1,80 €", out: "7 h · 10 h · 15 h", status: "" },
  { name: "Pão de Deus", note: "Brioche, coco râpé", price: "2,20 €", out: "7 h 30", status: "" },
  { name: "Bola de Berlim", note: "Beignet, crème aux œufs", price: "2,40 €", out: "11 h", status: "Épuisé" },
  { name: "Queijada de Sintra", note: "Fromage frais, cannelle", price: "2 €", out: "9 h", status: "" },
  { name: "Travesseiro", note: "Feuilleté roulé, amande", price: "2,60 €", out: "10 h", status: "" },
  { name: "Broa de milho", note: "Pain de maïs, la miche", price: "4,50 €", out: "8 h", status: "" },
  { name: "Bolo de arroz", note: "Muffin à la farine de riz", price: "1,90 €", out: "7 h", status: "" },
  { name: "Tosta mista", note: "Jambon, fromage, pain de forme", price: "4,80 €", out: "toute la journée", status: "" },
];

export const andorinha: RestaurantSeed = {
  id: "demo-resto-andorinha",
  name: "Andorinha",
  domain: "andorinha.localhost",
  theme: "andorinha",
  motion: "calm",
  signature: "Azulejos",
  showcase: {
    style: "Azulejo",
    city: "Etterbeek, Bruxelles",
    concept: "Pastelaria portugaise",
    layers: ["panneau de carreaux : vitrine posée carreau contre carreau", "faïence blanche, cobalt, quarts de cercle aux joints, bordure à motifs", "Abril Fatface, Mulish, heures de fournée en mono"],
    character: "La vitrine encadrée d'une bordure de carreaux cobalt, les fournées du jour en règle pointillée ; puis le comptoir comme un panneau d'azulejos, un pastel peint par carreau.",
    heroImage: img(P.natas, 900),
  },
  pages: sitePages(
    "andorinha",
    {
      variant: "minimal",
      brand: "Andorinha",
      links: [{ label: "A pastelaria", href: "/" }, { label: "La carte", href: "/carte" }, { label: "La famille", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "azulejo",
      brand: "Andorinha",
      address: ADDRESS,
      facts: [{ label: "Natas", value: "600 par jour" }, { label: "Café", value: "bica, 1,40 €" }, { label: "Sur place", value: "12 tabourets au comptoir" }, { label: "Tram 81", value: "arrêt Saint-Antoine" }],
      note: "On dit bom dia en entrant. Ça ne coûte rien et ça accélère tout.",
      text: "© 2026 Andorinha",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Andorinha — pastelaria portugaise, Etterbeek",
        description: "Pastelaria portugaise chaussée de Wavre à Etterbeek : pastéis de nata trois fois par jour, pão de Deus, bolas, broa et bica au comptoir.",
        sections: [
          ["ShowcaseHero", {
            layout: "tilework",
            badge: "Pastelaria · Etterbeek",
            heading: "Andorinha",
            subheading: "Six cents pastéis de nata par jour, en trois fournées, et une bica à 1,40 € pour les manger debout au comptoir.",
            primaryLabel: "Voir le comptoir",
            primaryHref: "/carte",
            secondaryLabel: "Commander une boîte",
            secondaryHref: "/contact",
            images: [{ url: img(P.natas, 1000), alt: "Pastéis de nata dorés sur une nappe brodée" }],
            boardTitle: "Sai do forno",
            board: [
              { name: "Natas", price: "7 h · 10 h · 15 h" },
              { name: "Pão de Deus", price: "7 h 30" },
              { name: "Bolas de Berlim", price: "11 h" },
            ],
            tone: "default",
          }],
          ["Gallery", {
            tone: "default",
            frame: "mount",
            heading: "Au comptoir",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.natasTray, 900), caption: "La fournée de 15 h" },
              { url: img(P.pastelariaCase, 900), caption: "La vitrine, à 7 h" },
              { url: img(P.bakeryShelvesPt, 900), caption: "Les broas, rangées par cuisson" },
            ],
          }],
          ["Azulejos", {
            tone: "muted",
            eyebrow: "Aujourd'hui",
            heading: "Le panneau",
            intro: "Un carreau par pâtisserie, avec l'heure où elle sort du four. Quand un carreau est barré, c'est fini pour aujourd'hui.",
            tiles: TILES,
            footnote: "Boîte de six natas : 10 €.",
          }],
          ["Features", {
            layout: "chronology",
            heading: "La journée du four",
            items: [
              { title: "5 h", description: "La pâte, roulée à la main, et la crème." },
              { title: "7 h", description: "Première fournée de natas, et les bolos de arroz." },
              { title: "11 h", description: "Les bolas de Berlim, souvent parties à midi." },
              { title: "15 h", description: "Dernière fournée de natas, pour le goûter." },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Andorinha, Etterbeek",
        description: "Pâtisseries portugaises, pains, tostas et cafés d'Andorinha à Etterbeek : prix et allergènes.",
        sections: [
          ["Menu", {
            tone: "default",
            headingLevel: "h1",
            eyebrow: "Du mardi au dimanche",
            heading: "La carte",
            intro: "Tout est fait ici, sauf le café, torréfié à Porto par la famille de Ricardo.",
            layout: "columns",
            items: [
              { section: "Pastelaria", name: "Pastel de nata", description: "Crème aux œufs, feuilletage", price: "1,80 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Pastelaria", name: "Pão de Deus", description: "Brioche au coco", price: "2,20 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Pastelaria", name: "Bola de Berlim", description: "Beignet, crème pâtissière", price: "2,40 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Pastelaria", name: "Queijada de Sintra", description: "Fromage frais, cannelle", price: "2 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Pains et tostas", name: "Broa de milho", description: "Pain de maïs, la miche", price: "4,50 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Pains et tostas", name: "Tosta mista", description: "Jambon, fromage", price: "4,80 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Cafés", name: "Bica", description: "Expresso serré", price: "1,40 €", allergens: "", pairing: "", image: "" },
              { section: "Cafés", name: "Galão", description: "Café au lait, en verre", price: "2,40 €", allergens: "lait", pairing: "", image: "" },
            ],
            footnote: "Boîte de six natas 10 €, de douze 19 €.",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La famille — Andorinha, Etterbeek",
        description: "Fernanda et Ricardo Lopes ont ouvert Andorinha en 2009 chaussée de Wavre : l'histoire de la pastelaria et de ses carreaux.",
        sections: [
          ["Story", {
            tone: "muted",
            headingLevel: "h1",
            layout: "overlap",
            eyebrow: "Depuis 2009",
            heading: "Une hirondelle chaussée de Wavre",
            body: "Andorinha veut dire hirondelle : celles de faïence qu'on accroche aux façades de Lisbonne. Fernanda et Ricardo ont posé eux-mêmes les 1 200 carreaux du comptoir, rapportés en voiture de Porto en trois voyages.",
            signature: "Fernanda et Ricardo Lopes",
            imageUrl: img(P.azulejoWindow, 1600),
            imageAlt: "Façade couverte de carreaux bleus et jaunes autour d'une fenêtre",
            imageSide: "left",
          }],
          ["Features", {
            layout: "lead",
            heading: "Les carreaux",
            items: [
              { title: "1 200 carreaux, posés à la main", description: "Fabriqués à Porto, peints au cobalt, comme ceux des façades de la Ribeira." },
              { title: "Le panneau du fond", description: "Une hirondelle, peinte par la sœur de Ricardo." },
              { title: "Les fêlés", description: "Remplacés au retour de chaque été." },
            ],
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "La recette",
            heading: "La crème de Fernanda",
            body: "Fernanda Lopes a appris les natas à Belém, à dix-neuf ans, dans une pâtisserie de la rue de Belém. Elle a gardé la règle du four : 300 °C, douze minutes, pas une de plus.\n\nLa pâte se roule à la main chaque matin à 5 h. La crème cuit dans la cuisine du fond, dans la casserole de cuivre qu'elle a ramenée de Lisbonne en 1998.",
            signature: "Fernanda",
            imageUrl: img(P.nataClose, 1400),
            imageAlt: "Gros plan d'une crème de nata dans sa pâte feuilletée",
            imageSide: "left",
          }],
          ["Gallery", {
            tone: "default",
            frame: "hairline",
            heading: "Les façades",
            intro: "",
            layout: "masonry",
            images: [
              { url: img(P.azulejoGreen, 900), caption: "Le motif du comptoir, en vert à Porto" },
              { url: img(P.azulejoDoor, 900), caption: "Une porte de l'Alfama" },
              { url: img(P.natas, 900), caption: "Le premier plateau, en 2009" },
            ],
            }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Andorinha, Etterbeek",
        description: "Commander des boîtes de pastéis de nata ou un plateau pour un événement chez Andorinha, chaussée de Wavre 412 à Etterbeek.",
        sections: [
          ["ContactForm", {
            tone: "muted",
            headingLevel: "h1",
            layout: "tile",
            anchorId: "commander",
            heading: "Commander",
            intro: "Au-delà de deux boîtes, prévenez-nous : la fournée de 7 h n'est pas extensible.",
            highlights: [
              { title: "Boîtes", description: "6 ou 12 natas, la veille avant 16 h." },
              { title: "Plateau", description: "48 pièces assorties, 48 h à l'avance." },
              { title: "Broa", description: "5 miches et plus, la veille." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la commande",
          }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "card",
            heading: "Chaussée de Wavre 412",
            note: "Tram 81, arrêt Saint-Antoine, à deux minutes. Garez le vélo contre la vitrine, on le surveille.",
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
