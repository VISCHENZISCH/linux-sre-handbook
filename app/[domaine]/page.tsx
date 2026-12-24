import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { Rendu } from "@/components/Rendu";
import { domaines, fichesDe, getDomaine } from "@/lib/domaines";
import { ancre, jargon } from "@/lib/jargon";
import { questions } from "@/lib/questions";
import { sourcesDe } from "@/lib/sources";

type P = { params: Promise<{ domaine: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => domaines.map((d) => ({ domaine: d.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = getDomaine((await params).domaine);
  return d ? { title: d.nom, description: d.intro } : {};
}

export default async function PageDomaine({ params }: P) {
  const d = getDomaine((await params).domaine);
  if (!d) notFound();
  const qs = questions.filter((q) => q.d === d.id);
  const mesures = [[fichesDe(d).length, "fiches"], [qs.length, "questions"], [sourcesDe(d.id).length, "sources"]] as const;
  return (
    <>
      <section className="ouverture large">
        <div className="cadre ouverture-grille">
          <div><h1>{d.nom}</h1><p>{d.intro}</p><ul className="mesures">{mesures.map(([n, t]) => <li key={t} className="chiffre">{n}<span>{t}</span></li>)}</ul></div>
          <Rendu nom={d.objet} sizes="(max-width: 900px) 90vw, 640px" />
        </div>
      </section>
      <div className="cadre section">
        {d.groupes.map((g) => (
          <section key={g.titre} className="groupe">
            <h2>{g.titre}</h2>
            <ul className="rangs">{g.fiches.map((f) => <li key={f.slug}><Link href={`/${d.id}/${f.slug}`}><strong>{f.titre}</strong><span>{f.resume}</span></Link></li>)}</ul>
          </section>
        ))}
        <section className="groupe">
          <h2>On va te le demander</h2>
          <div>
            <ul className="questions-courtes">{qs.slice(0, 5).map((q) => <li key={q.id}><Link href={`/questions#${q.id}`} dangerouslySetInnerHTML={{ __html: marked.parseInline(q.q, { async: false }) }} /></li>)}</ul>
            <Link className="bouton" href={`/questions?d=${d.id}`}>Voir les {qs.length} questions</Link>
          </div>
        </section>
        <section className="groupe">
          <h2>Les mots du métier</h2>
          <p className="nuage">{jargon.filter((j) => j.c === d.id).map((j) => <Link key={j.t} href={`/jargon#${ancre(j.t)}`}>{j.t}</Link>)}</p>
        </section>
      </div>
    </>
  );
}
