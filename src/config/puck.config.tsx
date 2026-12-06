import type { ComponentType } from "react";
import type { Config, Data } from "@measured/puck";
import { NavbarConfig, type NavbarProps } from "@/components/puck-blocks/navigation/Navbar";
import { HeroConfig, type HeroProps } from "@/components/puck-blocks/hero/Hero";
import { ShowcaseHeroConfig, type ShowcaseHeroProps } from "@/components/puck-blocks/hero/ShowcaseHero";
import { FeaturesConfig, type FeaturesProps } from "@/components/puck-blocks/editorial/Features";
import { GalleryConfig, type GalleryProps } from "@/components/puck-blocks/editorial/Gallery";
import { ProductGridConfig, type ProductGridProps } from "@/components/puck-blocks/menu/ProductGrid";
import { ContactFormConfig, type ContactFormProps } from "@/components/puck-blocks/contact/ContactForm";
import { FooterConfig, type FooterProps } from "@/components/puck-blocks/footer/Footer";
import { MenuConfig, type MenuProps } from "@/components/puck-blocks/menu/Menu";
import { StoryConfig, type StoryProps } from "@/components/puck-blocks/editorial/Story";
import { ManifestoConfig, type ManifestoProps } from "@/components/puck-blocks/hero/Manifesto";
import { MangalConfig, type MangalProps } from "@/components/puck-blocks/hero/Mangal";
import { CoursesConfig, type CoursesProps } from "@/components/puck-blocks/menu/Courses";
import { SplitSceneConfig, type SplitSceneProps } from "@/components/puck-blocks/editorial/SplitScene";
import { BentoConfig, type BentoProps } from "@/components/puck-blocks/editorial/Bento";
import { ArrivalsConfig, type ArrivalsProps } from "@/components/puck-blocks/market/Arrivals";
import { WineListConfig, type WineListProps } from "@/components/puck-blocks/drinks/WineList";
import { SpreadConfig, type SpreadProps } from "@/components/puck-blocks/editorial/Spread";
import { SaucesConfig, type SaucesProps } from "@/components/puck-blocks/charts/Sauces";
import { CodaConfig, type CodaProps } from "@/components/puck-blocks/editorial/Coda";
import { VitrineConfig, type VitrineProps } from "@/components/puck-blocks/wall/Vitrine";
import { SpecsConfig, type SpecsProps } from "@/components/puck-blocks/menu/Specs";
import { AffinageConfig, type AffinageProps } from "@/components/puck-blocks/charts/Affinage";
import { TimetableConfig, type TimetableProps } from "@/components/puck-blocks/info/Timetable";
import { AlmanacConfig, type AlmanacProps } from "@/components/puck-blocks/market/Almanac";
import { PitConfig, type PitProps } from "@/components/puck-blocks/charts/Pit";
import { StrataConfig, type StrataProps } from "@/components/puck-blocks/charts/Strata";
import { RoastCurveConfig, type RoastCurveProps } from "@/components/puck-blocks/charts/RoastCurve";
import { FlavourMapConfig, type FlavourMapProps } from "@/components/puck-blocks/charts/FlavourMap";
import { GlasswareConfig, type GlasswareProps } from "@/components/puck-blocks/drinks/Glassware";
import { PlatingConfig, type PlatingProps } from "@/components/puck-blocks/charts/Plating";
import { JukeboxConfig, type JukeboxProps } from "@/components/puck-blocks/menu/Jukebox";
import { TegliaConfig, type TegliaProps } from "@/components/puck-blocks/menu/Teglia";
import { RouteConfig, type RouteProps } from "@/components/puck-blocks/charts/Route";
import { LotsConfig, type LotsProps } from "@/components/puck-blocks/wall/Lots";
import { TiffinConfig, type TiffinProps } from "@/components/puck-blocks/sequence/Tiffin";
import { SpritesConfig, type SpritesProps } from "@/components/puck-blocks/menu/Sprites";
import { TrompeConfig, type TrompeProps } from "@/components/puck-blocks/sequence/Trompe";
import { TickSheetConfig, type TickSheetProps } from "@/components/puck-blocks/menu/TickSheet";
import { OfficesConfig, type OfficesProps } from "@/components/puck-blocks/drinks/Offices";
import { SalonConfig, type SalonProps } from "@/components/puck-blocks/wall/Salon";
import { PlancheConfig, type PlancheProps } from "@/components/puck-blocks/wall/Planche";
import { TallyConfig, type TallyProps } from "@/components/puck-blocks/menu/Tally";
import { StickersConfig, type StickersProps } from "@/components/puck-blocks/menu/Stickers";
import { AlbumConfig, type AlbumProps } from "@/components/puck-blocks/wall/Album";
import { SpectrumConfig, type SpectrumProps } from "@/components/puck-blocks/sequence/Spectrum";
import { CastConfig, type CastProps } from "@/components/puck-blocks/market/Cast";
import { ToastsConfig, type ToastsProps } from "@/components/puck-blocks/drinks/Toasts";
import { AzulejosConfig, type AzulejosProps } from "@/components/puck-blocks/wall/Azulejos";
import { CronometroConfig, type CronometroProps } from "@/components/puck-blocks/drinks/Cronometro";
import { ZineConfig, type ZineProps } from "@/components/puck-blocks/wall/Zine";
import { TreeConfig, type TreeProps } from "@/components/puck-blocks/sequence/Tree";
import { OrchardConfig, type OrchardProps } from "@/components/puck-blocks/charts/Orchard";
import { LineupConfig, type LineupProps } from "@/components/puck-blocks/sequence/Lineup";
import { FacetsConfig, type FacetsProps } from "@/components/puck-blocks/sequence/Facets";
import { EtalsConfig, type EtalsProps } from "@/components/puck-blocks/market/Etals";
import { HerbierConfig, type HerbierProps } from "@/components/puck-blocks/market/Herbier";
import { AdviehConfig, type AdviehProps } from "@/components/puck-blocks/charts/Advieh";
import { QuartsConfig, type QuartsProps } from "@/components/puck-blocks/drinks/Quarts";
import { PoseConfig, type PoseProps } from "@/components/puck-blocks/drinks/Pose";
import { KigoConfig, type KigoProps } from "@/components/puck-blocks/market/Kigo";
import { CrieeConfig, type CrieeProps } from "@/components/puck-blocks/market/Criee";
import { PastoraleConfig, type PastoraleProps } from "@/components/puck-blocks/market/Pastorale";
import { AffichesConfig, type AffichesProps } from "@/components/puck-blocks/wall/Affiches";
import { ArmorialConfig, type ArmorialProps } from "@/components/puck-blocks/drinks/Armorial";
import { FumageConfig, type FumageProps } from "@/components/puck-blocks/sequence/Fumage";
import { ClepsydreConfig, type ClepsydreProps } from "@/components/puck-blocks/sequence/Clepsydre";
import { BocauxConfig, type BocauxProps } from "@/components/puck-blocks/menu/Bocaux";
import { FoudresConfig, type FoudresProps } from "@/components/puck-blocks/drinks/Foudres";
import { TypologieConfig, type TypologieProps } from "@/components/puck-blocks/wall/Typologie";
import { DosageConfig, type DosageProps } from "@/components/puck-blocks/drinks/Dosage";
import { DossierConfig, type DossierProps } from "@/components/puck-blocks/menu/Dossier";
import { EditionConfig, type EditionProps } from "@/components/puck-blocks/menu/Edition";
import { DegresConfig, type DegresProps } from "@/components/puck-blocks/charts/Degres";
import { PelliculeConfig, type PelliculeProps } from "@/components/puck-blocks/wall/Pellicule";
import { MotsConfig, type MotsProps } from "@/components/puck-blocks/sequence/Mots";
import { CalibresConfig, type CalibresProps } from "@/components/puck-blocks/charts/Calibres";
import { MaregrammeConfig, type MaregrammeProps } from "@/components/puck-blocks/hero/Maregramme";
import { AnnuaireConfig, type AnnuaireProps } from "@/components/puck-blocks/info/Annuaire";
import { ConvivesConfig, type ConvivesProps } from "@/components/puck-blocks/menu/Convives";
import { AdditionsConfig, type AdditionsProps } from "@/components/puck-blocks/menu/Additions";
import { HoursAndAddressConfig, type HoursAndAddressProps } from "@/components/puck-blocks/info/HoursAndAddress";
import { ProseConfig, type ProseProps } from "@/components/puck-blocks/leaf/Prose";
import { QuoteConfig, type QuoteProps } from "@/components/puck-blocks/leaf/Quote";
import { FactConfig, type FactProps } from "@/components/puck-blocks/leaf/Fact";
import { MediaConfig, type MediaProps } from "@/components/puck-blocks/leaf/Media";
import { BandConfig, type BandProps } from "@/components/puck-blocks/layout/Band";
import { GridConfig, type GridProps } from "@/components/puck-blocks/layout/Grid";
import { SplitConfig, type SplitProps } from "@/components/puck-blocks/layout/Split";
import { SwitcherConfig, type SwitcherProps } from "@/components/puck-blocks/layout/Switcher";
import { themeField, themeStyle } from "@/components/puck-blocks/tokens/themes";
import { motionField, ornamentsField, siteMotion, siteOrnaments } from "@/components/puck-blocks/tokens/motion";
import { fontOptions, fontVars } from "@/components/puck-blocks/tokens/fonts";

