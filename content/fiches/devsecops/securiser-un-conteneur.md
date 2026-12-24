« C'est dans un conteneur, donc c'est isolé. » Pas vraiment. Voici ce qu'un conteneur protège, et ce qu'il laisse passer.

## Un conteneur n'est pas une machine virtuelle

Un conteneur est un processus Linux isolé par des **namespaces** (ce qu'il voit) et limité par des **cgroups** (ce qu'il consomme). Il partage le noyau de l'hôte. Une faille du noyau, ou une option trop permissive, suffit à en sortir.

## La liste de contrôle

- Partir d'une image minimale : `distroless`, `alpine` ou `slim`.
- Tourner avec un utilisateur non-root.
- Rendre le système de fichiers non modifiable.
- Retirer toutes les capabilities, puis rajouter celles qui manquent.
- Ne jamais monter `/var/run/docker.sock` dans un conteneur.
- Fixer l'image par son empreinte, pas par `latest`.

```bash
docker run -d \
  --user 10001:10001 \
  --read-only --tmpfs /tmp \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --memory 256m --pids-limit 100 \
  mon-app@sha256:<empreinte>
```

> **Pourquoi le socket Docker est dangereux.** Y accéder permet de lancer un conteneur privilégié qui monte le disque de l'hôte. C'est l'équivalent d'un accès root sur la machine.

## Dans Kubernetes

```yaml deployment.yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  readOnlyRootFilesystem: true
  allowPrivilegeEscalation: false
  capabilities:
    drop: ["ALL"]
  seccompProfile:
    type: RuntimeDefault
```

Pour l'imposer à tout un namespace, utilise les Pod Security Standards :

```bash
kubectl label namespace prod \
  pod-security.kubernetes.io/enforce=restricted
```

## Fermer le réseau par défaut

Sans NetworkPolicy, tous les pods peuvent se parler. Commence par tout refuser, puis ouvre flux par flux. Ton CNI doit prendre en charge les NetworkPolicies, sinon la règle est ignorée sans message.

```yaml network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: prod
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
```

Cette règle coupe aussi le DNS : autorise ensuite la sortie vers `kube-dns` sur le port 53.
