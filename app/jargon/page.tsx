import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { Donnees } from "@/components/Donnees";
import { jargon } from "@/lib/jargon";
import { ListeJargon } from "@/components/ListeJargon";

export const metadata: Metadata = pageMeta("Jargon", "Les termes de l'IA, du DevOps, de la sécurité et de Stack Overflow expliqués en une ou deux phrases.", "/jargon");

export default function Page() {
  return (
    <>
      <Donnees d={{ "@type": "DefinedTermSet", name: "Jargon OpenBook", inLanguage: "fr", hasDefinedTerm: jargon.map((j) => ({ "@type": "DefinedTerm", name: j.t, description: j.d })) }} />
      <div className="ouverture fine"><div className="cadre"><h1>Jargon</h1><p>Les mots lâchés en réunion, en revue de code ou sur Stack Overflow, y compris ceux de l'IA. Une ou deux phrases chacun, pas plus.</p></div></div>
      <div className="cadre section"><ListeJargon /></div>
    </>
  );
}
