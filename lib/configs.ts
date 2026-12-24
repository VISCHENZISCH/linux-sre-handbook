// Fichiers montrés sur l'accueil. Le contenu vient des fiches : on ne le recopie pas ici.
import type { Logo } from "./logos";

export const configs: { nom: string; logo: Logo; fiche: string; titre: string; note: string }[] = [
  { nom: "Dockerfile", logo: "docker", fiche: "devops/docker", titre: "Docker", note: "Une étape construit, l'autre exécute. L'image finale n'embarque pas les outils de compilation." },
  { nom: "deployment.yaml", logo: "kubernetes", fiche: "devops/kubernetes", titre: "Kubernetes", note: "Trois copies de l'application. Kubernetes remplace celles qui tombent." },
  { nom: "/etc/systemd/system/webapp.service", logo: "linux", fiche: "devops/systemd-et-paquets", titre: "Systemd et paquets", note: "Le service démarre après le réseau et repart seul après un plantage." },
  { nom: "backend.tf", logo: "terraform", fiche: "devops/terraform-et-ansible", titre: "Terraform et Ansible", note: "L'état est chiffré et verrouillé : deux personnes ne peuvent pas appliquer en même temps." },
  { nom: "playbook.yml", logo: "ansible", fiche: "devops/terraform-et-ansible", titre: "Terraform et Ansible", note: "Tu décris l'état voulu. Relancer le playbook ne change rien si tout est déjà en place." },
  { nom: "network-policy.yaml", logo: "kubernetes", fiche: "devsecops/securiser-un-conteneur", titre: "Sécuriser un conteneur", note: "Tout est fermé par défaut. Tu ouvres ensuite les flux nécessaires, un par un." },
  { nom: "office-powershell.yml", logo: "powershell", fiche: "soc/siem-et-sigma", titre: "SIEM et Sigma", note: "Une règle de détection : Word ou Excel qui lance PowerShell mérite une alerte." },
];
