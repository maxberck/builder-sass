import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue de l'Église 6\n6980 La Roche-en-Ardenne";
const MAP = osm("Rue de l'Église 6, 6980 La Roche-en-Ardenne");
const PHONE = "+32 84 41 26 70";
const EMAIL = "traite@laiterie-des-ardennes.example";
const HOURS = [
  { days: "Mercredi – Dimanche", time: "09:00 – 18:00" },
  { days: "Juillet – août", time: "tous les jours, 09:00 – 19:00" },
  { days: "Lundi – Mardi", time: "Fermé (hors été)" },
];

const PRODUCTS = [
  { name: "Maquée", farm: "Ferme du Bati, Samrée", breed: "Pie rouge", milking: "Traite de 6 h, caillée le jour même", price: "4,20 € le pot", note: "" },
  { name: "Riz au lait", farm: "Ferme du Bati", breed: "Pie rouge", milking: "Lait entier de la veille", price: "3,80 € le bol", note: "Cuit deux heures, vanille et cassonade." },
  { name: "Beurre de baratte", farm: "Ferme de Warempage", breed: "Jersiaise", milking: "Crème de trois traites", price: "5,60 € les 250 g", note: "Baratté le jeudi." },
  { name: "Glace au lait cru", farm: "Ferme de Warempage", breed: "Jersiaise", milking: "Traite du soir", price: "2,90 € la boule", note: "" },
  { name: "Yaourt à la myrtille", farm: "Ferme d'Ortho", breed: "Holstein", milking: "Traite de 6 h", price: "2,40 € le pot", note: "Myrtilles des Hautes Fagnes, en août." },
  { name: "Crème double", farm: "Ferme d'Ortho", breed: "Holstein", milking: "Écrémée à midi", price: "4,50 € le pot", note: "" },
];