type BlockProps = {
  Navbar: NavbarProps;
  Hero: HeroProps;
  ShowcaseHero: ShowcaseHeroProps;
  Features: FeaturesProps;
  Gallery: GalleryProps;
  ProductGrid: ProductGridProps;
  ContactForm: ContactFormProps;
  Footer: FooterProps;
  Menu: MenuProps;
  Story: StoryProps;
  HoursAndAddress: HoursAndAddressProps;
  Manifesto: ManifestoProps;
  Mangal: MangalProps;
  Courses: CoursesProps;
  SplitScene: SplitSceneProps;
  Bento: BentoProps;
  Arrivals: ArrivalsProps;
  WineList: WineListProps;
  Spread: SpreadProps;
  Sauces: SaucesProps;
  Coda: CodaProps;
  Vitrine: VitrineProps;
  Specs: SpecsProps;
  Affinage: AffinageProps;
  Timetable: TimetableProps;
  Almanac: AlmanacProps;
  Pit: PitProps;
  Strata: StrataProps;
  RoastCurve: RoastCurveProps;
  FlavourMap: FlavourMapProps;
  Glassware: GlasswareProps;
  Plating: PlatingProps;
  Jukebox: JukeboxProps;
  Teglia: TegliaProps;
  Route: RouteProps;
  Lots: LotsProps;
  Tiffin: TiffinProps;
  Sprites: SpritesProps;
  Trompe: TrompeProps;
  TickSheet: TickSheetProps;
  Offices: OfficesProps;
  Salon: SalonProps;
  Planche: PlancheProps;
  Tally: TallyProps;
  Stickers: StickersProps;
  Album: AlbumProps;
  Spectrum: SpectrumProps;
  Cast: CastProps;
  Toasts: ToastsProps;
  Azulejos: AzulejosProps;
  Cronometro: CronometroProps;
  Zine: ZineProps;
  Tree: TreeProps;
  Orchard: OrchardProps;
  Lineup: LineupProps;
  Facets: FacetsProps;
  Etals: EtalsProps;
  Herbier: HerbierProps;
  Advieh: AdviehProps;
  Quarts: QuartsProps;
  Pose: PoseProps;
  Kigo: KigoProps;
  Criee: CrieeProps;
  Pastorale: PastoraleProps;
  Affiches: AffichesProps;
  Armorial: ArmorialProps;
  Fumage: FumageProps;
  Clepsydre: ClepsydreProps;
  Bocaux: BocauxProps;
  Foudres: FoudresProps;
  Typologie: TypologieProps;
  Dosage: DosageProps;
  Dossier: DossierProps;
  Edition: EditionProps;
  Degres: DegresProps;
  Pellicule: PelliculeProps;
  Mots: MotsProps;
  Calibres: CalibresProps;
  Maregramme: MaregrammeProps;
  Annuaire: AnnuaireProps;
  Convives: ConvivesProps;
  Additions: AdditionsProps;
  Prose: ProseProps;
  Quote: QuoteProps;
  Fact: FactProps;
  Media: MediaProps;
  Band: BandProps;
  Grid: GridProps;
  Split: SplitProps;
  Switcher: SwitcherProps;
};

