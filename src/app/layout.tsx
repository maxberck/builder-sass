import type { Metadata } from "next";
import { instrument, jetbrains, siteFonts } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Socle — sites clients sur leur propre domaine", template: "%s · Socle" },
  description:
    "Créez et livrez les sites de vos clients sur leur propre domaine, avec un éditeur encadré, une bibliothèque de blocs et un outil de prospection B2B.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${instrument.variable} ${jetbrains.variable} ${siteFonts.join(" ")} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
