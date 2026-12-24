L'alerte sonne, on te demande déjà quand ça repartira. La méthode évite de lancer des commandes au hasard.

## Les soixante premières secondes

Brendan Gregg a publié cette liste quand il était chez Netflix. Lance les commandes dans l'ordre.

| Commande | Ce que tu cherches |
|---|---|
| `uptime` | La charge monte-t-elle ou redescend-elle ? |
| `dmesg -T \| tail` | OOM killer, erreurs disque |
| `vmstat 1` | `r` plus grand que le nombre de cœurs ; `si`/`so` différents de zéro |
| `mpstat -P ALL 1` | Un seul cœur à 100 % |
| `pidstat 1` | Le processus responsable |
| `iostat -xz 1` | `await` élevé : le disque fait attendre |
| `free -m` | Mémoire vraiment disponible |
| `sar -n DEV 1` | Débit réseau |
| `sar -n TCP,ETCP 1` | Retransmissions |
| `top` | Vue d'ensemble pour confirmer |

Méfie-toi de `%util` sur un SSD ou un volume RAID : ils traitent plusieurs requêtes en parallèle, donc 100 % ne veut pas forcément dire saturé.

## Deux méthodes pour ne rien oublier

**USE**, pour le matériel. Pour chaque ressource : utilisation, saturation, erreurs.

**RED**, pour un service : nombre de requêtes, erreurs, durée.

Google ajoute la saturation et parle des quatre signaux d'or : latence, trafic, erreurs, saturation.

## Descendre plus bas

```bash
sudo strace -f -p <pid> -e trace=network   # que fait-il sur le réseau ?
sudo lsof -p <pid>                         # quels fichiers, quelles sockets ?
sudo tcpdump -ni any port 5432 -w dump.pcap
sudo perf top                              # où passe le temps CPU
```

`strace` ralentit fortement le programme observé. En production, quelques secondes suffisent.

## Avant de chercher la cause

Demande-toi **ce qui a changé**. Un déploiement, une configuration, un certificat, un pic de trafic. Si un déploiement vient d'avoir lieu, reviens en arrière d'abord. Tu comprendras ensuite, au calme.

## Une panne, pas à pas

« Le site rame depuis dix minutes. » Aucun déploiement aujourd'hui. Tu déroules la liste.

```bash
vmstat 1 5
```

```text
 r  b   swpd    free   si   so     bi     bo  us sy id wa
 1  9      0  812344    0    0  98304    120   6  4 12 78
 0 11      0  809120    0    0 101376     88   5  4 10 81
```

`r` est bas : le CPU n'est pas demandé. `b` compte les tâches bloquées, et `wa` le temps passé à attendre le disque. Pas de swap. C'est donc le disque, et surtout des lectures (`bi`).

```bash
iostat -xz 1       # quel disque, et combien d'attente ?
sudo pidstat -d 1  # qui lit ?
```

```text
  PID   kB_rd/s   kB_wr/s  Command
 8841  97280.00      0.00  tar
  812   1204.00    310.00  postgres
```

Un `tar` lit tout le disque : la sauvegarde de nuit, lancée en pleine journée. Vérifie qui l'a démarrée, puis choisis. L'arrêter soulage tout de suite. La ralentir avec `sudo ionice -c 3 -p 8841` ne marche que si l'ordonnanceur du disque gère les priorités, comme BFQ.

Note l'heure et ce que tu as fait. Ces deux lignes vaudront de l'or pour le post-mortem.

## Les erreurs fréquentes

- **Redémarrer avant de regarder.** Tu effaces les preuves. Garde au moins les journaux et la sortie de `ps`, même si tu redémarres ensuite.
- **Changer deux choses à la fois.** Si ça repart, tu ne sauras pas pourquoi. Si ça empire non plus.
- **Croire la première ligne de `vmstat`.** Elle donne une moyenne depuis le démarrage. Lis à partir de la deuxième, comme pour `iostat`.
- **Prendre une coïncidence pour une cause.** Avant d'accuser, demande-toi ce que tu verrais si tu avais tort, et va vérifier.

## Exercice

Autre serveur, autre plainte. Quelle ressource manque, et que cherches-tu ensuite ?

```text
 r  b    swpd   free    si     so    bi     bo  us sy id wa
 2  6 3901440  61240  8412  12960  8600  13120  11 19  8 62
 1  8 3914240  58816  9120  11872  9344  12004  10 21  7 62
```

<details>
<summary>Voir la correction</summary>

La **mémoire**. Le disque semble en cause, avec 62 % d'attente, mais regarde `si` et `so` : le système échange sans arrêt des pages avec le swap. Presque tout le trafic du disque vient de là. Un disque plus rapide ne ferait que cacher le problème.

Cherche qui a grossi, et depuis quand :

```bash
ps -eo pid,rss,cmd --sort=-rss | head
sar -r -f /var/log/sysstat/sa$(date +%d)   # si sysstat garde l'historique
```

Une valeur élevée dans `swpd` ne suffit pas pour conclure : du swap occupé mais calme ne gêne personne. C'est le mouvement, `si` et `so`, qui fait mal.

</details>
