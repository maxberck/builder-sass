import type { Metadata } from "next";
import { Bevan, Big_Shoulders, Cinzel, Fredoka, IM_Fell_English, Spectral_SC, Bricolage_Grotesque, Cormorant_Garamond, Dela_Gothic_One, DM_Serif_Display, EB_Garamond, Federant, Fraunces, Gloock, Instrument_Sans, Inter_Tight, JetBrains_Mono, Lora, Playfair_Display, Shrikhand, Stardos_Stencil, Young_Serif, Zen_Old_Mincho } from "next/font/google";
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
const bigShoulders = Big_Shoulders({ variable: "--font-big-shoulders", subsets: ["latin"], preload: false });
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
const siteFonts = [fraunces, playfair, lora, mincho, bricolage, dmSerif, bigShoulders, cormorant, ebGaramond, gloock, shrikhand, federant, stardos, interTight, delaGothic, youngSerif, bevan, imFell, spectralSc, fredoka, cinzel].map((f) => f.variable);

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
