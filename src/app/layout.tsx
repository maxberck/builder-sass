import type { Metadata } from "next";
import { Paytone_One, Sora, Libre_Baskerville, Raleway, Marcellus, Vazirmatn, Syncopate, Space_Grotesk, Old_Standard_TT, Red_Hat_Text, Yuji_Syuku, Zen_Kaku_Gothic_New, Ultra, Overpass, Della_Respira, Questrial, Bungee, Hanken_Grotesk, Almendra, Gelasio, Abril_Fatface, Cabin, Exo_2, IBM_Plex_Sans, Italiana, Lexend, Literata, Luckiest_Guy, Manrope, Mulish, Oswald, Outfit, Public_Sans, Righteous, Rubik, Rubik_Mono_One, Sorts_Mill_Goudy, Source_Sans_3, Syne, Yeseva_One, Archivo, Bangers, Barlow, Karla, Libre_Caslon_Display, Libre_Caslon_Text, M_PLUS_Rounded_1c, Mochiy_Pop_One, Sedgwick_Ave_Display, Special_Elite, Albert_Sans, Alegreya, Bodoni_Moda, Figtree, Gothic_A1, Grenze_Gotisch, Hind, Pixelify_Sans, Rozha_One, Unbounded, Anton, Atkinson_Hyperlegible, Crimson_Pro, Gilda_Display, Josefin_Sans, Kalam, Lobster_Two, Newsreader, Nunito, Work_Sans, Bevan, Big_Shoulders, Cinzel, Fredoka, IM_Fell_English, Spectral_SC, Bricolage_Grotesque, Cormorant_Garamond, Dela_Gothic_One, DM_Serif_Display, EB_Garamond, Federant, Fraunces, Gloock, Instrument_Sans, Inter_Tight, JetBrains_Mono, Lora, Playfair_Display, Shrikhand, Stardos_Stencil, Young_Serif, Zen_Old_Mincho, Archivo_Narrow, IBM_Plex_Serif, Geist, Geist_Mono, Familjen_Grotesk, Source_Serif_4, Instrument_Serif, Onest, Jost, Spline_Sans, Noto_Serif_Display, Libre_Franklin, Plus_Jakarta_Sans, DM_Sans, Archivo_Black, Schibsted_Grotesk, League_Gothic, Cardo, Besley, Commissioner } from "next/font/google";
import "./globals.css";

