import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue de Mérode 58\n1060 Saint-Gilles";
const MAP = osm("Rue de Mérode 58, 1060 Saint-Gilles");
const PHONE = "+32 2 538 41 07";
const EMAIL = "ocak@koz.example";
const HOURS = [
  { days: "Mercredi – dimanche", time: "22:00 – 05:00" },
  { days: "Dernière commande", time: "04:30" },
  { days: "Lundi – mardi", time: "Fermé" },
];

// Ember log: Hamza reads the coals with an infrared thermometer on the hour and chalks it on the tiles.
const NIGHT = [
  { hour: "22 h", celsius: 640, lavash: "22:05 · 22:30 · 22:55", adana: 28, flag: "" },
  { hour: "23 h", celsius: 780, lavash: "23:20 · 23:45", adana: 52, flag: "" },
  { hour: "00 h", celsius: 860, lavash: "00:10 · 00:35", adana: 71, flag: "" },
  { hour: "01 h", celsius: 830, lavash: "01:00 · 01:25 · 01:50", adana: 66, flag: "" },
  { hour: "02 h", celsius: 760, lavash: "02:15 · 02:40", adana: 49, flag: "" },
  { hour: "03 h", celsius: 720, lavash: "03:05 · 03:30", adana: 37, flag: "" },
  { hour: "04 h", celsius: 590, lavash: "04:00", adana: 21, flag: "Dernière commande 04:30" },
  { hour: "05 h", celsius: 380, lavash: "", adana: 0, flag: "" },
];

const DISHES = {
  adana: { section: "Au mangal", name: "Adana", description: "agneau et graisse de queue hachés au zırh, piment d'Urfa, sur lavash avec oignon au sumac", price: "12 €", allergens: "gluten", pairing: "", image: img(P.wrapsStack, 800) },
  urfa: { section: "Au mangal", name: "Urfa", description: "le même hachis, sans piment, isot fumé à part", price: "11 €", allergens: "gluten", pairing: "", image: "" },
  kuzu: { section: "Au mangal", name: "Kuzu şiş", description: "gigot en cubes, mariné une nuit au yaourt et à l'oignon", price: "12 €", allergens: "gluten, lait", pairing: "", image: "" },
  ciger: { section: "Au mangal", name: "Ciğer şiş", description: "foie d'agneau et dés de graisse, oignon cru, persil", price: "10 €", allergens: "gluten", pairing: "", image: "" },
  kanat: { section: "Au mangal", name: "Tavuk kanat", description: "ailes de poulet, pâte de poivron, citron", price: "9 €", allergens: "gluten", pairing: "", image: "" },
  patlican: { section: "Au mangal", name: "Patlıcan kebap", description: "boulettes d'agneau et rondelles d'aubergine alternées sur la même brochette", price: "12 €", allergens: "gluten", pairing: "", image: "" },
};

