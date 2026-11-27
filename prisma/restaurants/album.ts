import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue de la Clef 28\n7000 Mons";
const MAP = osm("Rue de la Clef 28, 7000 Mons");
const PHONE = "+32 65 31 72 09";
const EMAIL = "verre@album.example";
const HOURS = [
  { days: "Mercredi – Samedi", time: "17:00 – 00:00" },
  { days: "Dimanche", time: "15:00 – 20:00" },
  { days: "Lundi – Mardi", time: "Fermé" },
];

const ENTRIES = [
  { date: "Juin 2025", place: "Banyuls-sur-Mer", wine: "Rouge de soif", producer: "Anne et Jordi Vidal, grenache sur schiste", note: "On a vendangé une matinée avec eux. Servi frais, à 14 °C.", glass: "7 €", bottle: "34 €", image: img(P.redWineGlassPour, 700), imageAlt: "Vin rouge versé dans un verre" },
  { date: "Mars 2025", place: "Montigny-lès-Arsures", wine: "Savagnin ouillé", producer: "Lucie Gauthier, Jura", note: "Pas le vin jaune : le savagnin sans voile, tendu, salé.", glass: "9 €", bottle: "46 €", image: img(P.whiteWineGlass, 700), imageAlt: "Verre de vin blanc doré, gros plan" },
  { date: "Septembre 2025", place: "Quévy-le-Grand", wine: "Pinot noir de Quévy", producer: "Marc Delvaux, à 15 km d'ici", note: "Le plus proche de la carte. Marc livre lui-même, le mercredi.", glass: "8 €", bottle: "39 €", image: img(P.vineyardCar, 700), imageAlt: "Route entre les vignes, une voiture au loin" },
  { date: "Mai 2025", place: "Mittelbergheim", wine: "Pinot gris macéré", producer: "Céline Schmitt, Alsace", note: "Douze jours sur peaux : orange, tannique, pour le fromage.", glass: "8 €", bottle: "40 €", image: img(P.roseGlass, 700), imageAlt: "Vin rosé orangé versé dans un verre" },
  { date: "Août 2024", place: "Montlouis-sur-Loire", wine: "Chenin « Les Grès »", producer: "Thomas Ribault, Loire", note: "", glass: "8 €", bottle: "38 €", image: "", imageAlt: "" },
  { date: "Octobre 2024", place: "Villié-Morgon", wine: "Morgon", producer: "Julien Perraud, gamay", note: "La bouteille qu'on ouvre quand on ne sait pas quoi ouvrir.", glass: "7 €", bottle: "32 €", image: "", imageAlt: "" },
];