export const laiterie: RestaurantSeed = {
  id: "demo-resto-laiterie",
  name: "Laiterie des Ardennes",
  domain: "laiterie-des-ardennes.localhost",
  theme: "laiterie",
  motion: "warm",
  signature: "Pastorale",
  showcase: {
    style: "Toile de Jouy",
    city: "La Roche-en-Ardenne",
    concept: "Comptoir laitier, trois fermes, riz au lait et glaces",
    layers: ["vignettes ovales en quinconce sur un motif répété, axe centré", "toile écrue, gravures à une encre garance, double filet, rayon 8 px", "Della Respira, Questrial, légendes en italique"],
    character: "La photo dans un médaillon ovale entre deux scènes gravées, sur un fond de toile répétée ; puis chaque produit en vignette pastorale, avec sa ferme, sa race et l'heure de la traite.",
    heroImage: img(P.cowsPasture, 900),
  },
  pages: sitePages(
    "laiterie",
    {
      variant: "centered",
      brand: "Laiterie des Ardennes",
      links: [{ label: "La laiterie", href: "/" }, { label: "Le comptoir", href: "/carte" }, { label: "Les fermes", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "toile",
      brand: "Laiterie des Ardennes",
      address: ADDRESS,
      facts: [{ label: "Fermes", value: "Samrée, Warempage, Ortho" }, { label: "Lait", value: "collecté chaque matin" }, { label: "Terrasse", value: "16 places, sur l'Ourthe" }, { label: "Parking", value: "place du Bronze, 2 min" }],
      note: "Trois fermes à moins de douze kilomètres, une seule camionnette, une tournée à 7 h.",
      text: "© 2026 Laiterie des Ardennes",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Laiterie des Ardennes — comptoir laitier, La Roche-en-Ardenne",
        description: "Comptoir laitier à La Roche-en-Ardenne : maquée, riz au lait, beurre de baratte et glaces au lait cru de trois fermes voisines, sur place ou à emporter.",
        sections: [
          ["ShowcaseHero", {
            layout: "toile",
            badge: "La Roche-en-Ardenne · sur l'Ourthe",
            heading: "Laiterie des Ardennes",
            subheading: "Le lait de trois fermes à moins de douze kilomètres, collecté à 7 h. À 10 h, la maquée est caillée et le riz au lait cuit.",
            primaryLabel: "Ce qu'il y a ce matin",
            primaryHref: "/carte",
            secondaryLabel: "Commander un gâteau",
            secondaryHref: "/contact",
            images: [{ url: img(P.cowsPasture, 1200), alt: "Vaches dans un pré vert sous un ciel clair" }],
            board: [
              { name: "Collecte", price: "7 h" },
              { name: "Maquée prête", price: "10 h" },
              { name: "Glaces", price: "dès 11 h" },
            ],
            tone: "default",
          }],
          ["Pastorale", {
            eyebrow: "De la traite au comptoir",
            heading: "Trois fermes, une laiterie",
            intro: "Chaque produit porte le nom de la ferme, de la race et de la traite d'où vient son lait.",
            products: PRODUCTS,
            footnote: "La Jersiaise donne un lait plus gras : c'est elle qui fait le beurre et la glace.",
            tone: "muted",
          }],
          ["Story", {
            layout: "split",
            eyebrow: "La tournée de 7 h",
            heading: "Marie-Claire fait la route",
            body: "Chaque matin, Marie-Claire Lambert passe à Samrée, Warempage puis Ortho avec une camionnette réfrigérée de 600 litres. À 8 h, le lait est dans les cuves.\n\nElle a été fermière à Ortho pendant vingt ans. Elle connaît chaque troupeau, et chaque chien de cour.",
            signature: "Marie-Claire Lambert",
            imageUrl: img(P.milkBottlesRow, 1400),
            imageAlt: "Rangée de bouteilles de lait en verre",
            imageSide: "right",
            tone: "default",
          }],
          ["Menu", {
            eyebrow: "À emporter",
            heading: "Le panier de la laiterie",
            intro: "Tout se garde quatre jours au frais. Les pots en verre se rapportent : 50 centimes rendus.",
            layout: "cards",
            items: [
              { section: "Panier", name: "Maquée", description: "Pot de 500 g", price: "4,20 €", allergens: "lait", pairing: "", image: img(P.yogurtBerries, 800) },
              { section: "Panier", name: "Beurre de baratte", description: "250 g, demi-sel ou doux", price: "5,60 €", allergens: "lait", pairing: "", image: img(P.butterDish, 800) },
              { section: "Panier", name: "Lait entier", description: "Bouteille d'un litre, consignée", price: "1,90 €", allergens: "lait", pairing: "", image: img(P.milkBottle, 800) },
            ],
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Le comptoir — Laiterie des Ardennes, La Roche-en-Ardenne",
        description: "Le comptoir de la Laiterie des Ardennes : desserts lactés, glaces au lait cru, tartines et boissons, avec les prix et les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Sur place ou à emporter",
            heading: "Le comptoir",
            intro: "Ce qui est écrit à la craie le matin. Le riz au lait part souvent avant 15 h.",
            layout: "list",
            items: [
              { section: "Desserts", name: "Riz au lait", description: "Vanille, cassonade", price: "3,80 €", allergens: "lait", pairing: "", image: "" },
              { section: "Desserts", name: "Tarte au maton", description: "La part", price: "3,50 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Desserts", name: "Yaourt à la myrtille", description: "En août et septembre", price: "2,40 €", allergens: "lait", pairing: "", image: "" },
              { section: "Glaces au lait cru", name: "Vanille", description: "La boule", price: "2,90 €", allergens: "lait, œufs", pairing: "", image: "" },
              { section: "Glaces au lait cru", name: "Lait ribot et miel", description: "La boule", price: "2,90 €", allergens: "lait", pairing: "", image: "" },
              { section: "Glaces au lait cru", name: "Cornet deux boules", description: "Cornet gaufré", price: "5,40 €", allergens: "lait, œufs, gluten", pairing: "", image: "" },
              { section: "Salé", name: "Tartine de maquée", description: "Pain de campagne, radis, ciboulette", price: "6,50 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Boire", name: "Lait ribot", description: "Le verre, bien froid", price: "2 €", allergens: "lait", pairing: "", image: "" },
            ],
            footnote: "Tous nos produits contiennent du lait. Pas de lait cru pour les femmes enceintes : demandez la version pasteurisée.",
            tone: "default",
          }],
          ["Pastorale", {
            eyebrow: "D'où vient le lait",
            heading: "Trois traites",
            intro: "",
            products: PRODUCTS.slice(0, 3),
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Les fermes — Laiterie des Ardennes, La Roche-en-Ardenne",
        description: "La Laiterie des Ardennes rassemble depuis 2021 le lait de trois fermes de Samrée, Warempage et Ortho, dans l'ancienne crèmerie de La Roche.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "overlap",
            eyebrow: "Depuis 2021",
            heading: "L'ancienne crèmerie",
            body: "La crèmerie de la rue de l'Église a fermé en 1987. Les trois fermes l'ont rachetée ensemble en 2021 pour vendre leur lait à la tasse plutôt qu'à la coopérative.\n\nLa salle donne sur l'Ourthe. Les jours de marché, le jeudi, la file descend jusqu'au pont.",
            signature: "",
            imageUrl: img(P.herdFar, 1600),
            imageAlt: "Troupeau de vaches pie noire au loin dans une prairie",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "lead",
            heading: "Les trois fermes",
            items: [
              { title: "Ferme du Bati, Samrée", description: "Quarante Pie rouge, à 560 mètres d'altitude. La maquée et le riz au lait." },
              { title: "Ferme de Warempage", description: "Douze Jersiaises : le beurre et la glace." },
              { title: "Ferme d'Ortho", description: "Trente Holstein : le yaourt et la crème." },
            ],
          }],
          ["Gallery", {
            frame: "mount",
            heading: "Au pré",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.cowResting, 900), caption: "Une Pie rouge du Bati" },
              { url: img(P.ardennesWood, 900), caption: "Le bois au-dessus de Warempage" },
              { url: img(P.ricePudding, 900), caption: "Le riz au lait, 10 h" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Laiterie des Ardennes, La Roche-en-Ardenne",
        description: "Commander une tarte au maton, un gâteau glacé ou du beurre en quantité à la Laiterie des Ardennes, rue de l'Église 6 à La Roche-en-Ardenne.",
        sections: [
          ["ContactForm", {
            layout: "toile",
            headingLevel: "h1",
            anchorId: "commander",
            heading: "Commander",
            intro: "Les gâteaux glacés et les grandes tartes se commandent trois jours avant. On répond le matin, après la tournée.",
            highlights: [
              { title: "Gâteau glacé", description: "6 à 12 parts, trois jours avant." },
              { title: "Tarte au maton", description: "la grande, 24 h avant." },
              { title: "Beurre en kilo", description: "pour les restaurants, le jeudi." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la commande",
            tone: "muted",
          }],
          ["HoursAndAddress", {
            layout: "ruled",
            heading: "Rue de l'Église 6",
            note: "Deux minutes à pied de la place du Bronze. La façade blanche avec la cloche à lait au-dessus de la porte.",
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
