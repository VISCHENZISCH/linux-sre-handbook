« Ça marchait sur ma machine. » Avec le réseau, la raison est presque toujours l'une de celles qui suivent.

## La vie d'une connexion TCP

| Serveur | Client |
|---|---|
| `socket()` | `socket()` |
| `bind()` sur un port | |
| `listen()` | |
| `accept()` attend | `connect()` : SYN, SYN-ACK, ACK |
| `read()` / `write()` | `write()` / `read()` |
| `close()` | `close()` |

`accept()` renvoie un **nouveau** descripteur par client. La socket d'écoute continue de servir.

## TCP est un flux, pas des messages

Deux `send()` de 100 octets peuvent arriver en un `recv()` de 200, ou en trois morceaux. Ton protocole doit marquer les limites : longueur en tête ou séparateur, comme `\n`.

C'est la première cause de « ça marche en local mais pas en production ».

## Les erreurs et leur sens

| Message | Cause probable |
|---|---|
| `Connection refused` | Machine jointe, mais rien n'écoute sur ce port |
| `Connection timed out` | Paquets perdus : pare-feu, routage, machine éteinte |
| `Connection reset by peer` | L'autre côté a coupé brutalement |
| `Broken pipe` | Tu écris dans une connexion déjà fermée |
| `Address already in use` | Port occupé, ou encore en TIME_WAIT |
| `No route to host` | Pas de route, ou refus explicite d'un pare-feu |

Pour relancer un serveur sans attendre la fin de TIME_WAIT :

```c
int oui = 1;
setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &oui, sizeof oui);
```

**TIME_WAIT ou CLOSE_WAIT ?** TIME_WAIT est normal du côté qui ferme en premier. Des CLOSE_WAIT qui s'accumulent signalent un bug : **ton** programme oublie `close()`.

```bash
ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c
```

## Une panne, pas à pas

Ton serveur accepte de moins en moins de clients, puis plus aucun. Regarde l'état de ses connexions :

```bash
sudo ss -tanp 'sport = :8080'
```

```text
State       Recv-Q  Local Address:Port  Peer Address:Port
LISTEN      0       127.0.0.1:8080      0.0.0.0:*
CLOSE-WAIT  1       127.0.0.1:8080      127.0.0.1:51460
CLOSE-WAIT  1       127.0.0.1:8080      127.0.0.1:51468
CLOSE-WAIT  1       127.0.0.1:8080      127.0.0.1:51472
```

CLOSE_WAIT veut dire : « le client a raccroché, et mon programme ne le sait pas encore ». Le noyau attend ton `close()`, sans limite de temps. Aucun réglage du système n'y changera rien.

La cause est presque toujours un `recv()` qui renvoie **0**. Ce n'est ni une erreur ni « rien pour l'instant », c'est la fin de la connexion :

```c
ssize_t n = recv(fd, buf, sizeof buf, 0);
if (n > 0) {
    traiter(buf, (size_t)n);
} else if (n == 0) {
    close(fd);                                   // le client est parti
} else if (errno != EAGAIN && errno != EINTR) {
    close(fd);                                   // vraie erreur
}
```

Avec `epoll`, oublier ce cas coûte encore plus cher : la socket reste « prête » pour toujours, et ta boucle tourne à 100 % de CPU.

## 10 000 connexions avec epoll

Un thread par client coûte cher. Avec `epoll`, un seul thread demande au noyau : « lesquelles sont prêtes ? »

```c
int ep = epoll_create1(0);
struct epoll_event ev = { .events = EPOLLIN, .data.fd = srv };
epoll_ctl(ep, EPOLL_CTL_ADD, srv, &ev);

struct epoll_event prets[64];
for (;;) {
    int n = epoll_wait(ep, prets, 64, -1);
    for (int i = 0; i < n; i++) {
        if (prets[i].data.fd == srv) accepter_client(ep, srv);
        else                         lire_client(prets[i].data.fd);
    }
}
```

C'est ainsi que fonctionnent Nginx, Redis et Node.js. Le piège : **un seul calcul long bloque tous les clients**.

`select()` est limité à 1024 descripteurs et les parcourt tous à chaque appel. `io_uring`, plus récent, réduit encore le nombre d'appels système.

## Les erreurs fréquentes

- **Laisser une socket bloquante dans `epoll`.** Un seul client lent fige tous les autres. Mets `O_NONBLOCK` partout.
- **Croire que `send()` envoie tout.** Il renvoie le nombre d'octets acceptés. Garde le reste et attends `EPOLLOUT`.
- **N'avoir aucun délai maximum.** Un client débranché ne prévient personne. Ferme les connexions silencieuses après un certain temps.
- **Écouter sur `127.0.0.1` et tester depuis une autre machine.** Tu reçois `Connection refused` alors que le serveur tourne.

## Exercice

Le client envoie deux messages, `BONJOUR` puis `CA VA`. Le serveur en reçoit un seul : `BONJOURCA VA`. Pourquoi, et comment les séparer ?

<details>
<summary>Voir la correction</summary>

TCP transporte des octets dans l'ordre, sans garder les limites de tes `send()`. Les deux envois étaient déjà arrivés quand le serveur a lu. Un autre jour, il lira `BONJ`, puis la suite.

Annonce la longueur devant chaque message, dans l'ordre du réseau, puis lis exactement ce nombre d'octets. `lire_tout` vient de la fiche sur les descripteurs :

```c
uint32_t taille;
if (lire_tout(fd, &taille, sizeof taille) != sizeof taille) return -1;
taille = ntohl(taille);
if (taille > 64 * 1024) return -1;       // ne crois jamais le client
if (lire_tout(fd, buf, taille) != (ssize_t)taille) return -1;
```

Sans la limite, un client peut annoncer 4 Go et faire déborder ton tampon. Ici, `buf` doit faire au moins 64 Kio.

Cette version convient à une socket bloquante. Avec `epoll`, garde un tampon par client et ajoute ce qui arrive, jusqu'à avoir un message complet.

</details>
