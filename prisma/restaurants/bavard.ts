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

const CAST = [
  { name: "Monsieur Poireau", role: "le grand sec, toujours en retard", line: "Je fonds en vingt minutes, pas une de moins.", dish: "Velouté poireau-pomme de terre", price: "5,50 €", body: "long" as const },
  { name: "Madame Potiron", role: "la ronde, la vedette d'octobre", line: "Un peu de muscade et je chante.", dish: "Potiron, lait de coco, graines grillées", price: "6 €", body: "round" as const },
  { name: "Le Chou Frisé", role: "le dur à cuire", line: "On me croque, on ne me mixe pas.", dish: "Soupe paysanne au chou et lard fumé", price: "6,50 €", body: "leaf" as const },
  { name: "Mademoiselle Betterave", role: "la timide qui tache", line: "Servez-moi froide, avec de l'aneth.", dish: "Bortsch clair, crème aigre", price: "6 €", body: "bulb" as const },
];

export const bavard: RestaurantSeed = {
  id: "demo-resto-bavard",
  name: "Bavard",
  domain: "bavard.localhost",
  theme: "bavard",
  motion: "brutal",
  signature: "Cast",
  showcase: {
    style: "Anthropomorphic",
    city: "Namur",
    concept: "Comptoir de soupes et tartines",
    layers: ["programme de spectacle : distribution en lignes, personnages à gauche", "encre épaisse, crème de pellicule, bandeau de carton titre, iris rond", "Luckiest Guy en capitales, Lexend, prix en chiffres gras"],
    character: "Une photo vue par l'iris rond d'un vieux dessin animé, le nom sur un carton titre, un poireau à gants blancs qui sort du cadre ; puis les légumes de la semaine en distribution, chacun avec son rôle et sa réplique.",
    heroImage: img(P.vegPot, 900),
  },
  pages: sitePages(
    "bavard",
    {
      variant: "ribbon",
      brand: "Bavard",
      tagline: "Lun – sam, 11 h 30 – 15 h · bol du jour 5,50 €",
      links: [{ label: "Le comptoir", href: "/" }, { label: "La carte", href: "/carte" }, { label: "La troupe", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "iris",
      brand: "Bavard",
      address: ADDRESS,
      facts: [{ label: "Soupes", value: "4 par semaine" }, { label: "Bol", value: "5,50 – 6,50 €" }, { label: "Bocal", value: "1 l à emporter, 9 €" }, { label: "Place d'Armes", value: "4 min à pied" }],
      note: "La troupe change le lundi. Les recettes, elles, ne changent pas.",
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
            layout: "iris",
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
          ["Cast", {
            eyebrow: "Cette semaine",
            heading: "La troupe",
            intro: "Par ordre d'entrée en scène. Chaque légume vient du marché du samedi, place d'Armes.",
            characters: CAST,
            footnote: "Bol de 40 cl. Pain de seigle et beurre compris.",
            tone: "default",
          }],
          ["Menu", {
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
            tone: "muted",
          }],
          ["Features", {
            layout: "ruled",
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
            tone: "default",
          }],
          ["Cast", {
            eyebrow: "La semaine prochaine",
            heading: "En répétition",
            intro: "",
            characters: [
              { name: "Le Panais", role: "le doux qu'on oublie", line: "Rôti avant d'être mixé, s'il vous plaît.", dish: "Velouté de panais, noisette", price: "6 €", body: "long" },
              { name: "Mme Carotte", role: "l'éternelle seconde", line: "Cumin, orange, et je passe en tête d'affiche.", dish: "Carotte, cumin, orange", price: "5,50 €", body: "long" },
            ],
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La troupe — Bavard, Namur",
        description: "Bavard a ouvert en 2022 rue des Brasseurs à Namur. Inès dessine les légumes, Thomas fait les soupes : l'histoire du comptoir.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "split",
            eyebrow: "Inès et Thomas",
            heading: "Une illustratrice, un cuisinier, une marmite",
            body: "Inès dessinait des légumes pour des livres d'enfants. Thomas faisait la soupe du personnel dans une brasserie de la Corbeille.\n\nEn 2022, ils ont repris l'ancienne crémerie de la rue des Brasseurs. Chaque légume qui entre au menu reçoit un nom, un caractère et un dessin, accroché au-dessus de la marmite.",
            signature: "",
            imageUrl: img(P.vegBasket, 1400),
            imageAlt: "Panier rempli de légumes du marché",
            imageSide: "left",
            tone: "default",
          }],
          ["Gallery", {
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
            tone: "muted",
          }],
          ["Features", {
            layout: "chronology",
            heading: "Les saisons",
            items: [
              { title: "2022", description: "Ouverture, avec trois soupes et quatre tabourets." },
              { title: "2023", description: "Le bocal consigné, pour le soir." },
              { title: "2025", description: "Quarante légumes dessinés au mur." },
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
            layout: "titlecard",
            headingLevel: "h1",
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
            tone: "muted",
          }],
          ["HoursAndAddress", {
            layout: "board",
            heading: "Rue des Brasseurs 41",
            note: "À quatre minutes à pied de la place d'Armes. Le comptoir ferme quand la marmite est vide.",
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
