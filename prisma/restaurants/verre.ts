import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue du Val 41\n4100 Seraing";
const MAP = osm("Rue du Val 41, 4100 Seraing");
const PHONE = "+32 4 337 90 15";
const EMAIL = "pose@atelier-du-verre.example";
const HOURS = [
  { days: "Jeudi – Samedi", time: "17:00 – 23:30" },
  { days: "Dimanche", time: "15:00 – 20:00" },
  { days: "Lundi – Mercredi", time: "Fermé" },
];

const WINES = [
  { name: "Müller-thurgau, pressé direct", producer: "Domaine de la Meuse, Huy", grape: "müller-thurgau", days: 0, glass: "7 €", bottle: "32 €" },
  { name: "Johanniter, une semaine", producer: "Vignoble du Sart, Esneux", grape: "johanniter", days: 7, glass: "8 €", bottle: "36 €" },
  { name: "Pinot gris sur peaux", producer: "Clos de la Hesbaye", grape: "pinot gris", days: 24, glass: "8 €", bottle: "38 €" },
  { name: "Solaris, deux mois", producer: "Les Coteaux d'Ombret", grape: "solaris", days: 60, glass: "9 €", bottle: "42 €" },
  { name: "Rkatsiteli en amphore", producer: "Importé, Kakhétie", grape: "rkatsiteli", days: 180, glass: "9 €", bottle: "46 €" },
];

