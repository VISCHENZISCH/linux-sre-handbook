import data from "./sources.json";

export type Source = { titre: string; org: string; note: string; url: string };
export const sources = data as Record<string, Source>;

// Pages de référence citées au bas de chaque fiche
export const parFiche: Record<string, string[]> = {
  "devops/types-de-serveurs": [
    "iana"
  ],
  "devops/identifier-un-serveur": [
    "ss",
    "ps",
    "systemd-service"
  ],
  "devops/ressources-et-logs": [
    "gregg-load",
    "journalctl",
    "proc"
  ],
  "devops/systemd-et-paquets": [
    "systemd-service",
    "systemd-unit",
    "systemd-exec"
  ],
  "devops/reseau-et-stockage": [
    "tcp",
    "lvextend"
  ],
  "devops/diagnostic-en-production": [
    "gregg-60",
    "gregg-use",
    "gregg-load",
    "sre-golden"
  ],
  "devops/durcir-un-serveur": [
    "ssh-moz",
    "sshd",
    "ufw",
    "fail2ban",
    "anssi"
  ],
  "devops/tuning-du-noyau": [
    "sysctl-vm",
    "sysctl-fs",
    "listen",
    "systemd-exec"
  ],
  "devops/maintenance-et-sauvegardes": [
    "pg-dump",
    "cisa-321"
  ],
  "devops/observabilite": [
    "otel",
    "prom",
    "prom-inst",
    "loki",
    "sre-golden"
  ],
  "devops/sre-et-budget-erreur": [
    "sre-slo",
    "sre-risk",
    "sre-alert",
    "sre-toil",
    "sre-postmortem"
  ],
  "devops/docker": [
    "docker-best",
    "docker-multi",
    "docker-compose",
    "docker-file"
  ],
  "devops/kubernetes": [
    "k8s-debug",
    "k8s-probes",
    "k8s-res",
    "k8s-life",
    "k8s-deploy"
  ],
  "devops/terraform-et-ansible": [
    "tf-s3",
    "tf-sensitive",
    "ansible"
  ],
  "devops/haute-disponibilite-et-cloud": [
    "patroni",
    "keepalived",
    "nist-cloud"
  ],
  "devops/gitops-plateforme-finops": [
    "opengitops",
    "argocd",
    "finops"
  ],
  "devsecops/pipeline-securise": [
    "semgrep",
    "trivy",
    "gitleaks",
    "kev",
    "epss"
  ],
  "devsecops/secrets-dans-git": [
    "gh-remove",
    "gh-push",
    "gh-oidc",
    "gitleaks",
    "owasp-secrets"
  ],
  "devsecops/owasp-top-10": [
    "owasp",
    "owasp-sqli",
    "owasp-ssrf",
    "owasp-csrf",
    "owasp-tm"
  ],
  "devsecops/securiser-un-conteneur": [
    "docker-sec",
    "owasp-docker",
    "k8s-pss",
    "k8s-netpol"
  ],
  "devsecops/chaine-approvisionnement": [
    "slsa",
    "cosign",
    "gh-hard",
    "xz",
    "tjactions"
  ],
  "soc/metier-et-triage": [
    "vt",
    "nist-ir"
  ],
  "soc/logs-a-connaitre": [
    "ms-append",
    "ms-4624",
    "ms-sysmon"
  ],
  "soc/siem-et-sigma": [
    "sigma",
    "sigma-cli",
    "attack-spray"
  ],
  "soc/mitre-attack": [
    "attack",
    "pyramid",
    "atomic",
    "attack-lsass"
  ],
  "soc/analyser-un-phishing": [
    "dmarc",
    "vt"
  ],
  "soc/reponse-a-incident": [
    "nist-ir",
    "rfc3227",
    "cisa-321",
    "cnil"
  ],
  "systeme/processus-fork-exec": [
    "fork",
    "wait",
    "bash"
  ],
  "systeme/memoire-pile-et-tas": [
    "malloc",
    "asan",
    "valgrind",
    "proc"
  ],
  "systeme/signaux": [
    "signal",
    "sigsafety",
    "docker-stop",
    "docker-file"
  ],
  "systeme/threads-et-synchronisation": [
    "pthreads",
    "tsan"
  ],
  "systeme/fichiers-et-descripteurs": [
    "read",
    "fsync",
    "rename",
    "proc"
  ],
  "systeme/sockets-et-epoll": [
    "epoll",
    "tcp",
    "socket",
    "select"
  ],
  "systeme/compilation-et-liens": [
    "openssf-c",
    "gcc-inst",
    "ldd"
  ]
};

// Sources du jargon et des questions, en plus de celles des fiches
const enPlus: Record<string, string[]> = {"devops": [], "devsecops": ["owasp-pw", "jwt-bcp", "nist-zt"], "soc": ["attack-kerb", "attack-dns", "lolbas", "anssi"], "systeme": [], "ia": ["anth-context", "anth-agents", "anth-glossary", "mcp", "owasp-llm"], "culture": ["xy", "googlerev"]};

export const sourcesDe = (theme: string) =>
  [...new Set([...Object.entries(parFiche).filter(([k]) => k.startsWith(theme + "/")).flatMap(([, v]) => v), ...(enPlus[theme] ?? [])])].map((k) => sources[k]);
