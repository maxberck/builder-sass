import type { Config, Data } from "@measured/puck";
import { NavbarConfig, type NavbarProps } from "@/components/puck-blocks/Navbar";
import { HeroConfig, type HeroProps } from "@/components/puck-blocks/Hero";
import { ShowcaseHeroConfig, type ShowcaseHeroProps } from "@/components/puck-blocks/ShowcaseHero";
import { FeaturesConfig, type FeaturesProps } from "@/components/puck-blocks/Features";
import { GalleryConfig, type GalleryProps } from "@/components/puck-blocks/Gallery";
import { ProductGridConfig, type ProductGridProps } from "@/components/puck-blocks/ProductGrid";
import { ContactFormConfig, type ContactFormProps } from "@/components/puck-blocks/ContactForm";
import { FooterConfig, type FooterProps } from "@/components/puck-blocks/Footer";
import { MenuConfig, type MenuProps } from "@/components/puck-blocks/Menu";
import { StoryConfig, type StoryProps } from "@/components/puck-blocks/Story";
import { ManifestoConfig, type ManifestoProps } from "@/components/puck-blocks/Manifesto";
import { CoursesConfig, type CoursesProps } from "@/components/puck-blocks/Courses";
import { SplitSceneConfig, type SplitSceneProps } from "@/components/puck-blocks/SplitScene";
import { BentoConfig, type BentoProps } from "@/components/puck-blocks/Bento";
import { ArrivalsConfig, type ArrivalsProps } from "@/components/puck-blocks/Arrivals";
import { WineListConfig, type WineListProps } from "@/components/puck-blocks/WineList";
import { SpreadConfig, type SpreadProps } from "@/components/puck-blocks/Spread";
import { SaucesConfig, type SaucesProps } from "@/components/puck-blocks/Sauces";
import { CodaConfig, type CodaProps } from "@/components/puck-blocks/Coda";
import { VitrineConfig, type VitrineProps } from "@/components/puck-blocks/Vitrine";
import { SpecsConfig, type SpecsProps } from "@/components/puck-blocks/Specs";
import { AffinageConfig, type AffinageProps } from "@/components/puck-blocks/Affinage";
import { TimetableConfig, type TimetableProps } from "@/components/puck-blocks/Timetable";
import { AlmanacConfig, type AlmanacProps } from "@/components/puck-blocks/Almanac";
import { PitConfig, type PitProps } from "@/components/puck-blocks/Pit";
import { StrataConfig, type StrataProps } from "@/components/puck-blocks/Strata";
import { RoastCurveConfig, type RoastCurveProps } from "@/components/puck-blocks/RoastCurve";
import { FlavourMapConfig, type FlavourMapProps } from "@/components/puck-blocks/FlavourMap";
import { GlasswareConfig, type GlasswareProps } from "@/components/puck-blocks/Glassware";
import { PlatingConfig, type PlatingProps } from "@/components/puck-blocks/Plating";
import { JukeboxConfig, type JukeboxProps } from "@/components/puck-blocks/Jukebox";
import { TegliaConfig, type TegliaProps } from "@/components/puck-blocks/Teglia";
import { RouteConfig, type RouteProps } from "@/components/puck-blocks/Route";
import { LotsConfig, type LotsProps } from "@/components/puck-blocks/Lots";
import { TiffinConfig, type TiffinProps } from "@/components/puck-blocks/Tiffin";
import { SpritesConfig, type SpritesProps } from "@/components/puck-blocks/Sprites";
import { TrompeConfig, type TrompeProps } from "@/components/puck-blocks/Trompe";
import { TickSheetConfig, type TickSheetProps } from "@/components/puck-blocks/TickSheet";
import { OfficesConfig, type OfficesProps } from "@/components/puck-blocks/Offices";
import { SalonConfig, type SalonProps } from "@/components/puck-blocks/Salon";
import { PlancheConfig, type PlancheProps } from "@/components/puck-blocks/Planche";
import { TallyConfig, type TallyProps } from "@/components/puck-blocks/Tally";
import { StickersConfig, type StickersProps } from "@/components/puck-blocks/Stickers";
import { AlbumConfig, type AlbumProps } from "@/components/puck-blocks/Album";
import { SpectrumConfig, type SpectrumProps } from "@/components/puck-blocks/Spectrum";
import { CastConfig, type CastProps } from "@/components/puck-blocks/Cast";
import { ToastsConfig, type ToastsProps } from "@/components/puck-blocks/Toasts";
import { AzulejosConfig, type AzulejosProps } from "@/components/puck-blocks/Azulejos";
import { CronometroConfig, type CronometroProps } from "@/components/puck-blocks/Cronometro";
import { ZineConfig, type ZineProps } from "@/components/puck-blocks/Zine";
import { TreeConfig, type TreeProps } from "@/components/puck-blocks/Tree";
import { OrchardConfig, type OrchardProps } from "@/components/puck-blocks/Orchard";
import { LineupConfig, type LineupProps } from "@/components/puck-blocks/Lineup";
import { FacetsConfig, type FacetsProps } from "@/components/puck-blocks/Facets";
import { EtalsConfig, type EtalsProps } from "@/components/puck-blocks/Etals";
import { HerbierConfig, type HerbierProps } from "@/components/puck-blocks/Herbier";
import { AdviehConfig, type AdviehProps } from "@/components/puck-blocks/Advieh";
import { QuartsConfig, type QuartsProps } from "@/components/puck-blocks/Quarts";
import { PoseConfig, type PoseProps } from "@/components/puck-blocks/Pose";
import { KigoConfig, type KigoProps } from "@/components/puck-blocks/Kigo";
import { CrieeConfig, type CrieeProps } from "@/components/puck-blocks/Criee";
import { PastoraleConfig, type PastoraleProps } from "@/components/puck-blocks/Pastorale";
import { AffichesConfig, type AffichesProps } from "@/components/puck-blocks/Affiches";
import { ArmorialConfig, type ArmorialProps } from "@/components/puck-blocks/Armorial";
import { FumageConfig, type FumageProps } from "@/components/puck-blocks/Fumage";
import { BocauxConfig, type BocauxProps } from "@/components/puck-blocks/Bocaux";
import { FoudresConfig, type FoudresProps } from "@/components/puck-blocks/Foudres";
import { TypologieConfig, type TypologieProps } from "@/components/puck-blocks/Typologie";
import { DosageConfig, type DosageProps } from "@/components/puck-blocks/Dosage";
import { DossierConfig, type DossierProps } from "@/components/puck-blocks/Dossier";
import { EditionConfig, type EditionProps } from "@/components/puck-blocks/Edition";
import { DegresConfig, type DegresProps } from "@/components/puck-blocks/Degres";
import { PelliculeConfig, type PelliculeProps } from "@/components/puck-blocks/Pellicule";
import { MotsConfig, type MotsProps } from "@/components/puck-blocks/Mots";
import { CalibresConfig, type CalibresProps } from "@/components/puck-blocks/Calibres";
import { ConvivesConfig, type ConvivesProps } from "@/components/puck-blocks/Convives";
import { AdditionsConfig, type AdditionsProps } from "@/components/puck-blocks/Additions";
import { HoursAndAddressConfig, type HoursAndAddressProps } from "@/components/puck-blocks/HoursAndAddress";
import { themeField, themeStyle } from "@/components/puck-blocks/themes";
import { motionField, ornamentsField, siteMotion, siteOrnaments } from "@/components/puck-blocks/motion";