export const album: RestaurantSeed = {
  id: "demo-resto-album",
  name: "Album",
  domain: "album.localhost",
  theme: "album",
  motion: "calm",
  signature: "Album",
  showcase: {
    style: "Scrapbook",
    city: "Mons",
    concept: "Bar à vins nature",
    layers: ["album ouvert : deux pages et une reliure, tirages en quinconce", "coins photo, papier d'album, tampons datés à l'encre bleue", "Special Elite tapée à la machine, Karla, dates en mono"],
    character: "Deux tirages montés aux coins photo sur la page d'album, le nom tapé à la machine ; puis les vins au verre comme un album de voyage, chaque bouteille datée de la visite chez son vigneron.",
    heroImage: img(P.wineOrchard, 900),
  },
  pages: sitePages(
    "album",
    {
      variant: "bar",
      brand: "Album",
      links: [{ label: "Le bar", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Les visites", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "endpaper",
      brand: "Album",
      address: ADDRESS,
      facts: [{ label: "Mer – sam", value: "17 h – minuit" }, { label: "Dimanche", value: "15 h – 20 h" }, { label: "Au verre", value: "14 vins, tous visités" }, { label: "Emporter", value: "10 € de moins qu'à table" }],
      note: "Chaque vin de la carte a sa page. Celui qui n'a pas de photo, on n'y est pas encore allés.",
      text: "© 2026 Album",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Album — bar à vins nature, Mons",
        description: "Bar à vins nature rue de la Clef à Mons : 14 vins au verre, chacun acheté chez son vigneron, avec la date de la visite. Du mercredi au dimanche.",
        sections: [
          ["ShowcaseHero", {
            layout: "corners",
            badge: "Bar à vins · Mons",
            heading: "Album",
            subheading: "Quatorze vins au verre, et pour chacun une visite chez le vigneron, datée et collée dans l'album du comptoir.",
            primaryLabel: "Réserver une table",
            primaryHref: "/contact",
            secondaryLabel: "Les vins au verre",
            secondaryHref: "/carte",
            images: [
              { url: img(P.wineOrchard, 1200), alt: "Verre de vin posé face à un verger en été" },
              { url: img(P.breadCheeseWine, 900), alt: "Pain, fromage et bouteilles sur une table" },
            ],
            board: [
              { name: "Banyuls", price: "juin 2025" },
              { name: "Arbois", price: "mars 2025" },
              { name: "Quévy", price: "septembre 2025" },
            ],
            tone: "default",
          }],
          ["Album", {
            eyebrow: "Au verre",
            heading: "L'album",
            intro: "Une page par vin, dans l'ordre où on les a rapportés. Les prix sont ceux du verre de 12 cl et de la bouteille à table.",
            entries: ENTRIES,
            footnote: "Bouteille à emporter : 10 € de moins qu'à table.",
            tone: "muted",
          }],
          ["Menu", {
            eyebrow: "À côté",
            heading: "Planches",
            intro: "",
            layout: "columns",
            items: [
              { section: "Planches", name: "Fromages du Hainaut", description: "Maredsous, Herve, chèvre frais de Thieusies", price: "16 €", allergens: "lait", pairing: "", image: "" },
              { section: "Planches", name: "Charcuterie d'Ardenne", description: "Jambon fumé, saucisson sec, cornichons", price: "15 €", allergens: "sulfites, moutarde", pairing: "", image: "" },
              { section: "Planches", name: "Pain et beurre", description: "Levain du boulanger de la rue d'Havré, beurre salé", price: "4 €", allergens: "gluten, lait", pairing: "", image: "" },
            ],
            footnote: "",
            tone: "default",
          }],
          ["Features", {
            layout: "lead",
            heading: "Le jeudi",
            items: [
              { title: "19 h · la visite racontée", description: "La bouteille du dernier voyage, quatre verres, les photos sur la table. 22 € par personne, 14 places." },
              { title: "Réserver", description: "La veille avant 18 h." },
              { title: "Le prochain", description: "Les vignerons du Jura, rapportés en mars." },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Album, Mons",
        description: "Vins nature au verre et à la bouteille, planches de fromages du Hainaut et charcuterie chez Album à Mons : prix et allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Mercredi – dimanche",
            heading: "La carte",
            intro: "Les vins par région, les planches à partager. Tout est servi jusqu'à 23 h.",
            layout: "list",
            items: [
              { section: "Roussillon et Loire", name: "Rouge de soif · Vidal", description: "Grenache, Banyuls-sur-Mer", price: "7 € · 34 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Roussillon et Loire", name: "Chenin « Les Grès » · Ribault", description: "Montlouis-sur-Loire", price: "8 € · 38 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Jura et Alsace", name: "Savagnin ouillé · Gauthier", description: "Montigny-lès-Arsures", price: "9 € · 46 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Jura et Alsace", name: "Pinot gris macéré · Schmitt", description: "Mittelbergheim, douze jours sur peaux", price: "8 € · 40 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Beaujolais et Belgique", name: "Morgon · Perraud", description: "Gamay, Villié-Morgon", price: "7 € · 32 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Beaujolais et Belgique", name: "Pinot noir de Quévy · Delvaux", description: "Quévy-le-Grand, à 15 km", price: "8 € · 39 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Planches", name: "Fromages du Hainaut", description: "Maredsous, Herve, chèvre frais de Thieusies", price: "16 €", allergens: "lait", pairing: "", image: "" },
              { section: "Planches", name: "Charcuterie d'Ardenne", description: "Jambon fumé, saucisson sec, cornichons", price: "15 €", allergens: "sulfites, moutarde", pairing: "", image: "" },
              { section: "Planches", name: "Pain et beurre", description: "Levain de la rue d'Havré, beurre salé", price: "4 €", allergens: "gluten, lait", pairing: "", image: "" },
            ],
            footnote: "Prix : verre de 12 cl · bouteille à table. Sans alcool : jus de pomme de Thieusies, kombucha maison, 4 €.",
            tone: "default",
          }],
          ["Album", {
            eyebrow: "Les dernières pages",
            heading: "Rapportés cette année",
            intro: "",
            entries: ENTRIES.slice(0, 4),
            footnote: "",
            tone: "muted",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Au comptoir",
            items: [
              { title: "Goûter avant", description: "Un fond de verre avant de choisir, toujours." },
              { title: "Les sulfites", description: "Tous nos vins en contiennent un peu ; les doses sont notées dans l'album." },
              { title: "Emporter", description: "Toute bouteille de la carte, 10 € de moins qu'à table." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Les visites — Album, Mons",
        description: "Claire et Yanis partent quatre fois par an chez les vignerons et collent chaque visite dans un album : l'histoire du bar Album à Mons.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            eyebrow: "Claire et Yanis",
            heading: "Quatre voyages par an, un album par voyage",
            body: "Claire était caviste à Lille, Yanis photographe de mariages. En 2022 ils ont fait le tour des vignerons nature en camionnette, un appareil instantané sur le tableau de bord.\n\nLe bar a ouvert rue de la Clef en 2023, à quatre minutes à pied du Beffroi. Les albums sont sur l'étagère derrière le comptoir ; on peut les feuilleter, pas les emporter.",
            signature: "",
            imageUrl: img(P.journalCollage, 1400),
            imageAlt: "Carnet ouvert avec collages, roses séchées et fournitures",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Les albums",
            items: [
              { title: "2022", description: "Premier tour en camionnette : Loire, Jura, Alsace." },
              { title: "2023", description: "Le bar ouvre rue de la Clef, avec trois albums." },
              { title: "2025", description: "Onzième album : le Roussillon et la Belgique." },
            ],
          }],
          ["Gallery", {
            frame: "mount",
            heading: "Entre les pages",
            intro: "",
            layout: "masonry",
            images: [
              { url: img(P.albumOld, 900), caption: "L'album n° 1, la Loire" },
              { url: img(P.postcardsOld, 900), caption: "Les cartes des vignerons, au mur des toilettes" },
              { url: img(P.bottleShelves, 900), caption: "La cave, sous le comptoir" },
              { url: img(P.greenBottles, 900), caption: "Les bouteilles vides partent à la consigne le lundi" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Album, Mons",
        description: "Réserver une table, la visite racontée du jeudi ou le bar entier chez Album, rue de la Clef 28 à Mons.",
        sections: [
          ["ContactForm", {
            layout: "mounted",
            headingLevel: "h1",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Le bar garde la moitié des tables pour ceux qui passent. Pour le reste, écrivez-nous.",
            highlights: [
              { title: "Une table", description: "2 à 6 personnes, le jour même avant 16 h." },
              { title: "Le jeudi", description: "la visite racontée, 14 places, la veille avant 18 h." },
              { title: "Le bar entier", description: "le dimanche soir, 30 personnes, trois semaines avant." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "muted",
          }],
          ["HoursAndAddress", {
            layout: "ruled",
            heading: "Rue de la Clef 28",
            note: "À quatre minutes à pied du Beffroi, en descendant vers la Grand-Place. La sonnette est celle du deuxième, c'est normal.",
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
