import type { Sujet } from "@/components/Photo";

export type DomaineId = "devops" | "devsecops" | "soc" | "systeme";
export type Fiche = { slug: string; titre: string; resume: string; mots?: string };
export type Domaine = {
  id: DomaineId; nom: string; accroche: string; intro: string; photo: Sujet;
  groupes: { titre: string; fiches: Fiche[] }[];
};

export const domaines: Domaine[] = [
  {
    id: "devops", nom: "DevOps et SRE", accroche: "Livrer le vendredi sans trembler.",
    intro: "Prendre un serveur en main, automatiser ce qui t'agace, et savoir quoi faire quand ça tombe.",
    photo: "cables",
    groupes: [
      { titre: "Prendre un serveur en main", fiches: [
        { slug: "types-de-serveurs", titre: "Types de serveurs", resume: "Web, base de données, proxy, DNS : les rôles et leurs ports.", mots: "nginx haproxy postgres bind samba" },
        { slug: "identifier-un-serveur", titre: "Identifier un serveur inconnu", resume: "Aucune doc, juste un accès SSH. Par où commencer.", mots: "ss netstat ps" },
        { slug: "ressources-et-logs", titre: "Ressources et logs", resume: "Mesurer CPU, RAM et disque, puis lire les journaux.", mots: "htop df free journalctl oom" },
        { slug: "systemd-et-paquets", titre: "Systemd et paquets", resume: "Un service qui redémarre seul et des mises à jour sans surprise.", mots: "unit apt service" },
        { slug: "reseau-et-stockage", titre: "Réseau et stockage", resume: "Inspecter TCP/IP et agrandir un volume LVM.", mots: "ip tcpdump dig lvm" },
      ]},
      { titre: "Garder la production debout", fiches: [
        { slug: "diagnostic-en-production", titre: "Diagnostic en production", resume: "Ça tombe. Quoi taper, et dans quel ordre.", mots: "vmstat iostat USE RED load average" },
        { slug: "durcir-un-serveur", titre: "Durcir un serveur", resume: "SSH, pare-feu et Fail2Ban pour réduire la surface d'attaque.", mots: "ufw ssh cis lynis" },
        { slug: "tuning-du-noyau", titre: "Tuning du noyau", resume: "« Too many open files », swappiness, et les réglages à ne pas copier.", mots: "sysctl swap file-max" },
        { slug: "maintenance-et-sauvegardes", titre: "Maintenance et sauvegardes", resume: "Une sauvegarde jamais restaurée n'en est pas une.", mots: "backup pra pca rsync" },
        { slug: "observabilite", titre: "Observabilité", resume: "Métriques, logs et traces avec Prometheus et Grafana.", mots: "loki opentelemetry" },
        { slug: "sre-et-budget-erreur", titre: "SRE et budget d'erreur", resume: "SLI, SLO et le calcul de la panne tolérée.", mots: "sla google" },
      ]},
      { titre: "Automatiser et passer à l'échelle", fiches: [
        { slug: "docker", titre: "Docker", resume: "Du Dockerfile multi-stage à Docker Compose.", mots: "image conteneur" },
        { slug: "kubernetes", titre: "Kubernetes", resume: "Lire l'état d'un pod, un Deployment raisonnable, et savoir s'en passer.", mots: "k8s pod yaml" },
        { slug: "terraform-et-ansible", titre: "Terraform et Ansible", resume: "Provisionner, configurer et protéger l'état.", mots: "iac packer tfstate" },
        { slug: "haute-disponibilite-et-cloud", titre: "Haute disponibilité et cloud", resume: "Supprimer les SPOF, répliquer, relier le cloud.", mots: "keepalived patroni vip iaas paas" },
        { slug: "gitops-plateforme-finops", titre: "GitOps, plateforme et FinOps", resume: "Trois mots de réunion, et ce qu'ils changent vraiment.", mots: "argocd flux idp" },
      ]},
    ],
  },
  {
    id: "devsecops", nom: "DevSecOps", accroche: "Trouver la faille avant les autres.",
    intro: "Mettre les bons contrôles au bon endroit, sans que l'équipe finisse par les désactiver.",
    photo: "cadenas",
    groupes: [
      { titre: "Dans le code et le pipeline", fiches: [
        { slug: "pipeline-securise", titre: "Pipeline sécurisé", resume: "SAST, SCA, DAST : quel outil, à quelle étape.", mots: "shift left semgrep trivy cve cvss epss kev" },
        { slug: "secrets-dans-git", titre: "Secrets dans Git", resume: "Réagir à une fuite dans le bon ordre, puis l'empêcher.", mots: "gitleaks vault oidc env" },
        { slug: "owasp-top-10", titre: "OWASP Top 10", resume: "Les dix risques web de 2025, avec un exemple chacun.", mots: "injection xss idor stride" },
      ]},
      { titre: "Dans ce que tu livres", fiches: [
        { slug: "securiser-un-conteneur", titre: "Sécuriser un conteneur", resume: "Non-root, capabilities et NetworkPolicy.", mots: "docker kubernetes seccomp" },
        { slug: "chaine-approvisionnement", titre: "Chaîne d'approvisionnement", resume: "SBOM, signatures et dépendances piégées.", mots: "supply chain slsa cosign typosquatting" },
      ]},
    ],
  },
  {
    id: "soc", nom: "SOC Analyst", accroche: "Mille alertes, une seule vraie.",
    intro: "Lire une alerte, remonter le fil, décider vite et l'écrire clairement.",
    photo: "poste",
    groupes: [
      { titre: "Surveiller et détecter", fiches: [
        { slug: "metier-et-triage", titre: "Métier et triage", resume: "Les niveaux N1 à N3 et la méthode pour trier une alerte.", mots: "faux positif escalade" },
        { slug: "logs-a-connaitre", titre: "Logs à connaître", resume: "auth.log, Event ID Windows et Sysmon.", mots: "4624 4625 1102 ssh" },
        { slug: "siem-et-sigma", titre: "SIEM et règles Sigma", resume: "Une règle complète et trois recherches SPL et KQL.", mots: "splunk sentinel wazuh edr xdr soar" },
        { slug: "mitre-attack", titre: "MITRE ATT&CK", resume: "Tactiques, techniques et pyramide de la douleur.", mots: "ttp ioc" },
      ]},
      { titre: "Enquêter et répondre", fiches: [
        { slug: "analyser-un-phishing", titre: "Analyser un phishing", resume: "En-têtes, SPF, DKIM, DMARC et suites à donner.", mots: "mail macro" },
        { slug: "reponse-a-incident", titre: "Réponse à incident", resume: "Les six étapes et la première heure d'un rançongiciel.", mots: "picerl ransomware forensic mttr" },
      ]},
    ],
  },
  {
    id: "systeme", nom: "Programmation système", accroche: "Ce qui se passe sous ton code.",
    intro: "Processus, mémoire, signaux, sockets. Expliqués avec du C que tu peux compiler chez toi.",
    photo: "carte",
    groupes: [
      { titre: "Processus et mémoire", fiches: [
        { slug: "processus-fork-exec", titre: "Processus, fork et exec", resume: "Créer un processus, éviter les zombies, lire les codes de sortie.", mots: "wait exit code 137 139 127 pid" },
        { slug: "memoire-pile-et-tas", titre: "Mémoire, pile et tas", resume: "Trouver un segfault avec ASan, Valgrind et GDB.", mots: "malloc segmentation fault leak" },
        { slug: "signaux", titre: "Signaux", resume: "SIGTERM, SIGKILL et l'arrêt propre dans un conteneur.", mots: "kill sigaction" },
        { slug: "threads-et-synchronisation", titre: "Threads et synchronisation", resume: "Courses critiques, verrous et deadlocks.", mots: "mutex race condition atomic" },
      ]},
      { titre: "Fichiers, réseau, binaires", fiches: [
        { slug: "fichiers-et-descripteurs", titre: "Fichiers et descripteurs", resume: "read, write, fsync et disque plein mystérieux.", mots: "fd too many open files inode" },
        { slug: "sockets-et-epoll", titre: "Sockets et epoll", resume: "TCP, erreurs de connexion et 10 000 clients.", mots: "connection refused time_wait" },
        { slug: "compilation-et-liens", titre: "Compilation et liens", resume: "De la source à l'ELF, et « undefined reference » expliqué.", mots: "gcc linker glibc ldd" },
      ]},
    ],
  },
];

export const fichesDe = (d: Domaine) => d.groupes.flatMap((g) => g.fiches);
export const getDomaine = (id: string) => domaines.find((d) => d.id === id);
export const nomCourt: Record<DomaineId, string> = { devops: "DevOps", devsecops: "DevSecOps", soc: "SOC", systeme: "Système" };