export type Components = {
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
  Convives: ConvivesProps;
  Additions: AdditionsProps;
};

// Page-level props. `theme` drives the site wrapper's CSS variables (see themes.ts), `motion` its CSS motion preset (motion.ts).
export type RootProps = { title?: string; description?: string; theme?: string; motion?: string; ornaments?: string };

// No "use client": this config is also used by <Render> in server components.
export const puckConfig: Config<Components, RootProps> = {
  categories: {
    Navigation: { title: "Navigation", components: ["Navbar"] },
    Hero: { title: "Ouvertures", components: ["Hero", "ShowcaseHero", "Manifesto"] },
    Features: { title: "Récit et atouts", components: ["Features", "Story", "SplitScene", "Bento", "Spread", "Coda"] },
    Gallery: { title: "Galerie", components: ["Gallery"] },
    Pricing: { title: "Produits", components: ["ProductGrid"] },
    Restaurant: {
      title: "Restaurant",
      components: [
        // Menus and practical info
        "Menu", "Courses", "Timetable", "Dossier", "Edition", "Additions", "Convives", "HoursAndAddress",
        // Order sheets and spec sheets
        "Specs", "TickSheet", "Sprites", "Jukebox", "Tally", "Bocaux", "Teglia", "Stickers",
        // Drinks and cellars
        "WineList", "Glassware", "Pose", "Foudres", "Dosage", "Offices", "Quarts", "Cronometro", "Armorial", "Toasts",
        // Scales, charts and maps
        "Affinage", "Degres", "Calibres", "Pit", "Strata", "RoastCurve", "FlavourMap", "Advieh", "Sauces", "Route", "Orchard", "Plating",
        // Seasons, catch and market
        "Arrivals", "Criee", "Etals", "Almanac", "Kigo", "Herbier", "Pastorale", "Cast",
        // Sequences and events
        "Lineup", "Spectrum", "Facets", "Mots", "Trompe", "Tiffin", "Tree", "Fumage",
        // Display walls and albums
        "Vitrine", "Salon", "Planche", "Album", "Zine", "Affiches", "Azulejos", "Lots", "Typologie", "Pellicule",
      ],
    },
    Contact: { title: "Contact", components: ["ContactForm"] },
    Footer: { title: "Pied de page", components: ["Footer"] },
    // Internal/admin-only blocks go here; hidden from client editors.
    admin: { title: "Réservé aux admins", components: [] },
  },
  root: {
    fields: {
      title: { type: "text", label: "Page title (SEO)" },
      description: { type: "textarea", label: "Meta description" },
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
    Convives: ConvivesConfig,
    Additions: AdditionsConfig,
  },
};

export type PuckCategory = keyof NonNullable<typeof puckConfig.categories>;

// Categories a client (non-admin) may insert from. Navbar/Footer are pre-placed, not insertable.
export const CLIENT_CATEGORIES: PuckCategory[] = ["Hero", "Features", "Gallery", "Pricing", "Restaurant", "Contact"];

export type PuckData = Data<Components, RootProps>;
