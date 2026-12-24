La supervision te dit que ça va mal. L'observabilité t'aide à trouver pourquoi, même quand la panne est nouvelle.

## Trois signaux, trois questions

| Signal | Question | Outil courant |
|---|---|---|
| Métriques | Est-ce que ça va mal, et depuis quand ? | Prometheus |
| Traces | Où, dans la chaîne d'appels ? | Tempo, Jaeger |
| Logs | Que s'est-il passé exactement ? | Loki, Elasticsearch |

On va en général du haut vers le bas. Mets le même identifiant de trace dans les logs, sinon tu ne pourras pas passer de l'un à l'autre.

OpenTelemetry fournit un format commun pour produire ces données, sans dépendre d'un éditeur.

## Quelques requêtes PromQL

```text
# Requêtes par seconde
sum(rate(http_requests_total[5m]))

# Part d'erreurs
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))

# 99e centile de latence
histogram_quantile(0.99,
  sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

Regarde les centiles, pas la moyenne. Une moyenne de 200 ms peut cacher un client sur cent qui attend dix secondes.

## Le piège de la cardinalité

Chaque combinaison de labels crée une série. Un label `user_id` avec un million d'utilisateurs, c'est un million de séries, et Prometheus qui tombe. Les identifiants vont dans les logs ou les traces.

## Un bon tableau de bord

Il tient sur un écran et répond à « est-ce que les utilisateurs souffrent ? ». Commence par la latence, le trafic, les erreurs et la saturation. Le reste va sur une deuxième page.

## Une panne, pas à pas

À 14 h 05, une alerte : le 99e centile de la page de paiement est passé de 300 ms à 8 secondes.

**Les métriques disent où regarder.** Découpe la même requête par route :

```text
histogram_quantile(0.99,
  sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))
```

Seule `/paiement` est lente. Le trafic n'a pas bougé : ce n'est pas un pic de visites.

**Une trace dit quelle étape attend.** Ouvre une requête lente :

```text
POST /paiement                 8,1 s
├─ vérifier le panier          0,02 s
├─ obtenir une connexion SQL   7,6 s
└─ enregistrer la commande     0,03 s
```

La base répond vite. C'est l'attente d'une connexion qui prend tout le temps.

**Les logs disent pourquoi.** Cherche l'identifiant de cette trace :

```text
trace_id=4bf92f35 pool épuisé (10/10), attente. Détenteur : export-comptable
```

Un export lancé à 14 h garde toutes les connexions. Tu l'arrêtes et la page repart. Ensuite, donne-lui son propre pool, et ajoute au tableau de bord le nombre de connexions utilisées.

## Les erreurs fréquentes

- **Faire la moyenne de centiles.** La moyenne des p99 de trois serveurs ne veut rien dire. Additionne les `_bucket` d'abord, calcule le centile ensuite.
- **Appliquer `rate` après `sum`.** Quand un serveur redémarre, son compteur repart à zéro et la somme devient fausse. Toujours `sum(rate(…))`.
- **Choisir une fenêtre trop courte.** `rate` a besoin d'au moins deux mesures. Avec une collecte par minute, `[1m]` renvoie souvent du vide. Compte quatre fois l'intervalle.
- **Oublier l'alerte sur le silence.** Un service mort n'envoie plus de métriques, donc plus d'erreurs. Surveille aussi `up == 0` et `absent(…)`.

## Exercice

Un histogramme classique a 12 *buckets*, `+Inf` compris. Tu as 3 serveurs, 20 routes, 5 méthodes et 8 codes de réponse. Combien de séries au maximum ? Et si quelqu'un ajoute un label `client` avec 500 valeurs ?

<details>
<summary>Voir la correction</summary>

Un histogramme classique crée une série par *bucket*, plus `_sum` et `_count` : 14 séries par combinaison.

```text
14 × 3 × 20 × 5 × 8       = 33 600 séries
33 600 × 500 clients      = 16 800 000 séries
```

La première valeur passe sans problème. La seconde peut mettre Prometheus à genoux, pour un seul label. C'est un maximum, car toutes les combinaisons n'existent pas, mais l'ordre de grandeur suffit pour dire non.

Mets le client dans les logs et les traces. Si tu dois le suivre en métrique, garde un simple compteur, sans la route ni la méthode.

</details>
