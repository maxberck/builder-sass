import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue du Moulin 14\n4650 Herve";
const MAP = osm("Rue du Moulin 14, 4650 Herve");
const PHONE = "+32 87 67 30 81";
const EMAIL = "cave@pommeraie.example";
const HOURS = [
  { days: "Jeudi – Vendredi", time: "16:00 – 22:00" },
  { days: "Samedi", time: "11:00 – 22:00" },
  { days: "Dimanche", time: "11:00 – 18:00" },
  { days: "Lundi – Mercredi", time: "Fermé" },
];

const TREES = [
  { variety: "Reinette de Blenheim", row: 1, use: "cidre" as const, harvest: "octobre", note: "Acide, elle donne le nerf du cidre brut." },
  { variety: "Cwastresse double", row: 1, use: "sirop" as const, harvest: "septembre", note: "La pomme du sirop de Herve, cuite douze heures." },
  { variety: "Président Van Dievoet", row: 1, use: "table" as const, harvest: "octobre", note: "" },
  { variety: "Gris Moulin", row: 2, use: "cidre" as const, harvest: "novembre", note: "Tannique, ramassée après les premières gelées." },
  { variety: "Jacques Lebel", row: 2, use: "cidre" as const, harvest: "septembre", note: "" },
  { variety: "Poire à cuire Saint-Rémy", row: 2, use: "poire" as const, harvest: "octobre", note: "Le poiré du dimanche." },
  { variety: "Belle-fleur double", row: 3, use: "table" as const, harvest: "octobre", note: "Sur la planche de fromages." },
  { variety: "Godivert", row: 3, use: "sirop" as const, harvest: "septembre", note: "Poire, avec les pommes dans le sirop." },
];

