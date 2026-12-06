// The visual aesthetic of every look of the catalog: one line per aesthetic, sorted by family. `Block:value,value` = variants,
// `Block` alone = a block with a single look, `theme:` = root themes. Each look is listed exactly once (styles.test.ts, which
// also keeps the counts of style-inventory.md). It classifies the layout itself, whatever theme or ornaments a page sets.
const AESTHETICS: readonly (readonly [name: string, looks: string])[] = [
  ["Minimal", `Navbar:bar,minimal Hero ShowcaseHero:centered,split,gutter,window,haze ProductGrid Features:cards Story:split,inset Gallery:grid
    Menu:accordion HoursAndAddress:card Courses Spectrum Prose Media Quote Fact Grid Split Switcher Band Coda:booking ContactForm:stacked,split,veil,fieldrow,narrow,message,after
    Footer:simple,mist,oneline,corners,slashes theme:default,plomb,volute,brume,kogut,laiterie,clepsydre`],
  ["Apple / Soft UI", "ShowcaseHero:utility Degres ContactForm:soft Footer:shelf theme:glacier"],
  ["Suisse", `Navbar:rail,index,drawer ShowcaseHero:raster,facts,triple,quarter,stackline,ledgerside Features:ruled,numbered Menu:columns HoursAndAddress:ruled,table
    Coda:rules Dossier:farms,matrix ContactForm:index,ledger,three Footer:columns,ledger,grid,index2,stackrows,tablefoot theme:alpage,vapeur,epices,saisons,maregraphe`],
  ["Éditorial", `Navbar:stacked ShowcaseHero:editorial,entry,sheet,masthead,crown,inlay,folio,aside,bifolio Features:chronology,lead,margin Story:overlap,columns
    Menu:list,gazette WineList Edition Dossier:sequence ContactForm:letter,report,column,sidebar,footnotes Footer:colophon,exlibris,imprint,letterfoot theme:cabinet,edition,delacroix`],
  ["Typographique", `Navbar:contents ShowcaseHero:concrete,stretch,specimen,title,clockline,bigprice Features:sentence,years Story:quote HoursAndAddress:address Coda:statement
    Dosage Mots Calibres Convives Dossier:pricewall ContactForm:verse,oneword,proof,sentence,spine
    Footer:wordmark,poem,colossal,ladder,hoursled,addressled,spinefoot,statement,lowright theme:liboke,dosage,durbuy,lamian`],
  ["Photographique", `Navbar:overlay ShowcaseHero:overlay,spotlight,horizon,diptych,witness,scan,flash,band,tower,trio,skyline,mirror,facade Features:photos
    SplitScene Spread Gallery:masonry,strip,staggered Menu:cards,lead Fumage Typologie Pellicule Dossier:rows,shelf,parcels,plates,minutes
    ContactForm:darkbed,nightdesk,photo Footer:credits,scanbed,nightlog,photoband theme:izakaya,lierre,pistil,nuage,facette,fumoir,grotte,matinal`],
  ["Bento", "ShowcaseHero:pane,tray Bento Gallery:featured ContactForm:cells"],
  ["Brutalisme", "Manifesto Menu:ticket ContactForm:slip theme:fournil,clos"],
  ["Color block", `Navbar:dock ShowcaseHero:field,bandsplit,panelright,block HoursAndAddress:board,halves Foudres Dossier:tiers ContactForm:band,inverse,halves
    Footer:fields,halfsplit theme:bulle,phare,lambic,koz`],
  ["Technique", `Navbar:ribbon,action ShowcaseHero:label,micro,gaugeline,sheetorder Arrivals Specs Bocaux Dossier:sheet
    ContactForm:logbook,workorder,docket,metadata Footer:manifest,nodes theme:bouillon,batte,pojang,fermenterie`],
  ["Data viz", `Coda:calendar,affluence Additions Affinage Pit Strata RoastCurve FlavourMap Route Dossier:delays,extraction,stats,hours,calendar Clepsydre Maregramme Annuaire Mangal`],
  ["Bauhaus / Constructivisme", `ShowcaseHero:construct,montage Teglia Toasts ContactForm:blocks,agit Footer:construct,agitprop theme:teglia,supra`],
  ["Avant-garde", `ShowcaseHero:dots,easel,velocity,cubist,fauve Trompe Cronometro Facets Etals ContactForm:easel,dash,facet,fauve
    Footer:stipple,paradox,speed,facet,cutout theme:ogive,velocita,buvette`],
  ["Pop / Memphis", "ShowcaseHero:collage,rebus Sauces Timetable TickSheet ContactForm:pop,glyph Footer:stamp,rebus theme:canal,bavard,rail"],
  ["Cartoon / BD", "ShowcaseHero:panel,bubble,iris Planche Stickers Cast ContactForm:balloon,puffy,titlecard Footer:comic,mascot,iris"],
  ["Pixel art", "ShowcaseHero:arcade Sprites ContactForm:dialog Footer:hud"],
  ["Graffiti / Punk", "ShowcaseHero:wall Tally ContactForm:stencil Footer:spray theme:bombe,som"],
  ["Op art / Psychédélique", "ShowcaseHero:swirl,moire Lineup Quarts ContactForm:groove,checker Footer:groove,moire"],
  ["Imprimé / Gravure", `ShowcaseHero:riso,cyanotype,linocut,sachplakat Zine Pose Criee Affiches ContactForm:riso,cyan,gouge,billet
    Footer:overprint,cyanotype,relief,platform theme:gua,verre`],
  ["Papier / Collage", `ShowcaseHero:sketch,pasted,corners Gallery:notebook Plating Album ContactForm:draft,poster,mounted
    Footer:margin,poster,endpaper theme:album,mouture`],
  ["Classique / Art déco", "Navbar:centered,split ShowcaseHero:poster,colonnade Glassware ContactForm:plaque Footer:plaque,pediment theme:brasserie,peristyle"],
  ["Art nouveau / Botanique", `ShowcaseHero:vitrail,wallpaper,plate,toile Vitrine Orchard Herbier Pastorale
    ContactForm:vignette,printed,specimen,toile Footer:frieze,morris,herbarium,toile`],
  ["Baroque / Luxe", "ShowcaseHero:cartouche,gilt Salon ContactForm:filigree,gilt Footer:etiquette,jali,velvet theme:vermeil,ghislain"],
  ["Gothique / Héraldique", "ShowcaseHero:initial,blazon Offices Armorial ContactForm:rubric,charter Footer:explicit,heraldic"],
  ["Folk / Artisanat", `ShowcaseHero:tilework,papercut,miniature Tiffin Azulejos Tree Advieh ContactForm:tile,folk,shamseh
    Footer:kilim,azulejo,wycinanki,tazhib theme:sumac,chandni,andorinha`],
  ["Japonais / Wabi-sabi", "ShowcaseHero:fragment,woodblock Almanac Kigo ContactForm:ash,tanzaku Footer:ember,seal theme:nordique,cendre,usagi"],
  ["Rétro / Vintage", `ShowcaseHero:board,plank,cameo,porthole,souvenir,lace Jukebox Lots Coda:punch,setlist ContactForm:tag,postcard,lot
    Footer:receipt,brand,bill,postcard,lace,chart,gauge theme:trattoria,maree,friterie,friture,fosse,bibelot,gueridon,pommeraie`],
];

/** `Block:value` (or `Block`) of each look, per aesthetic, in catalog order. */
export const LOOKS = AESTHETICS.map(([name, looks]) => ({
  name,
  looks: looks.trim().split(/\s+/).flatMap((entry) => {
    const [block, values] = entry.split(":");
    return values ? values.split(",").map((v) => `${block}:${v}`) : [block];
  }),
}));

const RANK = new Map(LOOKS.flatMap(({ looks }, i) => looks.map((look) => [look, i] as const)));

/** Rank and name of the aesthetic of a block's variant; undefined for values that are not looks (`tone`). */
export function aestheticOf(block: string, value: string): { rank: number; name: string } | undefined {
  const rank = RANK.get(`${block}:${value}`);
  return rank === undefined ? undefined : { rank, name: LOOKS[rank].name };
}
