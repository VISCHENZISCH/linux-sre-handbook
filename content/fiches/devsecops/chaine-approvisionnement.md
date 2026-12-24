Tu relis le code de ton équipe. Mais qui relit les huit cents paquets installés avec ?

## Le problème

Ton application contient quelques milliers de lignes à toi et des centaines de milliers écrites par d'autres. Une attaque de *supply chain* vise ces autres : une dépendance, une action CI, un registre, un compte de mainteneur.

| Cas réel | Ce qui s'est passé |
|---|---|
| SolarWinds (2020) | Porte dérobée injectée pendant le build |
| Log4Shell (2021) | Faille critique dans une dépendance présente partout |
| xz-utils (2024) | Un contributeur gagne la confiance du projet, puis ajoute une porte dérobée |
| tj-actions (2025) | Les tags d'une action GitHub sont déplacés vers du code qui affiche les secrets |

## Fixer ce que tu utilises

Un tag peut être déplacé. Une empreinte, non.

```yaml .github/workflows/ci.yml
# Fragile : le tag peut pointer demain vers un autre code
- uses: actions/checkout@v5

# Solide : le contenu est figé
- uses: actions/checkout@<sha-complet-du-commit> # v5
```

Côté dépendances, versionne le fichier de verrouillage et installe avec `npm ci`, pas `npm install`. Attendre quelques jours avant d'adopter une version toute neuve évite beaucoup de paquets piégés, souvent retirés rapidement.

## SBOM, signature, provenance

- **SBOM** : la liste des ingrédients de ton logiciel. Le jour d'un nouveau Log4Shell, tu sais en quelques secondes si tu es touché.
- **Signature** : prouve qui a publié l'artefact et qu'il n'a pas été modifié.
- **Provenance** : prouve quel code et quel pipeline l'ont produit. SLSA définit les niveaux d'exigence.

```bash
# Générer la liste des composants
syft mon-image:1.4.0 -o cyclonedx-json > sbom.json

# Chercher les CVE à partir de cette liste
grype sbom:sbom.json

# Signer l'image sans gérer de clé (identité OIDC)
cosign sign registre.exemple.com/mon-image@sha256:<empreinte>
```

## Typosquatting et dependency confusion

- **Typosquatting** : l'attaquant publie `reqeusts` en espérant une faute de frappe.
- **Dependency confusion** : il publie sur le registre public un paquet qui porte le nom de ton paquet interne, avec une version plus élevée. Réserve ton scope (`@entreprise/`) et associe-le à ton registre privé.
- **Slopsquatting** : il publie un paquet au nom inventé par une IA. Vérifie qu'un paquet suggéré existe, et depuis quand.

## Une alerte, pas à pas

9 h 10. Une annonce circule : la version `4.2.1` de `petit-paquet` était piégée. Elle a été en ligne trois heures hier. Es-tu touché ?

**1. L'avons-nous ?** Une dépendance peut en cacher une autre. Demande à npm qui l'amène :

```bash
npm ls petit-paquet --all
npm explain petit-paquet
```

**2. L'avons-nous eue ?** Elle a pu passer, puis être remplacée. Cherche dans l'historique du fichier de verrouillage :

```bash
git log --oneline -S 'petit-paquet-4.2.1.tgz' --all -- package-lock.json
```

**3. Où a-t-elle été installée ?** Liste les pipelines et les postes qui ont lancé une installation pendant ces trois heures.

**4. Que pouvait-elle voir ?** Un script `postinstall` s'exécute **dès l'installation**, sans attendre que ton code l'utilise. Tout secret présent dans l'environnement du pipeline est donc à changer : jeton npm, clés cloud, jeton GitHub.

Bloque ensuite la version, réinstalle depuis zéro et reconstruis les images produites pendant cette période. Avec un SBOM par image, les deux premières questions prennent une minute.

## Les erreurs fréquentes

- **Lancer `npm install` dans le pipeline.** Il peut changer les versions en route. `npm ci` suit le fichier de verrouillage à la lettre.
- **Laisser tourner tous les scripts d'installation.** `npm ci --ignore-scripts` les coupe. Autorise ensuite ceux dont tu as vraiment besoin.
- **Signer sans jamais vérifier.** Une signature que personne ne contrôle ne protège rien. Vérifie avec `cosign verify` avant de déployer, en précisant **qui** devait signer.
- **Fusionner les mises à jour sans délai.** Un robot qui accepte tout en dix minutes installe aussi les versions piégées.

## Exercice

Ce workflow teste les pull requests d'un dépôt public. Pourquoi est-il dangereux ?

```yaml .github/workflows/test.yml
on: pull_request_target
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<sha-complet-du-commit>
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm ci && npm test
        env:
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

<details>
<summary>Voir la correction</summary>

`pull_request_target` s'exécute avec les droits et les secrets **de ton dépôt**, même si la demande vient d'un inconnu. Or le workflow récupère le code de cet inconnu, puis l'exécute avec `npm ci` et `npm test`. N'importe qui peut donc lire `NPM_TOKEN` en ouvrant une pull request.

Chaque élément paraît normal pris seul. C'est leur réunion qui est dangereuse : un déclencheur privilégié, du code inconnu, et son exécution.

```yaml .github/workflows/test.yml
on: pull_request
permissions:
  contents: read
```

Avec `pull_request`, une demande venue d'un fork n'a pas accès aux secrets. Retire aussi `NPM_TOKEN` : des tests n'ont pas besoin de publier.

</details>
