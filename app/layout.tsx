import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter_Tight, Michroma } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const texte = Inter_Tight({ subsets: ["latin"], variable: "--f-texte" });
const large = Michroma({ subsets: ["latin"], weight: "400", variable: "--f-large" });
const code = Geist_Mono({ subsets: ["latin"], variable: "--f-code" });

export const metadata: Metadata = {
  title: { default: "OpenBook : DevOps, DevSecOps, SOC et système", template: "%s | OpenBook" },
  description: "Fiches courtes, questions d'entretien et jargon expliqué pour le DevOps, le DevSecOps, le SOC et la programmation système.",
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f1f1f3" }, { media: "(prefers-color-scheme: dark)", color: "#060607" }] };

const theme = `try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${large.variable} ${texte.variable} ${code.variable}`} suppressHydrationWarning>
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
