import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue de la Prévôté 9\n6940 Durbuy";
const MAP = osm("Rue de la Prévôté 9, 6940 Durbuy");
const PHONE = "+32 86 21 47 03";
const EMAIL = "table@table-de-durbuy.example";
const HOURS = [
  { days: "Jeudi – samedi", time: "19:30, un seul service" },
  { days: "Dimanche", time: "12:30, un seul service" },
  { days: "Lundi – mercredi", time: "Fermé" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Réserver une table",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

const COURSES = [
  { word: "Seigle", dish: "Pain de seigle au levain, beurre de baratte", producer: "Seigle de Bomal, moulu à Barvaux", wine: "" },
  { word: "Truite", dish: "Truite de l'Ourthe fumée minute, crème aigre, oseille", producer: "Élevée chez Daniel, à Hotton", wine: "Auxerrois de Wallonie 2024" },
  { word: "Topinambour", dish: "Topinambour rôti, noisettes, jus de champignons", producer: "Potager de Marie, à Tohogne", wine: "Chardonnay de Wallonie 2023" },
  { word: "Cèpe", dish: "Cèpes de la forêt de Durbuy, jaune d'œuf confit", producer: "Cueillis par Pol, mardi", wine: "Pinot noir de Wallonie 2022" },
  { word: "Chevreuil", dish: "Chevreuil de battue, chou rouge, airelles", producer: "Chasse de la Famenne, novembre", wine: "Pinot noir de Wallonie 2022" },
  { word: "Herve", dish: "Fromage de Herve affiné 10 semaines, sirop de poire", producer: "Affiné chez Josiane, à Battice", wine: "Poiré de la Famenne" },
  { word: "Coing", dish: "Coing poché, glace au lait ribot", producer: "Verger de Lucien, à Ozo", wine: "Vendange tardive 2022" },
];

export const durbuy: RestaurantSeed = {
  id: "demo-resto-durbuy",
  name: "Table de Durbuy",
  domain: "table-de-durbuy.localhost",
  theme: "durbuy",
  motion: "dramatic",
  signature: "Mots",
  showcase: {
    style: "Exaggerated Type",
    city: "Durbuy",
    concept: "Table de dégustation, sept plats, un service",
    layers: ["un mot par plat sur toute la mesure, rangées alternées gauche / droite", "pierre calcaire, mousse des Ardennes, filets fins, rien d'autre", "League Gothic très condensée, Cardo, numéros 01 / 07 en mono"],
    character: "Le repas réduit à sept mots immenses — SEIGLE, TRUITE, TOPINAMBOUR, CÈPE, CHEVREUIL, HERVE, COING — chacun posé sur toute la largeur, avec le plat, le producteur et le vin en petit à côté.",
    heroImage: img(P.diningPair, 900),
  },
  pages: sitePages(
    "durbuy",
    {
      variant: "overlay",
      brand: "Table de Durbuy",
      links: [{ label: "La table", href: "/" }, { label: "Le repas", href: "/carte" }, { label: "La maison", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "colossal",
      brand: "Durbuy",
      address: ADDRESS,
      facts: [
        { label: "Couverts", value: "seize, une seule table d'hôtes" },
        { label: "Producteurs", value: "tous à moins de 25 km" },
        { label: "Chambres", value: "trois, au-dessus de la salle" },
        { label: "Gare", value: "Barvaux, 9 min en voiture" },
      ],
      note: "Ce soir, le mot de la fin est « coing ».",
      text: "© 2026 Table de Durbuy",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Table de Durbuy — sept plats, un service",
        description: "Table de dégustation dans la vieille ville de Durbuy : sept plats de producteurs à moins de 25 km, un seul service de seize couverts, 95 €.",
        sections: [
          ["ShowcaseHero", {
            layout: "stretch",
            badge: "Durbuy · vallée de l'Ourthe",
            heading: "Table de Durbuy",
            subheading: "Seize couverts autour d'une table, un seul service à 19 h 30, sept plats cuisinés avec ce que la vallée donne cette semaine. On réserve deux semaines à l'avance.",
            primaryLabel: "Réserver une table",
            primaryHref: "/contact",
            secondaryLabel: "Le repas",
            secondaryHref: "/carte",
            images: [{ url: img(P.diningPair, 1800), alt: "Deux convives devant des assiettes dressées et des verres de vin" }],
            board: [
              { name: "7", price: "plats" },
              { name: "16", price: "couverts" },
              { name: "95 €", price: "le repas" },
            ],
            tone: "default",
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "La table",
            heading: "Une seule table, seize chaises",
            body: "Elke et Simon Lambotte servent un repas par soir, à une table de chêne de six mètres. Tout le monde arrive à 19 h 30 et mange la même chose.\n\nLe menu s'écrit le mardi, après le tour des producteurs : on ne sait pas en novembre ce qu'on servira en décembre.",
            signature: "Elke & Simon Lambotte",
            imageUrl: img(P.roomFormal, 1400),
            imageAlt: "Une salle à manger avec une longue table en bois et des chaises",
            imageSide: "right",
          }],
          ["Mots", {
            tone: "default",
            eyebrow: "Cette semaine",
            heading: "Sept mots, sept plats",
            intro: "Le menu tient en sept mots. Le reste, on vous le raconte à table.",
            courses: COURSES,
            price: "95 €",
            footnote: "Accord des vins de Wallonie : 48 €. Sans alcool (jus et kombuchas de la maison) : 32 €.",
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "oneword",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "La table se remplit deux semaines à l'avance. Dites-nous vos allergies à la réservation : le menu s'écrit le mardi.",
            highlights: [
              { title: "14 jours", description: "délai moyen pour une place." },
              { title: "Allergies", description: "à signaler avant le mardi." },
              { title: "Table entière", description: "seize personnes, le jeudi, sur devis." },
            ],
            showPhone: true,
            submitLabel: "Demander une place",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Le repas — Table de Durbuy",
        description: "Le repas de la semaine à la Table de Durbuy : sept plats, leurs producteurs de la vallée de l'Ourthe et l'accord des vins de Wallonie.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Le repas", "Ce que la vallée donne", "Sept plats, quatorze producteurs, un seul service.", P.plateWine, "Une assiette dressée à côté d'un verre de vin"), layout: "band" }],
          ["Mots", {
            tone: "default",
            eyebrow: "Semaine du 24 novembre",
            heading: "Le menu en sept mots",
            intro: "",
            courses: COURSES,
            price: "95 €",
            footnote: "",
          }],
          ["Menu", {
            tone: "muted",
            eyebrow: "En détail",
            heading: "Ingrédients et allergènes",
            intro: "Prix du repas complet ; les plats ne se commandent pas séparément.",
            layout: "lead",
            items: [
              { section: "Le repas, 95 €", name: "Seigle", description: "pain au levain, beurre de baratte", price: "", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Le repas, 95 €", name: "Truite", description: "truite fumée minute, crème aigre, oseille", price: "", allergens: "poisson, lait", pairing: "", image: img(P.plateFishVeg, 900) },
              { section: "Le repas, 95 €", name: "Topinambour", description: "rôti, noisettes, jus de champignons", price: "", allergens: "fruits à coque (noisette), céleri", pairing: "", image: "" },
              { section: "Le repas, 95 €", name: "Cèpe", description: "cèpes, jaune d'œuf confit", price: "", allergens: "œuf", pairing: "", image: "" },
              { section: "Le repas, 95 €", name: "Chevreuil", description: "chou rouge, airelles, jus réduit", price: "", allergens: "céleri, sulfites", pairing: "", image: "" },
              { section: "Le repas, 95 €", name: "Herve", description: "fromage affiné, sirop de poire", price: "", allergens: "lait", pairing: "", image: "" },
              { section: "Le repas, 95 €", name: "Coing", description: "coing poché, glace au lait ribot", price: "", allergens: "lait, œuf", pairing: "", image: "" },
              { section: "Accords", name: "Vins de Wallonie", description: "cinq verres", price: "48 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Accords", name: "Sans alcool", description: "jus pressés et kombuchas de la maison", price: "32 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Végétarien sur demande à la réservation : la truite et le chevreuil sont remplacés.",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La maison — Table de Durbuy",
        description: "La Table de Durbuy occupe une maison de pierre de la rue de la Prévôté, dans la vieille ville de Durbuy, depuis 2019.",
        sections: [
          ["ShowcaseHero", { ...STAGE("La maison", "Rue de la Prévôté, depuis 2019", "Une maison de pierre du XVIIe siècle, une table, trois chambres.", P.roomWindows, "Une salle à manger lumineuse aux grandes fenêtres donnant sur des arbres"), layout: "title" }],
          ["Features", {
            layout: "lead",
            heading: "Ce qu'on ne fait pas",
            items: [
              { title: "Pas de carte", description: "un repas, le même pour les seize convives ; on adapte seulement aux allergies." },
              { title: "Pas de second service", description: "la table ne tourne pas." },
              { title: "Pas de produit à plus de 25 km", description: "sauf le sel, le poivre et le café." },
              { title: "Pas de photo au flash", description: "les autres convives mangent." },
            ],
          }],
          ["Gallery", {
            tone: "muted",
            frame: "plain",
            heading: "À table",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.plateFishVeg, 1200), caption: "La truite, crème aigre" },
              { url: img(P.plateWine, 900), caption: "Le troisième plat et son verre" },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Table de Durbuy",
        description: "Réserver une place à la Table de Durbuy, rue de la Prévôté 9 à Durbuy.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Réserver", "Rue de la Prévôté 9", "Dans la vieille ville, à quatre minutes à pied du parking du Vieux Durbuy.", P.roomMarble, "Une salle à manger avec une table sombre et des chaises noires"), layout: "overlay" }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "ruled",
            heading: "Le service",
            note: "Arrivez entre 19 h 15 et 19 h 30 : le premier plat est servi à tous en même temps.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "oneword",
            anchorId: "reserver",
            heading: "Une place",
            intro: "Indiquez la date, le nombre de convives et vos allergies.",
            highlights: [
              { title: "Acompte", description: "30 € par personne, remboursé jusqu'à 72 h." },
              { title: "Chambre", description: "135 € avec le petit-déjeuner." },
              { title: "Liste d'attente", description: "on rappelle dès qu'une place se libère." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
          }],
        ],
      },
    ],
  ),
};
