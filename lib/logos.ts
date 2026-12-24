import type { DomaineId } from "./domaines";

// Logos officiels, dans leurs couleurs d'origine. Les fichiers sont dans public/logos.
export const nomsLogos = {
  ansible: "Ansible", anthropic: "Anthropic", archlinux: "Arch Linux", argocd: "Argo CD", azure: "Microsoft Azure", bash: "Bash", c: "Langage C",
  claude: "Claude", compilerexplorer: "Compiler Explorer", debian: "Debian", docker: "Docker", flux: "Flux", gcc: "GCC", git: "Git", github: "GitHub",
  google: "Google", googlecloud: "Google Cloud", grafana: "Grafana", haproxy: "HAProxy", kubernetes: "Kubernetes",
  linux: "Linux", llvm: "LLVM", microsoft: "Microsoft", modelcontextprotocol: "Model Context Protocol", mozilla: "Mozilla", nginx: "Nginx",
  opentelemetry: "OpenTelemetry", owasp: "OWASP", postgresql: "PostgreSQL", powershell: "PowerShell", prometheus: "Prometheus",
  roadmapdotsh: "roadmap.sh", rust: "Rust", splunk: "Splunk", ssh: "SSH", terraform: "Terraform", trivy: "Trivy", ubuntu: "Ubuntu", virustotal: "VirusTotal",
  windows: "Windows", youtube: "YouTube",
};
export type Logo = keyof typeof nomsLogos;

export const logoDomaine: Record<DomaineId, Logo> = { devops: "kubernetes", devsecops: "owasp", soc: "virustotal", systeme: "linux" };

// Les technologies dont parle chaque fiche. Une fiche absente parle de méthode, pas d'un outil.
const parFiche: Record<string, Logo[]> = {
  "types-de-serveurs": ["nginx", "haproxy", "postgresql"], "identifier-un-serveur": ["linux", "ssh"], "ressources-et-logs": ["linux"],
  "systemd-et-paquets": ["linux", "debian"], "reseau-et-stockage": ["linux"], "diagnostic-en-production": ["linux"], "durcir-un-serveur": ["ssh", "ubuntu"],
  "tuning-du-noyau": ["linux"], "maintenance-et-sauvegardes": ["postgresql", "bash"], observabilite: ["prometheus", "grafana", "opentelemetry"],
  "sre-et-budget-erreur": ["google"], docker: ["docker"], kubernetes: ["kubernetes"], "terraform-et-ansible": ["terraform", "ansible"],
  "haute-disponibilite-et-cloud": ["postgresql", "googlecloud"], "gitops-plateforme-finops": ["argocd", "flux"],
  "pipeline-securise": ["trivy", "owasp", "git"], "secrets-dans-git": ["git", "github"], "owasp-top-10": ["owasp"],
  "securiser-un-conteneur": ["docker", "kubernetes"], "chaine-approvisionnement": ["github", "docker"],
  "metier-et-triage": ["virustotal"], "logs-a-connaitre": ["windows", "linux"], "siem-et-sigma": ["splunk", "azure"], "mitre-attack": ["powershell", "windows"],
  "analyser-un-phishing": [], "reponse-a-incident": ["linux"],
  "processus-fork-exec": ["c", "linux"], "memoire-pile-et-tas": ["c", "gcc"], signaux: ["c", "docker"], "threads-et-synchronisation": ["c", "gcc"],
  "fichiers-et-descripteurs": ["c", "linux"], "sockets-et-epoll": ["c", "linux"], "compilation-et-liens": ["gcc", "linux"],
};
export const logosFiche = (slug: string) => parFiche[slug] ?? [];

// Le logo de l'éditeur d'une page, déduit de son adresse et de son titre. Rien si l'éditeur n'en a pas ici.
const parAdresse: [RegExp, Logo][] = [
  [/youtube\.com/, "youtube"], [/github\.com\/owasp|owasp\.org/i, "owasp"], [/kubernetes\.io/, "kubernetes"], [/docker\.com|docker-curriculum/, "docker"],
  [/trivy\.dev/, "trivy"], [/hashicorp\.com/, "terraform"], [/docs\.ansible/, "ansible"], [/prometheus\.io/, "prometheus"], [/grafana\.com/, "grafana"],
  [/opentelemetry\.io/, "opentelemetry"], [/argo-cd/, "argocd"], [/postgresql\.org/, "postgresql"], [/ubuntu\.com/, "ubuntu"], [/archlinux/, "archlinux"],
  [/sre\.google|google\.github\.io/, "google"], [/learn\.microsoft/, "microsoft"], [/mozilla\.org/, "mozilla"], [/virustotal\.com/, "virustotal"],
  [/gcc\.gnu/, "gcc"], [/gnu\.org\/software\/bash/, "bash"], [/llvm\.org/, "llvm"], [/modelcontextprotocol/, "modelcontextprotocol"], [/claude\.com/, "claude"],
  [/anthropic\.com/, "anthropic"], [/rust-lang/, "rust"], [/godbolt\.org/, "compilerexplorer"], [/roadmap\.sh/, "roadmapdotsh"], [/man7\.org|kernel\.org/, "linux"],
  [/github\.com/, "github"],
];
export const logoAdresse = (url: string) => parAdresse.find(([r]) => r.test(url))?.[1];
