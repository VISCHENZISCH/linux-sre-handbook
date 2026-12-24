import Link from "next/link";
import { marked } from "marked";
import { Diagnostic } from "@/components/Diagnostic";
import { Quiz } from "@/components/Quiz";
import { Rendu } from "@/components/Rendu";
import { markdown } from "@/lib/contenu";
import { domaines, fichesDe, type DomaineId } from "@/lib/domaines";
import { ancre, jargon } from "@/lib/jargon";
import { parcours } from "@/lib/parcours";
import { questions } from "@/lib/questions";
import { sources } from "@/lib/sources";

const mots = ["XY problem", "Blast radius", "Harness", "Footgun", "Toil", "Nit", "Prompt injection"];
const editeurs = ["Google SRE", "Noyau Linux", "OWASP", "MITRE", "NIST", "Kubernetes", "Docker", "Microsoft Learn", "Anthropic"];

export default function Accueil() {
  const cartes = questions.map((q) => ({ id: q.id, d: q.d, q: marked.parseInline(q.q, { async: false }), html: markdown(q.r) }));
  const objets = Object.fromEntries(domaines.map((d) => [d.id, <Rendu key={d.id} nom={d.objet} sizes="360px" />])) as Record<DomaineId, React.ReactNode>;
  return (
    <>
      <section className="accueil">
        <div className="cadre">
          <h1><span>Tu as une erreur.</span> <span>On a déjà eu la même.</span></h1>
          <p className="accueil-texte">Choisis ce qui s'affiche chez toi. On te dit ce que ça veut dire, et quoi taper en premier.</p>
          <div className="scene"><Rendu nom="boucle" sizes="(max-width: 900px) 130vw, 1300px" /><Diagnostic /></div>
        </div>
      </section>

      <section className="cadre section">
        <div className="titre-ligne"><h2>Un entretien, ça se prépare à voix haute.</h2><p>Voici les questions telles qu'on te les posera, pas telles qu'on les écrit dans les manuels.</p></div>
        <Quiz cartes={cartes} objets={objets} />
      </section>

      <section className="section-bandes">
        <div className="cadre"><h2>Quatre métiers, une même machine.</h2></div>
        <div className="bandes">
          {domaines.map((d) => (
            <article key={d.id} className="bande">
              <Rendu nom={d.objet} sizes="(max-width: 900px) 80vw, 25vw" />
              <div>
                <p className="chiffre">{fichesDe(d).length}<span>fiches</span></p>
                <h3><Link href={`/${d.id}`}>{d.nom}</Link></h3>
                <p>{d.accroche}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="cadre section duo">
        <div className="duo-titre"><h2>Ils disent. Ça veut dire.</h2><p>Les mots qu'on n'ose pas demander en réunion.</p><Link className="bouton" href="/jargon">Ouvrir les {jargon.length} mots</Link></div>
        <dl className="lignes">
          {mots.map((m) => jargon.find((j) => j.t === m)!).map((j) => (
            <div key={j.t}><dt><Link href={`/jargon#${ancre(j.t)}`}>{j.t}</Link></dt><dd>{j.d}</dd></div>
          ))}
        </dl>
      </section>

      <section className="cadre">
        <div className="panneau">
          <div className="panneau-gauche"><h2>Tu pars de zéro ? Très bien.</h2><p>Quatre chemins, découpés en étapes. Tu avances quand tu sais faire, pas quand tu as fini de lire.</p><Rendu nom="livre" sizes="460px" /></div>
          <ul className="chemins">
            {domaines.map((d) => (
              <li key={d.id}><Link href={`/parcours#${d.id}`}><strong>{d.nom}</strong><span>{parcours[d.id].length} étapes. On commence par « {parcours[d.id][0].t} ».</span><em>Suivre</em></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cadre section preuves">
        <p>Chaque fiche cite ses sources. En tout, {Object.keys(sources).length} pages de référence que tu peux ouvrir pour vérifier.</p>
        <ul>{editeurs.map((e) => <li key={e}>{e}</li>)}</ul>
        <Link href="/ressources">Voir toutes les sources</Link>
      </section>
    </>
  );
}
