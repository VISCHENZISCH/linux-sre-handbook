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
