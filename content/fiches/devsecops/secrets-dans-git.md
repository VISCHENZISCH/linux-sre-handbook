Ça arrive à tout le monde, même aux gens prudents. Ce qui compte, c'est l'ordre de tes gestes dans les minutes qui suivent.

## J'ai poussé un secret, je fais quoi ?

Applique ces étapes **dans cet ordre**. Considère le secret comme volé dès qu'il a quitté ta machine.

1. **Révoque** la clé chez le fournisseur. C'est la seule étape qui arrête le risque.
2. **Crée** une nouvelle clé et déploie-la.
3. **Vérifie les journaux** du fournisseur : la clé a-t-elle servi depuis la fuite ?
4. **Nettoie l'historique** si nécessaire. GitHub précise qu'une fois la clé révoquée, c'est souvent inutile.
5. **Bloque la récidive** avec un hook et un scan en CI.

> **À retenir.** Supprimer le fichier dans un nouveau commit ne supprime rien : le secret reste dans l'historique, les forks et les clones.

```bash
# Réécrire l'historique (prévenir l'équipe : tous les hash changent)
git filter-repo --path .env --invert-paths
git push --force --all
```

## Empêcher la fuite

```yaml .pre-commit-config.yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.24.2
    hooks:
      - id: gitleaks
```

Active aussi la *push protection* de GitHub : elle refuse le push avant que le secret soit publié.

## Où ranger les secrets

| Solution | Convient pour | Limite |
|---|---|---|
| Fichier `.env` ignoré par Git | Le poste de développement | Aucun audit, aucune rotation |
| Secrets du CI | Les pipelines | Lisibles par qui peut modifier le workflow |
| SOPS + age ou KMS | GitOps, secrets chiffrés dans Git | La rotation reste manuelle |
| Vault, AWS Secrets Manager | La production | Un service de plus à exploiter |
| OIDC (identité fédérée) | CI vers cloud | Demande une configuration côté cloud |

**OIDC est le meilleur choix pour le CI** : le pipeline échange un jeton signé contre des identifiants valables quelques minutes. Il n'y a plus de clé longue durée à voler.

```yaml .github/workflows/deploy.yml
permissions:
  id-token: write   # autorise la demande du jeton OIDC
  contents: read
```
