On trouve partout des listes de réglages `sysctl` à copier. La plupart datent, et certaines ralentissent la machine. Mesure, change une chose, mesure encore.

## « Too many open files »

C'est rarement la limite globale. C'est celle du processus.

```bash
grep "open files" /proc/<pid>/limits
ls /proc/<pid>/fd | wc -l
```

La première commande affiche deux nombres. La limite **souple** s'applique, souvent 1024. La limite **dure** est le plafond que le programme peut demander lui-même.

Pour un service systemd, `/etc/security/limits.conf` n'a pas d'effet. Il faut l'écrire dans l'unité :

```ini webapp.service
[Service]
LimitNOFILE=65536
```

Et si le nombre monte sans jamais redescendre, aucun réglage ne t'aidera : l'application oublie de fermer ses fichiers.

## Swappiness

La valeur va de 0 à 200, et vaut 60 par défaut. Elle indique au noyau le coût du swap par rapport à celui du cache de fichiers. À 100, il les traite à égalité.

Une valeur basse fait garder les données des programmes en mémoire et sacrifier plutôt le cache. Ça n'interdit pas le swap.

Avant d'y toucher, regarde si la machine échange vraiment :

```bash
vmstat 1 5          # colonnes si et so : ce qui entre et sort du swap
swapon --show
```

Du swap **occupé** n'est pas un problème. Des colonnes `si` et `so` qui bougent sans arrêt en sont un : il manque de la mémoire.

## Une panne, pas à pas

À midi, une partie des clients attend plusieurs secondes avant de se connecter. Le CPU est calme, et les journaux de l'application sont vides.

```bash
ss -ltn 'sport = :8000'
nstat -az TcpExtListenOverflows
```

```text
State   Recv-Q  Send-Q  Local Address:Port
LISTEN  129     128     0.0.0.0:8000

TcpExtListenOverflows   5312
```

Pour un port en écoute, `Recv-Q` compte les connexions prêtes que l'application n'a pas encore acceptées. `Send-Q` donne la taille maximale de cette file. Elle est pleine, et le compteur de débordements grimpe : le noyau écarte les nouvelles connexions.

Le réflexe serait d'augmenter `net.core.somaxconn`. Il vaut déjà 4096 depuis Linux 5.4. La limite de 128 vient donc de l'**application**, qui la choisit en appelant `listen()`. Chaque serveur a son réglage, par exemple `backlog` dans la directive `listen` de Nginx.

Une file plus longue absorbe un pic. Si elle reste pleine toute la journée, l'application est trop lente, et tu n'as fait que rallonger l'attente.

## Les erreurs fréquentes

- **Changer cinq réglages d'un coup.** Si ça va mieux, tu ne sauras pas lequel garder.
- **Copier une liste de 2014.** `tcp_tw_recycle`, souvent conseillé, cassait des connexions derrière un NAT. Il a disparu avec Linux 4.12.
- **Oublier de rendre le réglage permanent.** `sysctl -w` disparaît au redémarrage.
- **Régler l'hôte depuis un conteneur.** Certains réglages réseau sont propres au conteneur, `vm.swappiness` concerne toute la machine.

## Appliquer proprement

```ini /etc/sysctl.d/90-app.conf
# 24/12 : p99 de 800 ms à 120 ms sur la base de données
vm.swappiness = 10
```

```bash
sysctl vm.swappiness          # noter la valeur d'avant
sudo sysctl --system
sysctl vm.swappiness
```

Un fichier dédié dans `sysctl.d` se retrouve et se supprime facilement. Le commentaire donne la raison et la mesure. Sans lui, personne n'osera jamais retirer la ligne.

## Exercice

Ton application affiche « Too many open files ». Tu relèves ces valeurs à dix minutes d'intervalle, avec un trafic stable. Que fais-tu ?

```text
10:00   limite 1024   ouverts  310
10:10   limite 1024   ouverts  655
10:20   limite 1024   ouverts 1001
```

<details>
<summary>Voir la correction</summary>

Le trafic est stable, mais le nombre monte d'environ 345 toutes les dix minutes. C'est une **fuite**. Passer la limite à 65536 repousserait la panne d'une trentaine d'heures, sans la régler.

Cherche ce qui reste ouvert :

```bash
sudo ls -l /proc/<pid>/fd | awk '{print $NF}' | sort | uniq -c | sort -rn | head
ss -tnp state close-wait
```

Beaucoup de connexions en `CLOSE-WAIT` accusent l'application : l'autre côté a raccroché, et elle n'a pas fermé la sienne. La correction est dans le code. Redémarrer le service te fait gagner du temps, à condition de le noter.

</details>
