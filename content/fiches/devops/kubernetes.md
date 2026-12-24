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

## En as-tu vraiment besoin ?

Pour une ou deux applications sur un serveur, Docker Compose suffit. Kubernetes se justifie avec plusieurs machines, plusieurs équipes et des déploiements fréquents. Il demande aussi quelqu'un pour s'en occuper.
