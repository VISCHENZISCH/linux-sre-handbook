Chaque commande tapée dans un terminal passe par ce mécanisme. Une fois compris, les zombies et les codes de sortie n'ont plus rien de mystérieux.

## Créer un processus

Sous Unix, lancer un programme se fait en deux temps : `fork()` duplique le processus, puis `exec()` remplace le programme dans la copie.

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid < 0) { perror("fork"); return 1; }

    if (pid == 0) {                          // enfant
        execlp("ls", "ls", "-l", (char *)NULL);
        perror("execlp");                    // atteint seulement si exec échoue
        _exit(127);
    }

    int status;                              // parent
    if (waitpid(pid, &status, 0) < 0) { perror("waitpid"); return 1; }
    if (WIFEXITED(status))
        printf("code de sortie : %d\n", WEXITSTATUS(status));
    return 0;
}
```

- `fork()` renvoie **0 à l'enfant** et le **PID de l'enfant au parent**.
- `exec()` ne revient jamais s'il réussit.
- `_exit()` évite de vider une seconde fois les tampons `stdio` copiés du parent.

## Pourquoi fork est rapide

La mémoire n'est pas copiée tout de suite. Parent et enfant partagent les mêmes pages en lecture seule. Le noyau copie une page seulement quand l'un des deux l'écrit : c'est le **copy-on-write**.

## Zombie et orphelin

- **Zombie** : terminé, mais son parent n'a pas appelé `wait()`. Il ne garde que son entrée dans la table des processus. On ne peut pas le tuer : il est déjà mort.
- **Orphelin** : toujours vivant, mais son parent est mort. PID 1, ou un *subreaper*, l'adopte.

```bash
# Lister les zombies et leur parent
ps -eo pid,ppid,stat,comm | awk '$3 ~ /^Z/'
```

> **Dans un conteneur**, ton application est souvent PID 1 et doit donc récupérer les zombies. Si elle ne le fait pas, lance le conteneur avec `docker run --init`.

## Les codes de sortie

| Code | Signification |
|---|---|
| 0 | Succès |
| 126 | Fichier trouvé, mais pas exécutable |
| 127 | Commande introuvable |
| 128 + n | Tué par le signal n |
| 130 | Ctrl+C (SIGINT, 2) |
| 137 | SIGKILL (9), souvent l'OOM killer |
| 139 | SIGSEGV (11), erreur de segmentation |
| 143 | SIGTERM (15), arrêt demandé |

Les codes à partir de 126 sont des conventions du shell.

## Une panne, pas à pas

Après quelques jours, ton serveur n'arrive plus à lancer quoi que ce soit : `fork: Resource temporarily unavailable`. La machine n'est pourtant pas chargée. Compte les zombies par parent :

```bash
ps -eo ppid,stat | awk '$2 ~ /^Z/ {n[$1]++} END {for (p in n) print n[p], p}'
```

```text
4087 1290
```

Le processus 1290, ton serveur, a 4 087 enfants morts qu'il n'a jamais récupérés. Un zombie ne prend presque pas de mémoire, mais il occupe un **PID**, et la limite est atteinte.

Dans le code, l'enfant est lancé, puis oublié. Récupère tous ceux qui ont fini, sans bloquer, à chaque tour de ta boucle :

```c
int status;
pid_t pid;
while ((pid = waitpid(-1, &status, WNOHANG)) > 0) {
    if (WIFSIGNALED(status))
        fprintf(stderr, "%d tué par le signal %d\n", (int)pid, WTERMSIG(status));
}
```

`WNOHANG` évite d'attendre. Le `while` est important : plusieurs enfants peuvent finir en même temps.

En attendant la nouvelle version, redémarre le **parent**. Ses zombies passent à PID 1, qui les récupère aussitôt.

## Les erreurs fréquentes

- **Oublier `_exit` après un `exec` raté.** L'enfant continue alors le code du parent, et tu as deux serveurs.
- **Lire `WEXITSTATUS` sans tester `WIFEXITED`.** Si l'enfant a été tué par un signal, la valeur ne veut rien dire.
- **Utiliser `system()` avec une entrée extérieure.** Elle passe par un shell, qui interprétera `; rm -rf`. Préfère `execvp` avec un tableau d'arguments.
- **Appeler `fork` dans un programme à plusieurs threads.** Seul le thread appelant existe dans l'enfant. Un verrou tenu par un autre reste fermé pour toujours. Enchaîne tout de suite avec `exec`, ou utilise `posix_spawn`.

## Exercice

Ce programme affiche `bonjour` une fois dans le terminal, mais **deux** fois avec `./app | cat`. Pourquoi ?

```c
#include <stdio.h>
#include <unistd.h>

int main(void) {
    printf("bonjour\n");
    fork();
    return 0;
}
```

<details>
<summary>Voir la correction</summary>

`printf` n'écrit pas tout de suite, il remplit un tampon en mémoire.

- Vers un **terminal**, ce tampon se vide à chaque `\n`. Au moment du `fork()`, il est déjà vide.
- Vers un **tube ou un fichier**, il se vide seulement quand il est plein, ou à la fin du programme. Au moment du `fork()`, il contient encore `bonjour`. La mémoire est copiée, donc le tampon aussi, et chacun des deux processus l'écrit en se terminant.

Il suffit de le vider avant :

```c
printf("bonjour\n");
fflush(stdout);
fork();
```

Le même piège explique des lignes en double dans des journaux.

</details>
