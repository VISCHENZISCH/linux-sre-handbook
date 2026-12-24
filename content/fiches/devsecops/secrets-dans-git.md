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

## Une fuite, pas à pas

11 h 20. Une clé AWS est partie dans un dépôt public à 11 h 02. Des robots surveillent GitHub en continu : compte en minutes.

**1. Désactive-la.** Désactiver est réversible, supprimer ne l'est pas :

```bash
aws iam update-access-key --user-name ci-boutique \
  --access-key-id <id-de-la-cle> --status Inactive
```

**2. Regarde ce qu'elle a fait** depuis 11 h 02 :

```bash
aws cloudtrail lookup-events --region eu-west-3 \
  --lookup-attributes AttributeKey=AccessKeyId,AttributeValue=<id-de-la-cle> \
  --start-time 2026-03-02T11:00:00+01:00
```

```text
11:04  GetCallerIdentity   203.0.113.50
11:05  CreateUser          203.0.113.50
11:05  CreateAccessKey     203.0.113.50
```

Deux minutes ont suffi. Quelqu'un a vérifié la clé, puis créé **son propre compte**. Désactiver la tienne ne le met pas dehors.

**3. Ferme les autres portes.** Désactive cet utilisateur et ses clés. Cherche aussi les rôles, les machines et les fonctions créés depuis, dans **toutes** les régions : cette commande n'en lit qu'une à la fois.

**4. Pense aux jetons temporaires.** Ceux obtenus avec la clé restent valables jusqu'à leur expiration, même après sa désactivation. Révoque les sessions des rôles concernés.

Préviens la sécurité dès la première minute, sans attendre d'avoir tout compris.

## Les erreurs fréquentes

- **Nettoyer Git d'abord.** Pendant que tu réécris l'historique, la clé marche encore.
- **Penser qu'un dépôt privé suffit.** Il devient public un jour, un poste est volé, un stagiaire part avec son clone.
- **Passer un secret avec `ARG` ou `ENV` dans un Dockerfile.** Il reste lisible avec `docker history` ou `docker inspect`. Utilise `RUN --mount=type=secret`.
- **L'afficher dans les journaux du pipeline.** Un simple `set -x` ou `env` suffit. Le masquage automatique ne reconnaît pas toujours une valeur transformée.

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

## Exercice

Tu as ajouté `.env` à `.gitignore`. Pourtant, chaque fois que tu le modifies, Git le propose encore :

```bash
git status --short
```

```text
 M .env
```

Pourquoi ? Comment arrêter de le suivre sans le perdre ? Et le secret est-il alors en sécurité ?

<details>
<summary>Voir la correction</summary>

`.gitignore` ne concerne que les fichiers **pas encore suivis**. Celui-ci a été ajouté à un commit avant, donc Git continue de le suivre.

```bash
git rm --cached .env      # retire de Git, garde le fichier sur le disque
git commit -m "Ne plus suivre .env"
```

Le secret, lui, n'est pas en sécurité. N'importe qui peut relire l'ancien commit :

```bash
git log --oneline -- .env
git show 69ee30f:.env
```

```text
API_KEY=abc123
```

Si ce commit a été poussé, change la clé. C'est la seule réparation.

</details>
