import { img, osm, PHOTOS as P, sitePages, type RestaurantSeed } from "./kit";

const ADDRESS = "Rue de Russie 38\n1060 Saint-Gilles";
const MAP = osm("Rue de Russie 38, 1060 Saint-Gilles");
const PHONE = "+32 2 539 07 64";
const EMAIL = "comptoir@bouillon-midi.example";
const HOURS = [
  { days: "Mardi – Jeudi", time: "18:00 – 02:00" },
  { days: "Vendredi – Samedi", time: "18:00 – 04:00" },
  { days: "Dimanche", time: "18:00 – 00:00" },
  { days: "Lundi", time: "Fermé (le bouillon de mardi démarre à 6 h)" },
];

export const bouillon: RestaurantSeed = {
  id: "demo-resto-bouillon",
  name: "Bouillon Midi",
  domain: "bouillon-midi.localhost",
  theme: "bouillon",
  motion: "brutal",
  signature: "Specs",
  showcase: {
    style: "Utilitarian",
    character: "Le nom frappé sur une plaque d'équipement avec les horaires de nuit, la photo cadrée de repères de coupe, puis les bols en fiche technique, noms sur ruban embossé.",
    heroImage: img(P.phoBeef, 900),
  },
  pages: sitePages(
    "bouillon",
    { variant: "bar", brand: "Bouillon Midi", links: [{ label: "Accueil", href: "/" }, { label: "La carte", href: "/carte" }, { label: "Le comptoir", href: "/histoire" }, { label: "Groupes", href: "/contact" }] },
    { variant: "manifest", brand: "Bouillon Midi", address: "Rue de Russie 38 · 1060 Saint-Gilles · 3 min de la gare du Midi", facts: [{ label: "Mar – jeu", value: "18:00 – 02:00" }, { label: "Ven – sam", value: "18:00 – 04:00" }, { label: "Dimanche", value: "18:00 – 00:00" }, { label: "Lundi", value: "Fermé" }], note: "Bouillon lancé à 6 h, servi dès 18 h", text: "© 2026 Bouillon Midi", email: EMAIL },
    [
      {
        slug: "/",
        title: "Bouillon Midi — phở et bánh mì jusqu'à 4 h, gare du Midi",
        description: "Phở au bouillon de bœuf de 14 heures, bánh mì et rouleaux, au comptoir rue de Russie. Ouvert jusqu'à 4 h le week-end.",
        sections: [
          ["ShowcaseHero", {
            layout: "label",
            badge: "Comptoir de nuit · 24 places",
            note: "Plaque n° 1060-38",
            heading: "Bouillon Midi",
            subheading: "Un bouillon de bœuf lancé à 6 h du matin, servi de 18 h à la fermeture. Phở, bánh mì et rouleaux, au comptoir, à trois minutes de la gare du Midi.",
            primaryLabel: "Voir les bols",
            primaryHref: "/carte",
            secondaryLabel: "Venir à plus de 8",
            secondaryHref: "/contact",
            images: [{ url: img(P.phoBeef, 1400), alt: "Bol de phở au bœuf et nouilles de riz" }],
            board: [
              { name: "Ouvert", price: "18:00 – 04:00 ven. et sam." },
              { name: "Bouillon", price: "14 h de cuisson, os à moelle et jarret" },
              { name: "Attente", price: "4 min au comptoir" },
              { name: "Adresse", price: "Rue de Russie 38, Saint-Gilles" },
            ],
            tone: "default",
          }],
          ["Specs", {
            eyebrow: "Fiche technique · novembre",
            heading: "Les bols",
            intro: "Sept bols, un seul bouillon de bœuf et un bouillon de légumes. Les herbes arrivent du marché du Midi le dimanche matin et le mercredi.",
            specs: [
              { code: "B·01", name: "Phở bò tái", components: "Bouillon 14 h, nouilles de riz, bœuf cru tranché à la commande, oignon, coriandre", weight: "750 ml", time: "4 min", price: "15 €", allergens: "soja, poisson (nuoc-mâm)" },
              { code: "B·02", name: "Phở bò chín", components: "Bouillon 14 h, poitrine de bœuf braisée 6 h, nouilles de riz", weight: "750 ml", time: "4 min", price: "15 €", allergens: "soja, poisson" },
              { code: "B·04", name: "Phở gà", components: "Bouillon de poule fermière de Gaume, cuisse effilochée, gingembre brûlé", weight: "700 ml", time: "4 min", price: "14 €", allergens: "poisson" },
              { code: "B·07", name: "Phở chay", components: "Bouillon de daikon, champignons shiitake, tofu de la rue de Brabant", weight: "700 ml", time: "3 min", price: "13 €", allergens: "soja" },
              { code: "S·01", name: "Bánh mì thịt", components: "Baguette de la boulangerie Al Amal, porc laqué, pâté maison, pickles, piment", weight: "28 cm", time: "2 min", price: "8,50 €", allergens: "gluten, soja, œuf" },
              { code: "S·03", name: "Chả giò", components: "Rouleaux frits porc et crevette, salade, menthe, nuoc-chấm", weight: "4 pièces", time: "5 min", price: "7 €", allergens: "gluten, crustacés, poisson" },
            ],
            footnote: "Piment, citron vert, basilic thaï et pousses de soja à volonté au comptoir. Supplément bœuf : 3 €.",
            tone: "muted",
          }],
          ["Gallery", {
            heading: "Rue de Russie, 1 h 40",
            intro: "",
            layout: "strip",
            images: [
              { url: img(P.neonDoor, 1200), caption: "L'enseigne, éteinte à 4 h 05" },
              { url: img(P.banhMiBoard, 1200), caption: "Bánh mì, découpés à la commande" },
              { url: img(P.herbPlatter, 1200), caption: "Herbes du marché du Midi" },
              { url: img(P.springRolls, 1200), caption: "Chả giò, frits deux fois" },
              { url: img(P.nightStreet, 1200), caption: "Le quartier après la dernière rame" },
            ],
            tone: "default",
          }],
          ["Story", {
            layout: "quote",
            eyebrow: "Le service",
            heading: "On ne sert pas à table.",
            body: "« Tu commandes, tu prends ton plateau, tu trouves une place. À 2 h du matin, c'est plus rapide pour tout le monde. »\n\nVingt-quatre tabourets face à la cuisine ouverte, un écran avec les numéros de commande, un bac pour les plateaux. Le comptoir du fond est réservé aux chauffeurs de taxi de la gare après minuit.",
            signature: "Minh Trần, au comptoir depuis l'ouverture",
            imageUrl: "",
            imageAlt: "",
            imageSide: "right",
            tone: "muted",
          }],
          ["Coda", {
            layout: "rules",
            eyebrow: "Règlement du comptoir",
            heading: "Quatre règles, affichées au-dessus de la caisse",
            body: "Elles n'ont pas changé depuis 2021.",
            items: [
              { label: "On commande à la caisse, on paie avant.", value: "Carte ou espèces, pas de note ouverte.", note: "" },
              { label: "Votre numéro s'affiche à l'écran.", value: "Venez chercher le bol : le bouillon n'attend pas.", note: "" },
              { label: "Le plateau revient au bac.", value: "Même à 3 h du matin.", note: "" },
              { label: "Dernière commande 20 minutes avant la fermeture.", value: "3 h 40 le vendredi et le samedi.", note: "Pas d'exception" },
            ],
            ctaLabel: "",
            ctaHref: "/contact",
            tone: "default",
          }],
        ],
      },
      {
        slug: "/carte",
        title: "La carte — Bouillon Midi, gare du Midi",
        description: "Phở, bánh mì, rouleaux, boissons et desserts de Bouillon Midi : prix, temps et allergènes.",
        sections: [
          ["Menu", {
            eyebrow: "Au comptoir",
            heading: "Tout le reste",
            intro: "Les bols sont sur la fiche de la page d'accueil. Ici : à côté, à boire, et pour finir.",
            layout: "columns",
            items: [
              { section: "À côté", name: "Gỏi cuốn", description: "Rouleaux de printemps crevette, vermicelles, menthe, sauce cacahuète. 2 pièces.", price: "6 €", allergens: "crustacés, arachides", pairing: "" },
              { section: "À côté", name: "Chả giò", description: "Rouleaux frits porc et crevette. 4 pièces.", price: "7 €", allergens: "gluten, crustacés, poisson", pairing: "" },
              { section: "À côté", name: "Riz cassé, œuf au plat", description: "Le plat des chauffeurs, après minuit.", price: "6,50 €", allergens: "œuf, soja", pairing: "" },
              { section: "À boire", name: "Cà phê sữa đá", description: "Café filtre au lait concentré, sur glace.", price: "4 €", allergens: "lait", pairing: "" },
              { section: "À boire", name: "Thé au jasmin", description: "En carafe, resservi gratuitement.", price: "2,50 €", allergens: "", pairing: "" },
              { section: "À boire", name: "Bière Saigon, 33 cl", description: "", price: "4,50 €", allergens: "gluten", pairing: "" },
              { section: "Pour finir", name: "Chè ba màu", description: "Haricots, gelée de pandan, lait de coco, glace pilée.", price: "5 €", allergens: "", pairing: "" },
            ],
            footnote: "Après 2 h, la cuisine ne sert plus que les bols B·01, B·02, le bánh mì et le riz cassé.",
            tone: "default",
          }],
          ["Features", {
            layout: "numbered",
            heading: "Commander en quatre gestes",
            items: [
              { title: "Choisir", description: "Un code de bol, ou le bánh mì. Écrit au-dessus de la caisse." },
              { title: "Payer", description: "À la caisse, avant. Ticket avec votre numéro." },
              { title: "Attendre", description: "Quatre minutes en moyenne, numéro affiché à l'écran." },
              { title: "Rendre", description: "Le plateau au bac, les baguettes dans le pot." },
            ],
          }],
        ],
      },
      {
        slug: "/histoire",
        title: "Le comptoir — Bouillon Midi, Saint-Gilles",
        description: "Un comptoir de phở ouvert la nuit depuis 2021, rue de Russie, par la famille Trần.",
        sections: [
          ["Story", {
            eyebrow: "Depuis 2021",
            heading: "Un ancien atelier de pneus.",
            body: "Le local de la rue de Russie réparait des pneus de taxi jusqu'en 2019. Minh et Lan Trần y ont gardé le sol en béton, les néons et la porte roulante.\n\nIls ouvrent le soir parce que leurs premiers clients étaient les chauffeurs de nuit de la gare du Midi. Le bouillon, lui, vient de la cuisine de leur mère à Nam Định : des os à moelle, du jarret, de l'anis étoilé et du gingembre brûlé à la flamme.",
            signature: "Lan Trần",
            imageUrl: img(P.phoChop, 1400),
            imageAlt: "Bol de soupe de nouilles avec des baguettes",
            imageSide: "left",
            tone: "default",
          }],
          ["Gallery", {
            heading: "Ce qui sort de la cuisine",
            intro: "",
            layout: "grid",
            images: [
              { url: img(P.phoGreens, 900), caption: "Phở chay, bouillon de daikon" },
              { url: img(P.noodleBowl, 900), caption: "Bún bò, le dimanche" },
              { url: img(P.banhMiHands, 900), caption: "Bánh mì thịt" },
              { url: img(P.phoBanhMi, 900), caption: "Le menu de 23 h" },
              { url: img(P.mint, 900), caption: "Menthe, 4 kg par semaine" },
              { url: img(P.springRolls, 900), caption: "Chả giò" },
            ],
            tone: "muted",
          }],
          ["Features", {
            layout: "lead",
            heading: "Ce qui ne bouge pas",
            items: [
              { title: "Un bouillon par jour, jamais réchauffé le lendemain", description: "Ce qui reste à la fermeture devient la base du riz cassé du soir suivant, rien d'autre." },
              { title: "Le prix du phở", description: "15 € depuis 2023." },
              { title: "La porte roulante", description: "Fermée à 4 h 05, quoi qu'il arrive." },
            ],
          }],
        ],
      },
      {
        slug: "/contact",
        title: "Groupes et commandes — Bouillon Midi",
        description: "Groupes à partir de 8, commandes de bouillon à emporter : horaires et adresse de Bouillon Midi, rue de Russie.",
        sections: [
          ["HoursAndAddress", {
            layout: "board",
            heading: "Horaires de nuit",
            note: "Métro et tram, arrêt Gare du Midi, sortie rue de Russie. Pas de réservation au comptoir.",
            hours: HOURS,
            address: ADDRESS,
            mapUrl: MAP,
            phone: PHONE,
            email: EMAIL,
            tone: "default",
          }],
          ["ContactForm", {
            layout: "workorder",
            anchorId: "groupes",
            heading: "Groupe ou bouillon à emporter",
            intro: "À partir de huit personnes, on garde le comptoir du fond. Le bouillon nature se vend au litre, à commander la veille.",
            highlights: [
              { title: "Groupes", description: "8 à 14 personnes, avant 22 h." },
              { title: "Bouillon au litre", description: "9 € le litre, commande la veille." },
              { title: "Équipes de nuit", description: "livraison à la gare, dès 10 bols." },
            ],
            showPhone: true,
            submitLabel: "Envoyer la demande",
            tone: "muted",
          }],
        ],
      },
    ],
  ),
};
