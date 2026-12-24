import type { Metadata } from "next";
import Link from "next/link";
import { marked } from "marked";
import { Donnees } from "@/components/Donnees";
import { pageMeta, site } from "@/lib/site";
import { Diagnostic } from "@/components/Diagnostic";
import { Quiz } from "@/components/Quiz";
import { Editeur } from "@/components/Editeur";
import { Photo } from "@/components/Photo";
import { ChampAccueil } from "@/components/ChampAccueil";
import { Motif } from "@/components/Motif";
import { colorer } from "@/lib/code";
import { configs } from "@/lib/configs";
import { lireConfig, markdown } from "@/lib/contenu";
import { erreurs } from "@/lib/erreurs";
import { domaines, fichesDe } from "@/lib/domaines";
import { ancre, jargon } from "@/lib/jargon";
import { parcours } from "@/lib/parcours";
import { LogoTech } from "@/components/LogoTech";
import type { Logo } from "@/lib/logos";
import { questions } from "@/lib/questions";
import { sources } from "@/lib/sources";

const mots = ["XY problem", "Blast radius", "Harness", "Footgun", "Toil", "Nit", "Prompt injection"];
const editeurs: [string, Logo?][] = [["Google SRE", "google"], ["Noyau Linux", "linux"], ["OWASP", "owasp"], ["Kubernetes", "kubernetes"], ["Docker", "docker"], ["Microsoft Learn", "microsoft"], ["Anthropic", "anthropic"], ["MITRE"], ["NIST"]];

const titre = "OpenBook : DevOps, DevSecOps, SOC et système";
export const metadata: Metadata = { ...pageMeta(titre, "Fiches courtes, questions d'entretien et jargon expliqué pour le DevOps, le DevSecOps, le SOC et la programmation système.", "/"), title: { absolute: titre } };

export default function Accueil() {
  const cartes = questions.map((q) => ({ id: q.id, d: q.d, q: marked.parseInline(q.q, { async: false }), html: markdown(q.r, q.d) }));
  const fichiers = configs.map((c) => ({ nom: c.nom, note: c.note, titre: c.titre, logo: c.logo, lien: `/${c.fiche}`, html: lireConfig(c.fiche, c.nom) }));
  const nbFiches = domaines.reduce((n, d) => n + fichesDe(d).length, 0);
  return (
    <>
      <Donnees d={{ "@type": "WebSite", name: "OpenBook", url: site, inLanguage: "fr" }} />
      <section className="accueil filigrane">
        <div className="cadre">
          <h1><span>Explorer</span> <span>&amp;&nbsp;Apprendre</span></h1>
          <div className="accueil-ligne">
            <p>DevOps, sécurité et système expliqués simplement. {nbFiches} fiches, {questions.length} questions d'entretien, et les sources pour vérifier.</p>
            <ChampAccueil />
          </div>
          <ul className="volets">
            {domaines.map((d) => (
              <li key={d.id} className="volet">
                <div className="volet-image" data-parallaxe><Photo nom={d.photo} sizes="(max-width: 600px) 84vw, (max-width: 1000px) 420px, 800px" priorite /></div>
                <div className="volet-texte voile"><h2><Link href={`/${d.id}`}>{d.nom}</Link></h2><span>{fichesDe(d).length} fiches</span><p>{d.accroche}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="diagnostic" className="cadre section">
        <h2>Quel message s'affiche chez toi ?</h2>
        <p className="chapeau">Choisis-le dans la liste. Tu sauras ce qu'il veut dire et quoi taper en premier.</p>
        <Diagnostic commandes={erreurs.map((e) => colorer(e.cmd, "bash"))} />
      </section>

      <section className="fond-gris">
        <div className="cadre section">
          <h2>Des fichiers de configuration à relire</h2>
          <p className="chapeau">Ils viennent des fiches. Adapte les noms et les versions avant de les copier chez toi.</p>
          <Editeur fichiers={fichiers} />
        </div>
      </section>

      <section className="cadre section">
        <h2>Prépare ton entretien</h2>
        <p className="chapeau">Réponds à voix haute, puis compare. Les questions sont posées comme un recruteur les pose.</p>
        <Quiz cartes={cartes} />
      </section>

      <section className="cadre section duo sans-haut">
        <div className="affiche-motif"><Motif nom="bulles" /><h2>Le jargon, en une phrase</h2><p>Les mots qu'on n'ose pas demander en réunion.</p><Link className="bouton" href="/jargon">Ouvrir les {jargon.length} mots</Link></div>
        <dl className="lignes">
          {mots.map((m) => jargon.find((j) => j.t === m)!).map((j) => (
            <div key={j.t}><dt><Link href={`/jargon#${ancre(j.t)}`}>{j.t}</Link></dt><dd>{j.d}</dd></div>
          ))}
        </dl>
      </section>

      <section className="fond-gris">
        <div className="cadre section duo egal">
          <div className="affiche">
            <Photo nom="livre" sizes="(max-width: 1000px) 95vw, 590px" />
            <div className="voile"><h2>Tu pars de zéro ?</h2><p>Suis un parcours. Tu passes à l'étape suivante quand tu sais faire, pas quand tu as fini de lire.</p></div>
          </div>
          <ul className="chemins">
            {domaines.map((d) => (
              <li key={d.id}><Link href={`/parcours#${d.id}`}><strong>{d.nom}</strong><span>{parcours[d.id].length} étapes, en commençant par «&nbsp;{parcours[d.id][0].t}&nbsp;»</span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cadre section preuves">
        <div className="affiche-motif"><Motif nom="pages" /><h2>{Object.keys(sources).length} pages de référence</h2><p>Chaque fiche renvoie aux documents qui la justifient. Ouvre-les pour vérifier ou aller plus loin.</p><Link className="bouton" href="/ressources">Voir toutes les sources</Link></div>
        <ul>{editeurs.map(([e, l]) => <li key={e}>{l && <LogoTech nom={l} petit />}{e}</li>)}</ul>
      </section>
    </>
  );
}
