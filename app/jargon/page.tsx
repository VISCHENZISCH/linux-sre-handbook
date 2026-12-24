import type { Metadata } from "next";
import { ListeJargon } from "@/components/ListeJargon";

export const metadata: Metadata = { title: "Jargon", description: "Les termes de l'IA, du DevOps, de la sécurité et de Stack Overflow expliqués en une ou deux phrases." };

export default function Page() {
  return (
    <>
      <div className="ouverture fine fond-devsecops"><div className="cadre"><h1>Le jargon, traduit</h1><p>Les mots que tout le monde emploie et que personne n'explique, IA comprise.</p></div></div>
      <div className="cadre section"><ListeJargon /></div>
    </>
  );
}
