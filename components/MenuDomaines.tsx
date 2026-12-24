import Link from "next/link";
import { domaines } from "@/lib/domaines";
import { erreurs } from "@/lib/erreurs";
import { logoDomaine, type Logo } from "@/lib/logos";
import { LogoTech } from "./LogoTech";

const technologies: [string, string, Logo][] = [
  ["Docker", "/devops/docker", "docker"], ["Kubernetes", "/devops/kubernetes", "kubernetes"], ["Terraform et Ansible", "/devops/terraform-et-ansible", "terraform"],
  ["Prometheus et Grafana", "/devops/observabilite", "prometheus"], ["Git et ses secrets", "/devsecops/secrets-dans-git", "git"], ["Splunk et Sigma", "/soc/siem-et-sigma", "splunk"],
];
const Fleche = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6" /></svg>;

export const MenuDomaines = ({ ici }: { ici: (u: string) => boolean }) => (
  <div className="panneau">
    <div className="cadre">
      <section className="panneau-domaines">
        <h2>Domaines</h2>
        {domaines.map((d) => (
          <Link key={d.id} href={`/${d.id}`} aria-current={ici(`/${d.id}`) ? "page" : undefined}><LogoTech nom={logoDomaine[d.id]} /><span><strong>{d.nom}</strong><small>{d.accroche}</small></span></Link>
        ))}
      </section>
      <section>
        <h2>Technologies</h2>
        {technologies.map(([t, u, l]) => <Link key={u} href={u}><LogoTech nom={l} />{t}</Link>)}
      </section>
      <section className="panneau-plus">
        <h2>Apprendre</h2>
        <Link href="/questions">Questions d'entretien</Link>
        <Link href="/parcours">Parcours par étapes</Link>
        <Link href="/jargon">Jargon expliqué</Link>
        <Link href="/ressources" className="suivre">Voir toutes les sources<Fleche /></Link>
      </section>
      <section className="panneau-cadre">
        <h2>Une erreur sous les yeux ?</h2>
        {erreurs.slice(0, 4).map((e) => <Link key={e.nom} href={e.lien}>{e.nom}</Link>)}
        <Link href="/#diagnostic" className="suivre">Trouver mon erreur<Fleche /></Link>
      </section>
    </div>
  </div>
);
