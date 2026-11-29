import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Volkstraat 52\n2000 Anvers";
const MAP = osm("Volkstraat 52, 2000 Antwerpen");
const PHONE = "+32 3 290 61 47";
const EMAIL = "bar@dosage.example";
const HOURS = [
  { days: "Mercredi – jeudi", time: "18:00 – 0:30" },
  { days: "Vendredi – samedi", time: "18:00 – 1:30" },
  { days: "Dimanche – mardi", time: "Fermé" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Réserver le comptoir",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

const DRINKS = [
  { name: "Escaut", glass: "coupe glacée", price: "13 €", note: "Le martini de la maison, au genièvre de seigle.", parts: [{ word: "genièvre", ml: 50 }, { word: "vermouth blanc", ml: 20 }, { word: "eau-de-vie de poire", ml: 5 }, { word: "amer d'orange", ml: 0 }] },
  { name: "Polder", glass: "verre haut, glace", price: "12 €", note: "Long, acide, pour commencer.", parts: [{ word: "jus de pomme", ml: 60 }, { word: "genièvre jeune", ml: 40 }, { word: "citron", ml: 15 }, { word: "sureau", ml: 10 }] },
  { name: "Meir", glass: "verre bas, gros glaçon", price: "14 €", note: "Le café de minuit.", parts: [{ word: "rhum ambré", ml: 45 }, { word: "café froid", ml: 30 }, { word: "crème", ml: 20 }, { word: "spéculoos", ml: 10 }] },
  { name: "Schelde", glass: "flûte", price: "9 €", note: "Sans alcool.", parts: [{ word: "kombucha", ml: 90 }, { word: "tonique", ml: 60 }, { word: "verjus", ml: 20 }, { word: "romarin", ml: 0 }] },
];

export const dosage: RestaurantSeed = {
  id: "demo-resto-dosage",
  name: "Dosage",
  domain: "dosage.localhost",
  theme: "dosage",
  motion: "brutal",
  signature: "Dosage",
  showcase: {
    style: "Concrete Poetry",
    city: "Anvers",
    concept: "Bar à cocktails de comptoir",
    layers: ["compositions de mots empilés, une recette par colonne", "papier de carte de bar, filet noir de 2 px, aucune boîte", "Jost en minuscules, Spline Sans, millilitres en mono"],
    character: "Chaque cocktail écrit comme un poème concret : ses ingrédients empilés, chacun à la taille de sa dose, le genièvre en grand, le trait d'amer en petit, les millilitres en mono.",
    heroImage: img(P.bartenderStrain, 900),
  },
  pages: sitePages(
    "dosage",
    {
      variant: "ribbon",
      brand: "Dosage",
      tagline: "Mercredi – samedi dès 18 h · 14 places au comptoir",
      links: [{ label: "Le bar", href: "/" }, { label: "Les verres", href: "/carte" }, { label: "La mesure", href: "/histoire" }, { label: "Le comptoir", href: "/contact" }],
    },
    {
      variant: "poem",
      brand: "dosage",
      address: ADDRESS,
      facts: [
        { label: "Comptoir", value: "14 tabourets, pas de table" },
        { label: "Glace", value: "taillée au couteau le matin" },
        { label: "Tram", value: "lignes 4 et 12, arrêt Museum" },
      ],
      note: "Tout se mesure ici, même le silence entre deux verres.",
      text: "© 2026 Dosage",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Dosage — bar à cocktails, Anvers",
        description: "Bar à cocktails de comptoir dans le quartier Zuid à Anvers : genièvre, vermouth, quatorze places, recettes mesurées au millilitre.",
        sections: [
          ["ShowcaseHero", {
            layout: "concrete",
            badge: "Anvers · Zuid",
            heading: "dosage",
            subheading: "Quatorze tabourets, un comptoir en chêne, des recettes mesurées au millilitre. Le genièvre vient de Hasselt, la glace est taillée le matin.",
            primaryLabel: "Réserver le comptoir",
            primaryHref: "/contact",
            secondaryLabel: "Les verres",
            secondaryHref: "/carte",
            images: [{ url: img(P.bartenderStrain, 900), alt: "Un barman filtre un cocktail dans un verre" }],
            boardTitle: "Escaut, la recette",
            board: [
              { name: "genièvre", price: "50 ml" },
              { name: "vermouth blanc", price: "20 ml" },
              { name: "eau-de-vie de poire", price: "5 ml" },
              { name: "amer", price: "un trait" },
            ],
            tone: "default",
          }],
          ["Dosage", {
            tone: "default",
            eyebrow: "Au verre",
            heading: "la dose fait le mot",
            intro: "Lisez la recette à la taille des mots : plus il y en a dans le verre, plus il est grand sur la carte.",
            drinks: DRINKS,
            footnote: "Tous nos verres se font aussi sans alcool, sur demande, pour 9 €.",
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "Le comptoir",
            heading: "Un bar, pas de tables",
            body: "Sanne et Youssef ont ouvert Dosage en 2024 dans une ancienne quincaillerie de la Volkstraat. Ils ont gardé le comptoir en chêne, retiré les tables et posé quatorze tabourets.\n\nOn s'assied, on dit ce qu'on aime, ils mesurent. Un jigger, une balance, pas d'à-peu-près.",
            signature: "Sanne Peeters & Youssef Amrani",
            imageUrl: img(P.bartenderDim, 1400),
            imageAlt: "Un barman prépare un cocktail dans un bar faiblement éclairé",
            imageSide: "left",
          }],
          ["Menu", {
            tone: "default",
            eyebrow: "À grignoter",
            heading: "Avec le verre",
            intro: "",
            layout: "columns",
            items: [
              { section: "Petit", name: "Olives vertes, zeste d'orange", description: "", price: "5 €", allergens: "", pairing: "", image: "" },
              { section: "Petit", name: "Fromage de Herve, sirop de Liège", description: "sur pain de seigle", price: "8 €", allergens: "lait, gluten", pairing: "", image: "" },
              { section: "Petit", name: "Croquettes de crevettes grises", description: "deux pièces, citron", price: "12 €", allergens: "crustacés, gluten, lait, œuf", pairing: "", image: "" },
            ],
            footnote: "",
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "verse",
            anchorId: "comptoir",
            heading: "un tabouret pour vous",
            intro: "Le comptoir se réserve jusqu'à 20 h ; après, on garde six places pour ceux qui passent.",
            highlights: [
              { title: "deux à six", description: "places réservées, la veille au plus tard." },
              { title: "huit à quatorze", description: "le bar entier, le mercredi ou le jeudi, sur devis." },
              { title: "un atelier", description: "le dimanche 16 h, quatre verres, 45 €." },
            ],
            showPhone: false,
            submitLabel: "réserver",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Les verres — Dosage, Anvers",
        description: "Les cocktails de Dosage à Anvers, recettes au millilitre, genièvre de Hasselt, vermouths, sans alcool et petites assiettes.",
        sections: [
          ["ShowcaseHero", STAGE("Les verres", "Mesurés au millilitre", "Quatre verres maison, la liste des alcools au verre, et de quoi grignoter.", P.martiniOlives, "Un martini aux olives sur un comptoir sombre")],
          ["Menu", {
            tone: "muted",
            eyebrow: "Mercredi – samedi",
            heading: "La carte",
            intro: "Cocktails 11 à 16 € ; alcools au verre en 4 cl.",
            layout: "columns",
            items: [
              { section: "Maison", name: "Escaut", description: "genièvre, vermouth blanc, poire, amer d'orange", price: "13 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Maison", name: "Polder", description: "pomme, genièvre jeune, citron, sureau", price: "12 €", allergens: "", pairing: "", image: "" },
              { section: "Maison", name: "Meir", description: "rhum ambré, café froid, crème, spéculoos", price: "14 €", allergens: "lait, gluten", pairing: "", image: "" },
              { section: "Classiques", name: "Negroni", description: "gin, vermouth rouge, amer", price: "12 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Classiques", name: "Martini sec", description: "gin, vermouth sec, olive ou zeste", price: "13 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Classiques", name: "Old fashioned", description: "whisky de seigle, sucre, amer", price: "14 €", allergens: "", pairing: "", image: "" },
              { section: "Au verre, 4 cl", name: "Genièvre de seigle, 5 ans", description: "Hasselt", price: "7 €", allergens: "", pairing: "", image: "" },
              { section: "Au verre, 4 cl", name: "Vermouth blanc de la maison", description: "sur glace", price: "6 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Sans alcool", name: "Schelde", description: "kombucha, tonique, verjus, romarin", price: "9 €", allergens: "sulfites", pairing: "", image: "" },
            ],
            footnote: "Eau plate servie d'office avec chaque verre.",
          }],
          ["Dosage", {
            tone: "default",
            eyebrow: "Les recettes",
            heading: "lues à la taille des doses",
            intro: "",
            drinks: [DRINKS[1], DRINKS[3]],
            footnote: "",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La mesure — Dosage, Anvers",
        description: "Pourquoi Dosage mesure tout au millilitre : le jigger, la balance et la glace taillée, dans une ancienne quincaillerie de la Volkstraat.",
        sections: [
          ["Story", {
            tone: "default",
            layout: "split",
            headingLevel: "h1",
            eyebrow: "La mesure",
            heading: "Cinq millilitres de trop",
            body: "Cinq millilitres de vermouth en trop, et un martini devient sucré. C'est pour ça que tout passe par le jigger, et le sirop par la balance.\n\nLa glace arrive en pain de 25 kg le mercredi matin. Youssef la taille au couteau en cubes de 4 cm : ils fondent deux fois moins vite que ceux d'une machine.",
            signature: "Youssef Amrani",
            imageUrl: img(P.oldFashioned, 1400),
            imageAlt: "Un verre bas ambré avec un gros glaçon sur un comptoir éclairé",
            imageSide: "right",
          }],
          ["Gallery", {
            tone: "muted",
            frame: "hard",
            heading: "Derrière le comptoir",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.barShelvesDim, 900), caption: "L'étagère, quarante bouteilles" },
              { url: img(P.rosemaryGarnish, 900), caption: "Le romarin du Schelde" },
              { url: img(P.negroniIce, 900), caption: "Le negroni, glace taillée" },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Le comptoir — Dosage, Anvers",
        description: "Réserver une place au comptoir de Dosage, Volkstraat 52 à Anvers, quartier Zuid.",
        sections: [
          ["ShowcaseHero", STAGE("Le comptoir", "Volkstraat 52", "Entre le musée des Beaux-Arts et la place du Sud, tram 4 ou 12.", P.bartenderBar, "Un barman derrière un comptoir faiblement éclairé")],
          ["HoursAndAddress", {
            tone: "default",
            layout: "board",
            heading: "Le bar",
            note: "Six places restent libres chaque soir pour ceux qui passent.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "verse",
            anchorId: "comptoir",
            heading: "réserver",
            intro: "On confirme par e-mail dans l'heure, pendant l'ouverture.",
            highlights: [
              { title: "la veille", description: "pour deux à six places." },
              { title: "le bar entier", description: "huit à quatorze personnes, sur devis." },
              { title: "l'atelier", description: "dimanche 16 h, 45 €." },
            ],
            showPhone: true,
            submitLabel: "envoyer",
          }],
        ],
      },
    ],
  ),
};
