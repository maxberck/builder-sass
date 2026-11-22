import { img, NAV_LINKS, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "27 rue du Page\n1050 Ixelles";
const MAP = osm("Rue du Page, 1050 Ixelles");
const PHONE = "+32 2 538 41 90";
const EMAIL = "bonjour@le-cabinet.example";
const HOURS = [
  { days: "Mardi – Samedi", time: "10:00 – 18:30" },
  { days: "Déjeuner (un plat)", time: "12:00 – 14:00" },
  { days: "Dimanche", time: "11:00 – 17:00 (thé seulement)" },
  { days: "Lundi", time: "Fermé" },
];

const TEA = [
  { section: "Thés noirs", name: "Darjeeling first flush, Castleton", description: "Cueillette de mars, notes de muscat. Infusion 3 min à 90 °C.", price: "5,50 €", allergens: "", pairing: "" },
  { section: "Thés noirs", name: "Assam Hajua", description: "Malté, se prend avec un nuage de lait.", price: "4,80 €", allergens: "", pairing: "" },
  { section: "Thés noirs", name: "Lapsang souchong", description: "Fumé au pin. Les lecteurs de romans policiers le commandent deux fois.", price: "5 €", allergens: "", pairing: "" },
  { section: "Thés verts & blancs", name: "Sencha d'Uji", description: "Herbacé, 1 min 30 à 70 °C, deux infusions par théière.", price: "5,50 €", allergens: "", pairing: "" },
  { section: "Thés verts & blancs", name: "Bai Mu Dan", description: "Thé blanc du Fujian, foin coupé et abricot.", price: "6 €", allergens: "", pairing: "" },
  { section: "Infusions", name: "Verveine du jardin de Wavre", description: "Feuilles entières, séchées chez Odile.", price: "4 €", allergens: "", pairing: "" },
  { section: "Infusions", name: "Tilleul, menthe poivrée", description: "Sans théine, servie jusqu'à la fermeture.", price: "4 €", allergens: "", pairing: "" },
  { section: "Le déjeuner (12 h – 14 h)", name: "Plat du jour", description: "Un seul, écrit au tableau à 11 h. Mardi : stoemp aux poireaux et saucisse de campagne.", price: "16 €", allergens: "lait, céleri, moutarde", pairing: "" },
  { section: "Le déjeuner (12 h – 14 h)", name: "Soupe et tartine", description: "Soupe du marché du Châtelain, pain au levain, fromage de Herve.", price: "11 €", allergens: "gluten, lait, céleri", pairing: "" },
  { section: "Pâtisseries", name: "Scone, crème épaisse, confiture", description: "Sortis du four à 10 h et à 15 h.", price: "4,50 €", allergens: "gluten, lait, œuf", pairing: "" },
  { section: "Pâtisseries", name: "Tarte au riz", description: "La recette de Verviers, servie tiède.", price: "4,80 €", allergens: "gluten, lait, œuf", pairing: "" },
  { section: "Pâtisseries", name: "Cake au citron et pavot", description: "La tranche.", price: "3,80 €", allergens: "gluten, lait, œuf", pairing: "" },
];

export const cabinet: RestaurantSeed = {
  id: "demo-resto-cabinet",
  name: "Le Cabinet",
  domain: "le-cabinet.localhost",
  theme: "cabinet",
  motion: "deco",
  signature: "Menu:accordion",
  showcase: {
    style: "Light Academia",
    character: "Le nom défini comme dans un dictionnaire, une petite photo en ex-libris, puis une carte des thés qu'on ouvre rubrique par rubrique.",
    heroImage: img(P.bookRoom, 900),
  },
  pages: sitePages(
    "cabinet",
    { variant: "centered", brand: "Le Cabinet", links: [...NAV_LINKS.slice(0, 3), { label: "Nous écrire", href: "/contact" }] },
    { variant: "simple", text: "© 2026 Le Cabinet · Librairie d'occasion & salon de thé · 27 rue du Page, Ixelles", email: EMAIL },
    [
      {
        slug: "/",
        title: "Le Cabinet — librairie d'occasion et salon de thé, Ixelles",
        description: "4 000 livres d'occasion, 22 thés, un déjeuner unique à midi. Rue du Page, quartier du Châtelain, Ixelles.",
        sections: [
          ["ShowcaseHero", {
            layout: "entry",
            badge: "[lə ka.bi.nɛ] · nom masculin",
            heading: "Le Cabinet",
            subheading: "Petite pièce retirée où l'on se met à l'écart pour lire, écrire ou réfléchir.\n\nRue du Page, à Ixelles : une librairie de 4 000 livres d'occasion où l'on sert le thé dès 10 h et un seul plat à midi.\n\nPar extension : l'endroit où l'on reste une heure de plus que prévu.",
            primaryLabel: "Voir la carte des thés",
            primaryHref: "/carte",
            secondaryLabel: "Réserver un fauteuil",
            secondaryHref: "/contact",
            images: [{ url: img(P.bookRoom, 800), alt: "La salle du fond, entre les rayonnages" }],
            tone: "default",
          }],
          ["Story", {
            eyebrow: "Odile & Bastien",
            heading: "Une libraire, un pâtissier, une seule théière par table.",
            body: "Odile a racheté le fonds d'un bouquiniste de la rue du Page en 2018 : quatre mille livres, classés par couleur de couverture. Elle a tout reclassé par auteur, puis gardé un rayon par couleur, parce que les clients le demandaient.\n\nBastien fait les scones à 10 h et à 15 h. Entre les deux, il écrit le plat du jour au tableau. On peut lire n'importe quel livre à table ; on ne le corne pas.",
            signature: "",
            imageUrl: img(P.teaPourFloral, 1400),
            imageAlt: "Thé versé d'une théière fleurie dans une tasse",
            imageSide: "left",
            tone: "muted",
          }],
          ["Menu", {
            eyebrow: "La carte",
            heading: "Thés, déjeuner, pâtisseries",
            intro: "Ouvrez une rubrique. Chaque théière sert trois tasses ; l'eau chaude est resservie sans supplément.",
            layout: "accordion",
            items: TEA,
            footnote: "",
            tone: "default",
          }],
          ["Gallery", {
            heading: "Entre les rayonnages",
            intro: "",
            layout: "masonry",
            images: [
              { url: img(P.bookCafe, 1000), caption: "La salle de devant" },
              { url: img(P.scones, 1000), caption: "Scones de 15 h" },
              { url: img(P.libraryWindow, 1000), caption: "Le rayon poésie, côté fenêtre" },
              { url: img(P.teaBookFlowers, 1000), caption: "Un Darjeeling et un Colette" },
              { url: img(P.openBookCandle, 1000), caption: "Le samedi, lecture à voix haute" },
            ],
            tone: "muted",
          }],
          ["HoursAndAddress", {
            heading: "Rue du Page",
            note: "34 places, dont 6 fauteuils près de la fenêtre. Ordinateurs bienvenus le matin, rangés après midi.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "primary",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Le Cabinet, Ixelles",
        description: "22 thés, infusions, déjeuner unique et pâtisseries du Cabinet : prix et allergènes.",
        sections: [
          ["Menu", {
            eyebrow: "La carte complète",
            heading: "Par rubrique",
            intro: "Les temps et températures d'infusion sont sur chaque théière. Demandez une seconde infusion, elle est offerte.",
            layout: "accordion",
            items: [
              ...TEA,
              { section: "Pour les enfants", name: "Chocolat chaud au lait entier", description: "Chocolat noir 60 %, lait de la ferme de Bierges.", price: "3,80 €", allergens: "lait, soja", pairing: "" },
              { section: "Pour les enfants", name: "Spéculoos et lait tiède", description: "", price: "2,50 €", allergens: "gluten, lait, soja", pairing: "" },
            ],
            footnote: "Prix TVA comprise. Lait d'avoine sans supplément.",
            tone: "default",
          }],
          ["Story", {
            layout: "quote",
            eyebrow: "Note de la maison",
            heading: "Comment on fait le thé",
            body: "« On pèse, on chronomètre, on retire les feuilles. Le reste, c'est de la conversation. »\n\nChaque théière part avec un petit sablier réglé sur le thé commandé. Quand le sable est passé, retirez le filtre : un thé qui infuse trop longtemps devient amer, même un bon.",
            signature: "Odile",
            imageUrl: "",
            imageAlt: "",
            imageSide: "right",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Notre maison — Le Cabinet, Ixelles",
        description: "Le fonds d'un bouquiniste de la rue du Page, repris en 2018 et devenu salon de thé.",
        sections: [
          ["Story", {
            eyebrow: "Rue du Page, 1974",
            heading: "Monsieur Wouters classait par couleur.",
            body: "Pendant quarante ans, la bouquinerie Wouters a rangé ses livres par couleur de dos. Les habitués venaient chercher « un rouge pour la plage ».\n\nQuand Odile a repris le fonds, elle a trouvé des lettres glissées dans un livre sur dix. Les plus belles sont encadrées au-dessus de la caisse ; les autres sont restées dans leurs livres, pour les prochains lecteurs.",
            signature: "",
            imageUrl: img(P.libraryWindow, 1400),
            imageAlt: "Rayonnages de livres éclairés par la fenêtre",
            imageSide: "right",
            tone: "default",
          }],
          ["Gallery", {
            heading: "Le fonds",
            intro: "4 000 livres, dont 600 en néerlandais et un rayon entier de Simenon.",
            layout: "grid",
            images: [
              { url: img(P.bookshopBright, 1000), caption: "La table du matin" },
              { url: img(P.bookRoom, 1000), caption: "La salle du fond" },
              { url: img(P.teapotBlack, 1000), caption: "La théière en fonte" },
              { url: img(P.sconesJam, 1000), caption: "Scone, confiture de groseilles" },
              { url: img(P.bookCafe, 1000), caption: "La vitrine, rue du Page" },
              { url: img(P.openBookCandle, 1000), caption: "Lectures du samedi" },
            ],
            tone: "muted",
          }],
          ["Features", {
            heading: "Les règles du Cabinet",
            items: [
              { title: "Lire à table", description: "Tous les livres se lisent sur place ; on les achète à la caisse." },
              { title: "Une heure de silence", description: "De 15 h à 16 h, la salle du fond ne parle pas." },
              { title: "Vos livres", description: "On rachète vos livres le mardi matin, au poids ou à l'œil." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Nous écrire — Le Cabinet, Ixelles",
        description: "Réservez un fauteuil, un goûter ou une lecture : Le Cabinet, 27 rue du Page, Ixelles.",
        sections: [
          ["HoursAndAddress", {
            heading: "Venir au Cabinet",
            note: "Tram 81 et 8, arrêt Bailli. Le mercredi après-midi, les enfants du quartier lisent dans la salle du fond.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
          ["ContactForm", {
            anchorId: "reservation",
            heading: "Réserver un fauteuil ou un goûter",
            intro: "On garde six fauteuils pour les réservations. Pour un goûter de groupe ou une lecture privée, écrivez-nous deux jours avant.",
            highlights: [
              { title: "Fauteuils", description: "Réservés 2 h, le matin ou l'après-midi." },
              { title: "Goûters", description: "De 6 à 14 personnes, le samedi." },
              { title: "Livres recherchés", description: "Donnez-nous un titre, on fouille les caisses." },
            ],
            showPhone: false,
            submitLabel: "Envoyer",
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
