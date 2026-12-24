"use client";
import { useEffect, useState } from "react";
import { ancre, jargon, themes, type Theme } from "@/lib/jargon";
import { normal } from "@/lib/texte";

const tries = [...jargon].sort((a, b) => a.t.localeCompare(b.t, "fr"));

export function ListeJargon() {
  const [c, setC] = useState<Theme | "">("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const voulu = new URLSearchParams(location.search).get("t");
    if (voulu && voulu in themes) setC(voulu as Theme);
  }, []);
  const cle = normal(q);
  const vus = tries.filter((x) => (!c || x.c === c) && (!cle || normal(x.t + " " + x.d).includes(cle)));
  return (
    <>
      <div className="filtres">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer les termes" aria-label="Filtrer les termes" />
        <div className="choix" role="group" aria-label="Thème">
          <button aria-pressed={!c} onClick={() => setC("")}>Tout</button>
          {(Object.keys(themes) as Theme[]).map((k) => <button key={k} aria-pressed={c === k} onClick={() => setC(k)}>{themes[k]}</button>)}
        </div>
        <p className="compte" aria-live="polite">{vus.length} {vus.length > 1 ? "termes" : "terme"}</p>
      </div>
      {!vus.length && <p className="vide">Ce terme n'est pas encore dans le livre. Essaie une autre orthographe.</p>}
      <dl className="jargon">
        {vus.map((x) => (
          <div key={x.t} id={ancre(x.t)}>
            <dt>{x.t}<span className={`puce fond-${x.c}`}>{themes[x.c]}</span></dt>
            <dd>{x.d}{x.ex && <q>{x.ex.replace(/^« | »$/g, "")}</q>}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
