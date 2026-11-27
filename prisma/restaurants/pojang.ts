import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue Puits-en-Sock 41\n4020 Liège";
const MAP = osm("Rue Puits-en-Sock 41, 4020 Liège");
const PHONE = "+32 4 342 18 07";
const EMAIL = "bache@pojang.example";
const HOURS = [
  { days: "Mercredi – Dimanche", time: "18:00 – 02:00" },
  { days: "Cuisine", time: "jusqu'à 01:15" },
  { days: "Lundi – Mardi", time: "Fermé" },
];

// 8 × 8 sprites: # = tarp orange (primary), + = soju green (ring).
const DRUMSTICK = "..####..\n.######.\n.######.\n..####..\n...++...\n...++...\n..+..+..\n........";
const TTEOK = "........\n.##..##.\n.##..##.\n........\n..##..##\n..##..##\n........\n........";
const PANCAKE = "..####..\n.#+##+#.\n##+##+##\n##+##+##\n.#+##+#.\n..####..\n........\n........";
const POT = "........\n..+..+..\n.+....+.\n########\n.######.\n.######.\n..####..\n........";
const ROLL = "........\n########\n#++++++#\n########\n#++++++#\n########\n........\n........";

export const pojang: RestaurantSeed = {
  id: "demo-resto-pojang",
  name: "Pojang",
  domain: "pojang.localhost",
  theme: "pojang",
  motion: "brutal",
  signature: "Sprites",
  showcase: {
    style: "Pixel Art",
    city: "Outremeuse, Liège",
    concept: "Pojangmacha coréenne",
    layers: ["grille de 8 px, cases d'inventaire", "cadres en escalier, 0 px, fond de nuit", "display pixel, libellés mono, barres de stats"],
    character: "Un écran de jeu : la photo en gros pixels dans un cadre en escalier, la barre de score avec l'heure de fermeture ; puis chaque plat en case d'inventaire, avec son sprite, son piquant et son croquant.",
    heroImage: img(P.friedChickenFries, 900),
  },
  pages: sitePages(
    "pojang",
    {
      variant: "bar",
      brand: "Pojang",
      links: [{ label: "Ce soir", href: "/" }, { label: "La carte", href: "/carte" }, { label: "La bâche", href: "/histoire" }, { label: "Groupes", href: "/contact" }],
    },
    {
      variant: "hud",
      brand: "Pojang",
      address: ADDRESS,
      facts: [{ label: "Ouvert", value: "mer – dim, 18 h – 2 h" }, { label: "Dernière commande", value: "1 h 15" }, { label: "Places", value: "32 sous la bâche" }, { label: "Poulet", value: "18 min" }],
      note: "La bâche se ferme à 2 h, pas une minute avant.",
      text: "© 2026 Pojang",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Pojang — pojangmacha coréenne à Outremeuse, Liège",
        description: "Poulet frit coréen frit deux fois, tteokbokki et soju sous une bâche orange à Outremeuse, ouvert jusqu'à 2 h du mercredi au dimanche.",
        sections: [
          ["ShowcaseHero", {
            layout: "arcade",
            badge: "Pojangmacha · Outremeuse",
            heading: "Pojang",
            subheading: "Poulet frit deux fois, tteokbokki, soju glacé. Trente-deux places sous une bâche orange, jusqu'à 2 h.",
            primaryLabel: "La carte de la nuit",
            primaryHref: "/carte",
            secondaryLabel: "Venir en groupe",
            secondaryHref: "/contact",
            images: [{ url: img(P.friedChickenFries, 1600), alt: "Poulet frit croustillant et frites sur une planche en bois" }],
            board: [
              { name: "Ouvert", price: "18:00" },
              { name: "Dernière cmd", price: "01:15" },
              { name: "Poulet", price: "18 min" },
              { name: "Places", price: "32" },
            ],
            tone: "default",
          }],
          ["Sprites", {
            eyebrow: "Inventaire",
            heading: "Chaque plat a sa fiche",
            intro: "Piquant et croquant sur cinq, temps de cuisson, et pour combien de personnes. On choisit à la fiche, on commande au comptoir.",
            items: [
              { name: "Yangnyeom", sprite: DRUMSTICK, heat: 3, crunch: 4, minutes: "18 min", share: "pour 2", price: "17,50 €" },
              { name: "Huraideu", sprite: DRUMSTICK, heat: 0, crunch: 5, minutes: "18 min", share: "pour 2", price: "16 €" },
              { name: "Tteokbokki", sprite: TTEOK, heat: 4, crunch: 1, minutes: "8 min", share: "pour 2", price: "11 €" },
              { name: "Pajeon", sprite: PANCAKE, heat: 0, crunch: 3, minutes: "12 min", share: "pour 3", price: "12 €" },
              { name: "Kimchi jjigae", sprite: POT, heat: 4, crunch: 0, minutes: "10 min", share: "pour 2", price: "13 €" },
              { name: "Gyeran-mari", sprite: ROLL, heat: 0, crunch: 1, minutes: "6 min", share: "pour 2", price: "7 €" },
            ],
            footnote: "La friteuse est commune : dites-nous vos allergies à la commande.",
            tone: "muted",
          }],
          ["Story", {
            layout: "quote",
            eyebrow: "La règle",
            heading: "Dix-huit minutes",
            body: "Dix-huit minutes. Le poulet ne négocie pas : frit une fois, reposé, frit une seconde. C'est ce qui fait la croûte.\n\nJi-ho, au fourneau depuis l'ouverture.",
            signature: "",
            imageUrl: "",
            imageAlt: "",
            imageSide: "right",
            tone: "default",
          }],
          ["Menu", {
            eyebrow: "À boire",
            heading: "La bouteille verte",
            intro: "Une bouteille pour quatre, c'est la règle de la maison.",
            layout: "cards",
            items: [
              { section: "Soju", name: "Soju nature (360 ml)", description: "Servi glacé, petits verres", price: "12 €", allergens: "", pairing: "", image: img(P.sojuStack, 600) },
              { section: "Soju", name: "Somaek", description: "Soju et bière blonde, la tour de verres", price: "7 €", allergens: "gluten", pairing: "", image: img(P.sojuShelf, 600) },
              { section: "Riz", name: "Makgeolli", description: "Alcool de riz trouble, servi au bol", price: "6 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "",
            tone: "muted",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Sous la bâche",
            items: [
              { title: "Pas de réservation à moins de 8", description: "On attend dehors ; le soju attend avec vous." },
              { title: "Dernière commande", description: "1 h 15 en cuisine, 1 h 45 au bar." },
              { title: "On partage", description: "Tout arrive au milieu de la table, avec des ciseaux." },
            ],
          }],
          ["Gallery", {
            frame: "hard",
            heading: "Une nuit à Pojang",
            intro: "De 18 h à la bâche fermée.",
            layout: "strip",
            images: [
              { url: img(P.smokeStall, 1200), caption: "18 h, la fumée du premier poulet" },
              { url: img(P.friedChickenPlate, 1200), caption: "Le huraideu, sans sauce" },
              { url: img(P.tteokBoard, 1200), caption: "Tteokbokki, 23 h" },
              { url: img(P.koreanTable, 1200), caption: "La table du fond, à huit" },
              { url: img(P.kimchiTofu, 1200), caption: "Le jjigae de 1 h" },
            ],
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Pojang, Liège",
        description: "Poulet frit coréen, plats à partager, soju et makgeolli : la carte de Pojang, pojangmacha d'Outremeuse ouverte jusqu'à 2 h.",
        sections: [
          ["ShowcaseHero", {
            layout: "split",
            badge: "La carte",
            heading: "Frit deux fois, partagé au milieu",
            subheading: "Trois sauces de poulet, quatre plats à partager, et la bouteille verte.",
            primaryLabel: "Venir ce soir",
            primaryHref: "/contact",
            secondaryLabel: "",
            secondaryHref: "",
            images: [{ url: img(P.friedBowl, 1400), alt: "Bol de poulet frit doré à côté d'une sauce" }],
            tone: "default",
          }],
          ["Menu", {
            eyebrow: "Toute la nuit",
            heading: "La carte",
            intro: "",
            layout: "cards",
            items: [
              { section: "Poulet frit (frit deux fois)", name: "Huraideu", description: "Nature, croûte fine, radis blanc mariné", price: "16 €", allergens: "gluten, œufs", pairing: "", image: img(P.friedChickenPlate, 600) },
              { section: "Poulet frit (frit deux fois)", name: "Yangnyeom", description: "Laqué gochujang-miel, sésame", price: "17,50 €", allergens: "gluten, soja, sésame", pairing: "", image: img(P.friedBowl, 600) },
              { section: "Poulet frit (frit deux fois)", name: "Ganjang", description: "Soja-ail, ciboule", price: "17 €", allergens: "gluten, soja", pairing: "", image: "" },
              { section: "À partager", name: "Tteokbokki", description: "Gâteaux de riz, sauce gochujang, œuf, fishcake", price: "11 €", allergens: "gluten, soja, œufs, poisson", pairing: "", image: img(P.tteokBoard, 600) },
              { section: "À partager", name: "Pajeon", description: "Galette à la ciboule et aux calamars", price: "12 €", allergens: "gluten, œufs, mollusques", pairing: "", image: "" },
              { section: "À partager", name: "Kimchi jjigae", description: "Ragoût de kimchi vieilli, porc, tofu", price: "13 €", allergens: "soja, poisson, crustacés", pairing: "", image: img(P.kimchiTofu, 600) },
              { section: "À partager", name: "Gyeran-mari", description: "Omelette roulée, carotte, ciboule", price: "7 €", allergens: "œufs", pairing: "", image: "" },
              { section: "À boire", name: "Soju nature (360 ml)", description: "Servi glacé", price: "12 €", allergens: "", pairing: "", image: "" },
              { section: "À boire", name: "Somaek", description: "Soju et bière blonde", price: "7 €", allergens: "gluten", pairing: "", image: "" },
              { section: "À boire", name: "Makgeolli", description: "Alcool de riz trouble, au bol", price: "6 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Friteuse commune : gluten et crustacés possibles en traces.",
            tone: "muted",
          }],
          ["Features", {
            layout: "lead",
            heading: "Comment on commande",
            items: [
              { title: "Un poulet pour deux, un plat à partager par personne", description: "C'est la dose qui marche à huit comme à deux." },
              { title: "Au comptoir", description: "On paie en commandant, on vous appelle par votre numéro." },
              { title: "Les ciseaux", description: "Ils coupent le poulet et les tteok, pas les nouilles." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La bâche — Pojang, Liège",
        description: "Qu'est-ce qu'une pojangmacha, et comment une bâche orange s'est posée rue Puits-en-Sock à Liège en 2023.",
        sections: [
          ["ShowcaseHero", {
            layout: "editorial",
            badge: "La bâche",
            heading: "Une tente orange, à Liège",
            subheading: "À Séoul, la pojangmacha est une tente de rue où l'on mange tard. Ici, la tente est dans une ancienne boucherie.",
            primaryLabel: "",
            primaryHref: "",
            secondaryLabel: "",
            secondaryHref: "",
            images: [{ url: img(P.smokeStall, 1600), alt: "Stand de cuisine de rue la nuit, fumée et lumières" }],
            tone: "default",
          }],
          ["Story", {
            eyebrow: "Ji-ho et Sarah",
            heading: "Une boucherie, une bâche, deux friteuses.",
            body: "Ji-ho a grandi à Busan, Sarah à Outremeuse. En 2023, la boucherie Lemaire ferme ; ils gardent le carrelage blanc et tendent une bâche orange sous le plafond.\n\nLes deux friteuses sont réglées à 160 et 180 °C. Le poulet passe dans l'une, se repose, passe dans l'autre.",
            signature: "",
            imageUrl: img(P.koreanTable, 1400),
            imageAlt: "Table couverte de plats coréens et d'accompagnements",
            imageSide: "left",
            tone: "muted",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Les dates",
            items: [
              { title: "1958", description: "La boucherie Lemaire ouvre rue Puits-en-Sock." },
              { title: "2023", description: "Elle ferme ; la bâche orange arrive en octobre." },
              { title: "2024", description: "Le somaek dépasse la bière seule au bar." },
            ],
          }],
          ["Gallery", {
            frame: "hard",
            heading: "Sur la table",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.friedChickenFries, 1200), caption: "Huraideu et frites, à minuit" },
              { url: img(P.sojuShelf, 900), caption: "Le mur de bouteilles vertes" },
            ],
            tone: "default",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Groupes — Pojang, Liège",
        description: "Réserver pour un groupe de 8 à 16 personnes ou privatiser la bâche le lundi chez Pojang, rue Puits-en-Sock 41 à Liège.",
        sections: [
          ["ShowcaseHero", {
            layout: "centered",
            badge: "Groupes",
            heading: "À huit, on réserve",
            subheading: "En dessous, on vient et on attend son tour. Au-dessus, on vous garde la table du fond.",
            primaryLabel: "",
            primaryHref: "",
            secondaryLabel: "",
            secondaryHref: "",
            images: [{ url: img(P.sojuStack, 1600), alt: "Bouteilles vertes de soju empilées" }],
            tone: "muted",
          }],
          ["ContactForm", {
            layout: "dialog",
            anchorId: "groupes",
            heading: "Nouvelle partie",
            intro: "La date, combien vous serez, et si quelqu'un ne mange pas de porc ou de crustacés.",
            highlights: [
              { title: "Groupe 8-16", description: "48 h à l'avance, menu à 26 € par personne." },
              { title: "Bâche privée", description: "le lundi, de 20 à 32 personnes." },
              { title: "Allergies", description: "dites-le ici : la friteuse est commune." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "default",
          }],
          ["HoursAndAddress", {
            layout: "board",
            heading: "Rue Puits-en-Sock",
            note: "Bus 4, arrêt Pont des Arches. La bâche se voit depuis le pont.",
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
