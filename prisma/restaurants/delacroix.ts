import { buildSite, validatePage, type BlockSpec } from "../../src/lib/puck-builder";
import { img, osm, PHOTOS as P, type Block, type DemoPage, type RestaurantSeed } from "./kit";

// Not a restaurant: a bookbinding atelier, laid out with the same pipeline (offerings and lead times stand in for the menu).
// Built with buildSite + validatePage (skill puck-site-generator) instead of sitePages: block defaults fill what is not set.

const ADDRESS = "Rue des Minimes 41\n1000 Bruxelles";
const MAP = osm("Rue des Minimes 41, 1000 Bruxelles");
const PHONE = "+32 2 512 63 08";
const EMAIL = "atelier@maison-delacroix.example";
const HOURS = [
  { days: "Mardi – vendredi", time: "10:00 – 18:00" },
  { days: "Samedi", time: "10:00 – 13:00, sur rendez-vous" },
  { days: "Dimanche – lundi", time: "Fermé" },
];

const NAV: BlockSpec = ["Navbar", {
  variant: "action",
  brand: "Maison Delacroix",
  links: [
    { label: "L'atelier", href: "/" },
    { label: "Travaux et prix", href: "/carte" },
    { label: "Trois générations", href: "/histoire" },
    { label: "Devis", href: "/contact" },
  ],
  actionLabel: "Apporter un livre",
  actionHref: "/contact",
}];

const FOOTER: BlockSpec = ["Footer", {
  variant: "colophon",
  brand: "Maison Delacroix",
  address: ADDRESS,
  facts: [
    { label: "Atelier", value: "Mardi – vendredi, 10 h – 18 h" },
    { label: "Samedi", value: "10 h – 13 h, sur rendez-vous" },
  ],
  note: "On ne relie pas les livres de poche : leur papier ne tient pas la couture.",
  text: "© 2026 Maison Delacroix, relieurs depuis 1952",
  email: EMAIL,
}];

const DEMI = { section: "Reliures", name: "Demi-cuir à coins, dos à nerfs", description: "chèvre au tannage végétal, plats en papier marbré, 5 nerfs, titre doré ; six semaines", price: "280 €", allergens: "", pairing: "" };
const PLEIN = { section: "Reliures", name: "Plein maroquin, dorure aux petits fers", description: "maroquin paré à 0,3 mm, décor à l'or 23 carats, tranchefiles brodées ; douze semaines", price: "dès 950 €", allergens: "", pairing: "" };
const RECOUTURE = { section: "Restauration", name: "Recouture et remboîtage", description: "cahiers recousus sur les nerfs d'origine, couvrure ancienne remise en place ; quatre semaines", price: "160 €", allergens: "", pairing: "" };

