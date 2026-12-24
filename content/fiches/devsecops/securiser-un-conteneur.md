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

## Une panne, pas à pas

Tu viens d'ajouter ce `securityContext`, en oubliant `runAsUser`. Le pod ne démarre plus :

```bash
kubectl get pods -n prod
kubectl describe pod api-6d4f-k8s2p -n prod
```

```text
STATUS: CreateContainerConfigError
Error: container has runAsNonRoot and image has non-numeric user (node),
cannot verify user is non-root
```

Ton image tourne pourtant avec `USER node`, qui n'est pas root. Mais Kubernetes ne voit qu'un **nom**. Pour savoir à quel numéro il correspond, il faudrait ouvrir l'image. Dans le doute, il refuse.

Donne-lui un numéro, dans l'image de préférence :

```dockerfile Dockerfile
USER 1000:1000
```

Le pod démarre, puis s'arrête avec `Read-only file system`. C'est `readOnlyRootFilesystem` qui fait son travail. Le message contient le chemin que l'application voulait écrire. Donne-lui ce dossier, et seulement lui :

```yaml deployment.yaml
containers:
  - name: api
    volumeMounts:
      - { name: tmp, mountPath: /tmp }
volumes:
  - name: tmp
    emptyDir: {}
```

Résiste à l'envie de tout retirer « le temps que ça marche ». Ce temps-là dure des années.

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

## Les erreurs fréquentes

- **Lancer avec `--privileged` pour régler un problème de droits.** Tu retires presque toute l'isolation. Cherche la capability précise qui manque.
- **Poser l'étiquette `restricted` d'un coup.** Les pods en place continuent, mais les prochains seront refusés, peut-être en pleine nuit. Commence avec `warn` et `audit`.
- **Se contenter de scanner l'image.** Un scan voit les paquets vulnérables, pas un conteneur lancé en root avec le disque de l'hôte.
- **Monter `/` ou `/etc` de l'hôte.** Même en lecture seule, le conteneur peut y lire des clés et des empreintes de mots de passe.

## Exercice

Cette commande vient d'un tutoriel. Trouve quatre problèmes, puis écris une version correcte.

```bash
docker run -d --privileged \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -e DB_PASSWORD=hunter2 \
  -p 8080:8080 \
  mon-app:latest
```

<details>
<summary>Voir la correction</summary>

1. **`--privileged`** donne au conteneur presque tous les pouvoirs sur l'hôte.
2. **Le socket Docker** permet de lancer n'importe quoi en root sur la machine.
3. **Le mot de passe** reste dans l'historique du shell et s'affiche avec `docker inspect`.
4. **`latest`** peut changer demain, sans que tu saches ce qui tourne.

Le port est aussi ouvert sur toutes les interfaces. Si un proxy local est devant, `127.0.0.1` suffit.

```bash
docker run -d \
  --user 10001:10001 --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges \
  -v /etc/mon-app/db_password:/run/secrets/db_password:ro \
  -p 127.0.0.1:8080:8080 \
  mon-app@sha256:<empreinte>
```

L'application lit le mot de passe dans `/run/secrets/db_password`. Le fichier doit être lisible par l'utilisateur `10001`, et par personne d'autre.

</details>
