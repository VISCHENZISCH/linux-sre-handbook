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