// Every block also takes a heading and a body face (keys of FONTS, never CSS), set per block by its owner.
export type BlockFont = { headingFont?: string; bodyFont?: string };
export type Components = { [K in keyof BlockProps]: BlockProps[K] & BlockFont };

type Blocks = Omit<NonNullable<Config<BlockProps, RootProps>["components"]>, "Prose" | "Media" | "Quote" | "Fact">;
type AnyProps = BlockFont & Record<string, unknown>;

/** Adds « Police des titres » / « Police du texte » to every block. A known face wraps the block in `div[data-font]` that
 *  re-declares the font variables; none or an unknown key renders the block alone, so stored pages stay byte-identical.
 *  Applied once at module level: a new render identity would remount every block. */
export function withFonts(components: Blocks): NonNullable<Config<Components, RootProps>["components"]> {
  return Object.fromEntries(
    Object.entries(components).map(([type, c]) => {
      const Block = c.render as unknown as ComponentType<AnyProps>;
      const render = function Fonted(props: AnyProps) {
        const v = fontVars(props.headingFont, props.bodyFont);
        return v ? <div data-font="" style={v}><Block {...props} /></div> : <Block {...props} />;
      };
      const fields = {
        ...c.fields,
        headingFont: { type: "select", label: "Police des titres", options: fontOptions },
        bodyFont: { type: "select", label: "Police du texte", options: fontOptions },
      };
      return [type, { ...c, fields, render }];
    }),
  ) as unknown as NonNullable<Config<Components, RootProps>["components"]>;
}

