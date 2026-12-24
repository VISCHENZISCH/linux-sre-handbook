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
