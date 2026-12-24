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

## Un blocage, pas à pas

Vendredi, 16 h. Le pipeline refuse ta livraison : une CVE critique dans l'image de base. Ton code n'a pas changé.

C'est normal : la faille vient d'être **publiée**. L'image était déjà vulnérable hier, personne ne le savait.

**1. Regarde ce qui est touché.** Trivy donne le paquet, la version installée et la version corrigée :

```bash
trivy image --severity CRITICAL --ignore-unfixed boutique:1.4
```

**2. Essaie la solution simple.** Reconstruire avec une image de base à jour suffit souvent :

```bash
docker build --pull --no-cache -t boutique:1.5 .
```

**3. Pas de correctif, ou une mise à jour risquée ?** Pose les cinq questions plus haut. Si le code vulnérable n'est pas atteignable, accepte le risque par écrit, avec une **date de fin** :

```yaml .trivyignore.yaml
vulnerabilities:
  - id: CVE-2026-12345
    statement: "Fonction jamais appelée. Vu avec Awa, ticket SEC-88"
    expired_at: 2026-04-15
```

```bash
trivy image --ignorefile .trivyignore.yaml --severity CRITICAL --exit-code 1 boutique:1.4
```

Passé cette date, l'alerte revient toute seule. Une exception sans date devient définitive.

## Les erreurs fréquentes

- **Scanner seulement les pull requests.** Une image livrée il y a trois mois accumule les failles sans bruit. Scanne aussi chaque nuit ce qui tourne en production.
- **Oublier ce que `--ignore-unfixed` cache.** Une faille sans correctif reste une faille. Regarde-les une fois par semaine, sans bloquer.
- **Donner tous les secrets à tous les travaux.** Un scanner n'a pas besoin de la clé de déploiement. Un outil compromis volera tout ce qu'il voit.
- **Envoyer un rapport de 400 lignes.** Commente la pull request avec le problème, le fichier et la correction.

## Exercice

Tu as du temps pour une seule correction aujourd'hui, deux cette semaine. Dans quel ordre ?

| CVE | CVSS | Contexte |
|---|---|---|
| A | 9,8 | Bibliothèque utilisée seulement par les tests |
| B | 6,5 | Présente dans le catalogue KEV, sur le proxy exposé à Internet |
| C | 8,1 | API interne, code atteignable, EPSS faible |

<details>
<summary>Voir la correction</summary>

**B, puis C, puis A.**

- **B** a la note la plus basse, mais des attaquants s'en servent déjà, et elle est sur ta porte d'entrée. C'est pour aujourd'hui.
- **C** est réelle et atteignable, mais demande déjà un accès au réseau interne, et l'exploitation est peu probable. C'est pour cette semaine.
- **A** a la note la plus haute et le plus petit risque : ce code n'est pas en production. Elle partira avec la prochaine mise à jour. Vérifie tout de même que ton pipeline de tests ne traite pas de données venues d'inconnus.

La note CVSS seule aurait donné l'ordre inverse.

</details>
