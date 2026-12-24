Ajouter dix scanners à un pipeline prend une journée. Faire en sorte que l'équipe lise leurs résultats prend beaucoup plus longtemps. Commence petit.

## Shift left, en clair

« Shift left » veut dire déplacer les contrôles de sécurité vers le début du projet. Une faille vue dans l'éditeur coûte quelques minutes. La même faille vue en production coûte un incident.

Le but n'est pas d'ajouter des portes partout. C'est de donner au développeur un retour **rapide**, **précis** et **corrigeable**.

## Quel outil à quelle étape

| Étape | Contrôle | Ce qu'il cherche | Outils |
|---|---|---|---|
| Avant le commit | Secrets | Clés et mots de passe dans le code | Gitleaks, TruffleHog |
| Pull request | SAST | Failles dans ton propre code | Semgrep, CodeQL |
| Pull request | SCA | CVE dans tes dépendances | Trivy, OSV-Scanner |
| Pull request | IaC | Terraform ou YAML mal configuré | Checkov, Trivy |
| Build | Image | CVE dans l'image de conteneur | Trivy, Grype |
| Staging | DAST | Failles visibles depuis l'extérieur | OWASP ZAP, Nuclei |
| Production | Runtime | Comportement anormal | Falco, Tetragon |

## Les commandes de base

```bash
# Secrets dans tout l'historique Git
gitleaks git . --redact

# Failles dans le code
semgrep scan --config auto --error

# Dépendances : le pipeline échoue seulement sur le grave et corrigeable
trivy fs . --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1

# Terraform, Kubernetes, Dockerfile
trivy config . --severity HIGH,CRITICAL --exit-code 1
```

> **Le piège classique.** Bloquer sur toutes les alertes dès le premier jour. L'équipe désactive l'outil en une semaine. Commence en mode rapport, nettoie l'existant, puis bloque uniquement les nouvelles failles graves.

## Trier une CVE

Un score CVSS mesure la gravité théorique, pas ton risque. Pose ces questions dans l'ordre :

1. **La CVE est-elle exploitée ?** Regarde le catalogue KEV de la CISA.
2. **Quelle est la probabilité d'exploitation ?** C'est le score EPSS.
3. **Le code vulnérable est-il atteignable** dans mon application ?
4. **Le service est-il exposé** à Internet ?
5. **Un correctif existe-t-il ?**

Une CVE « moyenne », exploitée et exposée, passe avant une « critique » inatteignable.
