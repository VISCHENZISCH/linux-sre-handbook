import type { Metadata } from "next";
import Link from "next/link";
import { domaines, fichesDe, getDomaine, type DomaineId } from "@/lib/domaines";

export const metadata: Metadata = { title: "Parcours", description: "Quatre parcours étape par étape vers le DevOps, le DevSecOps, le SOC et la programmation système." };

type Etape = { t: string; d: string; prouve: string; f: string[] };
const parcours: Record<DomaineId, Etape[]> = {
  devops: [
    { t: "Linux et shell", d: "Permissions, processus, système de fichiers et scripts Bash. Compte environ 100 heures.", prouve: "Reprendre un serveur inconnu et expliquer son rôle.", f: ["devops/identifier-un-serveur", "devops/ressources-et-logs", "devops/systemd-et-paquets"] },
    { t: "Réseau et sécurité", d: "TCP/IP, pare-feu, SSH, TLS et Nginx. Environ 80 heures.", prouve: "Publier un site en HTTPS sur un serveur durci.", f: ["devops/reseau-et-stockage", "devops/durcir-un-serveur"] },
    { t: "Conteneurs et CI/CD", d: "Images multi-stage, Compose et GitHub Actions. Environ 120 heures.", prouve: "Un push déclenche les tests, le build et le déploiement.", f: ["devops/docker"] },
    { t: "Kubernetes", d: "Architecture, volumes, Ingress et Argo CD. Environ 150 heures.", prouve: "Réparer un pod en CrashLoopBackOff sans aide.", f: ["devops/kubernetes", "devops/gitops-plateforme-finops"] },
    { t: "SRE, observabilité et cloud", d: "Prometheus, Grafana, Loki, SLO et Terraform. Environ 100 heures.", prouve: "Définir un SLO et l'alerte qui le protège.", f: ["devops/observabilite", "devops/sre-et-budget-erreur", "devops/terraform-et-ansible"] },
  ],
  devsecops: [
    { t: "Une base DevOps", d: "On ne sécurise bien qu'un pipeline que l'on sait construire.", prouve: "Un pipeline qui construit et déploie une image.", f: ["devops/docker", "devops/kubernetes"] },
    { t: "Les failles web", d: "Les comprendre en les exploitant dans un lab autorisé.", prouve: "Exploiter puis corriger une injection et un IDOR.", f: ["devsecops/owasp-top-10"] },
    { t: "Le pipeline", d: "Secrets, SAST, SCA et scan d'IaC, sans noyer l'équipe.", prouve: "Une pull request vulnérable est bloquée.", f: ["devsecops/pipeline-securise", "devsecops/secrets-dans-git"] },
    { t: "L'exécution et la chaîne", d: "Durcir les conteneurs, produire un SBOM, signer.", prouve: "Refuser une image non signée au déploiement.", f: ["devsecops/securiser-un-conteneur", "devsecops/chaine-approvisionnement"] },
  ],
  soc: [
    { t: "Réseau et systèmes", d: "TCP/IP, DNS, HTTP, bases de Linux et de Windows.", prouve: "Lire une capture Wireshark et raconter l'échange.", f: ["devops/reseau-et-stockage", "devops/ressources-et-logs"] },
    { t: "Les journaux", d: "Savoir où regarder et ce qui est normal.", prouve: "Retrouver une connexion SSH suspecte.", f: ["soc/logs-a-connaitre"] },
    { t: "Trier et détecter", d: "SIEM, ATT&CK et première règle Sigma.", prouve: "Une règle testée avec Atomic Red Team.", f: ["soc/metier-et-triage", "soc/siem-et-sigma", "soc/mitre-attack"] },
    { t: "Enquêter et répondre", d: "Phishing, preuves, confinement et compte rendu.", prouve: "Rédiger le rapport d'un incident simulé.", f: ["soc/analyser-un-phishing", "soc/reponse-a-incident"] },
  ],
  systeme: [
    { t: "Le C et ses outils", d: "Pointeurs, compilation, GDB et AddressSanitizer.", prouve: "Une liste chaînée sans aucune alerte ASan.", f: ["systeme/compilation-et-liens", "systeme/memoire-pile-et-tas"] },
    { t: "Fichiers et processus", d: "Descripteurs, fork, exec, tubes et signaux.", prouve: "Écrire un mini-shell avec redirections.", f: ["systeme/fichiers-et-descripteurs", "systeme/processus-fork-exec", "systeme/signaux"] },
    { t: "Concurrence", d: "Threads, verrous et opérations atomiques.", prouve: "Un pool de threads validé par ThreadSanitizer.", f: ["systeme/threads-et-synchronisation"] },
    { t: "Réseau", d: "Sockets, protocole et boucle d'événements.", prouve: "Un serveur HTTP minimal avec epoll.", f: ["systeme/sockets-et-epoll"] },
  ],
};
const titreFiche = (u: string) => { const [d, s] = u.split("/"); const f = fichesDe(getDomaine(d)!).find((x) => x.slug === s); if (!f) throw new Error(`Fiche inconnue : ${u}`); return f.titre; };

export default function Page() {
  return (
    <>
      <div className="ouverture fine fond-soc"><div className="cadre"><h1>Choisis ton parcours</h1><p>Chaque étape se termine par quelque chose que tu sais faire, pas seulement par des pages lues.</p>
        <nav className="choix" aria-label="Parcours">{domaines.map((d) => <a key={d.id} href={`#${d.id}`}>{d.nom}</a>)}</nav></div></div>
      <div className="cadre section">
        {domaines.map((d) => (
          <section key={d.id} id={d.id} className="groupe"><h2>{d.nom}</h2>
            <ol className={`etapes trait-${d.id}`}>
              {parcours[d.id].map((e) => (
                <li key={e.t}><h3>{e.t}</h3><p>{e.d}</p><p><strong>Tu as réussi quand :</strong> {e.prouve}</p>
                  <p className="nuage">{e.f.map((u) => <Link key={u} href={`/${u}`}>{titreFiche(u)}</Link>)}</p></li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
