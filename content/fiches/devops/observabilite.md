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
