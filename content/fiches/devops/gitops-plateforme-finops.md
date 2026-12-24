Trois mots qu'on entend beaucoup en réunion. Voici ce qu'ils changent dans ton travail.

## GitOps

L'état voulu de l'infrastructure est dans Git, et un agent s'assure que la réalité lui ressemble. OpenGitOps le résume en quatre principes : déclaratif, versionné et immuable, récupéré automatiquement, réconcilié en continu.

```text
commit → revue → fusion → Argo CD ou Flux voit l'écart → le cluster change
```

En pratique, tu ne lances plus `kubectl apply` en production. Pour revenir en arrière, tu fais `git revert`. Et si quelqu'un modifie le cluster à la main, l'écart se voit.

Où vont les secrets ? Pas en clair dans Git. Regarde SOPS ou External Secrets.

### Une panne, pas à pas

Chaque fois que le trafic monte, l'autoscaler ajoute des pods. Quelques instants plus tard, ils disparaissent, et le site ralentit.

```bash
kubectl get hpa web -n prod          # il demande 8 pods
kubectl get deploy web -n prod       # il n'y en a que 2
kubectl get events -n prod --sort-by=.lastTimestamp
```

```text
Scaled up replica set web-7c9 from 2 to 8
Scaled down replica set web-7c9 from 8 to 2
```

Deux chefs donnent des ordres contraires. L'autoscaler veut 8 pods, mais Git dit `replicas: 2`. Avec `selfHeal`, Argo CD corrige l'écart aussitôt.

Décide qui commande. Ici, c'est l'autoscaler. Dis à Argo CD d'ignorer ce champ, pour la comparaison **et** pour la synchronisation :

```yaml application.yaml
spec:
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers: [/spec/replicas]
  syncPolicy:
    syncOptions: [RespectIgnoreDifferences=true]
```

Sans la dernière ligne, l'écart n'est plus affiché, mais la prochaine synchronisation remet quand même 2 pods.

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

## Les erreurs fréquentes

- **Croire qu'effacer dans Git efface dans le cluster.** Dans Argo CD, `prune` est désactivé par défaut : la ressource reste, et continue de coûter.
- **Retirer un secret avec un nouveau commit.** Il reste dans l'historique. Change-le tout de suite, le nettoyage vient après.
- **Déployer `latest`.** Git ne change pas, donc l'agent ne voit rien. Écris une version ou une empreinte `sha256`.
- **Réparer à la main pendant l'incident.** L'agent annulera ta correction. Suspends la synchronisation, répare, reporte le changement dans Git, puis réactive-la.

## Exercice

Un environnement de test compte 10 machines à 0,10 € de l'heure, allumées en permanence. L'équipe travaille du lundi au vendredi, de 8 h à 20 h. Combien économises-tu par mois en les éteignant le reste du temps ? Que paieras-tu encore ?

<details>
<summary>Voir la correction</summary>

Un mois compte environ 730 heures. Allumées en permanence, les machines coûtent 10 × 0,10 × 730 = **730 €**.

La semaine utile fait 5 × 12 = 60 heures sur 168, soit 36 %. Il reste donc environ 261 €, et tu économises **près de 470 € par mois**.

Une machine éteinte ne facture plus de calcul, mais ses **disques** continuent de coûter, comme souvent les adresses IP réservées. Si l'environnement est décrit avec Terraform, le détruire le soir et le recréer le matin supprime aussi ces frais.

Prévois un moyen simple de le rallumer. Sinon, la première personne qui travaille un samedi fera retirer la règle.

</details>
