Tu viens de te connecter à une machine que personne n'a documentée. Voici comment la comprendre en quelques commandes, sans rien modifier.

## Le premier coup d'œil

```bash
hostnamectl                  # système, noyau, machine virtuelle ou non
uptime                       # depuis quand elle tourne
df -h ; free -h              # la place qui reste
last -n 10                   # qui s'est connecté récemment
```

Un `uptime` de 900 jours veut dire que le noyau n'a pas été mis à jour depuis 900 jours, sauf correctif à chaud. Et que personne ne sait si la machine redémarre correctement.

## Qui écoute, et où

```bash
sudo ss -tlpn        # ports TCP en écoute, avec le programme
ps auxf              # processus en arbre
systemctl --failed   # services en échec
```

Un résultat simplifié :

```text
0.0.0.0:22       sshd
127.0.0.1:5432   postgres
0.0.0.0:8000     haproxy
```

Lis la colonne d'adresse avant celle du programme. `0.0.0.0` accepte tout le réseau, `127.0.0.1` seulement la machine elle-même. Ici, HAProxy est la porte d'entrée et PostgreSQL reste privé.

`netstat` donne la même chose, mais `ss` l'a remplacé.

## Remonter la chaîne

Suis le trajet d'une requête, maillon par maillon :

```text
client → HAProxy :8000 → application :9000 → PostgreSQL :5432
```

```bash
systemctl status webapp
systemctl cat webapp        # la vraie configuration du service
docker ps                   # si des conteneurs tournent
sudo ls -l /proc/<pid>/cwd  # le dossier d'où il a été lancé
```

N'oublie pas ce qui ne tourne pas en ce moment, mais tournera cette nuit :

```bash
systemctl list-timers --all
sudo ls /etc/cron.d /var/spool/cron/crontabs
```

## Une panne, pas à pas

La machine a redémarré dans la nuit. Ce matin, HAProxy répond 503, et rien n'écoute sur le port 9000. Aucun service n'est en échec.

`systemctl --failed` est vide, et c'est l'indice : systemd ne connaît pas cette application. Quelqu'un l'avait lancée à la main. Une fois relancée, on le vérifie avec son PID :

```bash
systemctl status <pid>      # à quoi appartient ce processus ?
```

```text
● session-42.scope - Session 42 of User paul
```

Une `session-…scope` désigne la connexion de quelqu'un. Un vrai service afficherait `webapp.service`. L'application vivait dans le terminal de Paul depuis des mois, et le redémarrage l'a emportée.

Pour remettre en route, l'historique de Paul donne la commande. Pour que ça ne recommence pas, il faut écrire un [service systemd](/devops/systemd-et-paquets), puis redémarrer la machine un jour calme pour le prouver.

## Les erreurs fréquentes

- **Redémarrer pour voir.** Tu perds les processus lancés à la main et l'état qui expliquait la panne.
- **Lancer `ss` sans `sudo`.** Les programmes des autres utilisateurs n'ont pas de nom, et tu crois qu'ils n'existent pas.
- **Croire le nom de la machine.** `web-prod-2` héberge peut-être la base de données depuis deux ans.
- **Lire la configuration sur le disque.** Elle a pu changer sans rechargement. Le processus tourne avec celle d'avant.

## Laisser une trace

Écris ce que tu as trouvé : rôle, propriétaire, dépendances. Vingt lignes dans le wiki suffisent, et la prochaine personne d'astreinte te remerciera. Ce sera peut-être toi.

## Exercice

Voici ce que tu trouves sur une machine inconnue. Quel est son rôle, et qu'est-ce qui t'inquiète ?

```text
0.0.0.0:22       sshd
0.0.0.0:443      nginx
127.0.0.1:3000   node
0.0.0.0:6379     redis-server
```

<details>
<summary>Voir la correction</summary>

C'est un serveur web. Nginx reçoit le trafic HTTPS, puis le transmet à une application Node.js qui n'écoute que la machine elle-même. Jusque-là, tout va bien.

Le problème est **Redis sur `0.0.0.0`**. Il accepte des connexions de tout le réseau, alors que seule l'application locale en a besoin. Sans mot de passe, n'importe qui peut lire ou effacer ses données.

Avant de changer quoi que ce soit, vérifie qui s'en sert :

```bash
sudo ss -tnp 'sport = :6379'     # les clients connectés en ce moment
sudo ufw status                  # un pare-feu le protège-t-il déjà ?
```

Si tous les clients sont en `127.0.0.1`, écris `bind 127.0.0.1 ::1` dans la configuration, puis redémarre Redis.

</details>
