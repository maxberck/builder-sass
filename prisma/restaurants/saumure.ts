import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue des Chapeliers 18\n7500 Tournai";
const MAP = osm("Rue des Chapeliers 18, 7500 Tournai");
const PHONE = "+32 69 84 27 15";
const EMAIL = "bocaux@la-saumure.example";
const HOURS = [
  { days: "Mardi – vendredi", time: "11:30 – 15:00 (cantine) · 15:00 – 18:30 (bocaux)" },
  { days: "Samedi", time: "10:00 – 17:00" },
  { days: "Dimanche – lundi", time: "Fermé" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Réserver des bocaux",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

export const saumure: RestaurantSeed = {
  id: "demo-resto-saumure",
  name: "La Saumure",
  domain: "la-saumure.localhost",
  theme: "fermenterie",
  motion: "warm",
  signature: "Bocaux",
  showcase: {
    style: "Micrographics",
    city: "Tournai",
    concept: "Cantine de lacto-fermentation et épicerie de bocaux",
    layers: ["grille de petits multiples, cellules partagées par un filet", "papier de saumure, filets d'un pixel, marques de données magenta et vert aneth", "Geist Mono en titres, Geist, codes B-07 et pH en mono"],
    character: "Chaque bocal de l'étagère devient une cellule de tableau : son code, son sel, sa courbe de pH relevée à la main et les jours qui restent avant de l'ouvrir.",
    heroImage: img(P.jarsCave, 900),
  },
  pages: sitePages(
    "saumure",
    {
      variant: "minimal",
      brand: "La Saumure",
      links: [{ label: "La cantine", href: "/" }, { label: "Ce midi", href: "/carte" }, { label: "Le sel", href: "/histoire" }, { label: "Bocaux", href: "/contact" }],
    },
    {
      variant: "nodes",
      brand: "La Saumure",
      address: ADDRESS,
      facts: [
        { label: "Sel", value: "gris de Guérande, 2 à 3 %" },
        { label: "Cave", value: "14 °C toute l'année" },
        { label: "Consigne", value: "0,50 € le bocal, rendu lavé" },
        { label: "Gare", value: "Tournai, 9 min à pied" },
      ],
      note: "Un bocal ouvert trop tôt ne se rattrape pas. On attend la courbe.",
      text: "© 2026 La Saumure",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "La Saumure — cantine de fermentation, Tournai",
        description: "Cantine du midi et épicerie de légumes lacto-fermentés rue des Chapeliers à Tournai : choucroute crue, kimchi, miso d'orge, kombucha.",
        sections: [
          ["ShowcaseHero", {
            layout: "micro",
            badge: "SAU-01 · Tournai",
            heading: "La Saumure",
            subheading: "Une cantine du midi et une étagère de 40 bocaux : chou, carottes, betteraves, miso d'orge. Le bol du jour est prêt à 11 h 30, et il est fini vers 14 h.",
            primaryLabel: "Ce midi",
            primaryHref: "/carte",
            secondaryLabel: "Réserver des bocaux",
            secondaryHref: "/contact",
            images: [{ url: img(P.jarsCave, 1400), alt: "De grandes jarres en céramique alignées dans une cave sombre" }],
            boardTitle: "Relevé du jour",
            board: [
              { name: "Bocaux ouverts", price: "14" },
              { name: "Sel moyen", price: "2,3 %" },
              { name: "Cave", price: "14 °C" },
              { name: "Bol du jour", price: "14 €" },
            ],
            note: "cave · 12 jarres · 14 °C",
            tone: "default",
          }],
          ["Features", {
            layout: "numbered",
            heading: "Fermenter, en trois gestes",
            items: [
              { title: "Saler", description: "2 % du poids des légumes, pesé au gramme. Moins, ça moisit ; plus, rien ne se passe." },
              { title: "Tasser", description: "Les légumes sous leur jus, sans air. Une pierre de grès fait le poids." },
              { title: "Attendre", description: "14 °C, à l'obscurité. On mesure le pH tous les trois jours et on ouvre sous 3,6." },
            ],
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "La cantine",
            heading: "Une ancienne chapellerie, une cave à 14 °C",
            body: "Inès Mahieu a ouvert La Saumure en 2023 dans la chapellerie de son arrière-grand-père. La cave voûtée garde 14 °C toute l'année : la température d'une bonne choucroute.\n\nLes légumes viennent du marché de la Grand-Place, le samedi, chez Didier, maraîcher à Froyennes. Le chou de novembre devient la choucroute de décembre.",
            signature: "Inès Mahieu",
            imageUrl: img(P.cellarPreserves, 1400),
            imageAlt: "Des bocaux de conserves alignés sur les étagères d'une cave en pierre",
            imageSide: "left",
          }],
          ["Bocaux", {
            tone: "default",
            eyebrow: "Journal des bocaux",
            heading: "Sur l'étagère cette semaine",
            intro: "Chaque bocal a un code, un sel et une courbe : le pH relevé à la main tous les trois jours. Sous 3,6, il est prêt.",
            jars: [
              { code: "B-03", name: "Chou blanc, carvi", brine: "2 %", started: "3.11", days: 25, target: 28, readings: "0:6.2, 3:4.7, 7:3.9, 14:3.6, 25:3.4", note: "La choucroute crue du bol de décembre." },
              { code: "B-07", name: "Kimchi de chou de Milan", brine: "2,5 %", started: "18.11", days: 11, target: 14, readings: "0:6.0, 3:5.1, 7:4.3, 11:3.9", note: "Version sans poisson, piment de Corée." },
              { code: "B-09", name: "Carottes, gingembre", brine: "3 %", started: "21.11", days: 8, target: 10, readings: "0:6.3, 4:4.6, 8:4.0", note: "" },
              { code: "B-12", name: "Miso d'orge", brine: "11 %", started: "2.03", days: 272, target: 365, readings: "0:6.0, 90:5.4, 180:5.1, 272:4.9", note: "Ouvert en mars, pour un an." },
              { code: "B-14", name: "Kombucha au thé noir", brine: "sucre 7 %", started: "21.11", days: 8, target: 10, readings: "0:4.2, 4:3.6, 8:3.1", note: "" },
              { code: "B-15", name: "Kvas de betterave", brine: "2 %", started: "23.11", days: 6, target: 7, readings: "0:6.1, 3:4.4, 6:3.8", note: "Servi au verre le samedi." },
            ],
            footnote: "Relevés au pH-mètre de table, étalonné le lundi.",
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "metadata",
            anchorId: "bocaux",
            heading: "Réserver des bocaux",
            intro: "Les bocaux de 500 g partent vite le samedi. Réservez-les : on les sort de la cave pour vous.",
            highlights: [
              { title: "Délai", description: "48 h avant le retrait." },
              { title: "Format", description: "500 g (6,50 €) ou 1 kg (11 €)." },
              { title: "Consigne", description: "0,50 € par bocal, rendue au retour." },
            ],
            showPhone: false,
            submitLabel: "Réserver",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Ce midi — La Saumure, Tournai",
        description: "La carte du midi de La Saumure à Tournai : bol du jour, soupe miso d'orge, tartines à la choucroute crue, kombucha et kvas.",
        sections: [
          ["Menu", {
            tone: "muted",
            headingLevel: "h1",
            eyebrow: "Mardi – samedi, dès 11 h 30",
            heading: "Ce midi",
            intro: "Tout ce qui est fermenté l'a été ici, dans la cave. Le reste vient du marché du samedi.",
            layout: "columns",
            items: [
              { section: "Bols", name: "Bol du jour", description: "orge perlé, légumes de B-03 et B-09, œuf mollet, sauce miso", price: "14 €", allergens: "gluten, œuf, soja", pairing: "", image: "" },
              { section: "Bols", name: "Bol végétal", description: "riz complet, kimchi B-07, tofu fumé, sésame", price: "13,50 €", allergens: "soja, sésame", pairing: "", image: "" },
              { section: "Bols", name: "Soupe miso d'orge", description: "miso B-12, poireau, champignons, algue", price: "6,50 €", allergens: "gluten, soja", pairing: "", image: "" },
              { section: "Tartines", name: "Choucroute crue, vieux fromage", description: "pain au levain, choucroute B-03, fromage de Herve affiné", price: "9,50 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Tartines", name: "Betterave, raifort", description: "pain de seigle, betteraves lacto, crème au raifort", price: "9 €", allergens: "gluten, lait, moutarde", pairing: "", image: "" },
              { section: "Au verre", name: "Kombucha au thé noir", description: "B-14, 25 cl", price: "3,80 €", allergens: "", pairing: "", image: "" },
              { section: "Au verre", name: "Kvas de betterave", description: "B-15, 15 cl, le samedi", price: "3,50 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Les codes renvoient aux bocaux de l'étagère : demandez à goûter avant d'acheter.",
          }],
          ["Features", {
            layout: "ruled",
            heading: "À la cantine",
            items: [
              { title: "On commande au comptoir", description: "et on s'assied où il y a de la place : 22 couverts, une grande table." },
              { title: "Le bol est fini vers 14 h", description: "on n'en prépare pas d'autre." },
              { title: "Bocaux rendus lavés", description: "0,50 € de consigne rendus en monnaie ou en kombucha." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le sel — La Saumure, Tournai",
        description: "Pourquoi 2 % de sel et 14 °C : la lacto-fermentation telle qu'on la pratique à La Saumure, rue des Chapeliers à Tournai.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Le sel", "2 %, 14 °C, trois semaines", "Les trois chiffres qui font une choucroute.", P.cabbageHalf, "Un demi-chou rouge coupé sur fond noir"), layout: "title" }],
          ["Features", {
            layout: "sentence",
            heading: "Rue des Chapeliers",
            items: [
              { title: "1921", description: "Albert Mahieu ouvre sa chapellerie et creuse la cave." },
              { title: "1987", description: "La chapellerie ferme ; la cave garde ses 14 °C." },
              { title: "2023", description: "Inès y range ses premiers bocaux." },
            ],
          }],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "Le sel",
            heading: "Ce que fait le sel",
            body: "Le sel ne conserve pas les légumes : il fait de la place. À 2 %, il freine les moisissures et laisse travailler les bactéries lactiques, qui transforment les sucres du chou en acide.\n\nQuand le pH passe sous 3,6, plus rien de dangereux ne pousse. C'est ce que mesure la courbe de chaque bocal.",
            signature: "Inès Mahieu",
            imageUrl: img(P.dillPickles, 1400),
            imageAlt: "Un bocal de cornichons à l'aneth vu par le dessus",
            imageSide: "right",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Bocaux — La Saumure, Tournai",
        description: "Réserver des bocaux de légumes lacto-fermentés à La Saumure, rue des Chapeliers 18 à Tournai.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Bocaux", "Rue des Chapeliers 18", "À neuf minutes à pied de la gare de Tournai, derrière la cathédrale.", P.preservesShelf, "Une étagère de bocaux de légumes conservés"), layout: "band" }],
          ["ContactForm", {
            tone: "default",
            layout: "metadata",
            anchorId: "bocaux",
            heading: "La réservation",
            intro: "Dites-nous quels codes et combien. On répond le jour même.",
            highlights: [
              { title: "Codes", description: "B-03, B-07… voir le journal des bocaux." },
              { title: "Groupes", description: "atelier de fermentation, 8 personnes, 35 €." },
              { title: "Restaurants", description: "seaux de 5 kg sur commande." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
          }],
          ["HoursAndAddress", {
            tone: "muted",
            layout: "card",
            heading: "La cantine",
            note: "La cave ne se visite qu'avec l'atelier du samedi.",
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
