import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Gare d'Ottignies, quai 1\nAvenue des Combattants 2\n1340 Ottignies";
const MAP = osm("Avenue des Combattants 2, 1340 Ottignies-Louvain-la-Neuve");
const PHONE = "+32 10 41 77 02";
const EMAIL = "quai1@comptoir-du-rail.example";
const HOURS = [
  { days: "Lundi – Vendredi", time: "05:45 – 19:30" },
  { days: "Samedi", time: "07:00 – 14:00" },
  { days: "Dimanche", time: "Fermé" },
];

const POSTERS = [
  { word: "Croque", object: "Croque jambon-gouda", price: "6,50 €", ready: "3 min", train: "IC 7 h 42", image: img(P.croqueMadame, 600), imageAlt: "Croque-monsieur doré garni d'un œuf" },
  { word: "Café", object: "Double, lait d'Ottignies", price: "2,60 €", ready: "1 min", train: "tous les trains", image: img(P.latteCup, 600), imageAlt: "Tasse de café au lait vue de haut" },
  { word: "Baguette", object: "Jambon, beurre, cornichons", price: "5,80 €", ready: "prête", train: "L 6 h 58", image: img(P.baguetteHam, 600), imageAlt: "Sandwich baguette au jambon" },
  { word: "Soupe", object: "Potage du jour, 40 cl", price: "4,20 €", ready: "1 min", train: "après 11 h", image: img(P.vegSoup, 600), imageAlt: "Bol de soupe de légumes" },
];

