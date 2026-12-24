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
