import type { Metadata } from "next";
import { ListeJargon } from "@/components/ListeJargon";

export const metadata: Metadata = { title: "Jargon", description: "Les termes de l'IA, du DevOps, de la sécurité et de Stack Overflow expliqués en une ou deux phrases." };

export default function Page() {
  return (
    <>
      <div className="ouverture fine"><div className="cadre"><h1>Ils disent. Ça veut dire.</h1><p>Les mots lâchés en réunion, en revue de code ou sur Stack Overflow, y compris ceux de l'IA. Une ou deux phrases chacun, pas plus.</p></div></div>
      <div className="cadre section"><ListeJargon /></div>
    </>
  );
}
