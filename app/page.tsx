import Image from "next/image";
import Link from "next/link";
import { Quiz } from "@/components/Quiz";
import { BoutonRecherche } from "@/components/Recherche";
import { markdown } from "@/lib/contenu";
import { domaines, fichesDe } from "@/lib/domaines";
import { ancre, jargon } from "@/lib/jargon";
import { questions } from "@/lib/questions";
import { marked } from "marked";

const erreurs = ["CrashLoopBackOff", "Segmentation fault", "Connection refused", "Too many open files", "exit code 137", "undefined reference"];
const vedettes = ["Harness", "XY problem", "Blast radius", "Footgun", "Prompt injection", "Toil", "TTP", "Heisenbug", "Slop"];

export default function Accueil() {
  const cartes = questions.map((q) => ({ id: q.id, d: q.d, q: marked.parseInline(q.q, { async: false }), html: markdown(q.r) }));
  return (
    <>
      <section className="heros">
        <div className="cadre heros-grille">
          <div>
            <h1><span>Comprends vite.</span> <span>Réponds juste.</span></h1>
            <p>Des fiches courtes, les questions qu'on te posera et le jargon traduit, pour le DevOps, le DevSecOps, le SOC et la programmation système.</p>
            <BoutonRecherche className="faux-champ"><span>Cherche un terme ou une erreur</span><kbd>Ctrl K</kbd></BoutonRecherche>
          </div>
          <Image src="/illustrations/accueil.svg" width={740} height={640} alt="Deux personnes, un terminal qui affiche une erreur et un livre ouvert" priority unoptimized />
        </div>
      </section>

      <section className="bande-encre" aria-label="Erreurs à déchiffrer">
        <div className="cadre">
          <p>Bloqué sur une erreur ?</p>
          {erreurs.map((e) => <BoutonRecherche key={e} q={e}>{e}</BoutonRecherche>)}
        </div>
      </section>

      <section className="cadre section">
        <h2>Choisis ton terrain</h2>
        <div className="domaines">
          {domaines.map((d) => (
            <Link key={d.id} href={`/${d.id}`} className={`domaine fond-${d.id}`}>
              <div><h3>{d.nom}</h3><p>{d.accroche}</p>
                <small>{fichesDe(d).length} fiches et {questions.filter((q) => q.d === d.id).length} questions</small></div>
              <Image src={d.image} width={680} height={500} alt="" unoptimized />
            </Link>
          ))}
        </div>
      </section>

      <section className="bande-verte">
        <div className="cadre quiz-grille">
          <div><h2>Teste-toi avant le recruteur</h2><p>Réponds d'abord dans ta tête, puis compare. Les réponses disent aussi les pièges que l'on attend de toi.</p></div>
          <Quiz cartes={cartes} />
        </div>
      </section>

      <section className="cadre section">
        <div className="titre-ligne"><h2>Le jargon, traduit</h2><Link href="/jargon">Voir les {jargon.length} termes</Link></div>
        <p className="chapeau">Ce qu'on lit sur Stack Overflow, dans les revues de code et chez ceux qui construisent l'IA.</p>
        <dl className="extraits">
          {vedettes.map((v) => jargon.find((j) => j.t === v)).filter((j) => !!j).map((j) => (
            <Link key={j.t} href={`/jargon#${ancre(j.t)}`}><dt>{j.t}</dt><dd>{j.d}</dd></Link>
          ))}
        </dl>
      </section>

      <section className="bande-corail">
        <div className="cadre"><h2>Tu ne sais pas par où commencer ?</h2><p>Suis un parcours étape par étape, du shell jusqu'à ton métier.</p><Link className="bouton" href="/parcours">Choisir un parcours</Link></div>
      </section>
    </>
  );
}
