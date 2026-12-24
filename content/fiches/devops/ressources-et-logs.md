« C'est lent. » Voilà souvent tout ce qu'on te dira. Commence par les quatre ressources qui peuvent manquer, puis va lire ce que le système a écrit.

## CPU, mémoire, disque

```bash
uptime               # la charge sur 1, 5 et 15 minutes
free -h              # regarde « available », pas « free »
df -h ; df -i        # espace, puis inodes
sudo iotop -o        # qui écrit sur le disque en ce moment
```

**`free` presque à zéro n'est pas une panne.** Linux utilise la mémoire libre comme cache et la rend dès qu'on en a besoin. La colonne utile est `available`.

**La charge monte, le CPU dort ?** Sous Linux, la charge compte aussi les tâches bloquées en attente non interruptible, souvent sur le disque.

## Un processus a disparu

Le noyau l'a peut-être tué faute de mémoire :

```bash
journalctl -k | grep -iE "out of memory|oom"
```

## Lire les journaux sans s'y noyer

```bash
journalctl -u webapp -f                     # suivre un service
journalctl -p err --since "1 hour ago"      # seulement les erreurs
journalctl -u webapp --since "14:00" --until "14:10"
journalctl -b -1                            # avant le dernier redémarrage
```

Cherche la **première** erreur, pas la dernière. Les suivantes sont souvent des conséquences.
