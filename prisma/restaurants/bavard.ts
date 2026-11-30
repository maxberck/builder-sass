import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue des Brasseurs 41\n5000 Namur";
const MAP = osm("Rue des Brasseurs 41, 5000 Namur");
const PHONE = "+32 81 22 58 14";
const EMAIL = "soupe@bavard.example";
const HOURS = [
  { days: "Lundi – Vendredi", time: "11:30 – 15:00" },
  { days: "Samedi", time: "11:30 – 16:00" },
  { days: "Dimanche", time: "Fermé" },
];

export const bavard: RestaurantSeed = {
  id: "demo-resto-bavard",
  name: "Bavard",
  domain: "bavard.localhost",
  theme: "bavard",
  motion: "brutal",
  signature: "Dossier:rows",
  showcase: {
    style: "Dopamine Decor",
    city: "Namur",
    concept: "Comptoir de soupes et tartines",
    layers: ["photo en pleine hauteur à gauche", "champ potiron, filets bruns", "Luckiest Guy, minutes en grand"],
    character: "La marmite sur toute la hauteur, le nom en bas à droite, trois prix ; puis quatre soupes, une par rangée, avec leur temps de cuisson.",
    heroImage: img(P.vegPot, 900),
  },
  pages: sitePages(
    "bavard",
    {
      variant: "stacked",
      brand: "Bavard",
      tagline: "Quatre soupes par semaine, servies en trois minutes",
      links: [{ label: "Le comptoir", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Inès et Thomas", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "lowright",
      brand: "Bavard",
      address: ADDRESS,
      facts: [{ label: "Soupes", value: "4 par semaine" }, { label: "Bol", value: "5,50 – 6,50 €" }, { label: "Bocal", value: "1 l à emporter, 9 €" }, { label: "Place d'Armes", value: "4 min à pied" }],
      note: "Les soupes changent le lundi. Les recettes, elles, ne changent pas.",
      text: "© 2026 Bavard",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Bavard — soupes et tartines, Namur",
        description: "Comptoir de soupes rue des Brasseurs à Namur : quatre soupes de légumes par semaine, des tartines, le midi du lundi au samedi.",
        sections: [
          ["ShowcaseHero", {
            layout: "tower",
            badge: "Namur · le midi",
            heading: "Bavard",
            subheading: "Quatre soupes par semaine, un légume chacune. Un bol, une tartine, servis en trois minutes au comptoir.",
            primaryLabel: "La carte de la semaine",
            primaryHref: "/carte",
            secondaryLabel: "Commander un bocal",
            secondaryHref: "/contact",
            images: [{ url: img(P.vegPot, 1000), alt: "Soupe de légumes au poireau et carottes dans une marmite" }],
            board: [
              { name: "Poireau", price: "5,50 €" },
              { name: "Potiron", price: "6 €" },
              { name: "Chou frisé", price: "6,50 €" },
            ],
            tone: "default",
          }],
          ["Menu", {
            tone: "muted",
            eyebrow: "Avec la soupe",
            heading: "Tartines",
            intro: "",
            layout: "list",
            items: [
              { section: "Tartines", name: "Fromage blanc, radis, ciboulette", description: "Pain de seigle du fournil de Jambes", price: "4,50 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Tartines", name: "Pâté de campagne, cornichons", description: "Pâté de la boucherie Collard", price: "5 €", allergens: "gluten, moutarde, sulfites", pairing: "", image: "" },
              { section: "Tartines", name: "Houmous de betterave, noix", description: "", price: "4,50 €", allergens: "gluten, sésame, fruits à coque", pairing: "", image: "" },
            ],
            footnote: "Formule bol + tartine : 9 €.",
          }],
          ["Dossier", {
            layout: "rows",
            tone: "default",
            eyebrow: "Cette semaine",
            heading: "Quatre soupes, un légume chacune",
            intro: "Les légumes viennent du marché du samedi, place d'Armes. Le chiffre, c'est la cuisson.",
            items: [
              { name: "Velouté poireau-pomme de terre", note: "Poireau de Wépion, beurre, bouillon de légumes. Lait, céleri.", price: "5,50 €", value: "20", unit: "min", group: "", image: img(P.leeksCarrots, 900), imageAlt: "Poireaux et carottes sur un étal" },
              { name: "Potiron, lait de coco, graines grillées", note: "Un peu de muscade à la fin. Céleri.", price: "6 €", value: "35", unit: "min", group: "", image: img(P.pumpkinBowls, 900), imageAlt: "Deux bols de soupe de potiron" },
              { name: "Soupe paysanne au chou et lard fumé", note: "Le chou reste en morceaux, on ne le mixe pas. Céleri.", price: "6,50 €", value: "50", unit: "min", group: "", image: img(P.soupBowlBlue, 900), imageAlt: "Bol de soupe claire aux légumes" },
              { name: "Bortsch clair, crème aigre", note: "Servi froid, avec de l'aneth. Lait, céleri.", price: "6 €", value: "2", unit: "h", group: "", image: "", imageAlt: "" },
            ],
            footnote: "Bol de 40 cl. Pain de seigle et beurre compris.",
          }],
          ["Gallery", {
            tone: "muted",
            frame: "hard",
            heading: "En coulisses",
            intro: "",
            layout: "masonry",
            images: [
              { url: img(P.leeksCarrots, 900), caption: "Le samedi au marché, place d'Armes" },
              { url: img(P.soupPot, 900), caption: "La marmite de 40 litres" },
              { url: img(P.vegNet, 900), caption: "Les invendus d'Arnaud, maraîcher à Wépion" },
              { url: img(P.pumpkinWindow, 900), caption: "Les potirons, octobre 2025" },
            ],
          }],
          ["Features", {
            layout: "margin",
            heading: "Le règlement du comptoir",
            items: [
              { title: "On ne réchauffe pas", description: "La soupe sort de la marmite, à 75 °C. Soufflez." },
              { title: "Le bocal revient", description: "Rapportez-le propre : 1 € de moins sur le suivant." },
              { title: "On paie en commandant", description: "Pièces ou carte au comptoir, virement pour une marmite." },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Bavard, Namur",
        description: "Les quatre soupes de la semaine, les tartines et les bocaux à emporter chez Bavard à Namur, avec les allergènes.",
        sections: [
          ["Menu", {
            tone: "default",
            headingLevel: "h1",
            eyebrow: "Semaine du lundi",
            heading: "La carte",
            intro: "Quatre soupes, trois tartines, un dessert. Tout est végétarien sauf ce qui est marqué.",
            layout: "cards",
            items: [
              { section: "Soupes", name: "Velouté poireau-pomme de terre", description: "Poireau de Wépion, beurre, bouillon de légumes", price: "5,50 €", allergens: "lait, céleri", pairing: "", image: img(P.vegPot, 800) },
              { section: "Soupes", name: "Potiron, lait de coco", description: "Graines grillées, muscade à la fin", price: "6 €", allergens: "céleri", pairing: "", image: img(P.pumpkinBowls, 800) },
              { section: "Soupes", name: "Soupe paysanne au chou", description: "Chou en morceaux, lard fumé (viande)", price: "6,50 €", allergens: "céleri", pairing: "", image: img(P.soupBowlBlue, 800) },
              { section: "Soupes", name: "Bortsch clair, crème aigre", description: "Servi froid, avec de l'aneth", price: "6 €", allergens: "lait, céleri", pairing: "", image: "" },
              { section: "Tartines", name: "Fromage blanc, radis", description: "Seigle de Jambes", price: "4,50 €", allergens: "gluten, lait", pairing: "", image: img(P.tartinesTomato, 800) },
              { section: "Tartines", name: "Pâté de campagne", description: "Cornichons, moutarde", price: "5 €", allergens: "gluten, moutarde, sulfites", pairing: "", image: img(P.tartinesBoard, 800) },
              { section: "Tartines", name: "Houmous de betterave, noix", description: "Seigle de Jambes", price: "4,50 €", allergens: "gluten, sésame, fruits à coque", pairing: "", image: "" },
              { section: "Desserts", name: "Compote de pommes tiède", description: "Cannelle, crumble", price: "3,50 €", allergens: "gluten, lait", pairing: "", image: "" },
            ],
            footnote: "Bocal d'un litre à emporter : 9 €, le bocal consigné 1 €.",
          }],
          ["Dossier", {
            layout: "rows",
            tone: "muted",
            eyebrow: "La semaine prochaine",
            heading: "Dès lundi dans la marmite",
            intro: "Le chiffre, c'est la cuisson.",
            items: [
              { name: "Velouté de panais, noisette", note: "Panais rôti avant d'être mixé. Lait, céleri, fruits à coque.", price: "6 €", value: "45", unit: "min", group: "", image: "", imageAlt: "" },
              { name: "Carotte, cumin, orange", note: "Jus d'orange hors du feu. Céleri.", price: "5,50 €", value: "25", unit: "min", group: "", image: img(P.leeksCarrots, 900), imageAlt: "Poireaux et carottes sur un étal" },
            ],
            footnote: "",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Inès et Thomas — Bavard, Namur",
        description: "Bavard a ouvert en 2022 rue des Brasseurs à Namur. Inès choisit les légumes, Thomas fait les soupes : l'histoire du comptoir.",
        sections: [
          ["Story", {
            tone: "muted",
            headingLevel: "h1",
            layout: "split",
            eyebrow: "Inès et Thomas",
            heading: "Une maraîchère, un cuisinier, une marmite",
            body: "Inès vendait des légumes place d'Armes le samedi. Thomas faisait la soupe du personnel dans une brasserie de la Corbeille.\n\nEn 2022, ils ont repris l'ancienne crémerie de la rue des Brasseurs. Chaque légume qui entre au menu a son temps de cuisson, écrit à la craie au-dessus de la marmite.",
            signature: "",
            imageUrl: img(P.vegBasket, 1400),
            imageAlt: "Panier rempli de légumes du marché",
            imageSide: "left",
          }],
          ["Features", {
            layout: "years",
            heading: "Depuis 2022",
            items: [
              { title: "2022", description: "Ouverture, avec trois soupes et quatre tabourets." },
              { title: "2023", description: "Le bocal consigné, pour le soir." },
              { title: "2025", description: "Quarante temps de cuisson au mur." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Bavard, Namur",
        description: "Commander des bocaux de soupe ou une marmite pour un groupe chez Bavard, rue des Brasseurs 41 à Namur.",
        sections: [
          ["ContactForm", {
            tone: "muted",
            headingLevel: "h1",
            layout: "message",
            anchorId: "commander",
            heading: "Commander",
            intro: "Pour plus de cinq bocaux ou une marmite entière, écrivez-nous la veille.",
            highlights: [
              { title: "Bocaux", description: "5 à 20 litres, prêts à 11 h 30 le lendemain." },
              { title: "La marmite", description: "15 litres pour un bureau, livrée à vélo dans Namur, 85 €." },
              { title: "Votre légume", description: "Inès l'achète au marché du samedi, demandez-le 48 h avant." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la commande",
          }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "board",
            heading: "Rue des Brasseurs 41",
            note: "À quatre minutes à pied de la place d'Armes. Le comptoir ferme quand la marmite est vide.",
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
