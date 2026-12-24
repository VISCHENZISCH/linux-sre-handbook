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
