"use client";
import Link from "next/link";
import { useState } from "react";
import { domaines, nomCourt, type DomaineId } from "@/lib/domaines";

export type Carte = { id: string; d: DomaineId; q: string; html: string };

export function Quiz({ cartes }: { cartes: Carte[] }) {
  const [d, setD] = useState<DomaineId>("devops");
  const [i, setI] = useState(0);
  const [vue, setVue] = useState(false);
  const liste = cartes.filter((c) => c.d === d);
  const carte = liste[i % liste.length];
  return (
    <div className="quiz">
      <div className="choix" role="group" aria-label="Choisir un domaine">
        {domaines.map((x) => <button key={x.id} aria-pressed={x.id === d} onClick={() => { setD(x.id); setI(0); setVue(false); }}>{nomCourt[x.id]}</button>)}
      </div>
      <div className={`carte-quiz fond-${d}`}>
        <h3 dangerouslySetInnerHTML={{ __html: carte.q }} />
        <div aria-live="polite">{vue && <div className="prose reponse" dangerouslySetInnerHTML={{ __html: carte.html }} />}</div>
        <div className="quiz-actions">
          {!vue && <button className="bouton" onClick={() => setVue(true)}>Voir la réponse</button>}
          <button className={vue ? "bouton" : "bouton clair"} onClick={() => { setI(i + 1); setVue(false); }}>Question suivante</button>
          <Link href={`/questions?d=${d}`}>Toutes les questions {nomCourt[d]}</Link>
        </div>
      </div>
    </div>
  );
}
