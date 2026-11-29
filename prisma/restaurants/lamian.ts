import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Chaussée de Bruxelles 211\n1190 Forest";
const MAP = osm("Chaussée de Bruxelles 211, 1190 Forest");
const PHONE = "+32 2 344 19 86";
const EMAIL = "bol@lamian-forest.example";
const HOURS = [
  { days: "Mardi – samedi", time: "11:45 – 14:30 · 18:00 – 21:30" },
  { days: "Dimanche", time: "12:00 – 15:00" },
  { days: "Lundi", time: "Fermé" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Réserver",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

export const lamian: RestaurantSeed = {
  id: "demo-resto-lamian",
  name: "Lamian de Forest",
  domain: "lamian-forest.localhost",
  theme: "lamian",
  motion: "deco",
  signature: "Calibres",
  showcase: {
    style: "Type Specimen",
    city: "Forest, Bruxelles",
    concept: "Nouilles tirées à la main, bouillon de bœuf",
    layers: ["échelle de corps 18 → 72, une ligne par calibre", "papier farine, filets fins, une seule marque mesurée : la règle du millimètre", "Besley (Clarendon), Commissioner, corps et millimètres en mono"],
    character: "Les sept largeurs de nouilles présentées comme le spécimen d'un caractère : chaque nom sur une échelle de corps, une règle aussi épaisse que la nouille, le bol qui va avec.",
    heroImage: img(P.noodleFlourHands, 900),
  },
  pages: sitePages(
    "lamian",
    {
      variant: "centered",
      brand: "Lamian de Forest",
      links: [{ label: "Le comptoir", href: "/" }, { label: "Les bols", href: "/carte" }, { label: "La pâte", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "ladder",
      brand: "Lamian",
      address: ADDRESS,
      facts: [
        { label: "Pâte", value: "farine, eau, sel, pétrie à 7 h" },
        { label: "Bouillon", value: "os de bœuf, 12 heures" },
        { label: "Tram", value: "82 et 97, arrêt Saint-Denis" },
        { label: "Places", value: "28, dont 8 au comptoir" },
      ],
      note: "Toutes les nouilles sont tirées à la commande, sous vos yeux.",
      text: "© 2026 Lamian de Forest",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Lamian de Forest — nouilles tirées à la main",
        description: "Nouilles tirées à la main à la commande, chaussée de Bruxelles à Forest : sept calibres, bouillon de bœuf clair, piment à l'huile.",
        sections: [
          ["ShowcaseHero", {
            layout: "specimen",
            badge: "Spécimen n° 1 · Forest",
            heading: "Lamian",
            subheading: "Une pâte, sept calibres, tirés à la main devant vous en quarante secondes. Le bol de bœuf au bouillon clair coûte 12,50 €, et vous choisissez la largeur.",
            primaryLabel: "Les bols",
            primaryHref: "/carte",
            secondaryLabel: "Réserver",
            secondaryHref: "/contact",
            images: [{ url: img(P.noodleFlourHands, 1400), alt: "Des mains farinées tiennent un faisceau de nouilles fraîches" }],
            board: [
              { name: "Tirée en", price: "40 s" },
              { name: "Bouillon", price: "12 h" },
              { name: "Bol de bœuf", price: "12,50 €" },
            ],
            tone: "default",
          }],
          ["Menu", {
            tone: "muted",
            eyebrow: "Ce midi",
            heading: "Trois bols",
            intro: "Le reste de la carte est sur la page Les bols.",
            layout: "cards",
            items: [
              { section: "Bols", name: "Bœuf, bouillon clair", description: "bouillon d'os 12 h, radis blanc, coriandre, huile pimentée", price: "12,50 €", allergens: "gluten, céleri, sésame", pairing: "", image: img(P.noodleBowl2, 800) },
              { section: "Bols", name: "Agneau sauté au cumin", description: "nouilles larges, oignon, piment séché", price: "14 €", allergens: "gluten, soja", pairing: "", image: img(P.yellowNoodlesBowl, 800) },
              { section: "Bols", name: "Nouilles froides, sésame", description: "concombre, sauce sésame, vinaigre noir", price: "11 €", allergens: "gluten, sésame, soja", pairing: "", image: img(P.noodleBlackBowl, 800) },
            ],
            footnote: "",
          }],
          ["Story", {
            tone: "default",
            layout: "split",
            eyebrow: "Le comptoir",
            heading: "Quarante secondes par bol",
            body: "Wei Zhang a appris à tirer la pâte à Lanzhou, chez son oncle, pendant deux ans. À Forest depuis 2021, il tire chaque bol à la commande : il plie, étire et frappe la pâte sur le marbre jusqu'à la largeur demandée.\n\nLe bouillon d'os de bœuf cuit douze heures, de 21 h à 9 h. Il doit rester clair : on y voit le fond du bol.",
            signature: "Wei Zhang",
            imageUrl: img(P.noodleBundle, 1400),
            imageAlt: "Un faisceau de nouilles fraîches en gros plan",
            imageSide: "right",
          }],
          ["Calibres", {
            tone: "muted",
            eyebrow: "Spécimen",
            heading: "Sept calibres, une pâte",
            intro: "Le nom de chaque largeur, ce qu'il veut dire, son épaisseur réelle et le bol où il va le mieux.",
            gauges: [
              { name: "Maoxi", meaning: "fin comme un cheveu", mm: 1, bowl: "Bouillon clair", note: "le plus difficile à tirer" },
              { name: "Xi", meaning: "fin", mm: 2, bowl: "Bouillon clair", note: "" },
              { name: "Erxi", meaning: "deuxième fin", mm: 3, bowl: "Bouillon clair", note: "le choix de la maison" },
              { name: "Sanxi", meaning: "troisième fin", mm: 4, bowl: "Nouilles froides", note: "" },
              { name: "Jiye", meaning: "feuille de ciboule", mm: 5, bowl: "Agneau au cumin", note: "plate" },
              { name: "Kuan", meaning: "large", mm: 8, bowl: "Agneau au cumin", note: "" },
              { name: "Dakuan", meaning: "très large", mm: 20, bowl: "Sauté à l'huile pimentée", note: "une seule nouille par bol, longue d'un mètre" },
            ],
            price: "Même prix pour toutes les largeurs.",
            footnote: "Dites la largeur en commandant ; sans précision, ce sera erxi.",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Les bols — Lamian de Forest",
        description: "La carte de Lamian de Forest : bols de nouilles tirées à la main, bœuf au bouillon clair, agneau au cumin, raviolis, concombres.",
        sections: [
          ["Menu", {
            tone: "default",
            headingLevel: "h1",
            eyebrow: "Midi et soir",
            heading: "Les bols",
            intro: "Toutes les nouilles sont tirées à la commande ; choisissez la largeur.",
            layout: "cards",
            items: [
              { section: "Bols", name: "Bœuf, bouillon clair", description: "bouillon d'os 12 h, radis blanc, coriandre, huile pimentée", price: "12,50 €", allergens: "gluten, céleri, sésame", pairing: "", image: img(P.noodleBowl2, 800) },
              { section: "Bols", name: "Agneau sauté au cumin", description: "nouilles larges, oignon, piment séché", price: "14 €", allergens: "gluten, soja", pairing: "", image: img(P.yellowNoodlesBowl, 800) },
              { section: "Bols", name: "Nouilles froides, sésame", description: "concombre, sauce sésame, vinaigre noir", price: "11 €", allergens: "gluten, sésame, soja", pairing: "", image: img(P.noodleBlackBowl, 800) },
              { section: "Bols", name: "Dakuan à l'huile pimentée", description: "une nouille d'un mètre, ail, piment, vinaigre", price: "13 €", allergens: "gluten, soja, sésame", pairing: "", image: img(P.chopsticksBowl, 800) },
              { section: "À côté", name: "Raviolis porc et ciboule", description: "huit pièces, sauce vinaigre noir", price: "8 €", allergens: "gluten, soja", pairing: "", image: img(P.dumplingsDip, 800) },
              { section: "À côté", name: "Concombres écrasés à l'ail", description: "huile de sésame, vinaigre", price: "5 €", allergens: "sésame, soja", pairing: "", image: img(P.cucumberBowl, 800) },
              { section: "À côté", name: "Œuf mariné au thé", description: "écalé, servi tiède", price: "2 €", allergens: "œuf, soja", pairing: "", image: "" },
              { section: "À boire", name: "Thé au jasmin", description: "la théière", price: "3,50 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Piment de 0 à 3 sur demande. Supplément viande 3 €, œuf 1,50 €.",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La pâte — Lamian de Forest",
        description: "Comment se tire une nouille de Lanzhou : la pâte, le repos, l'étirage, chez Lamian de Forest, chaussée de Bruxelles.",
        sections: [
          ["ShowcaseHero", STAGE("La pâte", "Farine, eau, sel, et du temps", "Pétrie à 7 h, reposée trois heures, tirée jusqu'à 22 h.", P.flourTable, "Des mains pétrissent la farine sur une table en bois")],
          ["Story", {
            tone: "muted",
            layout: "split",
            eyebrow: "La pâte",
            heading: "Pourquoi elle s'étire",
            body: "La farine est un blé dur à 13 % de protéines. Pétrie avec de l'eau salée et un peu d'eau alcaline, elle forme un réseau élastique : on peut la plier sur elle-même jusqu'à 256 brins.\n\nChaque pli double le nombre de brins et divise leur épaisseur. Wei compte les plis : six pour le xi, huit pour le maoxi.",
            signature: "Wei Zhang",
            imageUrl: img(P.woodSpoonNoodles, 1400),
            imageAlt: "Une cuillère en bois soulève des nouilles fumantes",
            imageSide: "left",
          }],
          ["Features", {
            layout: "numbered",
            heading: "D'une boule à un bol",
            items: [
              { title: "Pétrir", description: "à 7 h, vingt minutes, puis trois heures de repos." },
              { title: "Rouler", description: "en boudins de 200 g, huilés, sous un linge." },
              { title: "Tirer", description: "à la commande : plier, étirer, frapper, en quarante secondes." },
              { title: "Cuire", description: "une minute trente dans l'eau bouillante, puis le bouillon." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Lamian de Forest",
        description: "Réserver une table chez Lamian de Forest, chaussée de Bruxelles 211 à Forest.",
        sections: [
          ["ShowcaseHero", STAGE("Réserver", "Chaussée de Bruxelles 211", "Arrêt Saint-Denis, trams 82 et 97, à cinq minutes à pied de l'abbaye de Forest.", P.chilis, "Des piments rouges en gros plan")],
          ["ContactForm", {
            tone: "default",
            layout: "proof",
            anchorId: "reserver",
            heading: "Une table",
            intro: "Le comptoir ne se réserve pas ; les tables, oui, jusqu'à la veille.",
            highlights: [
              { title: "Table", description: "de 2 à 8 personnes, la veille." },
              { title: "Atelier", description: "tirer sa nouille, samedi 10 h, 35 €." },
              { title: "À emporter", description: "nouilles crues tirées, à cuire dans les 2 h." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
          }],
          ["HoursAndAddress", {
            tone: "muted",
            layout: "card",
            heading: "Le comptoir",
            note: "Huit places au comptoir, face au marbre : premier arrivé, premier servi.",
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
