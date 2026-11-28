import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue du Moulin 18\n5030 Gembloux";
const MAP = osm("Rue du Moulin 18, 5030 Gembloux");
const PHONE = "+32 81 61 27 93";
const EMAIL = "fournil@carnet-de-mouture.example";
const HOURS = [
  { days: "Mercredi – Vendredi", time: "07:30 – 18:30" },
  { days: "Samedi", time: "07:00 – 16:00" },
  { days: "Dimanche – Mardi", time: "Fermé (on moud)" },
];

const GRAINS = [
  { common: "Froment", latin: "Triticum aestivum", field: "Lonzée, chez Michel Dethier", harvest: "Juillet 2026", grind: "T80, meule de pierre", bread: "Le pain du moulin", ear: "froment" as const },
  { common: "Épeautre", latin: "Triticum spelta", field: "Sauvenière, chez Hélène", harvest: "Août 2026", grind: "T110, mouture fraîche", bread: "Le pain d'épeautre", ear: "epeautre" as const },
  { common: "Seigle", latin: "Secale cereale", field: "Bossière, chez les Gilson", harvest: "Juillet 2026", grind: "T130, intégrale", bread: "Le seigle de quatre jours", ear: "seigle" as const },
  { common: "Sarrasin", latin: "Fagopyrum esculentum", field: "Corroy-le-Château", harvest: "Septembre 2026", grind: "Farine blanche, tamisée", bread: "Les galettes du samedi", ear: "sarrasin" as const },
];

