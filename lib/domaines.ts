export type DomaineId = "devops" | "devsecops" | "soc" | "systeme";
export type Fiche = { slug: string; titre: string; resume: string; mots?: string };
export type Domaine = {
  id: DomaineId; nom: string; accroche: string; intro: string; image: string; alt: string;
  groupes: { titre: string; fiches: Fiche[] }[];
};

export const domaines: Domaine[] = [
  {
    id: "devops", nom: "DevOps et SRE", accroche: "Déployer souvent, dormir la nuit.",
    intro: "Administrer Linux, automatiser l'infrastructure et garder les services debout, du premier SSH au budget d'erreur.",
    image: "/illustrations/devops.svg", alt: "Une grue charge des conteneurs sur un cargo",
    groupes: [
      { titre: "Prendre un serveur en main", fiches: [
        { slug: "types-de-serveurs", titre: "Types de serveurs", resume: "Web, base de données, proxy, DNS : les rôles et leurs ports.", mots: "nginx haproxy postgres bind samba" },
        { slug: "identifier-un-serveur", titre: "Identifier un serveur inconnu", resume: "Lire les ports et les processus pour comprendre à quoi il sert.", mots: "ss netstat ps" },
        { slug: "ressources-et-logs", titre: "Ressources et logs", resume: "Mesurer CPU, RAM et disque, puis lire les journaux.", mots: "htop df free journalctl oom" },
        { slug: "systemd-et-paquets", titre: "Systemd et paquets", resume: "Écrire un service isolé et maîtriser les mises à jour.", mots: "unit apt service" },
        { slug: "reseau-et-stockage", titre: "Réseau et stockage", resume: "Inspecter TCP/IP et agrandir un volume LVM.", mots: "ip tcpdump dig lvm" },
      ]},
      { titre: "Garder la production debout", fiches: [
        { slug: "diagnostic-en-production", titre: "Diagnostic en production", resume: "La méthode des 60 secondes, puis strace, lsof et tcpdump.", mots: "vmstat iostat USE RED load average" },
        { slug: "durcir-un-serveur", titre: "Durcir un serveur", resume: "SSH, pare-feu et Fail2Ban pour réduire la surface d'attaque.", mots: "ufw ssh cis lynis" },
        { slug: "tuning-du-noyau", titre: "Tuning du noyau", resume: "Swappiness, descripteurs et réglages sysctl.", mots: "sysctl swap file-max" },
        { slug: "maintenance-et-sauvegardes", titre: "Maintenance et sauvegardes", resume: "Règle 3-2-1, RTO, RPO et script de sauvegarde.", mots: "backup pra pca rsync" },
        { slug: "observabilite", titre: "Observabilité", resume: "Métriques, logs et traces avec Prometheus et Grafana.", mots: "loki opentelemetry" },
        { slug: "sre-et-budget-erreur", titre: "SRE et budget d'erreur", resume: "SLI, SLO et le calcul de la panne tolérée.", mots: "sla google" },
      ]},
      { titre: "Automatiser et passer à l'échelle", fiches: [
        { slug: "docker", titre: "Docker", resume: "Du Dockerfile multi-stage à Docker Compose.", mots: "image conteneur" },
        { slug: "kubernetes", titre: "Kubernetes", resume: "Commandes kubectl, Deployment complet, comparaison avec Docker.", mots: "k8s pod yaml" },
        { slug: "terraform-et-ansible", titre: "Terraform et Ansible", resume: "Provisionner, configurer et protéger l'état.", mots: "iac packer tfstate" },
        { slug: "haute-disponibilite-et-cloud", titre: "Haute disponibilité et cloud", resume: "Supprimer les SPOF, répliquer, relier le cloud.", mots: "keepalived patroni vip iaas paas" },
        { slug: "gitops-plateforme-finops", titre: "GitOps, plateforme et FinOps", resume: "Git comme source de vérité, golden paths et coûts.", mots: "argocd flux idp" },
      ]},
    ],
  },
  {
    id: "devsecops", nom: "DevSecOps", accroche: "La sécurité avant la fusion, pas après la fuite.",
    intro: "Placer les bons contrôles dans le pipeline, protéger les secrets et savoir quelle CVE corriger en premier.",
    image: "/illustrations/devsecops.svg", alt: "Un bouclier contrôle des paquets sur un tapis roulant",
    groupes: [
      { titre: "Dans le code et le pipeline", fiches: [
        { slug: "pipeline-securise", titre: "Pipeline sécurisé", resume: "SAST, SCA, DAST : quel outil, à quelle étape.", mots: "shift left semgrep trivy cve cvss epss kev" },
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
    id: "soc", nom: "SOC Analyst", accroche: "Trouver le signal dans le bruit.",
    intro: "Trier une alerte, lire les bons journaux, écrire une détection et mener la réponse à incident.",
    image: "/illustrations/soc.svg", alt: "Une analyste devant un écran radar",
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
    id: "systeme", nom: "Programmation système", accroche: "Parler directement au noyau.",
    intro: "Processus, mémoire, signaux et sockets : ce qui se passe vraiment sous ton programme, avec du C qui compile.",
    image: "/illustrations/systeme.svg", alt: "Un processeur ouvert dévoile ses couches",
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
        { slug: "compilation-et-liens", titre: "Compilation et liens", resume: "De la source à l'ELF, et « undefined reference » expliqué.", mots: "gcc linker glibc ldd" },
      ]},
    ],
  },
];

export const fichesDe = (d: Domaine) => d.groupes.flatMap((g) => g.fiches);
export const getDomaine = (id: string) => domaines.find((d) => d.id === id);
export const nomCourt: Record<DomaineId, string> = { devops: "DevOps", devsecops: "DevSecOps", soc: "SOC", systeme: "Système" };
