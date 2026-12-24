Un signal, c'est une tape sur l'épaule du programme. Certains se retournent, d'autres tombent.

## Les signaux utiles

| Signal | Numéro (x86, ARM) | Effet habituel | Interceptable |
|---|---|---|---|
| SIGHUP | 1 | Recharger la configuration | Oui |
| SIGINT | 2 | Ctrl+C | Oui |
| SIGQUIT | 3 | Ctrl+\\, avec core dump | Oui |
| SIGKILL | 9 | Mort immédiate | **Non** |
| SIGSEGV | 11 | Accès mémoire invalide | Oui, à éviter |
| SIGPIPE | 13 | Écriture dans un tube fermé | Oui |
| SIGTERM | 15 | Arrêt demandé proprement | Oui |
| SIGCHLD | 17 | Un enfant a changé d'état | Oui |
| SIGSTOP | 19 | Mise en pause | **Non** |

`kill` sans option envoie SIGTERM. Garde `kill -9` pour la fin : le programme ne peut ni finir ses écritures, ni supprimer ses fichiers temporaires.

## Un arrêt propre

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t arret = 0;
static void sur_signal(int sig) { (void)sig; arret = 1; }

int main(void) {
    struct sigaction sa = { .sa_handler = sur_signal };
    sigemptyset(&sa.sa_mask);
    sigaction(SIGTERM, &sa, NULL);
    sigaction(SIGINT, &sa, NULL);

    while (!arret) sleep(1);
    puts("Arrêt propre");
    return 0;
}
```

Le gestionnaire change **un drapeau** et rien d'autre. Un signal peut arriver au milieu d'un `malloc` : appeler `printf` ou `malloc` dans le gestionnaire peut bloquer le programme. La liste autorisée se trouve dans `man 7 signal-safety`.

Un signal peut encore arriver entre le test et `sleep`, et n'être vu qu'une seconde plus tard. Dans une vraie boucle d'événements, préfère `signalfd` ou le *self-pipe*.

## Dans les conteneurs

`docker stop` et Kubernetes envoient SIGTERM, attendent (10 s et 30 s par défaut), puis envoient SIGKILL.

Si l'arrêt prend toujours le délai complet, le signal n'arrive pas à ton programme. La cause habituelle est la forme shell de `CMD` :

```dockerfile Dockerfile
# Le shell peut rester PID 1 et ne pas transmettre le signal
CMD node server.js

# Le programme est PID 1 et reçoit SIGTERM
CMD ["node", "server.js"]
```

De plus, PID 1 ignore SIGTERM s'il n'a pas installé de gestionnaire. Prévois-en un, ou utilise `--init`.
