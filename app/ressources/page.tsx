import type { Metadata } from "next";
import ressources from "@/lib/ressources.json";
import { themes, type Theme } from "@/lib/jargon";
import { sources, sourcesDe } from "@/lib/sources";

export const metadata: Metadata = { title: "Sources et ressources", description: "Les pages de référence d'OpenBook, domaine par domaine, et de quoi pratiquer." };
const ordre: Theme[] = ["devops", "devsecops", "soc", "systeme", "ia", "culture"];

export default function Page() {
  return (
    <>
      <div className="ouverture fine"><div className="cadre"><h1>Sources et ressources</h1>
        <p>{Object.keys(sources).length} pages de référence, rangées par domaine, puis de quoi pratiquer. Beaucoup sont en anglais : c'est aussi la langue de tes futurs messages d'erreur.</p>
        <nav className="choix" aria-label="Aller à">{ordre.map((t) => <a key={t} href={`#src-${t}`}>{themes[t]}</a>)}<a href="#pratiquer">Pratiquer</a></nav></div></div>
      <div className="cadre section">
        {ordre.map((t) => (
          <section key={t} id={`src-${t}`} className="groupe"><h2>{themes[t]}</h2>
            <ul className="refs">{sourcesDe(t).map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener"><strong>{s.titre}</strong><span>{s.note}</span><small>{s.org}</small></a></li>)}</ul>
          </section>
        ))}
        <h2 id="pratiquer" className="grand-titre">Pour pratiquer et aller plus loin</h2>
        {ressources.map((r) => (
          <section key={r.id} id={r.id} className="groupe"><h2>{r.titre}</h2>
            <ul className="refs">{r.liens.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener"><strong>{l.titre}</strong><span>{l.desc}</span><small>{l.type}, {new URL(l.url).hostname.replace("www.", "")}</small></a></li>)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}
