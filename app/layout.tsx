import type { Metadata, Viewport } from "next";
import { Figtree, Gabarito, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const titre = Gabarito({ subsets: ["latin"], variable: "--f-titre" });
const texte = Figtree({ subsets: ["latin"], variable: "--f-texte" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--f-code" });

export const metadata: Metadata = {
  title: { default: "OpenBook : DevOps, DevSecOps, SOC et système", template: "%s | OpenBook" },
  description: "Fiches courtes, questions d'entretien et jargon expliqué pour le DevOps, le DevSecOps, le SOC et la programmation système.",
};
export const viewport: Viewport = { themeColor: "#8ed9a9" };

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
      </body>
    </html>
  );
}
