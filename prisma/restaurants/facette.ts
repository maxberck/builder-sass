import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Leiestraat 22\n8500 Courtrai";
const MAP = osm("Leiestraat 22, 8500 Kortrijk");
const PHONE = "+32 56 20 73 48";
const EMAIL = "atelier@facette.example";
const HOURS = [
  { days: "Jeudi – Samedi", time: "19:00 – 23:00" },
  { days: "Dimanche", time: "12:00 – 15:30" },
  { days: "Lundi – Mercredi", time: "Fermé" },
];

const COURSES = [
  { name: "Betterave, quatre fois", components: "crue, cuite au sel, en jus, séchée", note: "La même betterave de Bissegem, vue sous quatre angles.", image: img(P.beetPlate, 1000), imageAlt: "Assiette de betteraves et fruits rouges en éclats" },
  { name: "Saint-Jacques", components: "noix snackée, corail en beurre, barbe en bouillon", note: "Tout le coquillage, rien de jeté.", image: img(P.scallopsHand, 1000), imageAlt: "Coquilles Saint-Jacques gratinées dans leur coquille" },
  { name: "Asperge de Malines", components: "pointe, tige, peau, eau de cuisson", note: "Au printemps seulement ; l'hiver, le salsifis prend sa place.", image: img(P.asparagusPlate, 1000), imageAlt: "Assiette d'asperges vertes et sauce sur fond sombre" },
  { name: "Pigeon de Lauwe", components: "filet rosé, cuisse confite, jus réduit", note: "", image: img(P.saucePour, 1000), imageAlt: "On verse une sauce sur une assiette dressée" },
  { name: "Tomate, en fin", components: "tomate cerise, granité, meringue", note: "Le dessert est un légume. On assume.", image: img(P.tomatoPlate, 1000), imageAlt: "Moitié de tomate sur une assiette blanche" },
];

