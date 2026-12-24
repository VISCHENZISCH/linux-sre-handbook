On te donne une adresse IP et un nom vague, du genre `srv-app-02`. Avant de toucher à quoi que ce soit, il faut savoir à quoi sert cette machine. Le port ouvert te met presque toujours sur la piste.

## Les rôles et leurs ports

| Rôle | Ports | Logiciels courants | Ce qui casse le plus souvent |
|---|---|---|---|
| Web | 80, 443 | Nginx, Apache, Caddy | Certificat expiré |
| Proxy, répartiteur | 80, 443 | HAProxy, Traefik, Envoy | Backend sorti du pool |
| Base de données | 5432, 3306 | PostgreSQL, MariaDB | Disque plein, trop de connexions |
| Cache | 6379 | Redis, Valkey | Mémoire pleine |
| DNS | 53 | BIND, Unbound | Une zone modifiée sans changer le numéro de série |
| Fichiers | 2049, 445 | NFS, Samba | Montage figé côté client |
| Mail | 25, 587, 993 | Postfix, Dovecot | Adresse IP sur liste noire |

Un port n'est qu'un indice. Rien n'empêche quelqu'un de faire tourner SSH sur le 443.

## Deux réflexes utiles

**Une base de données ne devrait pas écouter sur `0.0.0.0`.** Si c'est le cas, demande pourquoi avant de supposer que c'est voulu.

**Un serveur a rarement un seul rôle.** Nginx devant, l'application à côté et PostgreSQL sur la même machine : c'est courant, et ça veut dire que les trois se disputent la même mémoire.

## Faire connaissance en trois commandes

```bash
sudo ss -tulpn                                   # qui écoute, et où
systemctl list-units --type=service --state=running
systemctl list-timers ; sudo ls /etc/cron.d      # ce qui tourne la nuit
```

Dans `ss`, regarde l'adresse autant que le port. `127.0.0.1` veut dire « réservé à cette machine ». `0.0.0.0` ou `[::]` veut dire « toutes les interfaces ».

## Une panne, pas à pas

Le site affiche une alerte de sécurité : certificat expiré. Pourtant, Certbot l'a renouvelé il y a trois semaines. Compare ce que le serveur **envoie** et ce qu'il a **sur le disque** :

```bash
echo | openssl s_client -connect exemple.com:443 -servername exemple.com 2>/dev/null \
  | openssl x509 -noout -enddate
sudo openssl x509 -noout -enddate -in /etc/letsencrypt/live/exemple.com/fullchain.pem
```

```text
notAfter=Mar  2 08:00:00 2026 GMT     ← envoyé aux visiteurs
notAfter=May 10 08:00:00 2026 GMT     ← sur le disque
```

Le bon certificat est là, mais Nginx garde l'ancien en mémoire. Il ne relit ses fichiers qu'au rechargement.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

Pour ne plus y revenir, demande à Certbot de recharger Nginx après chaque renouvellement réussi :

```bash /etc/letsencrypt/renewal-hooks/deploy/nginx.sh
#!/bin/sh
systemctl reload nginx
```

Rends ce fichier exécutable avec `chmod +x`. Et surveille la date **vue de l'extérieur**, pas celle du fichier.

## Les erreurs fréquentes

- **Croire le nom de la machine.** `srv-test` fait parfois tourner la paie. Vérifie qui s'y connecte avec `ss -tn` avant de l'éteindre.
- **Laisser Redis sans limite.** Règle `maxmemory` et une politique d'éviction. Avec la politique par défaut, `noeviction`, il refuse les écritures une fois plein.
- **Monter le nombre de connexions de PostgreSQL au hasard.** Chacune est un processus. Un pool comme PgBouncer règle mieux le problème.
- **Redémarrer pour voir.** Note d'abord ce qui tourne. Un service lancé à la main ne reviendra pas.

## Exercice

Voici ce qui écoute sur `srv-app-02`. Quel est son rôle, et quelles sont les deux choses à vérifier ?

```text
0.0.0.0:22       sshd
0.0.0.0:443      nginx
127.0.0.1:8000   gunicorn
0.0.0.0:5432     postgres
0.0.0.0:6379     redis-server
```

<details>
<summary>Voir la correction</summary>

C'est un serveur web complet : Nginx reçoit les visiteurs et passe les requêtes à une application Python (Gunicorn). PostgreSQL et Redis sont sur la même machine.

L'application écoute sur `127.0.0.1`, c'est bien. **PostgreSQL et Redis écoutent partout.** Comme l'application est locale, rien ne semble le justifier.

Avant de fermer, vérifie que personne d'autre ne s'en sert :

```bash
sudo ss -tn state established '( sport = :5432 or sport = :6379 )'
```

Les lignes en `127.0.0.1` viennent de la machine elle-même, tu peux les ignorer. Regarde plusieurs fois, y compris la nuit : une sauvegarde ne se connecte peut-être qu'à 2 h. Un pare-feu a pu aussi bloquer l'accès de l'extérieur, mais ne compte pas sur lui seul.

</details>