export const koz: RestaurantSeed = {
  id: "demo-resto-koz",
  name: "Köz",
  domain: "koz.localhost",
  theme: "koz",
  motion: "lift",
  signature: "Mangal",
  showcase: {
    style: "Maximalism",
    city: "Saint-Gilles, Bruxelles",
    concept: "Ocakbaşı de nuit, brochettes au charbon de chêne",
    layers: ["huit heures de braise en bandeau, photo sur sept colonnes, le nom en capitales noires", "champ şalgam, filets de 2 px, colonnes de braise cuivre, case inverse rose", "Big Shoulders noir condensé, Hanken Grotesk, heures en mono"],
    character: "La nuit du mangal relevée heure par heure : la température des braises en colonnes cuivre, les fournées de lavash, les adana tournées, et la dernière commande en case inversée.",
    heroImage: img(P.grillFlames, 900),
  },
  pages: sitePages(
    "koz",
    {
      variant: "dock",
      brand: "Köz",
      tagline: "Ocakbaşı · gare du Midi · 22:00 – 05:00",
      links: [{ label: "Le mangal", href: "/" }, { label: "Les brochettes", href: "/carte" }, { label: "L'ocakçı", href: "/histoire" }, { label: "Les groupes", href: "/contact" }],
      actionLabel: "Réserver un groupe",
      actionHref: "/contact",
    },
    {
      variant: "poem",
      brand: "Köz",
      note: "Lundi et mardi : on vide les cendres.",
      facts: [
        { label: "Ouvert", value: "mercredi – dimanche, 22:00 – 05:00" },
        { label: "Gare du Midi", value: "à quatre minutes à pied, sortie Fonsny" },
        { label: "Comptoir", value: "22 tabourets autour du mangal" },
        { label: "Paiement", value: "sans contact ou espèces" },
      ],
      address: ADDRESS,
      text: "© 2026 Köz",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Köz — ocakbaşı de nuit, gare du Midi",
        description: "Köz, rue de Mérode à Saint-Gilles : brochettes d'agneau au charbon de chêne autour d'un mangal de 2,40 m, de 22 h à 5 h, dernière commande 04:30.",
        sections: [
          ["Mangal", {
            stamp: "Ce soir · 22:00 – 05:00 · rue de Mérode 58",
            heading: "Köz",
            subheading: "Vingt-deux tabourets autour d'un mangal de 2,40 m. On commande debout devant le feu, l'adana arrive en neuf minutes, on paie en partant.",
            primaryLabel: "Les brochettes",
            primaryHref: "/carte",
            secondaryLabel: "Venir à 5 ou plus",
            secondaryHref: "/contact",
            image: img(P.grillFlames, 1800),
            imageAlt: "Flammes et braise rouge sous une grille de cuisson",
            facts: [
              { label: "Charbon de chêne", value: "18 kg / nuit" },
              { label: "Mangal", value: "2,40 m" },
              { label: "Adana servie en", value: "9 min" },
            ],
            logTitle: "La braise, relevée chaque heure au thermomètre",
            hours: NIGHT,
            peak: 900,
            tone: "default",
          }],
          ["Menu", {
            tone: "muted",
            eyebrow: "Au mangal ce soir",
            heading: "Quatre brochettes",
            intro: "Chaque brochette arrive sur un lavash chaud, avec oignon au sumac, persil et un piment grillé.",
            layout: "lead",
            items: [DISHES.adana, DISHES.kuzu, DISHES.ciger, DISHES.patlican],
            footnote: "La carte entière, le four et les boissons sont sur la page Les brochettes.",
          }],
          ["Features", {
            layout: "margin",
            heading: "Le comptoir, ses règles",
            items: [
              { title: "Dernière commande 04:30", description: "Après, Hamza gratte le mangal et on ne rallume pas." },
              { title: "On commande au feu", description: "Debout, devant l'ocakçı, une tournée à la fois. Il note sur le carrelage." },
              { title: "Pas de réservation au comptoir", description: "Les tabourets vont à qui est là ; à partir de 5, réservez la table haute." },
              { title: "Le çay est offert après 3 h", description: "Un verre tulipe, tant qu'il en reste dans la théière." },
            ],
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Les brochettes — Köz",
        description: "La carte de Köz : adana, urfa, kuzu şiş, ciğer, lavash sorti toutes les 25 minutes, lahmacun, ezme, ayran et şalgam.",
        sections: [
          ["ShowcaseHero", {
            layout: "facts",
            badge: "Servi de 22:00 à 04:30",
            heading: "Les brochettes",
            subheading: "Tout passe sur le charbon ou dans le four à lavash. Comptez deux brochettes par personne, plus un ezme pour la table.",
            primaryLabel: "",
            primaryHref: "",
            secondaryLabel: "",
            secondaryHref: "",
            images: [],
            tone: "default",
            board: [
              { name: "Mangal", price: "2,40 m" },
              { name: "Charbon de chêne", price: "18 kg par nuit" },
              { name: "Lavash", price: "toutes les 25 min" },
              { name: "Adana", price: "prête en 9 min" },
            ],
          }],
          ["Menu", {
            tone: "default",
            eyebrow: "",
            heading: "Au mangal et au four",
            intro: "Prix à la brochette, lavash compris.",
            layout: "columns",
            items: [
              DISHES.adana, DISHES.urfa, DISHES.kuzu, DISHES.ciger, DISHES.kanat, DISHES.patlican,
              { section: "Au mangal", name: "Köz biber", description: "poivrons et tomates noircis sur la braise, huile, sel", price: "4 €", allergens: "", pairing: "", image: "" },
              { section: "Du four", name: "Lavash", description: "sorti toutes les 25 minutes, de 22:05 à 04:00", price: "2 €", allergens: "gluten, sésame", pairing: "", image: "" },
              { section: "Du four", name: "Lahmacun", description: "pâte fine, agneau haché, persil, citron", price: "7 €", allergens: "gluten", pairing: "", image: "" },
              { section: "Du four", name: "Pide au kaşar", description: "fromage de brebis fondu, œuf", price: "10 €", allergens: "gluten, lait, œuf", pairing: "", image: img(P.pideStack, 800) },
              { section: "Du four", name: "Künefe", description: "cheveux d'ange, fromage, sirop, pistache ; cuit sur la braise, 12 minutes", price: "8 €", allergens: "gluten, lait, fruits à coque", pairing: "", image: "" },
            ],
            footnote: "Piment d'Urfa et isot sur la table. Demandez « acılı » pour une adana plus forte.",
          }],
          ["Menu", {
            tone: "muted",
            eyebrow: "",
            heading: "À côté et à boire",
            intro: "",
            layout: "list",
            items: [
              { section: "À côté", name: "Ezme", description: "tomate, poivron et oignon hachés au couteau, mélasse de grenade", price: "5 €", allergens: "", pairing: "", image: "" },
              { section: "À côté", name: "Çoban salatası", description: "concombre, tomate, oignon, persil, citron", price: "5 €", allergens: "", pairing: "", image: "" },
              { section: "À côté", name: "Turşu", description: "navet, chou et piment au vinaigre, du bocal du comptoir", price: "4 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "À boire", name: "Ayran", description: "yaourt battu, sel, servi mousseux", price: "3 €", allergens: "lait", pairing: "", image: "" },
              { section: "À boire", name: "Şalgam", description: "jus de carotte noire fermenté, doux ou piquant", price: "3,50 €", allergens: "", pairing: "", image: "" },
              { section: "À boire", name: "Çay", description: "le verre tulipe, offert après 3 h", price: "1,50 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "L'ocakçı — Köz",
        description: "Hamza Yıldız tient le mangal de Köz depuis 2019 : appris à Urfa, sept ans de nuits à la gare du Midi.",
        sections: [
          ["Story", {
            tone: "muted",
            layout: "inset",
            headingLevel: "h1",
            eyebrow: "Au mangal depuis 2019",
            heading: "Hamza tient le feu",
            body: "Hamza Yıldız a appris le mangal à Urfa, chez un ocakbaşı du bazar où il hachait l'agneau au zırh à quatorze ans. À Bruxelles depuis 2011, il a ouvert Köz en 2019, rue de Mérode, à quatre minutes de la gare du Midi.\n\nIl allume à 21:15, vise les braises au thermomètre infrarouge à chaque heure pile et écrit le chiffre à la craie sur le carrelage. Sous 600 °C, il recharge : trois fois par nuit, dix-huit kilos de chêne en tout.\n\nL'agneau vient de chez Ömer, à Cureghem, le mardi et le vendredi. Le hachis se fait à la main, jamais à la machine : la graisse doit rester en grains.",
            signature: "Hamza Yıldız",
            imageUrl: img(P.spiceShelf, 1200),
            imageAlt: "Étagère de bocaux d'épices en cuisine",
            imageSide: "right",
          }],
          ["Features", {
            layout: "years",
            heading: "D'Urfa à la rue de Mérode",
            items: [
              { title: "1998", description: "Hamza hache son premier agneau au zırh, au bazar d'Urfa." },
              { title: "2011", description: "Arrivée à Bruxelles ; six ans au grill d'un snack de la chaussée de Mons." },
              { title: "2019", description: "Köz ouvre rue de Mérode avec un mangal de 1,60 m et 14 tabourets." },
              { title: "2023", description: "Le mangal passe à 2,40 m ; le comptoir à 22 tabourets." },
              { title: "2026", description: "Le four à lavash tourne toute la nuit, une fournée toutes les 25 minutes." },
            ],
          }],
          ["Gallery", {
            tone: "muted",
            heading: "Autour du feu",
            intro: "Ce qui attend sur le comptoir, à portée de main de l'ocakçı.",
            layout: "strip",
            frame: "hard",
            images: [
              { url: img(P.wrapsStack, 1200), caption: "Lavash roulés, prêts pour l'adana" },
              { url: img(P.redOnionJars, 1200), caption: "Oignon rouge, avant le sumac" },
              { url: img(P.pickledVeg, 1200), caption: "Turşu du bocal" },
              { url: img(P.garlicJar, 1200), caption: "Ail confit pour le kuzu" },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Les groupes — Köz",
        description: "Venir chez Köz, rue de Mérode 58 à Saint-Gilles : comptoir sans réservation, groupes de 5 à 8 sur demande, mangal privé le lundi.",
        sections: [
          ["HoursAndAddress", {
            tone: "default",
            layout: "table",
            headingLevel: "h1",
            heading: "Rue de Mérode 58",
            note: "À quatre minutes à pied de la gare du Midi, sortie Fonsny. Le comptoir ne se réserve pas : on entre et on attend au bout du mangal.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
          }],
          ["ContactForm", {
            tone: "muted",
            layout: "docket",
            anchorId: "groupes",
            heading: "Un groupe, une nuit",
            intro: "Dites le jour, l'heure et combien vous êtes. Hamza répond avant 21 h.",
            highlights: [
              { title: "Table haute", description: "de 5 à 8, réservée avant 23 h le jour même." },
              { title: "Mangal privé", description: "le lundi, de 12 à 22 personnes, 35 € par personne, deux semaines à l'avance." },
              { title: "Lavash à emporter", description: "par dix, commandés une heure avant." },
              { title: "Künefe entier", description: "pour six, 30 minutes à l'avance." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
          }],
        ],
      },
    ],
  ),
};
