Fichier, socket, terminal, tube : pour ton programme, ce sont tous des numéros. Cette idée simple explique beaucoup de pannes.

## Tout est descripteur

Un descripteur de fichier est un petit entier qui désigne une ressource ouverte : fichier, socket, tube, terminal.

| Numéro | Nom |
|---|---|
| 0 | Entrée standard |
| 1 | Sortie standard |
| 2 | Erreur standard |

```bash
ls -l /proc/<pid>/fd     # ce qu'un processus a ouvert
ulimit -n                # limite pour ce shell
```

`Too many open files` (EMFILE) vient presque toujours d'un `close()` oublié. Augmenter la limite ne fait que retarder la panne.

## Lire correctement

`read()` peut renvoyer **moins** que demandé, sans erreur. C'est normal sur une socket ou un tube. Il faut donc boucler.

```c
#include <errno.h>
#include <unistd.h>

ssize_t lire_tout(int fd, void *buf, size_t n) {
    size_t lu = 0;
    while (lu < n) {
        ssize_t r = read(fd, (char *)buf + lu, n - lu);
        if (r == 0) break;                 // fin de fichier
        if (r < 0) {
            if (errno == EINTR) continue;  // interrompu par un signal
            return -1;
        }
        lu += (size_t)r;
    }
    return (ssize_t)lu;
}
```

## Une panne, pas à pas

Le service marche très bien pendant une semaine, puis répond `open: Too many open files`. Regarde ce qu'il garde ouvert :

```bash
ls /proc/4121/fd | wc -l
ls -l /proc/4121/fd | awk '{print $NF}' | sort | uniq -c | sort -rn | head -3
```

```text
1024
1020 /etc/webapp/vide.conf
```

Le même fichier, 1 020 fois. Ce n'est pas une limite trop basse, c'est une **fuite**. Va voir la fonction qui le lit :

```c
static int lire_config(const char *chemin) {
    char buf[64];
    int fd = open(chemin, O_RDONLY);
    if (fd < 0) return -1;
    ssize_t n = read(fd, buf, sizeof buf);
    if (n <= 0) return -1;      // on sort sans fermer
    close(fd);
    return 0;
}
```

Le cas normal est bon. Mais si le fichier est vide, on sort par le milieu, et le descripteur reste ouvert. Voilà pourquoi personne ne l'a vu pendant les tests.

Prépare une seule sortie, qui ferme toujours :

```c
    int ok = -1;
    ssize_t n = read(fd, buf, sizeof buf);
    if (n > 0) ok = 0;
    close(fd);
    return ok;
```

Pour attraper ce genre d'erreur plus tôt, lance le programme avec `valgrind --track-fds=yes`.

## Écrit ne veut pas dire sauvegardé

`write()` copie les données dans le **page cache**. Le disque les reçoit plus tard. En cas de coupure, elles sont perdues, sauf après `fsync()`.

Pour remplacer un fichier sans risque de version à moitié écrite :

1. Écrire dans un fichier temporaire **du même système de fichiers**.
2. `fsync()` sur ce fichier.
3. `rename()` vers le nom final : l'opération est atomique.
4. `fsync()` sur le dossier.

## Redirections

```bash
cmd > tout.log 2>&1     # les deux flux vont dans le fichier
cmd 2>&1 > tout.log     # les erreurs restent à l'écran
```

Le shell lit de gauche à droite. `2>&1` veut dire « copie la destination **actuelle** de 1 ». En C, c'est `dup2(1, 2)`.

## Disque plein, mais `du` ne trouve rien

Un fichier supprimé reste sur le disque tant qu'un processus le garde ouvert.

```bash
sudo lsof +L1
```

Redémarre le processus concerné, ou demande-lui de rouvrir ses journaux. Si rien n'apparaît, vérifie les inodes avec `df -i`.

## Les erreurs fréquentes

- **Ignorer un `write()` partiel.** Comme `read()`, il peut traiter moins d'octets que demandé. Boucle aussi.
- **Oublier `O_CLOEXEC`.** Sans lui, les programmes lancés par le tien héritent de ses fichiers et de ses sockets.
- **Faire un `rename()` entre deux disques.** Il échoue avec `EXDEV`. D'où la règle : fichier temporaire dans le **même** dossier.
- **Écrire `sudo echo x > /etc/fichier`.** C'est ton shell, sans `sudo`, qui ouvre le fichier. Utilise `echo x | sudo tee /etc/fichier`.

## Exercice

Tu veux trier un fichier sur place. Que contient-il après cette commande, et pourquoi ?

```bash
sort noms.txt > noms.txt
```

<details>
<summary>Voir la correction</summary>

Il est **vide**. Le shell prépare la redirection avant de lancer le programme. Il ouvre `noms.txt` en écriture, ce qui l'efface, puis démarre `sort`, qui n'a plus rien à lire.

```bash
sort -o noms.txt noms.txt
```

Avec `-o`, `sort` lit tout avant d'ouvrir la sortie. Pour les outils sans option de ce genre, passe par un fichier temporaire :

```bash
grep -v '^#' app.conf > app.conf.tmp && mv app.conf.tmp app.conf
```

Dans tes scripts, `set -o noclobber` fait refuser à Bash d'écraser un fichier existant avec `>`.

</details>
