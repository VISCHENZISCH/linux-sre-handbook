import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import "lenis/dist/lenis.css";
import { Copier } from "@/components/Copier";
import { Defilement } from "@/components/Defilement";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GardePages } from "@/components/HorsLigne";
import { site } from "@/lib/site";
import "./globals.css";

const texte = Red_Hat_Text({ subsets: ["latin"], variable: "--f-texte" });
const titre = Red_Hat_Display({ subsets: ["latin"], variable: "--f-titre" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--f-code" });

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "OpenBook : DevOps, DevSecOps, SOC et système", template: "%s | OpenBook" },
  description: "Fiches courtes, questions d'entretien et jargon expliqué pour le DevOps, le DevSecOps, le SOC et la programmation système.",
};
export const viewport: Viewport = { viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#19191c" }] };

const theme = `try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable} ${code.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        <a className="evitement" href="#contenu">Aller au contenu</a>
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <Copier />
        <Defilement />
        <GardePages />
      </body>
    </html>
  );
}