export const rail: RestaurantSeed = {
  id: "demo-resto-rail",
  name: "Comptoir du Rail",
  domain: "comptoir-du-rail.localhost",
  theme: "rail",
  motion: "deco",
  signature: "Affiches",
  showcase: {
    style: "Plakatstil",
    city: "Ottignies",
    concept: "Comptoir de quai, prêt avant le train",
    layers: ["un mur d'affiches de quai, cadres égaux, un objet par affiche", "aplats vert chemin de fer, jaune affiche, rouge signal, filets noirs 3 px, 0 px", "Bungee en capitales de signalétique, Hanken Grotesk, horaires en mono"],
    character: "Un seul objet rond sur un aplat d'affiche, le nom en capitales énormes, une barre de départs dessous ; puis chaque produit en affiche de quai, avec le temps de préparation et le train pour lequel il est prêt.",
    heroImage: img(P.croqueMadame, 900),
  },
  pages: sitePages(
    "rail",
    {
      variant: "ribbon",
      brand: "Comptoir du Rail",
      tagline: "Quai 1 · ouvert dès 5 h 45 · prêt avant l'IC de 7 h 42",
      links: [{ label: "Le comptoir", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Le quai", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "platform",
      brand: "Comptoir du Rail",
      address: ADDRESS,
      facts: [{ label: "Quai", value: "1, sous l'horloge" }, { label: "Paiement", value: "sans contact ou espèces" }, { label: "Vélos", value: "parking couvert, 40 places" }, { label: "Gobelet", value: "consigné, 1 €" }],
      note: "On ne fait pas attendre un train. On fait attendre le croque, s'il le faut.",
      text: "© 2026 Comptoir du Rail",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Comptoir du Rail — comptoir de quai, gare d'Ottignies",
        description: "Comptoir sur le quai 1 de la gare d'Ottignies : café, croques, baguettes et soupe prêts avant votre train, dès 5 h 45 en semaine.",
        sections: [
          ["ShowcaseHero", {
            layout: "sachplakat",
            badge: "Gare d'Ottignies · quai 1",
            heading: "Comptoir du Rail",
            subheading: "Café en une minute, croque en trois. Commandez en descendant l'escalier, c'est prêt avant que le train entre en gare.",
            primaryLabel: "Commander à l'avance",
            primaryHref: "/contact",
            secondaryLabel: "La carte",
            secondaryHref: "/carte",
            images: [{ url: img(P.croqueMadame, 1000), alt: "Croque-monsieur doré garni d'un œuf" }],
            board: [
              { name: "IC 7 h 42", price: "croque prêt" },
              { name: "L 6 h 58", price: "baguette prête" },
              { name: "Café", price: "1 min" },
            ],
            tone: "default",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Au comptoir",
            items: [
              { title: "Commander en arrivant", description: "Dites votre train : on vous sert dans l'ordre des départs." },
              { title: "Le gobelet", description: "Consigné 1 €, rendu dans n'importe quel comptoir de la ligne." },
              { title: "Pas de table", description: "Une tablette le long de la vitre, debout, face aux voies." },
            ],
          }],
          ["Affiches", {
            tone: "muted",
            eyebrow: "Quai 1",
            heading: "Prêt avant le train",
            intro: "Une affiche par produit, comme sur le quai : ce que c'est, combien de temps, pour quel train.",
            posters: POSTERS,
            footnote: "Retard annoncé ? On garde votre commande au chaud jusqu'au train suivant.",
          }],
          ["Gallery", {
            tone: "default",
            frame: "hard",
            heading: "Vu du comptoir",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.platformCurve, 1200), caption: "Le quai à 7 h 40" },
              { url: img(P.trainWindow, 900), caption: "Direction Namur" },
            ],
            }],
          ["Menu", {
            tone: "muted",
            eyebrow: "La veille, avant 19 h",
            heading: "À réserver pour demain",
            intro: "Pour le premier train, commandez la veille : c'est emballé et posé sous votre prénom à 5 h 45.",
            layout: "columns",
            items: [
              { section: "Premier train", name: "Croque jambon-gouda", description: "Prêt à 5 h 45, emballé", price: "6,50 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Premier train", name: "Baguette du quai", description: "Jambon, beurre, cornichons", price: "5,80 €", allergens: "gluten, lait, moutarde", pairing: "", image: "" },
              { section: "Pour le bureau", name: "Plateau de six croissants", description: "Du fournil de la rue des Deux Ponts", price: "12 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
              { section: "Pour le bureau", name: "Thermos de café", description: "Un litre, gobelets compris", price: "11 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Comptoir du Rail, Ottignies",
        description: "La carte du Comptoir du Rail, quai 1 de la gare d'Ottignies : cafés, croques, baguettes, soupe, avec les temps de préparation et les allergènes.",
        sections: [
          ["Menu", {
            tone: "default",
            headingLevel: "h1",
            eyebrow: "Quai 1, dès 5 h 45",
            heading: "La carte",
            intro: "Chaque ligne indique le temps de préparation. Rien ne dépasse quatre minutes.",
            layout: "columns",
            items: [
              { section: "Cafés · 1 min", name: "Expresso", description: "Torréfié à Wavre", price: "2 €", allergens: "", pairing: "", image: "" },
              { section: "Cafés · 1 min", name: "Café double au lait", description: "Lait de chez Bernard, à Céroux", price: "2,60 €", allergens: "lait", pairing: "", image: "" },
              { section: "Cafés · 1 min", name: "Chocolat chaud", description: "", price: "2,80 €", allergens: "lait", pairing: "", image: "" },
              { section: "Chaud · 3 min", name: "Croque jambon-gouda", description: "Pain de mie du fournil", price: "6,50 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Chaud · 3 min", name: "Croque végétarien", description: "Tomate, chèvre, thym", price: "6,50 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Chaud · 3 min", name: "Soupe du jour", description: "40 cl, après 11 h", price: "4,20 €", allergens: "céleri", pairing: "", image: "" },
              { section: "Prêt · 0 min", name: "Baguette du quai", description: "Jambon, beurre, cornichons", price: "5,80 €", allergens: "gluten, lait, moutarde", pairing: "", image: "" },
              { section: "Prêt · 0 min", name: "Croissant", description: "", price: "1,60 €", allergens: "gluten, lait, œufs", pairing: "", image: "" },
            ],
            footnote: "Le croque du soir, après 17 h, vient avec une soupe pour 9 €.",
          }],
          ["Affiches", {
            tone: "muted",
            eyebrow: "Sur le mur",
            heading: "Les affiches du quai",
            intro: "",
            posters: POSTERS.slice(0, 2),
            footnote: "",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Le quai 1",
            items: [
              { title: "1855", description: "La gare d'Ottignies ouvre sur la ligne Bruxelles – Namur." },
              { title: "2004", description: "Le buffet du quai ferme." },
              { title: "2023", description: "Kevin rouvre le comptoir, debout face aux voies." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le quai — Comptoir du Rail, Ottignies",
        description: "Le Comptoir du Rail a rouvert en 2023 l'ancien buffet du quai 1 de la gare d'Ottignies, avec un comptoir debout face aux voies.",
        sections: [
          ["Story", {
            tone: "default",
            headingLevel: "h1",
            layout: "overlap",
            eyebrow: "Depuis 2023",
            heading: "L'ancien buffet du quai 1",
            body: "Le buffet de la gare a servi des bières et des pistolets jusqu'en 2004. Pendant dix-neuf ans, la vitrine est restée fermée.\n\nKevin Dumont, contrôleur pendant douze ans sur la ligne 161, l'a rouvert en 2023. Il connaît les horaires par cœur et les retards à la minute.",
            signature: "",
            imageUrl: img(P.stationHall, 1600),
            imageAlt: "Hall de gare sous une grande verrière",
            imageSide: "left",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Comptoir du Rail, Ottignies",
        description: "Commander à l'avance au Comptoir du Rail, quai 1 de la gare d'Ottignies : premier train, plateaux de bureau, horaires.",
        sections: [
          ["HoursAndAddress", {
            tone: "default",
            headingLevel: "h1",
            layout: "board",
            heading: "Quai 1, sous l'horloge",
            note: "En descendant l'escalier du passage souterrain, à droite. Le comptoir vert sous l'horloge.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "billet",
            anchorId: "commander",
            heading: "Commander à l'avance",
            intro: "Dites-nous le train et le prénom : la commande est emballée et posée sous l'horloge.",
            highlights: [
              { title: "Premier train", description: "la veille avant 19 h." },
              { title: "Plateau de bureau", description: "6 à 30 personnes, 48 h avant." },
              { title: "Le samedi", description: "commandes jusqu'à 12 h la veille." },
            ],
            showPhone: true,
            submitLabel: "Valider le billet",
          }],
        ],
      },
    ],
  ),
};