export const pommeraie: RestaurantSeed = {
  id: "demo-resto-pommeraie",
  name: "La Pommeraie",
  domain: "pommeraie.localhost",
  theme: "pommeraie",
  motion: "calm",
  signature: "Orchard",
  showcase: {
    style: "Arts & Crafts",
    city: "Herve",
    concept: "Cave à cidres et fromages du pays de Herve",
    layers: ["panneau imprimé : photo en arche dans une bordure, plan du verger en rangs", "motif de feuilles imprimé à la main, doubles filets, coins 0,125 rem", "Sorts Mill Goudy, Source Sans 3, italiques pour les étiquettes"],
    character: "Une photo en arche dans une bordure de feuillage imprimée à la main, le nom en Goudy ; puis le verger de la maison comme un plan de plantation, chaque arbre numéroté et marqué de ce qu'il devient.",
    heroImage: img(P.orchardRows, 900),
  },
  pages: sitePages(
    "pommeraie",
    {
      variant: "bar",
      brand: "La Pommeraie",
      links: [{ label: "La cave", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Le verger", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "morris",
      brand: "La Pommeraie",
      address: ADDRESS,
      facts: [{ label: "Verger", value: "94 hautes-tiges, 11 variétés" }, { label: "Cidres", value: "4 cuvées, de 14 à 22 €" }, { label: "Herve", value: "3 affinages, 4 à 12 semaines" }, { label: "Bus 70", value: "arrêt Herve Centre" }],
      note: "Le cidre se boit frais, pas glacé. Le Herve se mange à température, jamais sorti du frigo.",
      text: "© 2026 La Pommeraie",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "La Pommeraie — cidres et fromages, Herve",
        description: "Cave à cidres et fromages rue du Moulin à Herve : cidres et poirés de notre verger de 94 hautes-tiges, sirop de Herve, fromages de Herve affinés en cave.",
        sections: [
          ["ShowcaseHero", {
            layout: "wallpaper",
            badge: "Cidrerie et cave à fromages, Herve",
            heading: "La Pommeraie",
            subheading: "Quatre cidres de notre verger de hautes-tiges, le sirop cuit douze heures, et le fromage de Herve affiné dans la cave voûtée de 1786.",
            primaryLabel: "Réserver une dégustation",
            primaryHref: "/contact",
            secondaryLabel: "La carte",
            secondaryHref: "/carte",
            images: [{ url: img(P.orchardRows, 1000), alt: "Rangées de pommiers chargés de fruits" }],
            board: [
              { name: "Brut de Blenheim", price: "5 € · 16 €" },
              { name: "Demi-sec", price: "4,50 € · 14 €" },
              { name: "Poiré", price: "6 € · 22 €" },
            ],
            tone: "default",
          }],
          ["Story", {
            layout: "split",
            eyebrow: "Au pressoir",
            heading: "Joseph presse en novembre",
            body: "Joseph Lejeune a replanté le verger de son grand-père en 2008 : quatre-vingt-quatorze hautes-tiges, onze variétés du pays de Herve, aucune taille en espalier.\n\nLe pressoir à cliquet tourne trois semaines en novembre. Le cidre fermente six mois en fûts de chêne, sous la maison.",
            signature: "Joseph",
            imageUrl: img(P.barrelsCellar, 1400),
            imageAlt: "Rangée de fûts de chêne dans une cave",
            imageSide: "right",
            tone: "default",
          }],
          ["Orchard", {
            eyebrow: "Derrière la maison",
            heading: "Le plan du verger",
            intro: "Huit arbres sur quatre-vingt-quatorze, ceux qui font la carte. La lettre dit ce que devient le fruit.",
            trees: TREES,
            footnote: "Le verger se visite le samedi, de mai à octobre.",
            tone: "muted",
          }],
          ["Features", {
            layout: "lead",
            heading: "Les samedis de dégustation",
            items: [
              { title: "Quatre cidres, trois Herve, une heure", description: "Dans la cave voûtée, avec Joseph. 18 € par personne, 12 places, à 15 h." },
              { title: "Réserver", description: "Jusqu'au jeudi soir." },
              { title: "Après", description: "Le verger, par la porte du fond." },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — La Pommeraie, Herve",
        description: "Cidres, poiré, jus et sirop de notre verger, fromages de Herve et planches chez La Pommeraie à Herve : prix et allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Du jeudi au dimanche",
            heading: "La carte",
            intro: "Prix au verre de 25 cl et à la bouteille de 75 cl.",
            layout: "list",
            items: [
              { section: "Cidres et poiré", name: "Brut de Blenheim", description: "Reinette de Blenheim, Gris Moulin", price: "5 € · 16 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Cidres et poiré", name: "Demi-sec du verger", description: "Assemblage de six variétés", price: "4,50 € · 14 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Cidres et poiré", name: "Cidre de glace", description: "Jus concentré par le froid, 12 cl", price: "8 € · 32 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Cidres et poiré", name: "Poiré Saint-Rémy", description: "Poire à cuire, perlé", price: "6 € · 22 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Fromages de Herve", name: "Herve doux", description: "Affiné quatre semaines", price: "6 €", allergens: "lait", pairing: "", image: "" },
              { section: "Fromages de Herve", name: "Herve piquant", description: "Affiné douze semaines, lavé à la bière", price: "7 €", allergens: "lait", pairing: "", image: "" },
              { section: "Fromages de Herve", name: "La planche", description: "Trois Herve, sirop, pain de campagne, pomme Belle-fleur", price: "16 €", allergens: "lait, gluten", pairing: "", image: "" },
              { section: "Sans alcool", name: "Jus de pomme pressé", description: "Non filtré", price: "3 € · 6 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Le sirop de Herve en pot de 450 g : 7 €.",
            tone: "default",
          }],
          ["Orchard", {
            eyebrow: "D'où vient le verre",
            heading: "Les arbres de la carte",
            intro: "",
            trees: TREES.slice(0, 6),
            footnote: "",
            tone: "muted",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Avant de commander",
            items: [
              { title: "Le Herve sent fort", description: "On le sert sur une planche à part, avec une cloche." },
              { title: "Le cidre de glace", description: "En petit verre, à la fin." },
              { title: "Emporter", description: "Toute bouteille, 4 € de moins qu'à table." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le verger — La Pommeraie, Herve",
        description: "Joseph Lejeune a replanté en 2008 le verger de hautes-tiges de son grand-père à Herve : l'histoire de La Pommeraie.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "overlap",
            eyebrow: "Depuis 1786",
            heading: "Une cave voûtée et quatre-vingt-quatorze arbres",
            body: "La maison de la rue du Moulin date de 1786 ; sa cave a toujours servi au fromage. Le grand-père de Joseph y affinait les Herve de la laiterie voisine. En 2008, Joseph a replanté le verger arraché dans les années soixante et sorti son premier cidre en 2011.",
            signature: "Joseph Lejeune",
            imageUrl: img(P.orchardOld, 1600),
            imageAlt: "Vieux verger en fleurs dans l'herbe haute",
            imageSide: "left",
            tone: "default",
          }],
          ["Gallery", {
            frame: "mount",
            heading: "Une année au verger",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.appleBlossom, 1200), caption: "Avril, la floraison" },
              { url: img(P.appleTree, 900), caption: "Septembre, les Cwastresses" },
              { url: img(P.applesBasket, 900), caption: "La cueillette à la main" },
              { url: img(P.redApples, 900), caption: "Belle-fleur, pour la planche" },
              { url: img(P.barrelsClose, 900), caption: "Six mois en fût" },
            ],
            tone: "muted",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Le verger",
            items: [
              { title: "1786", description: "La maison et sa cave voûtée." },
              { title: "2008", description: "Joseph replante 94 hautes-tiges." },
              { title: "2011", description: "Premier cidre, 600 bouteilles." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — La Pommeraie, Herve",
        description: "Réserver une dégustation du samedi ou une table à la cave de La Pommeraie, rue du Moulin 14 à Herve.",
        sections: [
          ["ContactForm", {
            layout: "printed",
            headingLevel: "h1",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "La cave compte vingt places. Le jeudi et le vendredi, on vient sans réserver.",
            highlights: [
              { title: "La dégustation", description: "le samedi à 15 h, 12 places, jusqu'au jeudi soir." },
              { title: "Une table le dimanche", description: "2 à 8, la veille." },
              { title: "Le pressoir", description: "en novembre, pour les groupes, un mois avant." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "muted",
          }],
          ["HoursAndAddress", {
            layout: "ruled",
            heading: "Rue du Moulin 14",
            note: "À cinq minutes de l'église de Herve, la maison aux volets verts. On se gare dans la cour, à côté du pressoir.",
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
