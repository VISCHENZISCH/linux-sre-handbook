import type { Metadata } from "next";
import { PagesGardees } from "@/components/HorsLigne";
import { domaines, fichesDe } from "@/lib/domaines";

export const metadata: Metadata = { title: "Lecture hors ligne", description: "Les pages gardées sur cet appareil.", robots: { index: false } };

export default function Page() {
  const pages = [{ u: "/", t: "Accueil" }, { u: "/questions", t: "Questions d'entretien" }, { u: "/jargon", t: "Jargon" }, { u: "/parcours", t: "Parcours" }, { u: "/ressources", t: "Sources et ressources" },
    ...domaines.flatMap((d) => [{ u: `/${d.id}`, t: d.nom }, ...fichesDe(d).map((f) => ({ u: `/${d.id}/${f.slug}`, t: f.titre }))])];
  return (
    <>
      <div className="ouverture fine"><div className="cadre"><h1>Lecture hors ligne</h1><p>Chaque page que tu ouvres reste lisible sans réseau, sur cet appareil. Dans le train, tu peux donc continuer.</p></div></div>
      <div className="cadre section"><PagesGardees pages={pages} /></div>
    </>
  );
}