export const mouture: RestaurantSeed = {
  id: "demo-resto-mouture",
  name: "Carnet de Mouture",
  domain: "carnet-de-mouture.localhost",
  theme: "mouture",
  motion: "calm",
  signature: "Herbier",
  showcase: {
    style: "Botanical illustration",
    city: "Gembloux",
    concept: "Moulin-boulangerie, quatre farines du village",
    layers: ["planches d'herbier alternées, dessin à gauche puis à droite", "papier d'herbier, filets fins, étiquettes réglées, rayon 2 px", "Libre Baskerville et son italique latine, Raleway, numéros de planche romains"],
    character: "La photo montée comme une planche d'herbier numérotée, un épi dessiné à la plume à côté du nom ; puis chaque farine en spécimen, avec son nom latin, son champ et sa mouture.",
    heroImage: img(P.millstone, 900),
  },
  pages: sitePages(
    "mouture",
    {
      variant: "centered",
      brand: "Carnet de Mouture",
      links: [{ label: "Le moulin", href: "/" }, { label: "Les pains", href: "/carte" }, { label: "Le carnet", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "herbarium",
      brand: "Carnet de Mouture",
      address: ADDRESS,
      facts: [{ label: "Meule", value: "pierre de La Ferté, 1,2 m" }, { label: "Moulu", value: "le lundi et le mardi" }, { label: "Champs", value: "quatre, à moins de 9 km" }, { label: "Gare", value: "Gembloux, 11 min à pied" }],
      note: "Chaque sac est noté dans le carnet : le champ, la date, le réglage de la meule.",
      text: "© 2026 Carnet de Mouture",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Carnet de Mouture — moulin-boulangerie, Gembloux",
        description: "Moulin-boulangerie à Gembloux : quatre farines moulues sur meule de pierre avec les grains de quatre champs voisins, pains au levain du mercredi au samedi.",
        sections: [
          ["ShowcaseHero", {
            layout: "plate",
            badge: "Moulin-boulangerie, Gembloux",
            heading: "Carnet de Mouture",
            subheading: "Quatre grains de quatre champs à moins de neuf kilomètres, moulus le lundi sur une meule de pierre, cuits au levain du mercredi au samedi.",
            primaryLabel: "Commander un pain",
            primaryHref: "/contact",
            secondaryLabel: "Les pains",
            secondaryHref: "/carte",
            images: [{ url: img(P.millstone, 1200), alt: "Meule de pierre couverte de farine" }],
            boardTitle: "Fournée du jour",
            board: [
              { name: "Sortie", price: "7 h 30 et 11 h" },
              { name: "Pain du moulin", price: "4,80 € le kilo" },
              { name: "Commande", price: "la veille, 16 h" },
            ],
            note: "meule n° 1, 1931",
            tone: "default",
          }],
          ["Story", {
            layout: "split",
            eyebrow: "Au moulin",
            heading: "Anne règle la meule",
            body: "Anne Collignon a appris à rhabiller une meule chez un meunier de la Gette. Le lundi elle moud, le mardi elle tamise, le mercredi elle cuit.\n\nLe carnet qui donne son nom à la maison est posé sur le coffre de la meule : chaque sac y est noté, avec le champ et l'écartement des pierres.",
            signature: "Anne Collignon",
            imageUrl: img(P.flourHands, 1400),
            imageAlt: "Mains qui pétrissent une pâte dans la farine",
            imageSide: "left",
            tone: "muted",
          }],
          ["Herbier", {
            eyebrow: "Le carnet",
            heading: "Les grains du moulin",
            intro: "Une planche par farine, comme dans les herbiers de la faculté d'agronomie, au bout de la rue.",
            grains: GRAINS,
            footnote: "Le sarrasin n'est pas un blé : il ne contient pas de gluten, le moulin, si.",
            tone: "default",
          }],
          ["Features", {
            layout: "chronology",
            heading: "La semaine du moulin",
            items: [
              { title: "Lundi", description: "On moud le froment et l'épeautre." },
              { title: "Mardi", description: "Seigle et sarrasin, puis on tamise." },
              { title: "Mercredi", description: "Première fournée, 7 h 30." },
            ],
          }],
          ["ContactForm", {
            layout: "specimen",
            anchorId: "commander",
            heading: "Commander pour demain",
            intro: "Les grandes miches se commandent la veille avant 16 h. On les met de côté, à votre nom.",
            highlights: [
              { title: "Miche de 2 kg", description: "la veille, 16 h." },
              { title: "Farine en sac", description: "1 ou 5 kg, moulue le lundi." },
              { title: "Galettes", description: "le samedi seulement." },
            ],
            showPhone: true,
            submitLabel: "Mettre de côté",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Les pains — Carnet de Mouture, Gembloux",
        description: "Les pains au levain, farines et douceurs du Carnet de Mouture à Gembloux, avec les prix et les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Mercredi – samedi",
            heading: "Les pains",
            intro: "Tout est au levain, sauf le cramique. Les prix au kilo sont pesés devant vous.",
            layout: "columns",
            items: [
              { section: "Pains", name: "Pain du moulin", description: "Froment T80, levain de trois jours", price: "4,80 € le kilo", allergens: "gluten", pairing: "", image: "" },
              { section: "Pains", name: "Pain d'épeautre", description: "Épeautre T110, graines de lin", price: "5,60 € le kilo", allergens: "gluten", pairing: "", image: "" },
              { section: "Pains", name: "Seigle de quatre jours", description: "Seigle intégral, moulé, se garde une semaine", price: "5,20 € la pièce", allergens: "gluten", pairing: "", image: "" },
              { section: "Pains", name: "Petit pain au sésame", description: "Froment, sésame torréfié", price: "2 €", allergens: "gluten, sésame", pairing: "", image: "" },
              { section: "Douceurs", name: "Cramique", description: "Raisins, beurre, sucre perlé", price: "4,50 €", allergens: "gluten, œufs, lait", pairing: "", image: "" },
              { section: "Douceurs", name: "Galette de sarrasin", description: "Le samedi, beurre salé", price: "3 €", allergens: "lait", pairing: "", image: "" },
              { section: "Douceurs", name: "Croissant", description: "Farine du moulin, beurre de Sauvenière", price: "2 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Farines", name: "Froment T80", description: "Sac de 1 kg", price: "2,80 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Farines", name: "Sarrasin", description: "Sac de 1 kg, atelier sans tri séparé", price: "3,60 €", allergens: "traces de gluten", pairing: "", image: "" },
            ],
            footnote: "Le pain d'hier se vend moitié prix, sur l'étagère du bas.",
            tone: "default",
          }],
          ["Gallery", {
            frame: "hairline",
            heading: "La fournée",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.loavesRack, 1200), caption: "Les miches de 11 h" },
              { url: img(P.roundLoaf, 900), caption: "Le pain du moulin" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le carnet — Carnet de Mouture, Gembloux",
        description: "Le Carnet de Mouture fait tourner depuis 2022 la meule de 1931 d'un ancien moulin de Gembloux, avec les grains de quatre champs voisins.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "overlap",
            eyebrow: "Depuis 2022",
            heading: "Une meule de 1931",
            body: "La meule vient d'un moulin de la Gette arrêté en 1974. Anne l'a fait démonter, transporter et remonter rue du Moulin, à onze minutes de la gare.\n\nLes grains viennent de quatre fermes qu'on peut rejoindre à vélo. Michel sème le froment, Hélène l'épeautre, les Gilson le seigle ; le sarrasin pousse à Corroy.",
            signature: "",
            imageUrl: img(P.wheatGold, 1600),
            imageAlt: "Champ de blé doré en fin d'été",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Ce que dit le carnet",
            items: [
              { title: "Le champ", description: "Chaque sac porte le nom de la ferme et la parcelle." },
              { title: "L'écartement", description: "En dixièmes de millimètre : plus serré, plus blanc." },
              { title: "La température", description: "Jamais plus de 38 °C à la sortie des pierres." },
            ],
          }],
          ["Gallery", {
            frame: "mount",
            heading: "Au moulin",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.speltEars, 900), caption: "Épeautre, Sauvenière" },
              { url: img(P.doughBall, 900), caption: "Le levain, mercredi 5 h" },
              { url: img(P.buckwheatGroats, 900), caption: "Sarrasin décortiqué" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Carnet de Mouture, Gembloux",
        description: "Commander un pain ou un sac de farine au Carnet de Mouture, rue du Moulin 18 à Gembloux, du mercredi au samedi.",
        sections: [
          ["ContactForm", {
            layout: "specimen",
            headingLevel: "h1",
            anchorId: "commander",
            heading: "Commander",
            intro: "Les commandes de la veille sont prêtes à 11 h, au nom donné. Les boulangeries et restaurants nous écrivent pour la farine en 25 kg.",
            highlights: [
              { title: "Miche de 2 kg", description: "la veille, 16 h." },
              { title: "Farine en 25 kg", description: "une semaine, livrée le jeudi." },
              { title: "Visite du moulin", description: "le premier samedi du mois, 10 h." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la commande",
            tone: "muted",
          }],
          ["HoursAndAddress", {
            layout: "ruled",
            heading: "Rue du Moulin 18",
            note: "Onze minutes à pied de la gare de Gembloux. La porte verte, à côté de la roue.",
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
