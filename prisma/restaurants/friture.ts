import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Quai de la Senne 14\n1070 Anderlecht";
const MAP = osm("Quai de la Senne 14, 1070 Anderlecht");
const PHONE = "+32 2 523 47 81";
const EMAIL = "cornet@friture-de-la-senne.example";
const HOURS = [
  { days: "Mardi – Samedi", time: "11:30 – 14:00 · 17:30 – 22:00" },
  { days: "Dimanche", time: "17:30 – 21:00" },
  { days: "Lundi", time: "Fermé (on change l'huile)" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Commander",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

export const friture: RestaurantSeed = {
  id: "demo-resto-friture",
  name: "Friture de la Senne",
  domain: "friture-de-la-senne.localhost",
  theme: "friture",
  motion: "brutal",
  signature: "Dossier:pricewall",
  showcase: {
    style: "Coastal",
    city: "Anderlecht",
    concept: "Friture de poisson au bord de la Senne",
    layers: ["un prix géant, photo à fond perdu", "bleu de mer du Nord, jaune de pâte", "Ultra et Overpass, prix en très grand"],
    character: "Le prix du cabillaud en géant, le panier à droite jusqu'au bord ; puis quatre poissons avec leur lot, leur bateau et leur poids.",
    heroImage: img(P.fishChipsBasket, 900),
  },
  pages: sitePages(
    "friture",
    {
      variant: "stacked",
      brand: "Friture de la Senne",
      links: [{ label: "La friture", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Le quai", href: "/histoire" }, { label: "Commander", href: "/contact" }],
      tagline: "Poisson de la criée d'Ostende, frit en huit minutes",
    },
    {
      variant: "hoursled",
      brand: "Friture de la Senne",
      address: ADDRESS,
      facts: [{ label: "Poisson", value: "criée d'Ostende, 6 h" }, { label: "Huile", value: "changée le lundi" }, { label: "Métro", value: "Clemenceau, 5 min" }],
      note: "Le poisson part d'Ostende à 7 h, il est dans la pâte à 11 h.",
      text: "© 2026 Friture de la Senne",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Friture de la Senne — poisson frit, Anderlecht",
        description: "Friture de poisson sur le quai de la Senne à Anderlecht : cabillaud, plie et merlan achetés le matin à la criée d'Ostende, frits à la commande.",
        sections: [
          ["ShowcaseHero", {
            layout: "bigprice",
            badge: "Quai de la Senne · dès 11 h 30",
            heading: "Friture de la Senne",
            subheading: "Le poisson est acheté à 6 h à la criée d'Ostende et frit à la commande, dans une pâte à la bière qui repose depuis la veille.",
            primaryLabel: "Commander",
            primaryHref: "/contact",
            secondaryLabel: "La carte",
            secondaryHref: "/carte",
            images: [{ url: img(P.fishChipsBasket, 1200), alt: "Poisson frit et frites dans un panier" }],
            board: [
              { name: "Cabillaud", price: "14 €" },
              { name: "Frites", price: "3,80 €" },
              { name: "Prêt en", price: "8 min" },
            ],
            tone: "default",
          }],
          ["Features", {
            layout: "numbered",
            heading: "Commander",
            items: [
              { title: "On choisit le poisson", description: "Sur le tableau gravé au-dessus du comptoir, selon la criée du matin." },
              { title: "On attend huit minutes", description: "Le poisson part dans l'huile quand vous payez, pas avant." },
              { title: "On mange sur le quai", description: "Six tables dehors face à la Senne, ou en cornet pour la route." },
            ],
          }],
          ["Dossier", {
            layout: "pricewall",
            tone: "muted",
            eyebrow: "Criée d'Ostende, 6 h",
            heading: "Le poisson du jour",
            intro: "Quatre poissons au plus chaque matin. Le lot et le bateau sont notés sous chaque prix.",
            items: [
              { name: "Cabillaud", note: "Lot 214, bateau O.82. Pâte à la bière. Poisson, gluten.", price: "14 €", value: "180", unit: "g", group: "", image: img(P.fishChipsTray, 1600), imageAlt: "Poisson pané et frites dans une barquette" },
              { name: "Plie entière", note: "Lot 198, bateau Z.505. Farinée. Poisson, gluten.", price: "13 €", value: "350", unit: "g", group: "", image: "", imageAlt: "" },
              { name: "Merlan", note: "Lot 231, bateau O.82. Deux filets, chapelure. Poisson, gluten, œuf.", price: "11 €", value: "160", unit: "g", group: "", image: "", imageAlt: "" },
              { name: "Grondin en goujonnettes", note: "Lot 240, bateau N.39. Épuisé à 13 h aujourd'hui. Poisson, gluten.", price: "12 €", value: "150", unit: "g", group: "", image: "", imageAlt: "" },
            ],
            footnote: "Quand un poisson est fini, sa ligne reste jusqu'au lendemain, barrée au comptoir.",
          }],
          ["Gallery", {
            tone: "default",
            frame: "hard",
            heading: "Au comptoir",
            intro: "",
            layout: "masonry",
            images: [
              { url: img(P.fryerBasket, 900), caption: "Le panier, à 180 °C" },
              { url: img(P.fishChipsBox, 900), caption: "Le cornet à emporter" },
              { url: img(P.wholeFishBoard, 900), caption: "Le cabillaud, avant la pâte" },
              { url: img(P.friesBasket, 900), caption: "Les frites, deux bains" },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Friture de la Senne, Anderlecht",
        description: "La carte de la Friture de la Senne : poissons frits, frites, sauces maison et boissons, avec les prix et les allergènes.",
        sections: [
          ["ShowcaseHero", { ...STAGE("La carte", "Frit à la commande", "Le poisson du jour selon la criée, des frites en deux bains, six sauces faites le matin.", P.friedFishPlate, "Poisson frit servi sur une assiette blanche"), layout: "band" }],
          ["Menu", {
            tone: "muted",
            eyebrow: "Mardi – dimanche",
            heading: "Poissons, frites, sauces",
            intro: "Tout est frit dans du blanc de bœuf, sauf le grondin, au tournesol.",
            layout: "cards",
            items: [
              { section: "Poissons", name: "Cabillaud", description: "180 g, pâte à la bière, citron", price: "14 €", allergens: "poisson, gluten", pairing: "", image: img(P.fishChipsTray, 800) },
              { section: "Poissons", name: "Plie entière", description: "Farinée, beurre noisette", price: "13 €", allergens: "poisson, gluten, lait", pairing: "", image: img(P.friedFishPlate, 800) },
              { section: "Poissons", name: "Merlan", description: "Deux filets, chapelure", price: "11 €", allergens: "poisson, gluten, œufs", pairing: "", image: "" },
              { section: "Frites et sauces", name: "Cornet de frites", description: "Bintje, deux bains", price: "3,80 €", allergens: "", pairing: "", image: img(P.friesBasket, 800) },
              { section: "Frites et sauces", name: "Tartare maison", description: "Câpres, cornichons, persil", price: "1,20 €", allergens: "œufs, moutarde", pairing: "", image: "" },
              { section: "Frites et sauces", name: "Mayonnaise au citron", description: "", price: "1 €", allergens: "œufs, moutarde", pairing: "", image: "" },
              { section: "Boire", name: "Bière blonde de Bruxelles", description: "33 cl", price: "3,50 €", allergens: "gluten", pairing: "", image: "" },
            ],
            footnote: "Allergies : demandez la friteuse du fond, réservée au sans-gluten le mardi.",
          }],
          ["Features", {
            layout: "margin",
            heading: "Les règles du quai",
            items: [
              { title: "Pas de réservation", description: "Sauf pour les commandes de dix cornets et plus." },
              { title: "Les mouettes", description: "On ne les nourrit pas ; elles s'en chargent toutes seules." },
              { title: "Le lundi", description: "Fermé : on vide, on nettoie, on change l'huile." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le quai — Friture de la Senne, Anderlecht",
        description: "Rachid et Els ont ouvert la Friture de la Senne en 2020 dans une ancienne baraque d'éclusier, sur le quai de la Senne à Anderlecht.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Depuis 2020", "Le quai", "Une baraque d'éclusier, six tables dehors, et la Senne qui passe à découvert.", P.fryerSteel, "Friteuse en acier dans une cuisine"), layout: "editorial" }],
          ["Features", {
            layout: "sentence",
            heading: "Le quai",
            items: [
              { title: "1931", description: "La baraque de l'éclusier est construite." },
              { title: "2020", description: "Rachid et Els y installent deux friteuses." },
              { title: "2024", description: "Six tables dehors, face à la Senne." },
            ],
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "Rachid et Els",
            heading: "Une friture d'Ostendais à Bruxelles",
            body: "Rachid a appris la friture sur la digue d'Ostende, Els la gravure aux Beaux-Arts de Bruxelles. En 2020, ils reprennent une baraque d'éclusier au bord de la Senne, à l'endroit où la rivière ressort de terre.\n\nLe tableau du jour, au-dessus du comptoir, est un bloc de lino qu'Els grave chaque semaine.",
            signature: "Rachid & Els",
            imageUrl: img(P.linocutBlock, 1400),
            imageAlt: "Gravure sur linoléum en noir sur papier crème",
            imageSide: "right",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Friture de la Senne, Anderlecht",
        description: "Commander à la Friture de la Senne, quai de la Senne 14 à Anderlecht : grandes commandes, fêtes de quartier et horaires.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Commander", "Quai de la Senne 14", "Pour dix cornets et plus, écrivez-nous la veille : on prévoit le poisson à la criée.", P.fishChipsTray, "Poisson pané et frites dans une barquette"), layout: "centered" }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "board",
            heading: "Le quai",
            note: "Cinq minutes à pied du métro Clemenceau. La baraque verte au bout du quai, côté écluse.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "inverse",
            anchorId: "commander",
            heading: "Grandes commandes",
            intro: "La criée ferme à 7 h : on commande le poisson la veille, donc vous aussi.",
            highlights: [
              { title: "Dix cornets et plus", description: "la veille avant 18 h." },
              { title: "Fête de quartier", description: "friteuse sur place, deux semaines avant." },
              { title: "Le vendredi", description: "plus de cabillaud ; prévoyez un jour d'avance." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la commande",
          }],
        ],
      },
    ],
  ),
};
