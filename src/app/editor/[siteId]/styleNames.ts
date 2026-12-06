// French names of the style options, shown by the editor's style carousel. One flat list: a value used by several blocks means
// the same idea in each of them. styles.test.ts fails on a missing name, or on two styles of one block sharing a name.
const NAMES = `
default Défaut|muted Doux|primary Marque
bar Barre|minimal Minimal|centered Centré|ribbon Ruban|overlay Superposé|split Partagé|stacked Empilé|rail Colonne fixe|index Index|action Réservation|dock Barre du bas|contents Sommaire|drawer Volet
calendar Calendrier|affluence Affluence|statement Phrase forte|rules Règles|booking Réserver|punch Carte fidélité|setlist Setlist
grid Grille|featured Photo vedette|masonry Mosaïque|strip Rangée|notebook Carnet|staggered Quinconce
simple Simple|columns Colonnes|wordmark Nom géant|colophon Colophon|ledger Registre|plaque Plaque|receipt Ticket de caisse|frieze Frise|manifest Bordereau
stamp Tampon|ember Braise|brand Fer à marquer|bill Affiche ancienne|margin En marge|postcard Carte postale|construct Bauhaus|poster Affiche|lace Dentelle
chart Carte marine|etiquette Étiquette de vin|exlibris Ex-libris|kilim Kilim|pediment Fronton|gauge Cadran|stipple Pointillé|jali Jali|hud Jeu vidéo
paradox Paradoxe|rebus Rébus|explicit Manuscrit|velvet Velours|comic Bande dessinée|spray Aérosol|mascot Mascotte|endpaper Papier marbré|mist Brume
iris Iris|agitprop Agitprop|azulejo Azulejo|speed Vitesse|overprint Surimpression|wycinanki Wycinanki|morris Morris|groove Sillon|facet Facettes
cutout Papier découpé|herbarium Herbier|tazhib Tazhib|moire Moiré|cyanotype Cyanotype|seal Sceau|relief Relief|toile Toile de Jouy|platform Quai
heraldic Héraldique|credits Crédits|nodes Cellules|fields Aplats|scanbed Scanner|poem Poème|imprint Ours de journal|shelf Étagère|nightlog Journal de nuit
colossal Colossal|ladder Échelle|hoursled Horaires d’abord|addressled Adresse d’abord|photoband Bande photo|oneline Une ligne|index2 Double index
halfsplit Moitié marque|stackrows Rangées|corners Quatre coins|spinefoot Nom vertical|tablefoot Tableau|lowright Nom en bas à droite|slashes Barres obliques|letterfoot Lettre
cards Cartes|ruled Lignes fines|numbered Numéroté|chronology Chronologie|lead À la une|sentence En une phrase|years Années|photos Années en photos
card Encadré|board Ardoise|address Adresse d’abord|table Tableau|halves Deux moitiés
rows Rangées|farms Par groupe|pricewall Prix géants|parcels Parcelles|delays Délais|extraction Extraction|matrix Matrice|plates Assiettes|sequence Séquence
stats Chiffres|hours Au fil des heures|minutes Grande photo|tiers Paliers|sheet Fiche
letter Lettre|slip Bon|logbook Main courante|vignette Vignette|workorder Ordre de travail|pop Pop art|ash Cendre|tag Étiquette kraft|docket Bon numéroté|draft Brouillon
blocks Bauhaus|lot Vente aux enchères|filigree Filigrane|dialog Dialogue|easel Chevalet|glyph Pictogrammes|rubric Rubriques|gilt Cadre doré|balloon Bulles|stencil Pochoir
puffy Moelleux|mounted Album|veil Voile|titlecard Carton-titre|agit Agitprop|tile Carreau|dash Lignes de vitesse|riso Risographie|folk Folklore|printed Papier peint
fauve Fauvisme|specimen Spécimen|shamseh Shamseh|checker Damier|cyan Cyanotype|tanzaku Tanzaku|gouge Gouge|billet Billet de train|charter Charte|report Rapport
metadata Métadonnées|band Bandeau|darkbed Fond noir|verse Vers|column Courrier des lecteurs|soft Doux|nightdesk Bureau de nuit|oneword Un mot|proof Épreuve|photo Photo
fieldrow Champs en ligne|inverse Inversé|sidebar Notes à droite|footnotes Notes de bas de page|narrow Étroit|message Message|cells Cases|after Titre après|spine Titre vertical|three Trois colonnes
editorial Éditorial|spotlight Projecteur|horizon Horizon|diptych Diptyque|entry Dictionnaire|pane Vitre|vitrail Vitrail|label Plaque technique|raster Grille suisse
collage Collage|fragment Fragment|plank Planche de bois|cameo Camée|porthole Hublot|dots Trame|colonnade Colonnade|sketch Croquis|souvenir Souvenir|pasted Papier collé
cartouche Cartouche|arcade Arcade|initial Lettrine|panel Case de BD|wall Mur|bubble Bulle|haze Voile de brume|montage Montage|tilework Carrelage|velocity Vélocité
papercut Rosace en papier|wallpaper Papier peint|swirl Tourbillon|cubist Cubiste|plate Planche botanique|miniature Enluminure|woodblock Estampe|linocut Linogravure
sachplakat Affiche-objet|blazon Blason|witness Reportage|micro Micrographie|field Aplats|scan Scanner|concrete Poésie concrète|masthead Une de journal|utility Fiche produit
flash Flash|stretch Pleine largeur|title Grand titre|facts Titre et données|tower Tour|crown Couronne|triple Triptyque|quarter Coins opposés|gutter Petite photo
inlay Incrustation|trio Trois photos|skyline Panorama|mirror Miroir|stackline Lignes empilées|folio Folio|bandsplit Bandeau partagé|ledgerside Registre latéral|window Fenêtre
clockline Horaires géants|panelright Panneau à droite|block Bloc|tray Plateau|facade Façade|gaugeline Ligne de mesures|sheetorder Bon de commande|aside Aparté|bigprice Prix géant|bifolio Bifeuillet
overlap Chevauché|quote Citation|inset Médaillon
list Une colonne|gazette Gazette|ticket Ticket|accordion Accordéon
`;

export const STYLE_NAMES: Record<string, string> = Object.fromEntries(
  NAMES.trim().split(/[|\n]/).map((s) => [s.slice(0, s.indexOf(" ")), s.slice(s.indexOf(" ") + 1)]),
);
