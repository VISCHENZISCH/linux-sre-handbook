Tu décris l'état voulu, Kubernetes travaille en permanence pour s'en rapprocher. Garde cette idée en tête et le reste devient plus logique.

## Un pod ne va pas bien

```bash
kubectl get pods -n prod
kubectl describe pod <pod> -n prod      # lis la section Events, tout en bas
kubectl logs <pod> -n prod --previous   # le conteneur qui a planté
kubectl get events -n prod --sort-by=.lastTimestamp
```

| Statut | Traduction |
|---|---|
| `Pending` | Aucun nœud ne convient : ressources, taint ou volume |
| `ImagePullBackOff` | Image introuvable ou accès refusé |
| `CrashLoopBackOff` | Il démarre, meurt, et Kubernetes espace les essais |
| `OOMKilled` | Limite mémoire dépassée |
| `Running` mais `0/1` | La readiness probe échoue |

## Un Deployment raisonnable

```yaml deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: registry.exemple.com/web:1.4.0
          ports:
            - containerPort: 8080
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /ready, port: 8080 }
          livenessProbe:
            httpGet: { path: /healthz, port: 8080 }
            initialDelaySeconds: 15
```

- Les **requests** servent à choisir le nœud. Les **limits** s'appliquent pendant l'exécution.
- Dépasser la limite mémoire fait tuer le conteneur. Dépasser la limite CPU le ralentit seulement, d'où le choix fréquent de ne pas en mettre.
- `/healthz` ne doit pas tester la base de données. Sinon, une base en panne fait redémarrer tous les pods.

## Le trafic n'arrive pas

```bash
kubectl get endpointslices -l kubernetes.io/service-name=web
```

Si la liste est vide, les labels du Service ne correspondent à aucun pod prêt. C'est la cause la plus fréquente.

## Une panne, pas à pas

Depuis le déploiement de 10 h, un pod redémarre en boucle.

```bash
kubectl describe pod web-7c9d-x2k4 -n prod
```

```text
State:          Waiting
  Reason:       CrashLoopBackOff
Last State:     Terminated
  Reason:       OOMKilled
  Exit Code:    137
Limits:
  memory:  256Mi
Restart Count:  7
```

`CrashLoopBackOff` n'est pas la cause : il dit seulement que Kubernetes attend avant de réessayer. La cause est dans `Last State`. Le conteneur a dépassé 256 Mio et le noyau l'a tué. Ses journaux s'arrêtent net, sans erreur, et c'est normal : il n'a pas eu le temps d'écrire.

Le déploiement est récent, alors reviens d'abord en arrière :

```bash
kubectl rollout undo deployment/web -n prod
kubectl rollout status deployment/web -n prod
```

Cherche ensuite au calme. `kubectl top pod` montre la consommation, si `metrics-server` est installé. Elle monte puis se stabilise ? La limite est trop basse. Elle monte sans fin ? C'est une fuite, et une limite plus haute ne fera que retarder la panne.

## Les erreurs fréquentes

- **Une `livenessProbe` trop pressée.** L'application met 40 secondes à démarrer, la sonde la tue à 30, et ça recommence. Ajoute une `startupProbe`.
- **Oublier les `requests`.** Le nœud accepte trop de pods, et les tiens partent parmi les premiers quand la mémoire manque.
- **Croire qu'un Secret est chiffré.** Il est encodé en base64, et n'importe qui sait le décoder. Limite qui peut le lire avec RBAC.
- **Corriger avec `kubectl edit`.** Le prochain déploiement écrasera ta correction. Change le fichier dans Git.

## Exercice

Les trois pods `web` du Deployment plus haut sont prêts, mais le Service ne répond pas. Trouve les **deux** erreurs.

```yaml service.yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: webapp
  ports:
    - port: 80
      targetPort: 80
```

<details>
<summary>Voir la correction</summary>

**Le sélecteur.** Les pods portent `app: web`, le Service cherche `app: webapp`. Aucun pod ne correspond, et la liste des EndpointSlices est vide.

**Le port.** `targetPort` doit être celui où l'application écoute, ici `8080`. Si tu ne corriges que le sélecteur, la liste se remplit, mais la connexion est refusée.

```yaml service.yaml
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
```

Pour savoir lequel des deux est en cause, contourne le Service et parle au pod :

```bash
kubectl port-forward deploy/web 8080:8080 -n prod
curl http://127.0.0.1:8080/ready
```

Le pod répond ? L'application va bien, cherche du côté du Service.

</details>

## En as-tu vraiment besoin ?

Pour une ou deux applications sur un serveur, Docker Compose suffit. Kubernetes se justifie avec plusieurs machines, plusieurs équipes et des déploiements fréquents. Il demande aussi quelqu'un pour s'en occuper.
