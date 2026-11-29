import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Place des Brabançons 6\n1348 Louvain-la-Neuve";
const MAP = osm("Place des Brabançons 6, 1348 Louvain-la-Neuve");
const PHONE = "+32 10 45 62 18";
const EMAIL = "fenetre@gua.example";
const HOURS = [
  { days: "Mardi – Mercredi", time: "18:00 – 00:00" },
  { days: "Jeudi – Samedi", time: "18:00 – 02:00" },
  { days: "Dimanche – Lundi", time: "Fermé" },
];

const PAGES = [
  { title: "Gua bao au porc", body: "Poitrine braisée cinq heures, cacahuète pilée, coriandre, chou mariné.", price: "6 €", image: img(P.guaBaoBoard, 800), imageAlt: "Deux gua bao garnis sur une planche" },
  { title: "Gua bao au poulet frit", body: "Haut de cuisse mariné, croûte de patate douce, mayo au piment.", price: "6,50 €", image: img(P.guaBaoHand, 800), imageAlt: "Une main tient un bao garni" },
  { title: "Gua bao tofu", body: "Tofu laqué au sucre brun, concombre, sésame. Végétalien.", price: "5,50 €", image: "", imageAlt: "" },
  { title: "Poulet frit de Taipei", body: "En lamelles, poivre de Sichuan, basilic thaï frit.", price: "8 €", image: img(P.friedChicken, 800), imageAlt: "Morceaux de poulet frit sur une grille" },
  { title: "Thé au lait, perles", body: "Thé noir d'Assam, lait entier, perles de tapioca au sucre brun.", price: "5 €", image: img(P.bubbleTea, 800), imageAlt: "Main tenant un thé au lait avec perles de tapioca" },
  { title: "Mantou au lait concentré", body: "Le petit pain vapeur, frit, trempé dans le lait concentré. Pour finir.", price: "3,50 €", image: "", imageAlt: "" },
];