const sans = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
// Client-site theme fonts (src/components/puck-blocks/themes.ts). preload: false so the SaaS pages never fetch them;
// the browser only downloads the files a rendered site actually uses.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], preload: false });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], preload: false });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], preload: false });
const mincho = Zen_Old_Mincho({ variable: "--font-mincho", subsets: ["latin"], weight: ["400", "700"], preload: false });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], preload: false });
const dmSerif = DM_Serif_Display({ variable: "--font-dm-serif", subsets: ["latin"], weight: "400", preload: false });
// next/font has no override metrics for this family. Turbopack warns even with adjustFontFallback: false; an explicit `fallback` skips its lookup.
const bigShoulders = Big_Shoulders({ variable: "--font-big-shoulders", subsets: ["latin"], preload: false, adjustFontFallback: false, fallback: ["Impact", "sans-serif"] });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["300", "400", "600"], style: ["normal", "italic"], preload: false });
const ebGaramond = EB_Garamond({ variable: "--font-eb-garamond", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const gloock = Gloock({ variable: "--font-gloock", subsets: ["latin"], weight: "400", preload: false });
const shrikhand = Shrikhand({ variable: "--font-shrikhand", subsets: ["latin"], weight: "400", preload: false });
const federant = Federant({ variable: "--font-federant", subsets: ["latin"], weight: "400", preload: false });
const stardos = Stardos_Stencil({ variable: "--font-stardos", subsets: ["latin"], weight: ["400", "700"], preload: false });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], weight: ["400", "700", "800"], preload: false });
const delaGothic = Dela_Gothic_One({ variable: "--font-dela-gothic", subsets: ["latin"], weight: "400", preload: false });
const youngSerif = Young_Serif({ variable: "--font-young-serif", subsets: ["latin"], weight: "400", preload: false });
const bevan = Bevan({ variable: "--font-bevan", subsets: ["latin"], weight: "400", preload: false });
const imFell = IM_Fell_English({ variable: "--font-im-fell", subsets: ["latin"], weight: "400", style: ["normal", "italic"], preload: false });
const spectralSc = Spectral_SC({ variable: "--font-spectral-sc", subsets: ["latin"], weight: ["400", "600"], preload: false });
const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], preload: false });
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], preload: false });
const kalam = Kalam({ variable: "--font-kalam", subsets: ["latin"], weight: ["300", "400", "700"], preload: false });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const lobsterTwo = Lobster_Two({ variable: "--font-lobster-two", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], preload: false });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], preload: false });
const josefin = Josefin_Sans({ variable: "--font-josefin", subsets: ["latin"], preload: false });
const workSans = Work_Sans({ variable: "--font-work-sans", subsets: ["latin"], preload: false });
const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400", preload: false });
const atkinson = Atkinson_Hyperlegible({ variable: "--font-atkinson", subsets: ["latin"], weight: ["400", "700"], preload: false });
const gilda = Gilda_Display({ variable: "--font-gilda", subsets: ["latin"], weight: "400", preload: false });
const crimson = Crimson_Pro({ variable: "--font-crimson", subsets: ["latin"], style: ["normal", "italic"], preload: false });
// Sites 26-30 (2026-11-27).
const rozha = Rozha_One({ variable: "--font-rozha", subsets: ["latin"], weight: "400", preload: false });
const hind = Hind({ variable: "--font-hind", subsets: ["latin"], weight: ["400", "600"], preload: false });
const pixelify = Pixelify_Sans({ variable: "--font-pixelify", subsets: ["latin"], preload: false });
const gothicA1 = Gothic_A1({ variable: "--font-gothic-a1", subsets: ["latin"], weight: ["400", "700"], preload: false });
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const albert = Albert_Sans({ variable: "--font-albert", subsets: ["latin"], preload: false });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], preload: false });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], preload: false });
const grenze = Grenze_Gotisch({ variable: "--font-grenze", subsets: ["latin"], preload: false });
const alegreya = Alegreya({ variable: "--font-alegreya", subsets: ["latin"], style: ["normal", "italic"], preload: false });
// Sites 31-35 (2026-11-27).
const caslonDisplay = Libre_Caslon_Display({ variable: "--font-caslon-display", subsets: ["latin"], weight: "400", preload: false });
const caslonText = Libre_Caslon_Text({ variable: "--font-caslon-text", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], preload: false });
const bangers = Bangers({ variable: "--font-bangers", subsets: ["latin"], weight: "400", preload: false });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], preload: false });
const sedgwick = Sedgwick_Ave_Display({ variable: "--font-sedgwick", subsets: ["latin"], weight: "400", preload: false });
const barlow = Barlow({ variable: "--font-barlow", subsets: ["latin"], weight: ["400", "600", "700"], preload: false });
const mochiy = Mochiy_Pop_One({ variable: "--font-mochiy", subsets: ["latin"], weight: "400", preload: false });
const mplusRounded = M_PLUS_Rounded_1c({ variable: "--font-mplus-rounded", subsets: ["latin"], weight: ["400", "700"], preload: false });
const specialElite = Special_Elite({ variable: "--font-special-elite", subsets: ["latin"], weight: "400", preload: false });
const karla = Karla({ variable: "--font-karla", subsets: ["latin"], preload: false });
// Sites 36-45 (2026-11-28).
const italiana = Italiana({ variable: "--font-italiana", subsets: ["latin"], weight: "400", preload: false });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], preload: false });
const luckiest = Luckiest_Guy({ variable: "--font-luckiest", subsets: ["latin"], weight: "400", preload: false });
const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"], preload: false });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], preload: false });
const plexSans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"], weight: ["400", "600"], preload: false });
const abril = Abril_Fatface({ variable: "--font-abril", subsets: ["latin"], weight: "400", preload: false });
const mulish = Mulish({ variable: "--font-mulish", subsets: ["latin"], preload: false });
const exo = Exo_2({ variable: "--font-exo", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const publicSans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"], preload: false });
const rubikMono = Rubik_Mono_One({ variable: "--font-rubik-mono", subsets: ["latin"], weight: "400", preload: false });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"], preload: false });
const yeseva = Yeseva_One({ variable: "--font-yeseva", subsets: ["latin"], weight: "400", preload: false });
const cabin = Cabin({ variable: "--font-cabin", subsets: ["latin"], preload: false });
const goudy = Sorts_Mill_Goudy({ variable: "--font-goudy", subsets: ["latin"], weight: "400", style: ["normal", "italic"], preload: false });
const sourceSans = Source_Sans_3({ variable: "--font-source-sans", subsets: ["latin"], preload: false });
const righteous = Righteous({ variable: "--font-righteous", subsets: ["latin"], weight: "400", preload: false });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], preload: false });
const syne = Syne({ variable: "--font-syne", subsets: ["latin"], preload: false });
const literata = Literata({ variable: "--font-literata", subsets: ["latin"], style: ["normal", "italic"], preload: false });
// Sites 46-55 (one display + one text face each).
const paytone = Paytone_One({ variable: "--font-paytone", subsets: ["latin"], weight: "400", preload: false });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], preload: false });
const baskerville = Libre_Baskerville({ variable: "--font-baskerville", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const raleway = Raleway({ variable: "--font-raleway", subsets: ["latin"], preload: false });
const marcellus = Marcellus({ variable: "--font-marcellus", subsets: ["latin"], weight: "400", preload: false });
const vazirmatn = Vazirmatn({ variable: "--font-vazirmatn", subsets: ["latin"], preload: false });
const syncopate = Syncopate({ variable: "--font-syncopate", subsets: ["latin"], weight: ["400", "700"], preload: false });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], preload: false });
const oldStandard = Old_Standard_TT({ variable: "--font-old-standard", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], preload: false });
const redHat = Red_Hat_Text({ variable: "--font-red-hat", subsets: ["latin"], preload: false });
const yuji = Yuji_Syuku({ variable: "--font-yuji", subsets: ["latin"], weight: "400", preload: false });
const zenKaku = Zen_Kaku_Gothic_New({ variable: "--font-zen-kaku", subsets: ["latin"], weight: ["400", "700"], preload: false });
const ultra = Ultra({ variable: "--font-ultra", subsets: ["latin"], weight: "400", preload: false });
const overpass = Overpass({ variable: "--font-overpass", subsets: ["latin"], preload: false });
const dellaRespira = Della_Respira({ variable: "--font-della-respira", subsets: ["latin"], weight: "400", preload: false });
const questrial = Questrial({ variable: "--font-questrial", subsets: ["latin"], weight: "400", preload: false });
const bungee = Bungee({ variable: "--font-bungee", subsets: ["latin"], weight: "400", preload: false });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], preload: false });
const almendra = Almendra({ variable: "--font-almendra", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], preload: false });
const gelasio = Gelasio({ variable: "--font-gelasio", subsets: ["latin"], style: ["normal", "italic"], preload: false });
// Sites 56-65 (2026-11-29).
const archivoNarrow = Archivo_Narrow({ variable: "--font-archivo-narrow", subsets: ["latin"], preload: false });
const plexSerif = IBM_Plex_Serif({ variable: "--font-plex-serif", subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"], preload: false });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], preload: false });
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], preload: false });
const familjen = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"], preload: false });
const sourceSerif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const instrumentSerif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"], preload: false });
const onest = Onest({ variable: "--font-onest", subsets: ["latin"], preload: false });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], preload: false });
const spline = Spline_Sans({ variable: "--font-spline", subsets: ["latin"], preload: false });
const notoSerifDisplay = Noto_Serif_Display({ variable: "--font-noto-serif-display", subsets: ["latin"], style: ["normal", "italic"], preload: false });
const libreFranklin = Libre_Franklin({ variable: "--font-libre-franklin", subsets: ["latin"], preload: false });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], preload: false });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], preload: false });
const archivoBlack = Archivo_Black({ variable: "--font-archivo-black", subsets: ["latin"], weight: "400", preload: false });
const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"], preload: false });
const leagueGothic = League_Gothic({ variable: "--font-league-gothic", subsets: ["latin"], preload: false });
const cardo = Cardo({ variable: "--font-cardo", subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], preload: false });
const besley = Besley({ variable: "--font-besley", subsets: ["latin"], preload: false });
const commissioner = Commissioner({ variable: "--font-commissioner", subsets: ["latin"], preload: false });
const siteFonts = [fraunces, playfair, lora, mincho, bricolage, dmSerif, bigShoulders, cormorant, ebGaramond, gloock, shrikhand, federant, stardos, interTight, delaGothic, youngSerif, bevan, imFell, spectralSc, fredoka, cinzel, kalam, newsreader, lobsterTwo, nunito, josefin, workSans, anton, atkinson, gilda, crimson, rozha, hind, pixelify, gothicA1, bodoni, albert, unbounded, figtree, grenze, alegreya, caslonDisplay, caslonText, bangers, archivo, sedgwick, barlow, mochiy, mplusRounded, specialElite, karla, italiana, manrope, luckiest, lexend, oswald, plexSans, abril, mulish, exo, publicSans, rubikMono, rubik, yeseva, cabin, goudy, sourceSans, righteous, outfit, syne, literata, paytone, sora, baskerville, raleway, marcellus, vazirmatn, syncopate, spaceGrotesk, oldStandard, redHat, yuji, zenKaku, ultra, overpass, dellaRespira, questrial, bungee, hanken, almendra, gelasio, archivoNarrow, plexSerif, geistMono, geist, familjen, sourceSerif, instrumentSerif, onest, jost, spline, notoSerifDisplay, libreFranklin, jakarta, dmSans, archivoBlack, schibsted, leagueGothic, cardo, besley, commissioner].map((f) => f.variable);

export const metadata: Metadata = {
  title: { default: "Socle — sites clients sur leur propre domaine", template: "%s · Socle" },
  description:
    "Créez et livrez les sites de vos clients sur leur propre domaine, avec un éditeur encadré, une bibliothèque de blocs et un outil de prospection B2B.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${sans.variable} ${mono.variable} ${siteFonts.join(" ")} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
