import type { Metadata } from "next";
import ressources from "@/lib/ressources.json";

export const metadata: Metadata = { title: "Ressources", description: "Documentations, guides, outils et labs pour aller plus loin." };

export default function Page() {
  return (
    <>
      <div className="ouverture fine fond-systeme"><div className="cadre"><h1>Pour aller plus loin</h1><p>Documentations officielles, livres gratuits, outils et labs où casser des choses sans risque.</p></div></div>
      <div className="cadre section">
        {ressources.map((r) => (
          <section key={r.id} id={r.id} className="groupe"><h2>{r.titre}</h2>
            <ul className="fiches">{r.liens.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener"><strong>{l.titre}</strong><span>{l.desc}</span><small>{l.type}, {new URL(l.url).hostname.replace("www.", "")}</small></a></li>)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}
