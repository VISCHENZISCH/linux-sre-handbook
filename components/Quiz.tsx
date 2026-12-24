"use client";
import Link from "next/link";
import { useState } from "react";
import { domaines, nomCourt, type DomaineId } from "@/lib/domaines";

export type Carte = { id: string; d: DomaineId; q: string; html: string };
const Fleche = ({ gauche }: { gauche?: boolean }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={gauche ? "M20 12H4M10 6l-6 6 6 6" : "M4 12h16M14 6l6 6-6 6"} /></svg>;

export function Quiz({ cartes, objets }: { cartes: Carte[]; objets: Record<DomaineId, React.ReactNode> }) {
  const [d, setD] = useState<DomaineId>("devops");
  const [i, setI] = useState(0);
  const [vue, setVue] = useState(false);
  const liste = cartes.filter((c) => c.d === d);
  const carte = liste[i];
  const aller = (n: number) => { setI((n + liste.length) % liste.length); setVue(false); };
  return (
    <div className="quiz">
      <div className="choix" role="group" aria-label="Choisir un domaine">
        {domaines.map((x) => <button key={x.id} aria-pressed={x.id === d} onClick={() => { setD(x.id); setI(0); setVue(false); }}>{nomCourt[x.id]}</button>)}
      </div>
      <div className="quiz-scene">
        <button className="rond" aria-label="Question précédente" onClick={() => aller(i - 1)}><Fleche gauche /></button>
        <div className="quiz-texte">
          <h3 dangerouslySetInnerHTML={{ __html: carte.q }} />
          <div aria-live="polite">{vue && <div className="prose reponse" dangerouslySetInnerHTML={{ __html: carte.html }} />}</div>
          <div className="quiz-actions">
            {!vue && <button className="bouton" onClick={() => setVue(true)}>Voir la réponse</button>}
            <Link href={`/questions?d=${d}`}>Les {liste.length} questions {nomCourt[d]}</Link>
          </div>
        </div>
        <div className="quiz-objet">{objets[d]}</div>
        <button className="rond vert" aria-label="Question suivante" onClick={() => aller(i + 1)}><Fleche /></button>
      </div>
    </div>
  );
}
