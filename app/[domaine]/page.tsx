import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { Carte } from "@/components/Carte";
import { CompteLues } from "@/components/Lecture";
import { Photo } from "@/components/Photo";
import { pageMeta } from "@/lib/site";
import { domaines, fichesDe, getDomaine } from "@/lib/domaines";
import { ancre, jargon } from "@/lib/jargon";
import { questions } from "@/lib/questions";
import { sourcesDe } from "@/lib/sources";

type P = { params: Promise<{ domaine: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => domaines.map((d) => ({ domaine: d.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = getDomaine((await params).domaine);
  return d ? pageMeta(d.nom, d.intro, `/${d.id}`) : {};
}

export default async function PageDomaine({ params }: P) {
  const d = getDomaine((await params).domaine);
  if (!d) notFound();
  const qs = questions.filter((q) => q.d === d.id);
  const mesures = [[fichesDe(d).length, "fiches"], [qs.length, "questions"], [sourcesDe(d.id).length, "sources"]] as const;
  return (
    <>
      <section className={`tete filigrane ${d.id}`}><div className="cadre">
        <nav className="fil" aria-label="Fil d'Ariane"><Link href="/">Accueil</Link></nav>
        <div className="tete-ligne"><h1>{d.nom}</h1><div><p>{d.intro}</p><ul className="mesures">{mesures.map(([n, t]) => <li key={t}><strong>{n}</strong> {t}</li>)}<CompteLues cles={fichesDe(d).map((f) => `${d.id}/${f.slug}`)} /></ul></div></div>
        <div className="tete-image" data-parallaxe><Photo nom={d.photo} sizes="(max-width: 1280px) 100vw, 1240px" priorite /></div>
      </div></section>
      <div className="cadre section">
        {d.groupes.map((g) => (
          <section key={g.titre} className="bloc">
            <h2>{g.titre}</h2>
            <ul className="cartes">{g.fiches.map((f) => <Carte key={f.slug} slug={f.slug} lien={`/${d.id}/${f.slug}`} titre={f.titre} texte={f.resume} />)}</ul>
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
