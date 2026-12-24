"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { domaines, nomCourt, type DomaineId } from "@/lib/domaines";
import type { Niveau } from "@/lib/questions";
import { normal } from "@/lib/texte";

export type QR = { id: string; d: DomaineId; n: Niveau; q: string; html: string; fiche?: string };
const niveaux: Niveau[] = ["Débutant", "Intermédiaire", "Avancé"];

export function ListeQuestions({ items }: { items: QR[] }) {
  const [d, setD] = useState<DomaineId | "">("");
  const [n, setN] = useState<Niveau | "">("");
  const [q, setQ] = useState("");
  const [sues, setSues] = useState<string[]>([]);
  const [cacher, setCacher] = useState(false);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem("questions-sues") ?? "[]"); if (Array.isArray(s)) setSues(s); } catch {}
    const voulu = new URLSearchParams(location.search).get("d");
    if (domaines.some((x) => x.id === voulu)) setD(voulu as DomaineId);
    const cible = () => {
      const el = document.getElementById(location.hash.slice(1));
      if (el instanceof HTMLDetailsElement) { el.open = true; el.scrollIntoView(); }
    };
    cible();
    addEventListener("hashchange", cible);
    return () => removeEventListener("hashchange", cible);
  }, []);

  const basculer = (id: string) => {
    const s = sues.includes(id) ? sues.filter((x) => x !== id) : [...sues, id];
    setSues(s);
    try { localStorage.setItem("questions-sues", JSON.stringify(s)); } catch {}
  };
  const cle = normal(q);
  const visibles = items.filter((x) => (!d || x.d === d) && (!n || x.n === n) && (!cacher || !sues.includes(x.id)) && (!cle || normal(x.q + x.html).includes(cle)));
  const total = items.filter((x) => !d || x.d === d);
  const nb = total.filter((x) => sues.includes(x.id)).length;

  return (
    <>
      <div className="filtres">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer les questions" aria-label="Filtrer les questions" />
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
      </div>
      {!visibles.length && <p className="vide">Aucune question ne correspond. Retire un filtre pour en voir d'autres.</p>}
      <div className="qr-liste">
        {visibles.map((x) => (
          <details key={x.id} id={x.id} className={`qr trait-${x.d}`}>
            <summary><span dangerouslySetInnerHTML={{ __html: x.q }} /><small>{nomCourt[x.d]}, {x.n.toLowerCase()}{sues.includes(x.id) ? ", sue" : ""}</small></summary>
            <div className="prose" dangerouslySetInnerHTML={{ __html: x.html }} />
            <div className="qr-bas">
              <button className="bouton clair" aria-pressed={sues.includes(x.id)} onClick={() => basculer(x.id)}>{sues.includes(x.id) ? "À revoir" : "Je sais"}</button>
              {x.fiche && <Link href={`/${x.d}/${x.fiche}`}>Lire la fiche</Link>}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
