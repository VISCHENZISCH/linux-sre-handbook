import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import Link from "next/link";
import { domaines, fichesDe, getDomaine } from "@/lib/domaines";
import { parcours } from "@/lib/parcours";
import { AvanceeParcours, Bilan, EtatLue } from "@/components/Lecture";
import { LogoTech } from "@/components/LogoTech";
import { logosFiche } from "@/lib/logos";

export const metadata: Metadata = pageMeta("Parcours", "Quatre parcours étape par étape vers le DevOps, le DevSecOps, le SOC et la programmation système.", "/parcours");

const titreFiche = (u: string) => { const [d, s] = u.split("/"); const f = fichesDe(getDomaine(d)!).find((x) => x.slug === s); if (!f) throw new Error(`Fiche inconnue : ${u}`); return f.titre; };

export default function Page() {
  return (
    <>
      <div className="ouverture fine"><div className="cadre"><h1>Parcours</h1><p>Avance quand tu sais <em>faire</em>, pas quand tu as fini de lire. Chaque étape te dit à quoi le reconnaître.</p>
        <Bilan total={domaines.reduce((n, d) => n + fichesDe(d).length, 0)} />
        <nav className="choix" aria-label="Parcours">{domaines.map((d) => <a key={d.id} href={`#${d.id}`}>{d.nom}</a>)}</nav></div></div>
      <div className="cadre section">
        {domaines.map((d) => (
          <section key={d.id} id={d.id} className="groupe"><div><h2>{d.nom}</h2><AvanceeParcours nom={d.nom} cles={[...new Set(parcours[d.id].flatMap((e) => e.f))]} /></div>
            <ol className="etapes">
              {parcours[d.id].map((e) => (
                <li key={e.t}><h3>{e.t}</h3><p>{e.d}</p><p><strong>Tu peux passer à la suite quand tu sais :</strong> {e.prouve[0].toLowerCase() + e.prouve.slice(1)}</p>
                  <p className="nuage">{e.f.map((u) => <Link key={u} href={`/${u}`}>{logosFiche(u.split("/")[1]).slice(0, 2).map((l) => <LogoTech key={l} nom={l} petit />)}{titreFiche(u)}<EtatLue cle={u} /></Link>)}</p></li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