export const facette: RestaurantSeed = {
  id: "demo-resto-facette",
  name: "Facette",
  domain: "facette.localhost",
  theme: "facette",
  motion: "deco",
  signature: "Facets",
  showcase: {
    style: "Cubism",
    city: "Courtrai",
    concept: "Table de dégustation, cinq services",
    layers: ["rangées alternées : une photo en éclats, son numéro, ses composants", "éclats décalés, ocres et gris analytiques, étiquettes en biais, 0 px", "Syne extra-gras, Literata, grands numéros de service"],
    character: "Une assiette découpée en quatre éclats décalés, chacun dans un autre ton, le nom en deux graisses ; puis chaque service vu sous plusieurs angles, ses composants en étiquettes biseautées.",
    heroImage: img(P.beetPlate, 900),
  },
  pages: sitePages(
    "facette",
    {
      variant: "minimal",
      brand: "Facette",
      links: [{ label: "L'atelier", href: "/" }, { label: "Le menu", href: "/carte" }, { label: "Lieven", href: "/histoire" }, { label: "Réserver", href: "/contact" }],
    },
    {
      variant: "facet",
      brand: "Facette",
      address: ADDRESS,
      facts: [{ label: "Menu", value: "5 services, 89 €" }, { label: "Accords", value: "4 verres, 46 €" }, { label: "Couverts", value: "22" }, { label: "Gare", value: "Courtrai, 7 min à pied" }],
      note: "Un produit, plusieurs points de vue. Jamais deux fois la même découpe.",
      text: "© 2026 Facette",
      email: EMAIL,
    },
    [
      {
        slug: "/",
        title: "Facette — table de dégustation, Courtrai",
        description: "Table de dégustation Leiestraat à Courtrai : cinq services, chacun un produit des Flandres travaillé sous plusieurs angles. Du jeudi au dimanche.",
        sections: [
          ["ShowcaseHero", {
            layout: "cubist",
            badge: "Courtrai · 22 couverts",
            heading: "Facette",
            subheading: "Cinq services, chacun un seul produit des Flandres montré sous quatre angles : cru, cuit, pressé, séché.",
            primaryLabel: "Réserver",
            primaryHref: "/contact",
            secondaryLabel: "Le menu",
            secondaryHref: "/carte",
            images: [{ url: img(P.beetPlate, 1400), alt: "Assiette de betteraves et fruits rouges" }],
            board: [
              { name: "Menu", price: "89 €" },
              { name: "Accords", price: "46 €" },
              { name: "Services", price: "5" },
            ],
            tone: "default",
          }],
          ["Features", {
            layout: "ruled",
            heading: "La méthode",
            items: [
              { title: "Un produit par service", description: "Pas de garniture : ce qui entoure la betterave, c'est encore la betterave." },
              { title: "Quatre angles", description: "Cru, cuit, pressé, séché. Parfois fermenté, quand le temps le permet." },
              { title: "Rien de jeté", description: "Les fanes, les peaux et les barbes finissent en bouillon ou en poudre." },
            ],
          }],
          ["Facets", {
            eyebrow: "Le menu de saison",
            heading: "Cinq points de vue",
            intro: "Chaque photo est découpée comme l'assiette : en morceaux qui regardent le même produit.",
            courses: COURSES,
            price: "89 € · accords 46 €",
            footnote: "Menu végétarien : le pigeon devient céleri-rave, même prix.",
            tone: "muted",
          }],
          ["Gallery", {
            frame: "hairline",
            heading: "L'atelier",
            intro: "",
            layout: "featured",
            images: [
              { url: img(P.darkPlate, 1200), caption: "Le passe, à 20 h 30" },
              { url: img(P.mossBowl, 900), caption: "Mousse de petits pois, fleurs" },
            ],
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "Le menu — Facette, Courtrai",
        description: "Le menu de cinq services de Facette à Courtrai, les accords, la version végétarienne et les allergènes.",
        sections: [
          ["Menu", {
            headingLevel: "h1",
            eyebrow: "Jeudi – dimanche",
            heading: "Le menu",
            intro: "Un seul menu, servi en deux heures. Les allergies se signalent à la réservation.",
            layout: "columns",
            items: [
              { section: "Cinq services · 89 €", name: "Betterave, quatre fois", description: "Crue, cuite au sel, en jus, séchée", price: "", allergens: "lait", pairing: "", image: "" },
              { section: "Cinq services · 89 €", name: "Saint-Jacques", description: "Noix, corail, barbe", price: "", allergens: "mollusques, lait", pairing: "", image: "" },
              { section: "Cinq services · 89 €", name: "Asperge de Malines", description: "Ou salsifis l'hiver", price: "", allergens: "œufs, lait", pairing: "", image: "" },
              { section: "Cinq services · 89 €", name: "Pigeon de Lauwe", description: "Filet, cuisse, jus", price: "", allergens: "céleri, sulfites", pairing: "", image: "" },
              { section: "Cinq services · 89 €", name: "Tomate, en fin", description: "Granité, meringue", price: "", allergens: "œufs", pairing: "", image: "" },
              { section: "À côté", name: "Accords, quatre verres", description: "Vins de Flandre et de la Moselle", price: "46 €", allergens: "sulfites", pairing: "", image: "" },
              { section: "À côté", name: "Accords sans alcool", description: "Jus pressés, kombucha de la maison", price: "28 €", allergens: "", pairing: "", image: "" },
            ],
            footnote: "Le menu change à chaque saison, quatre fois par an.",
            tone: "default",
          }],
          ["Facets", {
            eyebrow: "En images",
            heading: "Le même menu",
            intro: "",
            courses: COURSES.slice(0, 3),
            price: "",
            footnote: "",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Lieven — Facette, Courtrai",
        description: "Lieven Vandamme, ancien élève des Beaux-Arts de Gand, a ouvert Facette à Courtrai en 2023 dans un ancien atelier de lin.",
        sections: [
          ["Story", {
            headingLevel: "h1",
            layout: "split",
            eyebrow: "Depuis 2023",
            heading: "Un peintre en cuisine",
            body: "Lieven a étudié la peinture à Gand avant de passer dix ans en cuisine à Bruges. Il cherche dans l'assiette ce que les cubistes cherchaient sur la toile : montrer une chose sous tous ses côtés à la fois.\n\nFacette occupe depuis 2023 un ancien atelier de teillage du lin, à sept minutes de la gare, au bord de la Lys.",
            signature: "Lieven Vandamme",
            imageUrl: img(P.galleryVisitors, 1400),
            imageAlt: "Visiteurs devant des toiles abstraites dans une galerie",
            imageSide: "left",
            tone: "default",
          }],
          ["Features", {
            layout: "chronology",
            heading: "L'atelier",
            items: [
              { title: "1908", description: "L'atelier de lin ouvre au bord de la Lys." },
              { title: "2013", description: "Lieven quitte la peinture pour la cuisine." },
              { title: "2023", description: "Facette ouvre, vingt-deux couverts." },
            ],
          }],
          ["Gallery", {
            frame: "plain",
            heading: "Assiettes",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.spoonsCanapes, 900), caption: "Les cuillères d'accueil" },
              { url: img(P.mossBowl, 900), caption: "Petits pois, trois textures" },
              { url: img(P.darkPlate, 900), caption: "Céleri-rave, la version végétarienne" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Facette, Courtrai",
        description: "Réserver une table chez Facette, Leiestraat 22 à Courtrai : du jeudi au samedi le soir, le dimanche à midi.",
        sections: [
          ["ContactForm", {
            layout: "facet",
            headingLevel: "h1",
            anchorId: "reserver",
            heading: "Réserver",
            intro: "Les réservations ouvrent six semaines à l'avance, à 10 h.",
            highlights: [
              { title: "Une table", description: "2 à 6, acompte de 20 € par personne." },
              { title: "La salle", description: "22 personnes, le dimanche, deux mois avant." },
              { title: "Allergies", description: "au plus tard 72 h avant." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
            tone: "muted",
          }],
          ["HoursAndAddress", {
            layout: "ruled",
            heading: "Leiestraat 22",
            note: "Sept minutes à pied de la gare, au bord de la Lys. La porte d'acier, à gauche de l'ancienne cheminée.",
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
