import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Copier } from "@/components/Copier";
import { lireFiche } from "@/lib/contenu";
import { domaines, fichesDe, getDomaine } from "@/lib/domaines";
import { questions } from "@/lib/questions";
import { marked } from "marked";

type P = { params: Promise<{ domaine: string; fiche: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => domaines.flatMap((d) => fichesDe(d).map((f) => ({ domaine: d.id, fiche: f.slug })));
async function trouver({ params }: P) {
  const p = await params, d = getDomaine(p.domaine);
  if (!d) notFound();
  const liste = fichesDe(d), i = liste.findIndex((f) => f.slug === p.fiche);
  if (i < 0) notFound();
  return { d, f: liste[i], avant: liste[i - 1], apres: liste[i + 1] };
}
export async function generateMetadata(p: P): Promise<Metadata> {
  const { f } = await trouver(p);
  return { title: f.titre, description: f.resume };
}

export default async function PageFiche(p: P) {
  const { d, f, avant, apres } = await trouver(p);
  const { html, sommaire, minutes } = lireFiche(d.id, f.slug);
  const qs = questions.filter((q) => q.d === d.id && q.fiche === f.slug);
  return (
    <>
      <div className={`ouverture fine fond-${d.id}`}>
        <div className="cadre">
          <Link className="retour" href={`/${d.id}`}>{d.nom}</Link>
          <h1>{f.titre}</h1><p>{f.resume} Lecture : {minutes} min.</p>
        </div>
      </div>
      <div className="cadre fiche-grille">
        <aside><nav aria-label="Sommaire"><strong>Dans cette fiche</strong>{sommaire.map((s) => <a key={s.id} href={`#${s.id}`}>{s.titre}</a>)}</nav></aside>
        <div>
          <article className="prose fiche" dangerouslySetInnerHTML={{ __html: html }} />
          <Copier key={f.slug} />
          {qs.length > 0 && (
            <section className="liees"><h2>Questions liées</h2><ul className="questions-courtes">
              {qs.map((q) => <li key={q.id}><Link href={`/questions#${q.id}`} dangerouslySetInnerHTML={{ __html: marked.parseInline(q.q, { async: false }) }} /></li>)}
            </ul></section>
          )}
          <nav className="suite" aria-label="Autres fiches">
            {avant ? <Link href={`/${d.id}/${avant.slug}`}><small>Précédente</small>{avant.titre}</Link> : <span />}
            {apres && <Link href={`/${d.id}/${apres.slug}`}><small>Suivante</small>{apres.titre}</Link>}
          </nav>
        </div>
      </div>
    </>
  );
}
