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
      links: [{ label: "Le comptoir", href: "/" }, { label: "La carte", href: "/carte" }, { label: "La semaine", href: "/histoire" }, { label: "Commander", href: "/contact" }],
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
            subheading: "Quatre soupes par semaine, chacune avec son légume vedette. Un bol, une tartine, servis en trois minutes au comptoir.",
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
              { url: img(P.pumpkinWindow, 900), caption: "Madame Potiron, saison 2025" },
            ],
          }],
          ["Features", {
            layout: "margin",
            heading: "Le règlement du comptoir",
            items: [
              { title: "On ne réchauffe pas", description: "La soupe sort de la marmite, à 75 °C. Soufflez." },
              { title: "Le bocal revient", description: "Rapportez-le propre : 1 € de moins sur le suivant." },
              { title: "Pas de carte, pas de souci", description: "On prend les pièces, la carte et le virement." },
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
            intro: "Quatre soupes, trois tartines, deux desserts. Tout est végétarien sauf ce qui est marqué.",
            layout: "cards",
            items: [
              { section: "Soupes", name: "Velouté poireau-pomme de terre", description: "Monsieur Poireau, crème crue", price: "5,50 €", allergens: "lait, céleri", pairing: "", image: img(P.soupBowlBlue, 800) },
              { section: "Soupes", name: "Potiron, lait de coco", description: "Madame Potiron, graines grillées", price: "6 €", allergens: "", pairing: "", image: img(P.pumpkinBowls, 800) },
              { section: "Soupes", name: "Soupe paysanne au chou", description: "Le Chou Frisé, lard fumé (viande)", price: "6,50 €", allergens: "céleri", pairing: "", image: img(P.vegPot, 800) },
              { section: "Tartines", name: "Fromage blanc, radis", description: "Seigle de Jambes", price: "4,50 €", allergens: "gluten, lait", pairing: "", image: img(P.tartinesTomato, 800) },
              { section: "Tartines", name: "Pâté de campagne", description: "Cornichons, moutarde", price: "5 €", allergens: "gluten, moutarde, sulfites", pairing: "", image: img(P.tartinesBoard, 800) },
              { section: "Desserts", name: "Compote de pommes tièdes", description: "Cannelle, crumble", price: "3,50 €", allergens: "gluten, lait", pairing: "", image: "" },
            ],
            footnote: "Bocal d'un litre à emporter : 9 €, le bocal consigné 1 €.",
          }],
          ["Dossier", {
            layout: "rows",
            tone: "muted",
            eyebrow: "Cette semaine",
            heading: "Aussi au comptoir",
            intro: "",
            items: [
              { name: "Velouté poireau-pomme de terre", note: "Poireau de Wépion, beurre, bouillon de légumes. Lait, céleri.", price: "5,50 €", value: "20", unit: "min", group: "", image: img(P.leeksCarrots, 900), imageAlt: "Poireaux et carottes sur un étal" },
              { name: "Potiron, lait de coco, graines grillées", note: "Un peu de muscade à la fin. Céleri.", price: "6 €", value: "35", unit: "min", group: "", image: img(P.pumpkinBowls, 900), imageAlt: "Deux bols de soupe de potiron" },
              { name: "Soupe paysanne au chou et lard fumé", note: "Le chou reste en morceaux, on ne le mixe pas. Céleri.", price: "6,50 €", value: "50", unit: "min", group: "", image: img(P.soupBowlBlue, 900), imageAlt: "Bol de soupe claire aux légumes" },
            ],
            footnote: "",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La semaine — Bavard, Namur",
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
            heading: "Les saisons",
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
              { title: "Le dessin", description: "Inès dessine votre légume préféré, 48 h à l'avance." },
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