export const verre: RestaurantSeed = {
  id: "demo-resto-verre",
  name: "Atelier du Verre",
  domain: "atelier-du-verre.localhost",
  theme: "verre",
  motion: "dramatic",
  signature: "Pose",
  showcase: {
    style: "Cyanotype",
    city: "Seraing",
    concept: "Bar à vins nature dans un ancien atelier de taille",
    layers: ["une bande d'exposition graduée et une liste numérotée dessous", "champ bleu de Prusse, tirages papier, photos en cyanotype, rayon 2 px", "Old Standard TT italique, Red Hat Text, jours en mono"],
    character: "La photo tirée en bleu de Prusse sur une feuille épinglée avec son temps de pose ; puis les vins au verre placés sur une bande d'essai, du blanc papier au bleu profond, selon leurs jours sur peaux.",
    heroImage: img(P.hangingGlasses, 900),
  },
  pages: sitePages(
    "verre",
    {
      variant: "bar",
      brand: "Atelier du Verre",
      links: [{ label: "L'atelier", href: "/" }, { label: "Au verre", href: "/carte" }, { label: "Les tailleurs", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "cyanotype",
      brand: "Atelier du Verre",
      address: ADDRESS,
      facts: [{ label: "Au verre", value: "12 vins, 7 à 9 €" }, { label: "Verres", value: "taillés au Val, 1958" }, { label: "Comptoir", value: "22 places" }],
      note: "Chaque verre de la maison sort des réserves de l'atelier. On en casse deux par mois ; on ne les remplace pas.",
      text: "© 2026 Atelier du Verre",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Atelier du Verre — bar à vins nature, Seraing",
        description: "Bar à vins nature dans un ancien atelier de taille de verre à Seraing : douze vins au verre, classés par jours de macération, servis dans les verres de l'atelier.",
        sections: [
          ["ShowcaseHero", {
            layout: "cyanotype",
            badge: "Seraing · jeudi – dimanche",
            heading: "Atelier du Verre",
            subheading: "Douze vins au verre, rangés du plus clair au plus long sur peaux, servis dans les verres taillés ici même entre 1958 et 1971.",
            primaryLabel: "Réserver le comptoir",
            primaryHref: "/contact",
            secondaryLabel: "Les vins au verre",
            secondaryHref: "/carte",
            images: [{ url: img(P.hangingGlasses, 1200), alt: "Verres à vin suspendus tête en bas au-dessus d'un bar" }],
            board: [
              { name: "Au verre", price: "7 – 9 €" },
              { name: "Bouteille", price: "32 – 46 €" },
              { name: "Planche", price: "14 €" },
            ],
            note: "pose : 12 min, soleil de mars",
            tone: "default",
          }],
          ["Story", {
            layout: "quote",
            eyebrow: "Au comptoir",
            heading: "Léa sert dans les verres de son grand-père",
            body: "« Un vin pressé tout de suite est clair comme un papier non exposé. Laissé des mois sur ses peaux, il fonce, comme un cyanotype au soleil. Alors on les range comme ça. »\n\nLéa Rensonnet a ouvert le bar en 2024 dans l'atelier où son grand-père taillait le cristal.",
            signature: "Léa Rensonnet",
            imageUrl: "",
            imageAlt: "",
            imageSide: "right",
            tone: "muted",
          }],
          ["Pose", {
            eyebrow: "Au verre, ce mois-ci",
            heading: "Temps de pose",
            intro: "Chaque vin est placé selon ses jours de macération : zéro à gauche, six mois à droite.",
            max: 180,
            wines: WINES,
            footnote: "La liste change le premier jeudi du mois.",
            tone: "default",
          }],
          ["Gallery", {
            frame: "plain",
            heading: "L'atelier",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.glassFurnace, 900), caption: "Le four, encore en place" },
              { url: img(P.crystalDark, 900), caption: "Un verre taillé de 1962" },
              { url: img(P.orangeWine, 900), caption: "Le rkatsiteli, six mois sur peaux" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Au verre — Atelier du Verre, Seraing",
        description: "Les vins au verre et en bouteille de l'Atelier du Verre à Seraing, les planches et les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Jeudi – dimanche",
            heading: "Au verre",
            intro: "Tous les vins sont nature : sans levures ajoutées, très peu de soufre. La bouteille entamée se finit au verre.",
            layout: "columns",
            items: [
              { section: "Blancs, pressés direct", name: "Müller-thurgau", description: "Domaine de la Meuse, Huy", price: "7 € · 32 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Blancs, pressés direct", name: "Johanniter", description: "Vignoble du Sart, une semaine sur peaux", price: "8 € · 36 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Sur peaux", name: "Pinot gris", description: "Clos de la Hesbaye, 24 jours", price: "8 € · 38 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Sur peaux", name: "Solaris", description: "Coteaux d'Ombret, deux mois", price: "9 € · 42 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Sur peaux", name: "Rkatsiteli en amphore", description: "Kakhétie, six mois", price: "9 € · 46 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "À grignoter", name: "Planche de Herve et jambon d'Ardenne", description: "Pain de seigle", price: "14 €", allergens: "lait, gluten", pairing: "", image: "" },
              { section: "À grignoter", name: "Boulets à la liégeoise", description: "Deux pièces, sauce lapin", price: "12 €", allergens: "gluten, œufs, céleri, sulfites", pairing: "", image: "" },
            ],
            footnote: "Prix : au verre (12 cl) · la bouteille. Sans alcool : jus de pomme de Visé, 4 €.",
            tone: "default",
          }],
          ["Pose", {
            eyebrow: "Sur la bande",
            heading: "Du plus clair au plus long",
            intro: "",
            max: 180,
            wines: WINES.slice(1, 4),
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Les tailleurs — Atelier du Verre, Seraing",
        description: "L'Atelier du Verre occupe à Seraing l'ancien atelier de taille où Joseph Rensonnet travaillait le cristal de 1958 à 1971.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "overlap",
            eyebrow: "1958 – 1971",
            heading: "L'atelier des tailleurs",
            body: "Joseph Rensonnet taillait des verres à pied dans cet atelier, à dix minutes à pied des anciennes cristalleries du Val. À la fermeture, il a gardé trois caisses de verres jamais livrés.\n\nSa petite-fille Léa a rouvert l'atelier en 2024 : le bar est posé sur l'ancien établi, les verres sortent des caisses, un par un.",
            signature: "",
            imageUrl: img(P.glassGather, 1600),
            imageAlt: "Verrier qui travaille une paraison de verre en fusion",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "numbered",
            heading: "Comment on sert",
            items: [
              { title: "On choisit sur la bande", description: "Du clair au long : on vous fait goûter les deux voisins." },
              { title: "On verse 12 cl", description: "Dans un verre de l'atelier, jamais deux fois le même modèle à table." },
              { title: "On finit la bouteille", description: "Une bouteille ouverte la veille passe à 6 € le verre." },
            ],
          }],
          ["Gallery", {
            frame: "hairline",
            heading: "Les tirages",
            intro: "Léa tire elle-même les cyanotypes accrochés au-dessus du bar, avec les verres posés sur le papier.",
            layout: "featured",
            images: [
              { url: img(P.cyanFlowers, 1200), caption: "Fleurs de vigne, juin" },
              { url: img(P.cyanFern, 900), caption: "Fougère du jardin, douze minutes" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Atelier du Verre, Seraing",
        description: "Réserver le comptoir de l'Atelier du Verre, rue du Val 41 à Seraing, du jeudi au dimanche.",
        sections: [
          ["HoursAndAddress", {
            headingLevel: "h1",
            layout: "board",
            heading: "Rue du Val 41",
            note: "Dix minutes à pied des anciennes cristalleries, bus 2 arrêt Val. La porte vitrée sous l'enseigne émaillée.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
          ["ContactForm", {
            layout: "cyan",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Le comptoir se réserve jusqu'à 17 h le jour même. Les dégustations du dimanche se réservent une semaine avant.",
            highlights: [
              { title: "Le comptoir", description: "2 à 6 places, jusqu'à 17 h." },
              { title: "Dégustation du dimanche", description: "cinq vins sur la bande, 28 €, une semaine avant." },
              { title: "Privatiser", description: "22 places, le mercredi, sur devis." },
            ],
            showPhone: true,
            submitLabel: "Envoyer",
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
