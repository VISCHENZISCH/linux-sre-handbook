"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { domaines, nomCourt, type DomaineId } from "@/lib/domaines";
import { enregistrer, useRevision, useSues } from "@/lib/progres";
import { aRevoir, dansCombien, jour, repondre } from "@/lib/revision";
import type { Niveau } from "@/lib/questions";
import { normal } from "@/lib/texte";
import { ChampFiltre } from "./ChampFiltre";

export type QR = { id: string; d: DomaineId; n: Niveau; q: string; html: string; fiche?: string };
const niveaux: Niveau[] = ["Débutant", "Intermédiaire", "Avancé"];

export function ListeQuestions({ items }: { items: QR[] }) {
  const [d, setD] = useState<DomaineId | "">("");
  const [n, setN] = useState<Niveau | "">("");
  const [q, setQ] = useState("");
  const sues = useSues(), revision = useRevision();
  const [auj, setAuj] = useState(0);
  const [revoir, setRevoir] = useState(false);
  const [cacher, setCacher] = useState(false);

  useEffect(() => {
    setAuj(jour());
    const params = new URLSearchParams(location.search), voulu = params.get("d");
    if (params.has("revoir")) setRevoir(true);
    if (domaines.some((x) => x.id === voulu)) setD(voulu as DomaineId);
    const cible = () => {
      const el = document.getElementById(location.hash.slice(1));
      if (el instanceof HTMLDetailsElement) { el.open = true; el.scrollIntoView(); }
    };
    cible();
    addEventListener("hashchange", cible);
    return () => removeEventListener("hashchange", cible);
  }, []);

  const noter = (id: string, su: boolean) => enregistrer(repondre({ sues, revision }, id, su, auj));
  const due = (id: string) => aRevoir(revision, id, auj);
  const connus = items.filter((x) => x.id in revision), nbDues = connus.filter((x) => due(x.id)).length;
  const prochaine = Math.min(...connus.map((x) => revision[x.id].j));
  const seulementDues = revoir && nbDues > 0;
  const cle = normal(q);
  const visibles = items.filter((x) => (!d || x.d === d) && (!n || x.n === n) && (!seulementDues || due(x.id)) && (!cacher || seulementDues || !sues.includes(x.id) || due(x.id)) && (!cle || normal(x.q + x.html).includes(cle)));
  const total = items.filter((x) => !d || x.d === d);
  const nb = total.filter((x) => sues.includes(x.id)).length;

  return (
    <>
      <div className="filtres">
        <ChampFiltre q={q} setQ={setQ} texte="Filtrer les questions" />
        <div className="choix" role="group" aria-label="Domaine">
          <button aria-pressed={!d} onClick={() => setD("")}>Tous</button>
          {domaines.map((x) => <button key={x.id} aria-pressed={d === x.id} onClick={() => setD(x.id)}>{nomCourt[x.id]}</button>)}
        </div>
        <div className="choix" role="group" aria-label="Niveau">
          {niveaux.map((x) => <button key={x} aria-pressed={n === x} onClick={() => setN(n === x ? "" : x)}>{x}</button>)}
        </div>
        <div className="progres">
          <progress value={nb} max={total.length} aria-label="Questions sues" />
          <span>{nb} sur {total.length} sues</span>
          <label><input type="checkbox" checked={cacher} onChange={(e) => setCacher(e.target.checked)} /> Masquer celles que je sais</label>
        </div>
        {connus.length > 0 && (
          <div className="reviser" role="status">
            {nbDues > 0
              ? <button type="button" className="bouton clair" aria-pressed={revoir} onClick={() => setRevoir(!revoir)}>{revoir ? "Voir toutes les questions" : `Réviser ${nbDues} ${nbDues > 1 ? "questions" : "question"}`}</button>
              : <p>Rien à réviser aujourd'hui. Prochaine révision {dansCombien(prochaine, auj)}.</p>}
          </div>
        )}
      </div>
      {!visibles.length && <p className="vide">Aucune question ne correspond. Retire un filtre pour en voir d'autres.</p>}
      <div className="qr-liste">
        {visibles.map((x) => (
          <details key={x.id} id={x.id} className={"qr"}>
            <summary><span dangerouslySetInnerHTML={{ __html: x.q }} /><small>{nomCourt[x.d]}, {x.n.toLowerCase()}{due(x.id) ? ", à réviser" : sues.includes(x.id) ? ", sue" : x.id in revision ? ", à revoir" : ""}</small></summary>
            <div className="prose" dangerouslySetInnerHTML={{ __html: x.html }} />
            <div className="qr-bas">
              <button className="bouton clair" aria-pressed={sues.includes(x.id) && !due(x.id)} onClick={() => noter(x.id, true)}>Je sais</button>
              <button className="bouton clair" aria-pressed={x.id in revision && !sues.includes(x.id) && !due(x.id)} onClick={() => noter(x.id, false)}>À revoir</button>
              {x.fiche && <Link href={`/${x.d}/${x.fiche}`}>Lire la fiche</Link>}
              {x.id in revision && !due(x.id) && <span className="echeance">Révision {dansCombien(revision[x.id].j, auj)}</span>}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
