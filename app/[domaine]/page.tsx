import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { domaines, getDomaine } from "@/lib/domaines";
import { ancre, jargon } from "@/lib/jargon";
import { questions } from "@/lib/questions";
import { marked } from "marked";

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
  return (
    <>
      <section className={`ouverture fond-${d.id}`}>
        <div className="cadre heros-grille">
          <div><h1>{d.nom}</h1><p>{d.intro}</p></div>
          <Image src={d.image} width={680} height={500} alt={d.alt} priority unoptimized />
        </div>
      </section>
      <div className="cadre section">
        {d.groupes.map((g) => (
          <section key={g.titre} className="groupe">
            <h2>{g.titre}</h2>
            <ul className="fiches">
              {g.fiches.map((f) => <li key={f.slug}><Link href={`/${d.id}/${f.slug}`}><strong>{f.titre}</strong><span>{f.resume}</span></Link></li>)}
            </ul>
          </section>
        ))}
        <section className="groupe">
          <h2>On te demandera sûrement</h2>
          <div>
            <ul className="questions-courtes">
              {qs.slice(0, 5).map((q) => <li key={q.id}><Link href={`/questions#${q.id}`} dangerouslySetInnerHTML={{ __html: marked.parseInline(q.q, { async: false }) }} /></li>)}
            </ul>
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
