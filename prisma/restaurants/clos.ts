import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue des Vignes 27\n6530 Thuin";
const MAP = osm("Rue des Vignes 27, 6530 Thuin");
const PHONE = "+32 71 59 38 64";
const EMAIL = "cave@clos-des-vignes.example";
const HOURS = [
  { days: "Vendredi", time: "17:00 – 22:00" },
  { days: "Samedi – Dimanche", time: "11:00 – 19:00" },
  { days: "Lundi – Jeudi", time: "Sur rendez-vous" },
];

const STAGE = (label: string, heading: string, sub: string, photo: string, alt: string) => ({
  layout: "overlay" as const,
  badge: label,
  heading,
  subheading: sub,
  primaryLabel: "Réserver une visite",
  primaryHref: "/contact",
  secondaryLabel: "",
  secondaryHref: "",
  images: [{ url: img(photo, 1800), alt }],
  tone: "default" as const,
});

export const clos: RestaurantSeed = {
  id: "demo-resto-clos",
  name: "Clos des Vignes",
  domain: "clos-des-vignes.localhost",
  theme: "clos",
  motion: "dramatic",
  signature: "Dossier:parcels",
  showcase: {
    style: "Monolithic",
    city: "Thuin",
    concept: "Domaine en terrasses, cave et dégustation",
    layers: ["panorama, texte en quatre colonnes", "ardoise pâle, azur", "Almendra, Gelasio, altitudes tabulaires"],
    character: "Les terrasses en panorama, le nom sur deux colonnes ; puis six cuvées, leur parcelle et son altitude.",
    heroImage: img(P.vineTerraces, 900),
  },
  pages: sitePages(
    "clos",
    {
      variant: "action",
      brand: "Clos des Vignes",
      links: [{ label: "Le clos", href: "/" }, { label: "Les cuvées", href: "/carte" }, { label: "Les terrasses", href: "/histoire" }, { label: "Visiter", href: "/contact" }],
      actionLabel: "Réserver une visite",
      actionHref: "/contact",
    },
    {
      variant: "statement",
      brand: "Clos des Vignes",
      address: ADDRESS,
      facts: [{ label: "Terrasses", value: "trois, 1,8 hectare" }, { label: "Cuvées", value: "six" }, { label: "Gare", value: "Thuin, 9 min à pied" }, { label: "Cave", value: "voûtée, 11 °C" }],
      note: "La terrasse I se vendange à la corde, le dernier week-end de septembre.",
      text: "© 2026 Clos des Vignes",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Clos des Vignes — domaine en terrasses, Thuin",
        description: "Domaine viticole en terrasses à Thuin : six cuvées de la Sambre, une cave voûtée, dégustations le vendredi soir et le week-end.",
        sections: [
          ["ShowcaseHero", {
            layout: "skyline",
            badge: "Thuin · terrasses de la Sambre",
            heading: "Clos des Vignes",
            subheading: "Trois terrasses sous le beffroi de Thuin, six cuvées, et une cave voûtée où l'on goûte le vendredi soir et le week-end.",
            primaryLabel: "Réserver une dégustation",
            primaryHref: "/contact",
            secondaryLabel: "Les cuvées",
            secondaryHref: "/carte",
            images: [{ url: img(P.vineTerraces, 1200), alt: "Vignes en terrasses sur un coteau" }],
            board: [
              { name: "Solaris, johanniter", price: "les blancs" },
              { name: "Pinot noir", price: "le rouge" },
              { name: "Méthode traditionnelle", price: "les bulles" },
            ],
            tone: "default",
          }],
          ["Dossier", {
            layout: "parcels",
            tone: "default",
            eyebrow: "Les cuvées",
            heading: "Six vins, trois terrasses",
            intro: "L'altitude de la parcelle en mètres, le cépage, le millésime. Le Bourgmestre assemble les trois terrasses.",
            items: [
              { name: "Les Terrasses", note: "Solaris, 2024", price: "9 € · 19 €", value: "172", unit: "m", group: "Terrasses II et III", image: img(P.whiteWineStem, 900), imageAlt: "Verre de vin blanc" },
              { name: "Le Rempart", note: "Pinot noir, 2023", price: "11 € · 26 €", value: "180", unit: "m", group: "Sous le beffroi", image: img(P.grapesHands, 900), imageAlt: "Grappes de pinot noir dans les mains" },
              { name: "La Sambre", note: "Johanniter, 2024", price: "8 € · 17 €", value: "140", unit: "m", group: "Bas des terrasses", image: img(P.cellarCasks, 900), imageAlt: "Fûts de la cave voûtée" },
              { name: "La Corde", note: "Pinot gris, 2023", price: "10 € · 23 €", value: "188", unit: "m", group: "Terrasse I, la plus raide", image: "", imageAlt: "" },
              { name: "Le Bourgmestre", note: "Méthode traditionnelle, 2022", price: "12 € · 29 €", value: "165", unit: "m", group: "Assemblage, altitude moyenne", image: "", imageAlt: "" },
              { name: "La Tardive", note: "Solaris, vendange tardive 2022, 37,5 cl", price: "7 € · 21 €", value: "172", unit: "m", group: "Terrasse II", image: "", imageAlt: "" },
            ],
            footnote: "Au verre, puis à la bouteille. Expédition en Belgique dès six bouteilles.",
          }],
          ["Story", {
            tone: "muted",
            layout: "overlap",
            eyebrow: "Sous le beffroi",
            heading: "Des terrasses de 1650",
            body: "Les murets ont été montés au XVIIe siècle pour le vin des moines de l'abbaye d'Aulne. Abandonnés en 1890, ils ont été replantés en 2014 par Bénédicte et Olivier Hanset.\n\nLa pente atteint 45 % sur la terrasse I : on y vendange à la main, en deux jours, avec vingt voisins.",
            signature: "Bénédicte & Olivier Hanset",
            imageUrl: img(P.grapesPicking, 1600),
            imageAlt: "Mains qui cueillent une grappe de raisin noir",
            imageSide: "left",
          }],
          ["ContactForm", {
            tone: "default",
            layout: "spine",
            anchorId: "visiter",
            heading: "Réserver une dégustation",
            intro: "La dégustation se fait dans la cave voûtée, cinq vins, une heure. On réserve au moins deux jours avant.",
            highlights: [
              { title: "Dégustation", description: "cinq vins, 18 €, deux jours avant." },
              { title: "Visite des terrasses", description: "le samedi à 14 h, 12 €." },
              { title: "Vendanges", description: "fin septembre, inscriptions en août." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
            }],
        ],
      },
      {
        slug: "/carte",
        title: "Les cuvées — Clos des Vignes, Thuin",
        description: "Les six cuvées du Clos des Vignes à Thuin, au verre et à la bouteille, et les planches servies à la cave.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Les cuvées", "Au verre, à la cave", "Six vins des terrasses, servis au verre le vendredi soir et le week-end.", P.cellarVault, "Fûts de chêne alignés sous une voûte de cave"), layout: "centered" }],
          ["Menu", {
            tone: "default",
            eyebrow: "Vendredi – dimanche",
            heading: "Cuvées et planches",
            intro: "Prix au verre (12 cl) · à la bouteille. Les planches viennent de la Thudinie.",
            layout: "cards",
            items: [
              { section: "Blancs", name: "Les Terrasses", description: "Solaris 2024", price: "9 € · 19 €", allergens: "sulfites", pairing: "", image: img(P.whiteWineStem, 800) },
              { section: "Blancs", name: "La Sambre", description: "Johanniter 2024", price: "8 € · 17 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Blancs", name: "La Corde", description: "Pinot gris 2023", price: "10 € · 23 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Rouge et bulles", name: "Le Rempart", description: "Pinot noir 2023", price: "11 € · 26 €", allergens: "sulfites", pairing: "", image: img(P.roseGlassDark, 800) },
              { section: "Rouge et bulles", name: "Le Bourgmestre", description: "Méthode traditionnelle 2022", price: "12 € · 29 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "Planches", name: "Planche de la Thudinie", description: "Fromage de Thuin, jambon fumé, pain de seigle", price: "16 €", allergens: "lait, gluten", pairing: "", image: img(P.tastingFlight, 800) },
            ],
            footnote: "La Tardive se sert au verre le dimanche seulement, 7 €.",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Les terrasses — Clos des Vignes, Thuin",
        description: "Les terrasses du Clos des Vignes, montées au XVIIe siècle sous le beffroi de Thuin et replantées en 2014 par Bénédicte et Olivier Hanset.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Depuis 2014", "Les terrasses", "Trois murets de pierre, 1,8 hectare, une pente de 45 % au plus raide.", P.vineHills, "Collines couvertes de vignes sous un ciel bleu"), layout: "split" }],
          ["Features", {
            layout: "years",
            heading: "Le clos",
            items: [
              { title: "1650", description: "Les moines montent les murets." },
              { title: "1890", description: "Le phylloxéra : on arrache tout." },
              { title: "2014", description: "Bénédicte et Olivier replantent trois terrasses." },
            ],
          }],
          ["Gallery", {
            tone: "muted",
            frame: "plain",
            heading: "À la vendange",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.grapesHands, 1200), caption: "Le pinot noir, fin septembre" },
              { url: img(P.cellarCasks, 900), caption: "La cave voûtée, 11 °C" },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Visiter — Clos des Vignes, Thuin",
        description: "Réserver une dégustation ou une visite des terrasses au Clos des Vignes, rue des Vignes 27 à Thuin.",
        sections: [
          ["ShowcaseHero", { ...STAGE("Visiter", "Rue des Vignes 27", "Neuf minutes à pied de la gare de Thuin, en montant vers le beffroi.", P.vineTerraces, "Vignes en terrasses sur un coteau"), layout: "overlay" }],
          ["ContactForm", {
            tone: "muted",
            layout: "spine",
            anchorId: "visiter",
            heading: "La demande",
            intro: "On répond le jour même, sauf pendant les vendanges.",
            highlights: [
              { title: "Dégustation", description: "deux jours avant." },
              { title: "Groupe de 10 à 25", description: "deux semaines avant, sur devis." },
              { title: "Commande de bouteilles", description: "expédiées dès six bouteilles." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
          }],
          ["HoursAndAddress", {
            tone: "default",
            layout: "card",
            heading: "La cave",
            note: "La porte cochère verte, la cave est au fond de la cour. Les chiens restent dans la cour.",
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
