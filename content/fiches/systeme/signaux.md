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

## Une panne, pas à pas

Ce programme lit des commandes au clavier ou dans un tube. Tu lui envoies SIGTERM, et rien ne se passe. Le gestionnaire est pourtant bien là :

```c
signal(SIGTERM, sur_signal);          // met arret à 1
while (!arret) {
    ssize_t n = read(0, buf, sizeof buf);
    if (n == 0) break;
}
```

Regarde ce que le noyau fait vraiment :

```bash
sudo strace -p 4121
```

```text
read(0, 0x7fffb20dde50, 256)  = ? ERESTARTSYS (To be restarted if SA_RESTART is set)
--- SIGTERM {si_signo=SIGTERM, si_code=SI_USER, si_pid=4300} ---
rt_sigreturn({mask=[]})       = 0
read(0,
```

Le signal arrive, le gestionnaire s'exécute, `arret` passe à 1. Puis le noyau **relance** `read()` tout seul, et le programme attend de nouveau sans relire le drapeau.

C'est l'effet de `SA_RESTART`, que `signal()` active sous Linux avec la glibc. Avec `sigaction()` sans cette option, `read()` revient avec l'erreur `EINTR`, et la boucle vérifie le drapeau :

```c
struct sigaction sa = { .sa_handler = sur_signal };   // sa_flags vaut 0
sigemptyset(&sa.sa_mask);
sigaction(SIGTERM, &sa, NULL);
```

Reste le cas où le signal arrive juste **avant** `read()`. Pour le couvrir aussi, attends avec `ppoll()` ou `signalfd`.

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

## Les erreurs fréquentes

- **Compter les signaux.** Ils ne s'empilent pas. Dix enfants qui meurent ensemble peuvent donner un seul SIGCHLD. Boucle avec `waitpid`.
- **Laisser SIGPIPE tuer un serveur.** Par défaut, écrire dans une connexion fermée arrête le programme sans message. Ignore-le et traite l'erreur `EPIPE`.
- **Commencer par `kill -9`.** Pas de nettoyage, et parfois des fichiers corrompus. Envoie SIGTERM, attends, puis décide.
- **Oublier `errno` dans le gestionnaire.** Un appel système peut le modifier au mauvais moment. Sauvegarde-le en entrant, remets-le en sortant.

## Exercice

Avant d'arrêter un processus, tu veux savoir quels signaux il traite. Décode cette ligne :

```bash
grep SigCgt /proc/4121/status
```

```text
SigCgt: 0000000000004002
```

<details>
<summary>Voir la correction</summary>

C'est un masque en hexadécimal, avec un bit par signal. Le signal n correspond au bit n − 1.

```text
0x4002 = 0x4000 + 0x0002
0x4000 → bit 14 → signal 15, SIGTERM
0x0002 → bit 1  → signal 2, SIGINT
```

Le programme a donc un gestionnaire pour SIGTERM et SIGINT. Il a prévu de s'arrêter proprement : inutile de commencer par SIGKILL.

Sur la même page, `SigIgn` liste les signaux ignorés et `SigBlk` ceux qui sont bloqués. Si SIGTERM est dans `SigIgn`, `kill` sans option n'aura aucun effet.

</details>
