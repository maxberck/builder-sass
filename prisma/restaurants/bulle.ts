import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue des Sables 15\n1000 Bruxelles";
const MAP = osm("Rue des Sables 15, 1000 Bruxelles");
const PHONE = "+32 2 219 44 07";
const EMAIL = "comptoir@bulle.example";
const HOURS = [
  { days: "Lundi – Samedi", time: "11:30 – 15:30" },
  { days: "Dimanche", time: "Fermé" },
];

export const bulle: RestaurantSeed = {
  id: "demo-resto-bulle",
  name: "Bulle",
  domain: "bulle.localhost",
  theme: "bulle",
  motion: "brutal",
  signature: "Dossier:minutes",
  showcase: {
    style: "Supergraphics",
    city: "Bruxelles",
    concept: "Comptoir à croques, rue de la BD",
    layers: ["un champ plein, le nom en haut à gauche", "jaune presse et bleu", "Bangers en capitales, minutes en grand"],
    character: "Le nom en capitales jaunes sur un champ bleu, la photo du croque dans l'angle, les horaires en pied ; puis le gril, chaque croque avec ses minutes.",
    heroImage: img(P.cheesePull, 900),
  },
  pages: sitePages(
    "bulle",
    {
      variant: "action",
      brand: "Bulle",
      links: [{ label: "Le comptoir", href: "/" }, { label: "La carte", href: "/carte" }, { label: "L'histoire", href: "/histoire" }, { label: "Commander", href: "/contact" }],
      actionLabel: "Voir les croques",
      actionHref: "/contact",
    },
    {
      variant: "halfsplit",
      brand: "Bulle",
      address: ADDRESS,
      facts: [{ label: "Ouvert", value: "lundi – samedi, 11 h 30 – 15 h 30" }, { label: "Croque", value: "prêt en 6 minutes" }, { label: "Dimanche", value: "fermé, on lit" }],
      note: "En face du Centre belge de la bande dessinée. Les albums du comptoir se lisent sur place.",
      text: "© 2026 Bulle",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Bulle — croques et soupes, rue des Sables, Bruxelles",
        description: "Comptoir à croques en face du Centre belge de la bande dessinée, rue des Sables à Bruxelles : croque prêt en 6 minutes, du lundi au samedi de 11 h 30 à 15 h 30.",
        sections: [
          ["ShowcaseHero", {
            layout: "block",
            badge: "Rue des Sables",
            heading: "Bulle",
            subheading: "Un croque, une soupe, un album. Prêt en six minutes, à lire sur place.",
            primaryLabel: "Voir les croques",
            primaryHref: "/carte",
            secondaryLabel: "Commander pour le bureau",
            secondaryHref: "/contact",
            images: [{ url: img(P.cheesePull, 1400), alt: "Main tenant un croque au fromage qui file, frites autour" }],
            board: [
              { name: "Lun – sam", price: "11 h 30 – 15 h 30" },
              { name: "Croque", price: "dès 8 €" },
            ],
            tone: "default",
          }],
          ["Dossier", {
            layout: "minutes",
            tone: "muted",
            eyebrow: "Au gril",
            heading: "Ce qui sort, en minutes",
            intro: "Quatre croques, une presse en fonte, une soupe.",
            items: [
              { name: "Le Bruxelles", note: "Jambon à l'os, gruyère, béchamel. Gluten, lait.", price: "8,50 €", value: "6", unit: "min", group: "", image: img(P.cheesePull, 900), imageAlt: "Croque au fromage qui file" },
              { name: "Le Marolles", note: "Fromage de Bruxelles et radis. Gluten, lait.", price: "8 €", value: "6", unit: "min", group: "", image: img(P.pressedSandwich, 900), imageAlt: "Sandwich pressé doré" },
              { name: "Le Chicon", note: "Chicon braisé, jambon, gouda. Gluten, lait.", price: "9 €", value: "7", unit: "min", group: "", image: img(P.grilledCheeseBlack, 900), imageAlt: "Croque coupé en deux" },
              { name: "Le Champignon", note: "Champignons de Paris, ail, gruyère. Gluten, lait.", price: "8,50 €", value: "6", unit: "min", group: "", image: "", imageAlt: "" },
              { name: "La soupe", note: "Tomate ou potiron, selon le jour. Céleri.", price: "5 €", value: "2", unit: "min", group: "", image: "", imageAlt: "" },
            ],
            footnote: "Le Madame : n'importe quel croque + œuf au plat, 1 €.",
          }],
          ["Features", {
            layout: "ruled",
            heading: "Le règlement du comptoir",
            items: [
              { title: "Pas de réservation", description: "Douze tabourets, premier arrivé. La file avance vite : six minutes par croque." },
              { title: "Un album par croque", description: "Il reste au comptoir ; les taches de béchamel sont pardonnées." },
              { title: "Avant 12 h 15", description: "C'est le moment calme. Après, c'est la sortie des bureaux." },
            ],
          }],
          ["Story", {
            eyebrow: "Au comptoir",
            heading: "Hind fait les croques, Lucas choisit les albums.",
            body: "Hind a tenu la friterie de la gare du Midi pendant six ans ; elle connaît la presse en fonte par cœur. Lucas a travaillé dix ans dans une librairie BD de la rue du Midi.\n\nLe comptoir a douze tabourets et quatre cents albums. On en prête un avec chaque croque ; on le rend avec l'assiette.",
            signature: "",
            imageUrl: img(P.comicOpen, 1200),
            imageAlt: "Bande dessinée ouverte, cases et bulles de dialogue",
            imageSide: "right",
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Bulle, Bruxelles",
        description: "Croques, soupes et milk-shakes de Bulle, rue des Sables à Bruxelles : prix et allergènes de chaque plat.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Prêt en 6 minutes",
            heading: "La carte",
            intro: "Le pain de mie vient de la boulangerie de la rue du Marais, livré à 10 h. La presse chauffe à 11 h.",
            layout: "cards",
            items: [
              { section: "Croques", name: "Le Bruxelles", description: "Jambon à l'os, gruyère, béchamel", price: "8,50 €", allergens: "gluten, lait", pairing: "", image: img(P.grilledCheeseBlack, 700) },
              { section: "Croques", name: "Le Marolles", description: "Fromage de Bruxelles, radis, ciboulette", price: "8 €", allergens: "gluten, lait", pairing: "", image: img(P.pressedSandwich, 700) },
              { section: "Croques", name: "Le Chicon", description: "Chicon braisé, jambon, gouda", price: "9 €", allergens: "gluten, lait", pairing: "", image: img(P.cheesePull, 700) },
              { section: "Croques", name: "Le Champignon", description: "Champignons de Paris, poireau fondu, comté", price: "8,50 €", allergens: "gluten, lait", pairing: "", image: "" },
              { section: "Soupes", name: "Tomate", description: "Tomates rôties, basilic", price: "5 €", allergens: "céleri", pairing: "", image: img(P.soupGrilled, 700) },
              { section: "Soupes", name: "Potiron", description: "Potiron, gingembre, graines grillées", price: "5 €", allergens: "céleri", pairing: "", image: "" },
              { section: "Milk-shakes", name: "Fraise", description: "Fraises, lait entier, glace vanille", price: "5,50 €", allergens: "lait", pairing: "", image: img(P.shakeStrawberry, 700) },
              { section: "Milk-shakes", name: "Spéculoos", description: "Spéculoos, glace vanille, cacao", price: "6 €", allergens: "lait, gluten, soja", pairing: "", image: img(P.shakeChoc, 700) },
            ],
            footnote: "Le Madame : n'importe quel croque + œuf au plat, 1 € (œufs).",
            tone: "default",
          }],
          ["Dossier", {
            layout: "minutes",
            tone: "muted",
            eyebrow: "Au gril",
            heading: "Aussi au comptoir",
            intro: "",
            items: [
              { name: "Le Bruxelles", note: "Jambon à l'os, gruyère, béchamel. Gluten, lait.", price: "8,50 €", value: "6", unit: "min", group: "", image: img(P.cheesePull, 900), imageAlt: "Croque au fromage qui file" },
              { name: "Le Marolles", note: "Fromage de Bruxelles et radis. Gluten, lait.", price: "8 €", value: "6", unit: "min", group: "", image: img(P.pressedSandwich, 900), imageAlt: "Sandwich pressé doré" },
              { name: "Le Chicon", note: "Chicon braisé, jambon, gouda. Gluten, lait.", price: "9 €", value: "7", unit: "min", group: "", image: img(P.grilledCheeseBlack, 900), imageAlt: "Croque coupé en deux" },
            ],
            footnote: "",
          }],
          ["Features", {
            layout: "lead",
            heading: "Sans gluten",
            items: [
              { title: "Pain sans gluten, sur demande", description: "Grillé sur une presse à part, la petite, à gauche." },
              { title: "Les soupes", description: "Sans gluten, sans lait." },
              { title: "Les shakes", description: "Seul le spéculoos contient du gluten." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "L'histoire — Bulle, Bruxelles",
        description: "Une ancienne imprimerie de la rue des Sables devenue comptoir à croques et bibliothèque de 400 albums : l'histoire de Bulle à Bruxelles.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "quote",
            eyebrow: "L'histoire",
            heading: "Une imprimerie, puis un comptoir",
            body: "« On a gardé la presse. Pas celle qui imprimait : celle qui grille. »\n\nAu numéro 15, une imprimerie a tiré des affiches jusqu'en 1998. Le Centre belge de la bande dessinée a ouvert en face en 1989, dans les magasins Waucquez de Horta. Bulle a ouvert en 2024, avec douze tabourets et les albums de Lucas.",
            signature: "Hind et Lucas",
            imageUrl: "",
            imageAlt: "",
            imageSide: "right",
            tone: "default",
          }],
          ["Features", {
            layout: "sentence",
            heading: "Les dates",
            items: [
              { title: "1906", description: "Victor Horta bâtit les magasins Waucquez, en face." },
              { title: "1989", description: "Ils deviennent le Centre belge de la bande dessinée." },
              { title: "1998", description: "L'imprimerie du numéro 15 ferme." },
              { title: "2024", description: "Bulle ouvre, 400 albums sur l'étagère." },
            ],
          }],
          ["Gallery", {
            frame: "hard",
            heading: "Au comptoir",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.sandwichWindow, 900), caption: "Le passe-plat, côté rue" },
              { url: img(P.comicOpen, 900), caption: "Un album du comptoir" },
              { url: img(P.grilledCheeseBlack, 900), caption: "Le Bruxelles" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Commander — Bulle, Bruxelles",
        description: "Commander des croques pour le bureau ou réserver le comptoir un samedi chez Bulle, rue des Sables 15 à Bruxelles.",
        sections: [
          ["HoursAndAddress", {
            layout: "address",
            headingLevel: "h1",
            heading: "Rue des Sables 15",
            note: "En face du Centre belge de la bande dessinée, à six minutes à pied de la Grand-Place.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
          ["ContactForm", {
            layout: "cells",
            anchorId: "commander",
            heading: "Commander",
            intro: "Pour le bureau ou pour une fête. Dites-nous combien, quels croques, à quelle heure.",
            highlights: [
              { title: "Plateau bureau", description: "dès 10 croques, la veille avant 16 h." },
              { title: "Le comptoir", description: "privatisé le samedi après 15 h 30, 12 personnes." },
              { title: "Livraison", description: "à vélo, dans un rayon de 2 km." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la commande",
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