export const gua: RestaurantSeed = {
  id: "demo-resto-gua",
  name: "Gua",
  domain: "gua.localhost",
  theme: "gua",
  motion: "warm",
  signature: "Zine",
  showcase: {
    style: "Risograph",
    city: "Louvain-la-Neuve",
    concept: "Comptoir de gua bao, ouvert tard",
    layers: ["fanzine agrafé : pages en rangée horizontale, une par plat", "papier riso, deux encres décalées, photos en une encre, tampons", "Rubik Mono One, Rubik, folios en mono"],
    character: "La photo imprimée en une encre rose avec sa copie bleue décalée, le nom surimprimé ; puis la carte comme un fanzine agrafé, un bao par page.",
    heroImage: img(P.guaBaoHand, 900),
  },
  pages: sitePages(
    "gua",
    {
      variant: "ribbon",
      brand: "Gua",
      tagline: "Jeu – sam jusqu'à 2 h · la fenêtre de la place des Brabançons",
      links: [{ label: "La fenêtre", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Le zine", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "overprint",
      brand: "Gua",
      address: ADDRESS,
      facts: [{ label: "Bao", value: "5,50 – 6,50 €" }, { label: "Le zine", value: "un numéro par trimestre, gratuit" }, { label: "Paiement", value: "carte et sans contact" }, { label: "Bus", value: "arrêt Place de l'Université" }],
      note: "Le zine est imprimé à la main, deux encres, au sous-sol. Les pages ratées servent de sets de table.",
      text: "© 2026 Gua",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Gua — gua bao jusqu'à 2 h, Louvain-la-Neuve",
        description: "Comptoir de gua bao taïwanais place des Brabançons à Louvain-la-Neuve : bao, poulet frit de Taipei et thé aux perles, servis à la fenêtre jusqu'à 2 h.",
        sections: [
          ["ShowcaseHero", {
            layout: "riso",
            badge: "Louvain-la-Neuve · jusqu'à 2 h",
            heading: "Gua",
            subheading: "Des gua bao taïwanais servis à la fenêtre, de 18 h à 2 h du matin. Commandez, on crie votre numéro, deux minutes plus tard.",
            primaryLabel: "Feuilleter le zine",
            primaryHref: "/carte",
            secondaryLabel: "Commander un plateau",
            secondaryHref: "/contact",
            images: [{ url: img(P.guaBaoHand, 1000), alt: "Une main tient un gua bao garni" }],
            board: [
              { name: "Porc", price: "6 €" },
              { name: "Poulet frit", price: "6,50 €" },
              { name: "Tofu", price: "5,50 €" },
            ],
            tone: "default",
          }],
          ["Features", {
            layout: "numbered",
            heading: "À la fenêtre",
            items: [
              { title: "Commander", description: "Au comptoir ou sur l'ardoise, on vous donne un numéro." },
              { title: "Attendre", description: "Deux minutes pour un bao, quatre pour le poulet frit." },
              { title: "Manger", description: "Sur les marches de la place, ou les cinq tabourets du fond." },
            ],
          }],
          ["Zine", {
            tone: "muted",
            eyebrow: "N° 14 · automne",
            heading: "La carte en zine",
            intro: "Six pages, six plats. Faites défiler.",
            pages: PAGES,
            footnote: "Tous nos bao sont vapeur, pâte levée la veille.",
          }],
          ["ContactForm", {
            tone: "default",
            layout: "riso",
            anchorId: "plateau",
            heading: "Un plateau pour la fête",
            intro: "Pour un kot, un cercle ou un anniversaire : 20 bao assortis, prêts à l'heure que vous choisissez.",
            highlights: [
              { title: "20 bao", description: "110 €, 48 h à l'avance." },
              { title: "40 bao", description: "210 €, une semaine à l'avance." },
            ],
            showPhone: true,
            submitLabel: "Commander le plateau",
            }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Gua, Louvain-la-Neuve",
        description: "Gua bao, poulet frit de Taipei, thés aux perles et desserts chez Gua à Louvain-la-Neuve : prix et allergènes.",
        sections: [
          ["Menu", {
            tone: "muted",
            headingLevel: "h1",
            eyebrow: "De 18 h à 2 h",
            heading: "La carte",
            intro: "Tout est servi en boîte de carton, à emporter ou à manger sur la place.",
            layout: "cards",
            items: [
              { section: "Bao", name: "Porc braisé", description: "Cacahuète, coriandre, chou mariné", price: "6 €", allergens: "gluten, arachides, soja", pairing: "", image: img(P.guaBaoBoard, 800) },
              { section: "Bao", name: "Poulet frit", description: "Mayo au piment", price: "6,50 €", allergens: "gluten, œufs, soja", pairing: "", image: img(P.guaBaoHand, 800) },
              { section: "Bao", name: "Tofu laqué", description: "Concombre, sésame, végétalien", price: "5,50 €", allergens: "gluten, soja, sésame", pairing: "", image: img(P.steamerBuns, 800) },
              { section: "À côté", name: "Poulet frit de Taipei", description: "Poivre de Sichuan, basilic frit", price: "8 €", allergens: "gluten, soja", pairing: "", image: img(P.friedChicken, 800) },
              { section: "Boire", name: "Thé au lait, perles", description: "Assam, sucre brun", price: "5 €", allergens: "lait", pairing: "", image: img(P.bubbleTea, 800) },
              { section: "Boire", name: "Thé vert au jasmin, glacé", description: "Sans sucre", price: "3,50 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Les cinq tabourets du fond sont pour ceux qui commandent un plat chaud.",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Allergènes",
            items: [
              { title: "Arachides", description: "Le bao au porc en contient ; dites-le, on fait sans." },
              { title: "Friture", description: "Une seule huile, pour le poulet et le tofu." },
              { title: "Gluten", description: "La pâte à bao est au blé : pas de version sans gluten." },
            ],
          }],
          ["Zine", {
            tone: "muted",
            eyebrow: "N° 13 · été",
            heading: "Le numéro précédent",
            intro: "",
            pages: [
              { title: "Bao aux crevettes", body: "Tempura, mangue verte. Revient en juin.", price: "7 €", image: "", imageAlt: "" },
              { title: "Thé à la pastèque", body: "Glacé, perles de coco.", price: "5 €", image: "", imageAlt: "" },
            ],
            footnote: "",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le zine — Gua, Louvain-la-Neuve",
        description: "Wen-Hui et Arno impriment un zine en risographie à chaque changement de carte : l'histoire de Gua à Louvain-la-Neuve.",
        sections: [
          ["Gallery", {
            tone: "muted",
            headingLevel: "h1",
            frame: "torn",
            heading: "Taichung, la nuit",
            intro: "",
            layout: "masonry",
            images: [
              { url: img(P.nightTables, 900), caption: "Les tables du marché de Wen-Hui" },
              { url: img(P.steamerBuns, 900), caption: "Les paniers vapeur, en bambou" },
              { url: img(P.bunsColander, 900), caption: "La pâte, levée la veille" },
            ],
          }],
          ["Story", {
            tone: "default",
            layout: "split",
            eyebrow: "Depuis 2023",
            heading: "Une fenêtre, une imprimante",
            body: "Wen-Hui a grandi au-dessus d'un marché de nuit à Taichung. Arno, son associé, a fait les Beaux-Arts à La Cambre et récupéré une imprimante riso de l'école.\n\nLa fenêtre ouvre en 2023. Chaque trimestre, la carte change et un zine sort : deux encres, rose et bleu, tiré à 400 exemplaires.",
            signature: "",
            imageUrl: img(P.nightMarket, 1400),
            imageAlt: "Marché de nuit avec lanternes et enseignes lumineuses",
            imageSide: "right",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Gua, Louvain-la-Neuve",
        description: "Commander un plateau de gua bao pour une fête, ou trouver la fenêtre de Gua place des Brabançons à Louvain-la-Neuve.",
        sections: [
          ["ContactForm", {
            tone: "muted",
            headingLevel: "h1",
            layout: "riso",
            anchorId: "commander",
            heading: "Commander",
            intro: "La fenêtre ne prend pas de réservations. Les plateaux, si.",
            highlights: [
              { title: "Plateau de 20", description: "110 €, 48 h à l'avance." },
              { title: "Plateau de 40", description: "210 €, une semaine à l'avance." },
              { title: "Le zine", description: "Abonnement gratuit, envoyé par la poste." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
          }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "board",
            heading: "Place des Brabançons 6",
            note: "La fenêtre jaune sous les arcades, à droite de la librairie. Quand la file dépasse la colonne, comptez dix minutes.",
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
