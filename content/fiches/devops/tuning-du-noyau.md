On trouve partout des listes de réglages `sysctl` à copier. La plupart datent, et certaines ralentissent la machine. Mesure, change une chose, mesure encore.

## « Too many open files »

C'est rarement la limite globale. C'est celle du processus.

```bash
grep "open files" /proc/<pid>/limits
ls /proc/<pid>/fd | wc -l
```

Pour un service systemd, `/etc/security/limits.conf` n'a pas d'effet. Il faut l'écrire dans l'unité :

```ini webapp.service
[Service]
LimitNOFILE=65536
```

Et si le nombre monte sans jamais redescendre, aucun réglage ne t'aidera : l'application oublie de fermer ses fichiers.

## Swappiness

La valeur va de 0 à 200, et vaut 60 par défaut. Elle indique au noyau le coût du swap par rapport à celui du cache de fichiers. À 100, il les traite à égalité.

Une valeur basse fait garder les données des programmes en mémoire et sacrifier plutôt le cache. Ça n'interdit pas le swap.

## Appliquer proprement

```bash
# /etc/sysctl.d/90-app.conf
vm.swappiness = 10
net.core.somaxconn = 4096
```

```bash
sudo sysctl --system
sysctl vm.swappiness
```

Un fichier dédié dans `sysctl.d` se retrouve et se supprime facilement. Ajoute un commentaire avec la raison et la mesure qui l'a justifié.