// Page-level props. `theme` drives the site wrapper's CSS variables (see tokens/themes.ts), `motion` its CSS motion preset (motion.ts).
export type RootProps = { title?: string; description?: string; theme?: string; motion?: string; ornaments?: string };

// No "use client": this config is also used by <Render> in server components.
export const puckConfig: Config<Components, RootProps> = {
  // One category per folder of src/components/puck-blocks/ (signatures.test.ts).
  categories: {
    Navigation: { title: "Navigation", components: ["Navbar"] },
    Hero: { title: "Ouvertures", components: ["Hero", "ShowcaseHero", "Manifesto", "Maregramme", "Mangal"] },
    Features: { title: "Récit et atouts", components: ["Features", "Story", "SplitScene", "Bento", "Spread", "Coda", "Gallery"] },
    Menu: {
      title: "Cartes et commandes",
      components: [
        "Menu", "Courses", "Dossier", "Edition", "Additions", "Convives", "ProductGrid",
        "Specs", "TickSheet", "Sprites", "Jukebox", "Tally", "Bocaux", "Teglia", "Stickers",
      ],
    },
    Drinks: { title: "Boissons et caves", components: ["WineList", "Glassware", "Pose", "Foudres", "Dosage", "Offices", "Quarts", "Cronometro", "Armorial", "Toasts"] },
    Charts: {
      title: "Échelles, graphiques et plans",
      components: ["Affinage", "Degres", "Calibres", "Pit", "Strata", "RoastCurve", "FlavourMap", "Advieh", "Sauces", "Route", "Orchard", "Plating"],
    },
    Market: { title: "Saisons et marché", components: ["Arrivals", "Criee", "Etals", "Almanac", "Kigo", "Herbier", "Pastorale", "Cast"] },
    Sequence: { title: "Suites et soirées", components: ["Lineup", "Spectrum", "Facets", "Mots", "Trompe", "Tiffin", "Tree", "Fumage", "Clepsydre"] },
    Wall: { title: "Murs et albums", components: ["Vitrine", "Salon", "Planche", "Album", "Zine", "Affiches", "Azulejos", "Lots", "Typologie", "Pellicule"] },
    Info: { title: "Infos pratiques", components: ["HoursAndAddress", "Timetable", "Annuaire"] },
    Contact: { title: "Contact", components: ["ContactForm"] },
    Footer: { title: "Pied de page", components: ["Footer"] },
    Composition: { title: "Composition", components: ["Prose", "Media", "Quote", "Fact", "Grid", "Split", "Switcher", "Band"] },
    // Internal/admin-only blocks go here; hidden from client editors.
    admin: { title: "Réservé aux admins", components: [] },
  },
  root: {
    fields: {
      title: { type: "text", label: "Titre de la page (SEO)" },
      description: { type: "textarea", label: "Description de la page (SEO)" },
      theme: themeField,
      motion: motionField,
      ornaments: ornamentsField,
    },
    render: ({ children, theme, motion, ornaments, puck }) => {
      const m = siteMotion(motion);
      return (
        <div
          className="site-theme relative min-h-screen bg-background text-foreground"
          style={themeStyle(theme)}
          data-motion={m === "none" ? undefined : m}
          data-ornaments={siteOrnaments(ornaments) === "none" ? "none" : undefined}
          // No scroll reveal while editing: blocks must stay fully visible when clients edit or drag them.
          data-editing={puck?.isEditing ? "" : undefined}
        >
          {children}
        </div>
      );
    },
  },
  components: {
    ...withFonts({
    Navbar: NavbarConfig,
    Hero: HeroConfig,
    ShowcaseHero: ShowcaseHeroConfig,
    Features: FeaturesConfig,
    Gallery: GalleryConfig,
    ProductGrid: ProductGridConfig,
    ContactForm: ContactFormConfig,
    Footer: FooterConfig,
    Menu: MenuConfig,
    Story: StoryConfig,
    HoursAndAddress: HoursAndAddressConfig,
    Manifesto: ManifestoConfig,
    Mangal: MangalConfig,
    Courses: CoursesConfig,
    SplitScene: SplitSceneConfig,
    Bento: BentoConfig,
    Arrivals: ArrivalsConfig,
    WineList: WineListConfig,
    Spread: SpreadConfig,
    Sauces: SaucesConfig,
    Coda: CodaConfig,
    Vitrine: VitrineConfig,
    Specs: SpecsConfig,
    Affinage: AffinageConfig,
    Timetable: TimetableConfig,
    Almanac: AlmanacConfig,
    Pit: PitConfig,
    Strata: StrataConfig,
    RoastCurve: RoastCurveConfig,
    FlavourMap: FlavourMapConfig,
    Glassware: GlasswareConfig,
    Plating: PlatingConfig,
    Jukebox: JukeboxConfig,
    Teglia: TegliaConfig,
    Route: RouteConfig,
    Lots: LotsConfig,
    Tiffin: TiffinConfig,
    Sprites: SpritesConfig,
    Trompe: TrompeConfig,
    TickSheet: TickSheetConfig,
    Offices: OfficesConfig,
    Salon: SalonConfig,
    Planche: PlancheConfig,
    Tally: TallyConfig,
    Stickers: StickersConfig,
    Album: AlbumConfig,
    Spectrum: SpectrumConfig,
    Cast: CastConfig,
    Toasts: ToastsConfig,
    Azulejos: AzulejosConfig,
    Cronometro: CronometroConfig,
    Zine: ZineConfig,
    Tree: TreeConfig,
    Orchard: OrchardConfig,
    Lineup: LineupConfig,
    Facets: FacetsConfig,
    Etals: EtalsConfig,
    Herbier: HerbierConfig,
    Advieh: AdviehConfig,
    Quarts: QuartsConfig,
    Pose: PoseConfig,
    Kigo: KigoConfig,
    Criee: CrieeConfig,
    Pastorale: PastoraleConfig,
    Affiches: AffichesConfig,
    Armorial: ArmorialConfig,
    Fumage: FumageConfig,
    Clepsydre: ClepsydreConfig,
    Bocaux: BocauxConfig,
    Foudres: FoudresConfig,
    Typologie: TypologieConfig,
    Dosage: DosageConfig,
    Dossier: DossierConfig,
    Edition: EditionConfig,
    Degres: DegresConfig,
    Pellicule: PelliculeConfig,
    Mots: MotsConfig,
    Calibres: CalibresConfig,
    Maregramme: MaregrammeConfig,
    Annuaire: AnnuaireConfig,
    Convives: ConvivesConfig,
    Additions: AdditionsConfig,
    Grid: GridConfig,
    Split: SplitConfig,
    Switcher: SwitcherConfig,
    Band: BandConfig,
  }),
    // Leaves stay out of withFonts: its div[data-font] would become the grid item and break `inline`.
    ...({ Prose: ProseConfig, Media: MediaConfig, Quote: QuoteConfig, Fact: FactConfig } as unknown as Pick<NonNullable<Config<Components, RootProps>["components"]>, "Prose" | "Media" | "Quote" | "Fact">),
  },
};

export type PuckCategory = keyof NonNullable<typeof puckConfig.categories>;

// Categories a client (non-admin) may insert from. Navbar/Footer are pre-placed, not insertable.
export const CLIENT_CATEGORIES: PuckCategory[] = ["Hero", "Features", "Menu", "Drinks", "Charts", "Market", "Sequence", "Wall", "Info", "Contact"];

export type PuckData = Data<Components, RootProps>;