const pages = buildSite("delacroix", { theme: "delacroix", motion: "ink", ornaments: "none" }, [
  {
    slug: "/",
    title: "Maison Delacroix — reliure d'art et restauration, Bruxelles",
    description: "Atelier de reliure d'art rue des Minimes, au Sablon : demi-cuir dès 280 €, plein maroquin, restauration de livres anciens, devis écrit gratuit.",
    content: [
      NAV,
      ["ShowcaseHero", {
        layout: "bifolio",
        badge: "Rue des Minimes 41, depuis 1952",
        heading: "Maison Delacroix",
        subheading: "Hélène Delacroix coud, couvre et dore à la main des livres faits pour durer un siècle. Un demi-cuir demande 31 heures d'établi et six semaines de séchage ; vous apportez le livre, vous repartez avec un devis écrit.",
        primaryLabel: "Demander un devis",
        primaryHref: "/contact",
        secondaryLabel: "Travaux et prix",
        secondaryHref: "/carte",
        images: [{ url: img(P.bookRoom, 1800), alt: "Rayonnages de livres reliés dans la salle du fond" }],
        board: [
          { name: "Demi-cuir, in-8", price: "280 €" },
          { name: "Délai", price: "6 à 12 semaines" },
          { name: "Devis écrit", price: "sous 5 jours" },
        ],
        tone: "default",
      }],
      ["Gallery", {
        layout: "staggered",
        frame: "hairline",
        heading: "Sortis de presse cet automne",
        intro: "Chaque légende donne ce que l'on voit et ce qu'il a fallu : le cuir, la couture, les heures.",
        images: [
          { url: img(P.bookRoom, 1400), caption: "Rayonnage du fond : 41 volumes reliés attendent leur propriétaire" },
          { url: img(P.libraryWindow, 1000), caption: "Côté fenêtre, le séchage : 24 h sous presse à 50 % d'humidité" },
          { url: img(P.openBookCandle, 1000), caption: "Un in-8 ouvert à plat, cousu sur 5 nerfs au fil de lin 18/3" },
          { url: img(P.bookshopBright, 1200), caption: "La table de collation, 9 h : on compte les cahiers avant de coudre" },
          { url: img(P.bookCafe, 1000), caption: "L'entrée, où l'on dépose les livres à restaurer" },
          { url: img(P.newspaperStack, 900), caption: "Papiers en attente de désacidification, 60 € le volume" },
        ],
        tone: "default",
      }],
      ["Story", {
        layout: "inset",
        eyebrow: "À l'établi depuis 2003",
        heading: "Hélène Delacroix, relieuse",
        body: "Hélène a appris chez son grand-père Émile, puis quatre ans à l'école de la Cambre. Elle a repris l'atelier en 2003 avec la presse à percussion de 1911 et 312 fers à dorer, dont certains n'ont pas servi depuis la guerre.\n\nElle relie environ 180 volumes par an, seule, et en restaure autant. Un livre arrive décousu, il repart cousu sur nerfs et couvert de chèvre : rien n'est collé qui pourrait être cousu.",
        signature: "Hélène Delacroix",
        imageUrl: img(P.openBookCandle, 1000),
        imageAlt: "Un livre ancien ouvert à plat près d'une bougie",
        tone: "muted",
      }],
      ["Menu", {
        layout: "list",
        eyebrow: "Prix pour un in-8",
        heading: "Trois travaux, trois prix",
        intro: "",
        items: [DEMI, PLEIN, RECOUTURE],
        footnote: "Tous les tarifs, reliure, restauration et commandes, sont sur la page Travaux et prix.",
        tone: "default",
      }],
      ["Coda", {
        layout: "setlist",
        eyebrow: "31 heures à l'établi",
        heading: "Un demi-cuir, étape par étape",
        body: "Entre deux étapes, la colle d'amidon sèche 24 heures sous presse : c'est ce séchage, pas le travail, qui fait les six semaines.",
        items: [
          { label: "4 h", value: "Débrochage et collation", note: "les fils anciens retirés, les cahiers comptés" },
          { label: "8 h", value: "Couture sur nerfs", note: "5 nerfs, fil de lin 18/3, sur le cousoir" },
          { label: "5 h", value: "Parure du cuir", note: "chèvre de 0,8 mm amincie à 0,3 mm aux coiffes" },
          { label: "7 h", value: "Couvrure", note: "le cuir tendu à la main sur les nerfs" },
          { label: "4 h", value: "Dorure du titre", note: "fers chauffés à 110 °C, or 23 carats" },
          { label: "3 h", value: "Gardes et finitions", note: "papier marbré, tranchefiles, cirage" },
        ],
        ctaLabel: "Demander un devis",
        ctaHref: "/contact",
        tone: "muted",
      }],
      FOOTER,
    ],
  },
  {
    slug: "/carte",
    title: "Travaux et prix — Maison Delacroix, reliure d'art",
    description: "Tarifs de l'atelier Maison Delacroix : reliures demi-cuir et plein maroquin, restauration de livres anciens, boîtes et registres sur commande, avec les délais.",
    content: [
      NAV,
      ["Menu", {
        layout: "gazette",
        headingLevel: "h1",
        eyebrow: "Tarifs 2026, format in-8",
        heading: "Travaux et prix",
        intro: "Prix pour un in-8, jusqu'à 25 cm. Grand format : 30 % de plus. Le devis écrit est gratuit et vaut trois mois.",
        items: [
          { ...PLEIN, image: img(P.openBookCandle, 1000) },
          { ...DEMI, image: img(P.libraryWindow, 1000) },
          { section: "Reliures", name: "Bradel toile", description: "dos rond, toile de lin teinte, pièce de titre en cuir ; trois semaines", price: "120 €", allergens: "", pairing: "", image: "" },
          { section: "Reliures", name: "Étui et chemise", description: "pour protéger une reliure ancienne sans la toucher ; quatre semaines", price: "180 €", allergens: "", pairing: "", image: "" },
          { ...RECOUTURE, image: "" },
          { section: "Restauration", name: "Coiffes et mors", description: "cuir neuf teinté au ton, glissé sous l'ancien ; par volume", price: "90 €", allergens: "", pairing: "", image: "" },
          { section: "Restauration", name: "Comblement de lacunes", description: "papier japonais à la colle d'amidon ; la feuille", price: "45 €", allergens: "", pairing: "", image: "" },
          { section: "Restauration", name: "Désacidification", description: "bain tampon, séchage à plat 48 h ; le volume", price: "60 €", allergens: "", pairing: "", image: "" },
          { section: "Commandes", name: "Livre d'or relié main", description: "200 pages de vergé 120 g, demi-cuir, titre doré ; huit semaines", price: "340 €", allergens: "", pairing: "", image: "" },
          { section: "Commandes", name: "Boîte de conservation", description: "carton neutre, mesurée au millimètre ; deux semaines", price: "140 €", allergens: "", pairing: "", image: "" },
          { section: "Commandes", name: "Titre doré au dos", description: "sur une reliure existante, pendant que vous attendez", price: "35 €", allergens: "", pairing: "", image: "" },
        ],
        footnote: "TVA comprise. Acompte de 30 % à la commande : c'est à ce moment que le cuir est réservé.",
        tone: "default",
      }],
      ["Story", {
        layout: "quote",
        eyebrow: "Tannerie de Wim, à Hamme",
        heading: "Le cuir vient de Flandre-Orientale",
        body: "« Je n'achète que de la chèvre tannée au végétal, six semaines en fosse chez Wim, à Hamme. Elle vieillit sans craqueler, et on peut la reprendre dans cinquante ans. »\n\nLes peaux arrivent en mars et en septembre, quatre teintes seulement : aubergine, lie-de-vin, havane et noir. Une autre teinte se commande, comptez deux mois de plus.",
        signature: "Hélène Delacroix",
        tone: "muted",
      }],
      FOOTER,
    ],
  },
  {
    slug: "/histoire",
    title: "Trois générations — Maison Delacroix, reliure d'art",
    description: "L'atelier Maison Delacroix depuis 1952, rue des Minimes : Émile, la presse de 1911, 312 fers à dorer, et Hélène Delacroix depuis 2003.",
    content: [
      NAV,
      ["ShowcaseHero", {
        layout: "facts",
        badge: "L'atelier",
        heading: "Rue des Minimes depuis 1952",
        subheading: "La même cour, la même presse, trois relieurs.",
        primaryLabel: "",
        secondaryLabel: "",
        images: [],
        board: [
          { name: "Ouverture", price: "1952" },
          { name: "Presse à percussion", price: "1911" },
          { name: "Fers à dorer", price: "312" },
          { name: "Volumes reliés en 2025", price: "186" },
        ],
        tone: "default",
      }],
      ["Features", {
        layout: "years",
        heading: "Quatre dates",
        items: [
          { title: "1952", description: "Émile Delacroix ouvre l'atelier au fond de la cour : registres de notaires, thèses, missels." },
          { title: "1979", description: "Premier plein maroquin mosaïqué, pour un recueil de Verhaeren ; il revient en 2021 pour une coiffe." },
          { title: "2003", description: "Hélène reprend l'atelier avec la presse de 1911 et les 312 fers de son grand-père." },
          { title: "2019", description: "L'étage devient l'atelier de restauration : 19 °C, 50 % d'humidité, toute l'année." },
        ],
      }],
      ["Story", {
        layout: "columns",
        eyebrow: "Émile, Paul, Hélène",
        heading: "Une presse de 1911, trois paires de mains",
        body: "Émile a appris à Gand, chez un relieur de registres. Son fils Paul a ajouté la dorure aux petits fers dans les années 1970, et les commandes de bibliophiles ont suivi.\n\nHélène garde leurs carnets : chaque livre relié depuis 1952 y a une ligne, avec le cuir, le prix et le nom du client. Quand un livre revient cinquante ans plus tard, on sait ce qu'il y a sous le cuir.",
        signature: "Hélène Delacroix",
        imageUrl: img(P.libraryWindow, 1400),
        imageAlt: "Des rayonnages de livres près d'une fenêtre",
        tone: "muted",
      }],
      FOOTER,
    ],
  },
  {
    slug: "/contact",
    title: "Devis — Maison Delacroix, reliure d'art, Bruxelles",
    description: "Demander un devis de reliure ou de restauration à Maison Delacroix, rue des Minimes 41 à Bruxelles : réponse écrite sous cinq jours.",
    content: [
      NAV,
      ["HoursAndAddress", {
        layout: "address",
        headingLevel: "h1",
        heading: "Rue des Minimes 41",
        note: "À quatre minutes à pied de l'église du Sablon. Sonnez deux fois : l'atelier est au fond de la cour.",
        hours: HOURS,
        address: ADDRESS,
        mapUrl: MAP,
        phone: PHONE,
        email: EMAIL,
        tone: "default",
      }],
      ["ContactForm", {
        layout: "proof",
        anchorId: "devis",
        heading: "Un livre à relier ?",
        intro: "Donnez le titre, le format et l'état. Une photo du dos suffit pour un premier prix.",
        highlights: [
          { title: "Devis", description: "écrit et gratuit, sous cinq jours ; il vaut trois mois." },
          { title: "Reliure", description: "six semaines en demi-cuir, douze en plein maroquin." },
          { title: "Restauration", description: "constat d'état sur place, vingt minutes, le livre en main." },
        ],
        showPhone: true,
        submitLabel: "Envoyer la demande",
        tone: "muted",
      }],
      FOOTER,
    ],
  },
]);

for (const p of pages) validatePage(p.slug, p.data);

export const delacroix: RestaurantSeed = {
  id: "demo-resto-delacroix",
  name: "Maison Delacroix",
  domain: "delacroix-reliure.localhost",
  theme: "delacroix",
  motion: "ink",
  signature: "Gallery:staggered",
  showcase: {
    style: "Fine Press",
    city: "Sablon, Bruxelles",
    concept: "Atelier de reliure d'art et de restauration",
    layers: ["bifeuillet 45/55, galerie en quinconce", "champ aubergine, bandes lie-de-vin, filets laiton 1 px", "Gloock monumental, Raleway clair, chiffres tabulaires"],
    character: "Une feuille pliée en deux à l'ouverture, le nom centré sur le feuillet de gauche ; puis les volumes de la saison à tailles inégales, chacun avec son cuir, sa couture et ses heures.",
    heroImage: img(P.bookRoom, 900),
  },
  pages: pages.map((p): DemoPage => ({
    slug: p.slug,
    title: String(p.data.root.props?.title ?? ""),
    description: String(p.data.root.props?.description ?? ""),
    content: p.data.content as Block[],
  })),
};
