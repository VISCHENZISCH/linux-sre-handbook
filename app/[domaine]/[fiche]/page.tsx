import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lireFiche } from "@/lib/contenu";
import { domaines, fichesDe, getDomaine } from "@/lib/domaines";
import { questions } from "@/lib/questions";
import { pageMeta, site } from "@/lib/site";
import { Donnees } from "@/components/Donnees";
import { parFiche, sources } from "@/lib/sources";
import { marked } from "marked";
import { LogosTech, LogoTech } from "@/components/LogoTech";
import { BoutonLue } from "@/components/Lecture";
import { Sommaire } from "@/components/Sommaire";
import { logoAdresse, logosFiche } from "@/lib/logos";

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
  const { d, f } = await trouver(p);
  return pageMeta(f.titre, f.resume, `/${d.id}/${f.slug}`, "article");
}

export default async function PageFiche(p: P) {
  const { d, f, avant, apres } = await trouver(p);
  const { html, sommaire, minutes } = lireFiche(d.id, f.slug);
  const refs = (parFiche[`${d.id}/${f.slug}`] ?? []).map((k) => sources[k]);
  const qs = questions.filter((q) => q.d === d.id && q.fiche === f.slug);
  return (
    <>
      <Donnees d={{ "@graph": [
        { "@type": "TechArticle", headline: f.titre, description: f.resume, inLanguage: "fr", url: `${site}/${d.id}/${f.slug}`, image: `${site}/${d.id}/${f.slug}/opengraph-image`, timeRequired: `PT${minutes}M`, citation: refs.map((r) => r.url), publisher: { "@type": "Organization", name: "OpenBook", url: site } },
        { "@type": "BreadcrumbList", itemListElement: [["Accueil", ""], [d.nom, `/${d.id}`], [f.titre, `/${d.id}/${f.slug}`]].map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: site + u })) },
      ] }} />
      <div className="lecture" aria-hidden="true" />
      <div className="ouverture fine">
        <div className="cadre">
          <nav className="fil" aria-label="Fil d'Ariane"><Link href="/">Accueil</Link><Link href={`/${d.id}`}>{d.nom}</Link></nav>
          <h1>{f.titre}</h1><p>{f.resume}</p>
          {logosFiche(f.slug).length > 0 && <LogosTech noms={logosFiche(f.slug)} />}
          <p className="note">{minutes} minutes de lecture, <a href="#sources">{refs.length} {refs.length > 1 ? "sources" : "source"}</a></p>
        </div>
      </div>
      <div className="cadre fiche-grille">
        <aside><Sommaire parties={sommaire} /></aside>
        <div>
          <article className="prose fiche" dangerouslySetInnerHTML={{ __html: html }} />
          <BoutonLue cle={`${d.id}/${f.slug}`} />
          {qs.length > 0 && (
            <section className="liees"><h2>On pourrait te demander</h2><ul className="questions-courtes">
              {qs.map((q) => <li key={q.id}><Link href={`/questions#${q.id}`} dangerouslySetInnerHTML={{ __html: marked.parseInline(q.q, { async: false }) }} /></li>)}
            </ul></section>
          )}
          <section id="sources" className="sources">
            <h2>Pour vérifier et creuser</h2>
            <ul>{refs.map((r) => { const logo = logoAdresse(r.url); return <li key={r.url}><span className="source-logo">{logo && <LogoTech nom={logo} petit />}</span><div><a href={r.url} target="_blank" rel="noopener">{r.titre}</a><span>{r.org}. {r.note}</span></div></li>; })}</ul>
          </section>
          <nav className="suite" aria-label="Autres fiches">
            {avant ? <Link href={`/${d.id}/${avant.slug}`}><small>Précédente</small>{avant.titre}</Link> : <span />}
            {apres && <Link href={`/${d.id}/${apres.slug}`}><small>Suivante</small>{apres.titre}</Link>}
          </nav>
        </div>
      </div>
    </>
  );
}
