import type { ShowcaseHeroProps } from "../../src/components/puck-blocks/ShowcaseHero";
import { img, NAV_LINKS, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "8 rue Mercière\n69002 Lyon";
const MAP = osm("Rue Mercière, 69002 Lyon");
const PHONE = "+33 4 78 37 52 16";
const EMAIL = "cave@vermeil.example";
const HOURS = [
  { days: "La Cave · Mardi – Samedi", time: "11:00 – 20:00" },
  { days: "La Table · Mercredi – Samedi", time: "19:30 – 23:00" },
  { days: "Dimanche, lundi", time: "Fermé" },
];
const overlay = (badge: string, heading: string, url: string, alt: string): ["ShowcaseHero", ShowcaseHeroProps] =>
  ["ShowcaseHero", { layout: "overlay", badge, heading, subheading: "", primaryLabel: "", primaryHref: "", secondaryLabel: "", secondaryHref: "", images: [{ url, alt }], tone: "default" }];

export const vermeil: RestaurantSeed = {
  id: "demo-resto-vermeil",
  name: "Vermeil",
  domain: "vermeil.localhost",
  theme: "vermeil",
  motion: "dramatic",
  signature: "WineList",
  showcase: {
    style: "Luxury Typography",
    character: "Deux portes dès l'ouverture, la cave et la table, le nom gravé sur la couture ; puis la carte des vins rangée par coteau.",
    heroImage: img(P.cellarDark, 900),
  },
  pages: sitePages(
    "vermeil",
    { variant: "overlay", brand: "Vermeil", links: [...NAV_LINKS.slice(0, 2), { label: "La maison", href: "/histoire" }, { label: "Réserver", href: "/contact" }] },
    { variant: "wordmark", brand: "Vermeil", text: "© 2026 Vermeil · Cave et table · 8 rue Mercière, Lyon 2e", email: EMAIL },
    [
      {
        slug: "/",
        title: "Vermeil — cave à vins et table, rue Mercière, Lyon 2e",
        description: "Une cave de 600 références côté rue, une table de 22 couverts côté cour. Vins du Beaujolais et du Rhône nord, cuisine du soir.",
        sections: [
          ["ShowcaseHero", {
            layout: "diptych",
            badge: "Rue Mercière, depuis 2017",
            heading: "Vermeil",
            subheading: "",
            primaryLabel: "La Cave",
            primaryHref: "/carte",
            secondaryLabel: "La Table",
            secondaryHref: "/contact",
            images: [
              { url: img(P.cellarDark, 1600), alt: "Rangées de bouteilles couchées dans la cave voûtée" },
              { url: img(P.candleRoom, 1600), alt: "Table dressée aux chandelles, verres à vin alignés" },
            ],
            tone: "default",
          }],
          ["Story", {
            eyebrow: "Côté rue, côté cour",
            heading: "On achète le vin avant d'écrire la carte.",
            body: "La cave ouvre à 11 h : 600 bouteilles, surtout des coteaux qu'on peut rejoindre en une heure de route, du Beaujolais aux pentes de Condrieu. Claire les goûte toutes avant de les rentrer.\n\nLe soir, Hugo cuisine pour vingt-deux couverts dans l'ancienne cour d'imprimeur. Une carte de six assiettes, pensée à partir de ce qu'on a ouvert dans la journée.",
            signature: "Claire Dumas & Hugo Ferrand",
            imageUrl: img(P.redWinePour, 1400),
            imageAlt: "Vin rouge versé dans un verre à pied",
            imageSide: "left",
            tone: "default",
          }],
          ["WineList", {
            eyebrow: "Au verre ce soir",
            heading: "La cave",
            intro: "Trois prix par ligne : le verre à table, la bouteille à table, la bouteille à emporter (prix caviste).",
            wines: [
              { region: "Beaujolais", name: "Morgon « Côte du Py »", producer: "Domaine des Roches Bleues", village: "Villié-Morgon", vintage: "2021", glass: "9 €", bottle: "46 €", takeaway: "27 €" },
              { region: "Beaujolais", name: "Fleurie « La Madone »", producer: "Marion Chavy", village: "Fleurie", vintage: "2022", glass: "8 €", bottle: "42 €", takeaway: "24 €" },
              { region: "Rhône nord", name: "Saint-Joseph rouge", producer: "Domaine Vallet", village: "Chavanay", vintage: "2020", glass: "12 €", bottle: "62 €", takeaway: "36 €" },
              { region: "Rhône nord", name: "Condrieu", producer: "Les Côtes Fines", village: "Condrieu", vintage: "2022", glass: "", bottle: "88 €", takeaway: "52 €" },
              { region: "Jura", name: "Savagnin ouillé", producer: "Domaine de la Pinte Haute", village: "Arbois", vintage: "2019", glass: "11 €", bottle: "58 €", takeaway: "34 €" },
            ],
            footnote: "La liste complète (600 références) est à la cave. Droit de bouchon à table : 15 € la bouteille achetée côté rue.",
            tone: "muted",
          }],
          ["Menu", {
            eyebrow: "La table",
            heading: "Six assiettes ce soir",
            intro: "",
            layout: "list",
            items: [
              { section: "", name: "Cervelle de canut", description: "Fromage blanc fermier, ciboulette, échalote, pain grillé.", price: "9 €", allergens: "lait, gluten", pairing: "Fleurie 2022" },
              { section: "", name: "Quenelle de brochet, sauce Nantua", description: "Pochée minute, écrevisses du Léman.", price: "24 €", allergens: "poisson, crustacés, lait, œuf, gluten", pairing: "Condrieu 2022" },
              { section: "", name: "Pigeon de la Bresse rôti", description: "Cuisses confites, jus réduit au Saint-Joseph.", price: "34 €", allergens: "sulfites", pairing: "Saint-Joseph 2020" },
              { section: "", name: "Saint-Marcellin affiné", description: "Affiné trois semaines, à point.", price: "8 €", allergens: "lait", pairing: "" },
            ],
            footnote: "",
            tone: "default",
          }],
          ["HoursAndAddress", {
            heading: "Rue Mercière",
            note: "La cave est en accès libre. La table se réserve : 22 couverts, un service par soir.",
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
        title: "La cave et la carte — Vermeil, Lyon 2e",
        description: "Vins au verre, à table et à emporter, et la carte du soir de Vermeil, rue Mercière.",
        sections: [
          overlay("La cave", "Ce qu'on ouvre, ce qu'on cuisine.", img(P.bottlesRack, 2000), "Bouteilles rangées sur une étagère en bois"),
          ["WineList", {
            eyebrow: "Sélection du mois",
            heading: "Par coteau",
            intro: "Rangée comme la cave : d'abord le Beaujolais, puis on descend le Rhône.",
            wines: [
              { region: "Beaujolais", name: "Morgon « Côte du Py »", producer: "Domaine des Roches Bleues", village: "Villié-Morgon", vintage: "2021", glass: "9 €", bottle: "46 €", takeaway: "27 €" },
              { region: "Beaujolais", name: "Chiroubles", producer: "Domaine de la Pierre Plate", village: "Chiroubles", vintage: "2022", glass: "7 €", bottle: "36 €", takeaway: "19 €" },
              { region: "Beaujolais", name: "Beaujolais blanc", producer: "Marion Chavy", village: "Leynes", vintage: "2023", glass: "7 €", bottle: "34 €", takeaway: "18 €" },
              { region: "Rhône nord", name: "Côte-Rôtie", producer: "Domaine Vallet", village: "Ampuis", vintage: "2019", glass: "", bottle: "120 €", takeaway: "74 €" },
              { region: "Rhône nord", name: "Saint-Joseph rouge", producer: "Domaine Vallet", village: "Chavanay", vintage: "2020", glass: "12 €", bottle: "62 €", takeaway: "36 €" },
              { region: "Rhône nord", name: "Crozes-Hermitage blanc", producer: "Les Côtes Fines", village: "Mercurol", vintage: "2022", glass: "10 €", bottle: "52 €", takeaway: "29 €" },
              { region: "Savoie & Jura", name: "Mondeuse « Arbin »", producer: "Domaine des Granges", village: "Arbin", vintage: "2021", glass: "9 €", bottle: "44 €", takeaway: "25 €" },
              { region: "Savoie & Jura", name: "Savagnin ouillé", producer: "Domaine de la Pinte Haute", village: "Arbois", vintage: "2019", glass: "11 €", bottle: "58 €", takeaway: "34 €" },
            ],
            footnote: "Prix TTC. Au verre : 12 cl. Les bouteilles sans prix au verre s'ouvrent à partir de deux convives.",
            tone: "default",
          }],
          ["Menu", {
            eyebrow: "La table, le soir",
            heading: "La carte",
            intro: "Change chaque semaine. Hugo écrit la carte le mardi, après la tournée des vignerons.",
            layout: "list",
            items: [
              { section: "Pour commencer", name: "Cervelle de canut", description: "Fromage blanc fermier, ciboulette, échalote.", price: "9 €", allergens: "lait, gluten", pairing: "" },
              { section: "Pour commencer", name: "Planche du charcutier de Saint-Jean", description: "Rosette, jambon persillé, cornichons maison.", price: "16 €", allergens: "moutarde, sulfites", pairing: "Chiroubles 2022" },
              { section: "Assiettes", name: "Quenelle de brochet, sauce Nantua", description: "Écrevisses du Léman.", price: "24 €", allergens: "poisson, crustacés, lait, œuf, gluten", pairing: "Crozes blanc 2022" },
              { section: "Assiettes", name: "Pigeon de la Bresse rôti", description: "Cuisses confites, jus au Saint-Joseph.", price: "34 €", allergens: "sulfites", pairing: "Saint-Joseph 2020" },
              { section: "Assiettes", name: "Céleri en croûte de sel", description: "Beurre noisette, noisettes du Piémont.", price: "21 €", allergens: "céleri, lait, fruits à coque", pairing: "" },
              { section: "Pour finir", name: "Saint-Marcellin", description: "", price: "8 €", allergens: "lait", pairing: "" },
              { section: "Pour finir", name: "Tarte aux pralines roses", description: "Pâte sablée, pralines roses concassées à la main.", price: "10 €", allergens: "gluten, lait, œuf, fruits à coque", pairing: "" },
            ],
            footnote: "Service compris. Végétarien sur demande, la veille.",
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "La maison — Vermeil, Lyon 2e",
        description: "Une ancienne imprimerie de la rue Mercière devenue cave et table en 2017.",
        sections: [
          overlay("La maison", "Une imprimerie, puis une cave.", img(P.candleDiners, 2000), "Convives dînant aux chandelles dans une salle sombre"),
          ["Story", {
            layout: "quote",
            eyebrow: "Rue Mercière, 1890 – 2017",
            heading: "On a gardé les presses dans la cour.",
            body: "« Le vin, c'est comme la typographie : ça ne se remarque que quand c'est raté. »\n\nL'imprimerie Bérard a tiré des affiches de théâtre ici pendant un siècle. Quand Claire a repris le bail, les marbres étaient encore là ; ils servent aujourd'hui de comptoir.\n\nHugo est arrivé un an plus tard, après six ans chez des bouchons de la Presqu'île. Il voulait une carte courte, faite pour les bouteilles de Claire, pas l'inverse.",
            signature: "Claire Dumas",
            imageUrl: "",
            imageAlt: "",
            imageSide: "right",
            tone: "default",
          }],
          ["Gallery", {
            heading: "Côté rue, côté cour",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.bottlesRack, 1000), caption: "La cave, 600 références" },
              { url: img(P.longTableNight, 1000), caption: "La grande table de la cour" },
              { url: img(P.corks, 1000), caption: "Les bouchons du samedi" },
              { url: img(P.charcuterie, 1000), caption: "La planche de 18 h" },
              { url: img(P.redWinePour, 1000), caption: "Un verre de Morgon" },
              { url: img(P.candleRoom, 1000), caption: "La table, avant le service" },
            ],
            tone: "muted",
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Réserver — Vermeil, Lyon 2e",
        description: "Réservez la table ou une dégustation : Vermeil, 8 rue Mercière, Lyon 2e.",
        sections: [
          overlay("Réserver", "Une table, un coffret, une soirée.", img(P.longTableNight, 2000), "Longue table dressée dans une salle tamisée"),
          ["ContactForm", {
            anchorId: "reservation",
            heading: "Réserver la table",
            intro: "Un seul service, à partir de 19 h 30. Pour une dégustation privée ou un coffret à offrir, dites-nous le budget, Claire compose.",
            highlights: [
              { title: "La Table", description: "22 couverts, du mercredi au samedi." },
              { title: "Dégustations", description: "Le samedi à 17 h, 6 vins, 25 €." },
              { title: "Coffrets", description: "Prêts en 24 h, à partir de 3 bouteilles." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
            tone: "default",
          }],
          ["HoursAndAddress", {
            heading: "Horaires",
            note: "Métro Cordeliers (ligne A). La cave livre dans Lyon intra-muros le vendredi.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
