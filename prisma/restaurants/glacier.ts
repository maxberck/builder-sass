import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue Grande 88\n5500 Dinant";
const MAP = osm("Rue Grande 88, 5500 Dinant");
const PHONE = "+32 82 69 30 74";
const EMAIL = "bonjour@glacier-mosan.example";
const HOURS = [
  { days: "Mars – octobre", time: "13:00 – 22:00, tous les jours" },
  { days: "Novembre – février", time: "13:00 – 18:30, mercredi – dimanche" },
  { days: "Janvier", time: "Fermé deux semaines" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Commander un bac",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

export const glacier: RestaurantSeed = {
  id: "demo-resto-glacier",
  name: "Glacier Mosan",
  domain: "glacier-mosan.localhost",
  theme: "glacier",
  motion: "warm",
  signature: "Degres",
  showcase: {
    style: "Soft Utility",
    city: "Dinant",
    concept: "Glacier artisanal sur la Meuse",
    layers: ["une échelle de température mesurée, cartes souples posées dessus", "papier avoine, coins 1 rem, aplats sauge et abricot, aucune ombre floue", "Plus Jakarta Sans en minuscules, DM Sans, degrés en mono"],
    character: "Chaque parfum posé sur un thermomètre à la température où il est servi : le sorbet citron à −15 °C, la crème fior di latte à −11 °C, avec sa base et son taux de sucre.",
    heroImage: img(P.gelatoVitrine, 900),
  },
  pages: sitePages(
    "glacier",
    {
      variant: "minimal",
      brand: "Glacier Mosan",
      links: [{ label: "Le glacier", href: "/" }, { label: "Les parfums", href: "/carte" }, { label: "Le labo", href: "/histoire" }, { label: "Commander", href: "/contact" }],
    },
    {
      variant: "shelf",
      brand: "glacier mosan",
      address: ADDRESS,
      facts: [
        { label: "lait", value: "entier, d'une ferme de Sorinnes" },
        { label: "turbine", value: "8 litres à la fois" },
        { label: "bacs", value: "18 en vitrine" },
        { label: "gare", value: "Dinant, 6 min à pied" },
      ],
      note: "Pas de colorant : la pistache est vert-brun, c'est normal.",
      text: "© 2026 Glacier Mosan",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Glacier Mosan — glaces et sorbets, Dinant",
        description: "Glacier artisanal rue Grande à Dinant : 18 parfums turbinés le matin, servis chacun à sa température, sorbets, crèmes et couque de Dinant.",
        sections: [
          ["ShowcaseHero", {
            layout: "utility",
            badge: "Dinant · rue Grande",
            heading: "glacier mosan",
            subheading: "Dix-huit bacs turbinés chaque matin à 9 h, au lait entier d'une ferme de Sorinnes. Chaque parfum a sa température : le citron se sert plus froid que la pistache.",
            primaryLabel: "Les parfums",
            primaryHref: "/carte",
            secondaryLabel: "Commander un bac",
            secondaryHref: "/contact",
            images: [{ url: img(P.gelatoVitrine, 1400), alt: "Différents parfums de glace dans une vitrine réfrigérée" }],
            board: [
              { name: "ouvert", price: "13 h – 18 h 30" },
              { name: "une boule", price: "3,20 €" },
              { name: "turbiné", price: "ce matin, 9 h" },
              { name: "bacs", price: "18" },
            ],
            tone: "default",
          }],
          ["Degres", {
            tone: "default",
            eyebrow: "La vitrine",
            heading: "chaque parfum à sa température",
            intro: "Plus il y a de sucre et d'eau, plus il faut servir froid pour que la boule tienne. Voilà où se place chaque bac.",
            min: -16,
            max: -10,
            flavours: [
              { name: "Sorbet citron", base: "eau, citron de Sicile", temp: -15, sugar: "28 %", note: "le plus froid de la vitrine", price: "3,20 €" },
              { name: "Sorbet framboise", base: "eau, framboises de la vallée", temp: -14, sugar: "26 %", note: "70 % de fruit", price: "3,20 €" },
              { name: "Chocolat noir", base: "eau, cacao 70 %", temp: -13, sugar: "22 %", note: "sans lait", price: "3,40 €" },
              { name: "Couque de Dinant", base: "lait entier, miel", temp: -12, sugar: "20 %", note: "la couque concassée à la main", price: "3,40 €" },
              { name: "Pistache", base: "lait entier, pistaches torréfiées", temp: -11.5, sugar: "18 %", note: "vert-brun, sans colorant", price: "3,60 €" },
              { name: "Fior di latte", base: "lait entier, crème", temp: -11, sugar: "18 %", note: "le lait, rien d'autre", price: "3,20 €" },
            ],
            footnote: "Vitrine réglée par bac : un thermomètre par rangée, relevé à l'ouverture.",
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "soft",
            anchorId: "bac",
            heading: "un bac pour dimanche",
            intro: "Les bacs de 1 litre et de 2,5 litres se commandent la veille, turbinés le matin du retrait.",
            highlights: [
              { title: "la veille", description: "avant 18 h, pour le lendemain." },
              { title: "1 litre", description: "16 €, deux parfums." },
              { title: "2,5 litres", description: "35 €, en sac isotherme." },
            ],
            showPhone: true,
            submitLabel: "commander",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Les parfums — Glacier Mosan, Dinant",
        description: "Les parfums du Glacier Mosan à Dinant : sorbets, crèmes glacées, couque de Dinant, cornets, pots et bacs à emporter.",
        sections: [
          ["Menu", {
            tone: "muted",
            headingLevel: "h1",
            eyebrow: "Cette semaine",
            heading: "les parfums",
            intro: "Une boule 3,20 €, deux boules 5,80 €, trois boules 8 €. Cornet ou pot, même prix.",
            layout: "cards",
            items: [
              { section: "Crèmes", name: "Fior di latte", description: "lait entier, crème", price: "3,20 €", allergens: "lait", pairing: "", image: img(P.scoopVanilla, 800) },
              { section: "Crèmes", name: "Pistache", description: "pistaches torréfiées, sans colorant", price: "3,60 €", allergens: "lait, fruits à coque (pistache)", pairing: "", image: img(P.pistachioScoops, 800) },
              { section: "Crèmes", name: "Couque de Dinant", description: "miel, couque concassée", price: "3,40 €", allergens: "lait, gluten", pairing: "", image: img(P.cupSpoon, 800) },
              { section: "Sorbets", name: "Framboise", description: "70 % de fruit", price: "3,20 €", allergens: "", pairing: "", image: img(P.raspberrySorbet, 800) },
              { section: "Sorbets", name: "Citron", description: "citron de Sicile, zeste", price: "3,20 €", allergens: "", pairing: "", image: "" },
              { section: "Sorbets", name: "Chocolat noir", description: "cacao 70 %, sans lait", price: "3,40 €", allergens: "", pairing: "", image: img(P.chocScoop, 800) },
            ],
            footnote: "Cornets cuits sur place : gluten, œuf, lait. Traces de fruits à coque dans tous les bacs.",
          }],
          ["Features", {
            layout: "margin",
            heading: "Au comptoir",
            items: [
              { title: "Goûter avant", description: "une petite cuillère par parfum, sans limite." },
              { title: "Un bac fini", description: "n'est pas remplacé avant le lendemain matin." },
              { title: "Le pot", description: "en carton compostable ; la cuillère en bois." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le labo — Glacier Mosan, Dinant",
        description: "Le laboratoire du Glacier Mosan à Dinant : la turbine de 8 litres, le lait de Sorinnes et les températures de service.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Le labo", "Une turbine, huit litres", "Trois heures de turbinage chaque matin, de 6 h à 9 h.", P.fiveBowls, "Cinq petits bols de glaces colorées alignés"), layout: "split" }],
          ["Story", {
            tone: "default",
            layout: "quote",
            eyebrow: "Le labo",
            heading: "Pourquoi des températures",
            body: "Un sorbet a plus de sucre et pas de matière grasse : servi à −11 °C, il coule. Une crème servie à −15 °C est dure comme du beurre froid.\n\nAnke Verhoeven a réglé sa vitrine bac par bac en 2020, après dix ans dans un glacier de Bologne. Le matin, elle note la température de chaque rangée sur un carnet.",
            signature: "Anke Verhoeven",
            imageUrl: img(P.tubsWhite, 1400),
            imageAlt: "Des glaces dans des bacs en plastique blanc",
            imageSide: "left",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Glacier Mosan, Dinant",
        description: "Commander un bac de glace à emporter au Glacier Mosan, rue Grande 88 à Dinant.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Commander", "Rue Grande 88", "Sur la rive droite, à six minutes à pied de la gare de Dinant.", P.scoopVanilla, "Une cuillère à glace dans un bac de vanille"), layout: "band" }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "card",
            heading: "le glacier",
            note: "Les chiens ont droit à une boule de yaourt nature, offerte.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "soft",
            anchorId: "bac",
            heading: "la commande",
            intro: "Dites-nous les parfums, la taille et l'heure. On confirme par téléphone.",
            highlights: [
              { title: "bac", description: "1 litre 16 €, 2,5 litres 35 €." },
              { title: "gâteau glacé", description: "6 à 10 parts, 48 h avant, 32 €." },
              { title: "fêtes", description: "chariot de 6 bacs, sur devis." },
            ],
            showPhone: true,
            submitLabel: "envoyer",
          }],
        ],
      },
    ],
  ),
};
