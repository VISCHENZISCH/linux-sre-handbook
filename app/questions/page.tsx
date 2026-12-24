import type { Metadata } from "next";
import { ListeQuestions } from "@/components/ListeQuestions";
import { markdown } from "@/lib/contenu";
import { questions } from "@/lib/questions";
import { marked } from "marked";

export const metadata: Metadata = { title: "Questions d'entretien", description: "Les questions qui reviennent en entretien DevOps, DevSecOps, SOC et programmation système, avec leurs réponses." };

export default function Page() {
  return (
    <>
      <div className="ouverture fine"><div className="cadre"><h1>Questions d'entretien</h1><p>Réponds à voix haute avant d'ouvrir. Si tu hésites, c'est celle-là qu'il faut revoir. Ta progression reste dans ce navigateur.</p></div></div>
      <div className="cadre section"><ListeQuestions items={questions.map((q) => ({ id: q.id, d: q.d, n: q.n, fiche: q.fiche, q: marked.parseInline(q.q, { async: false }), html: markdown(q.r, q.d) }))} /></div>
    </>
  );
}
