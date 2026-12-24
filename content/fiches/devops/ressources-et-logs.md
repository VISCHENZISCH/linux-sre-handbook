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

## Une panne, pas à pas

L'application n'écrit plus rien : `No space left on device`. Un collègue vient pourtant de supprimer un journal de 40 Go.

```bash
df -h /var           # 100 % utilisé
sudo du -xsh /var    # 12 Go seulement, sur un disque de 50
```

`df` et `du` ne sont pas d'accord. `du` additionne les fichiers qui ont encore un nom. `df` compte les blocs réellement occupés. L'écart, ce sont souvent des fichiers **supprimés mais encore ouverts**.

```bash
sudo lsof +L1
```

```text
COMMAND  PID   USER  FD  TYPE  SIZE/OFF     NLINK  NAME
webapp   4121  web   3w  REG   42949672960  0      /var/log/webapp.log (deleted)
```

Sous Linux, supprimer un fichier retire son nom. L'espace n'est rendu que lorsque le dernier programme le ferme. Ici, `webapp` écrit toujours dans un fichier que personne ne voit.

Redémarre le service et l'espace revient. Si tu ne peux pas l'arrêter maintenant, vide le fichier par son descripteur, le `3` de la colonne `FD` :

```bash
sudo sh -c ': > /proc/4121/fd/3'
```

Pour que ça ne se reproduise pas, configure `logrotate`. Et la prochaine fois, vide un journal ouvert avec `truncate -s 0` au lieu de le supprimer.

## Les erreurs fréquentes

- **Oublier les inodes.** `df -h` montre de la place, mais rien ne s'écrit. `df -i` est à 100 % : des millions de petits fichiers ont tout pris, souvent des sessions ou des caches.
- **Lire la charge sans compter les cœurs.** Une charge de 8 est énorme sur 2 cœurs et banale sur 16. `nproc` te donne le nombre.
- **Lire `journalctl` sans `sudo`.** Sans les droits, tu ne vois que tes propres journaux, et tu conclus qu'il n'y a pas d'erreur.
- **Laisser le journal grossir.** `journalctl --disk-usage` donne sa taille, `sudo journalctl --vacuum-size=500M` la réduit. Règle `SystemMaxUse=` dans `journald.conf` pour ne plus y penser.

## Exercice

Un serveur de 4 cœurs a une charge de 12. Le CPU est inoccupé à 95 %, et il reste beaucoup de mémoire. Que se passe-t-il, et quelle commande le confirme ?

<details>
<summary>Voir la correction</summary>

Les processus n'attendent pas le CPU : ils sont bloqués en attente non interruptible, l'état `D`. La charge les compte aussi.

```bash
ps -eo state,pid,wchan:20,cmd | awk '$1 == "D"'
```

`wchan` montre où chacun attend dans le noyau. Un nom qui contient `nfs` désigne un partage réseau qui ne répond plus. Sinon, regarde le disque avec `iostat -xz 1`.

Inutile d'ajouter des cœurs. Et `kill -9` n'y fera souvent rien : la plupart du temps, un processus en état `D` ne traite le signal qu'à la fin de son attente.

</details>
