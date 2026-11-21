import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Serif_Display, Fraunces, Instrument_Sans, JetBrains_Mono, Lora, Playfair_Display, Zen_Old_Mincho } from "next/font/google";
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
const siteFonts = [fraunces, playfair, lora, mincho, bricolage, dmSerif].map((f) => f.variable);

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
