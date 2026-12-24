import type { DomaineId } from "./domaines";

export type Etape = { t: string; d: string; prouve: string; f: string[] };
export const parcours: Record<DomaineId, Etape[]> = {
  devops: [
    { t: "Linux et shell", d: "Permissions, processus, système de fichiers et scripts Bash. Compte environ 100 heures.", prouve: "Reprendre un serveur inconnu et expliquer son rôle.", f: ["devops/identifier-un-serveur", "devops/ressources-et-logs", "devops/systemd-et-paquets"] },
    { t: "Réseau et sécurité", d: "TCP/IP, pare-feu, SSH, TLS et Nginx. Environ 80 heures.", prouve: "Publier un site en HTTPS sur un serveur durci.", f: ["devops/reseau-et-stockage", "devops/durcir-un-serveur"] },
    { t: "Conteneurs et CI/CD", d: "Images multi-stage, Compose et GitHub Actions. Environ 120 heures.", prouve: "Déclencher tests, build et déploiement avec un simple push.", f: ["devops/docker"] },
    { t: "Kubernetes", d: "Architecture, volumes, Ingress et Argo CD. Environ 150 heures.", prouve: "Réparer un pod en CrashLoopBackOff sans aide.", f: ["devops/kubernetes", "devops/gitops-plateforme-finops"] },
    { t: "SRE, observabilité et cloud", d: "Prometheus, Grafana, Loki, SLO et Terraform. Environ 100 heures.", prouve: "Définir un SLO et l'alerte qui le protège.", f: ["devops/observabilite", "devops/sre-et-budget-erreur", "devops/terraform-et-ansible"] },
  ],
  devsecops: [
    { t: "Une base DevOps", d: "On ne sécurise bien qu'un pipeline que l'on sait construire.", prouve: "Construire et déployer une image avec un pipeline.", f: ["devops/docker", "devops/kubernetes"] },
    { t: "Les failles web", d: "Les comprendre en les exploitant dans un lab autorisé.", prouve: "Exploiter puis corriger une injection et un IDOR.", f: ["devsecops/owasp-top-10"] },
    { t: "Le pipeline", d: "Secrets, SAST, SCA et scan d'IaC, sans noyer l'équipe.", prouve: "Bloquer automatiquement une pull request vulnérable.", f: ["devsecops/pipeline-securise", "devsecops/secrets-dans-git"] },
    { t: "L'exécution et la chaîne", d: "Durcir les conteneurs, produire un SBOM, signer.", prouve: "Refuser une image non signée au déploiement.", f: ["devsecops/securiser-un-conteneur", "devsecops/chaine-approvisionnement"] },
  ],
  soc: [
    { t: "Réseau et systèmes", d: "TCP/IP, DNS, HTTP, bases de Linux et de Windows.", prouve: "Lire une capture Wireshark et raconter l'échange.", f: ["devops/reseau-et-stockage", "devops/ressources-et-logs"] },
    { t: "Les journaux", d: "Savoir où regarder et ce qui est normal.", prouve: "Retrouver une connexion SSH suspecte.", f: ["soc/logs-a-connaitre"] },
    { t: "Trier et détecter", d: "SIEM, ATT&CK et première règle Sigma.", prouve: "Écrire une règle et la tester avec Atomic Red Team.", f: ["soc/metier-et-triage", "soc/siem-et-sigma", "soc/mitre-attack"] },
    { t: "Enquêter et répondre", d: "Phishing, preuves, confinement et compte rendu.", prouve: "Rédiger le rapport d'un incident simulé.", f: ["soc/analyser-un-phishing", "soc/reponse-a-incident"] },
  ],
  systeme: [
    { t: "Le C et ses outils", d: "Pointeurs, compilation, GDB et AddressSanitizer.", prouve: "Écrire une liste chaînée sans aucune alerte ASan.", f: ["systeme/compilation-et-liens", "systeme/memoire-pile-et-tas"] },
    { t: "Fichiers et processus", d: "Descripteurs, fork, exec, tubes et signaux.", prouve: "Écrire un mini-shell avec redirections.", f: ["systeme/fichiers-et-descripteurs", "systeme/processus-fork-exec", "systeme/signaux"] },
    { t: "Concurrence", d: "Threads, verrous et opérations atomiques.", prouve: "Écrire un pool de threads que ThreadSanitizer valide.", f: ["systeme/threads-et-synchronisation"] },
    { t: "Réseau", d: "Sockets, protocole et boucle d'événements.", prouve: "Écrire un petit serveur HTTP avec epoll.", f: ["systeme/sockets-et-epoll"] },
  ],
};
