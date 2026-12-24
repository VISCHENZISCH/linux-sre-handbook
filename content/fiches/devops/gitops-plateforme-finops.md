Trois mots qu'on entend beaucoup en réunion. Voici ce qu'ils changent dans ton travail.

## GitOps

L'état voulu de l'infrastructure est dans Git, et un agent s'assure que la réalité lui ressemble. OpenGitOps le résume en quatre principes : déclaratif, versionné et immuable, récupéré automatiquement, réconcilié en continu.

```text
commit → revue → fusion → Argo CD ou Flux voit l'écart → le cluster change
```

En pratique, tu ne lances plus `kubectl apply` en production. Pour revenir en arrière, tu fais `git revert`. Et si quelqu'un modifie le cluster à la main, l'écart se voit.

Où vont les secrets ? Pas en clair dans Git. Regarde SOPS ou External Secrets.

## Platform engineering

Une équipe construit un produit interne pour les autres développeurs : créer un service, une base ou un environnement sans ouvrir de ticket.

Le chemin tout tracé s'appelle un *golden path*. Il doit être le plus facile, pas obligatoire. Si les équipes le contournent, écoute pourquoi.

## FinOps

Le cloud facture ce que tu oublies d'éteindre. Commence par ce qui ne demande aucun débat :

1. Disques, adresses IP et snapshots que plus rien n'utilise.
2. Environnements de test allumés la nuit et le week-end.
3. Machines à 5 % de CPU depuis des mois.

Ensuite seulement, les engagements sur un ou trois ans et les instances *spot*, moins chères mais reprises avec un court préavis.

Mets une étiquette `equipe` sur chaque ressource. Sans elle, personne ne saura à qui appartient la facture.
