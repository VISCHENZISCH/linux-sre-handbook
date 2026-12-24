En C, la mémoire ne te prévient pas quand tu te trompes. Heureusement, les outils le font très bien.

## La mémoire d'un processus

| Zone | Contenu | Durée de vie |
|---|---|---|
| Text | Code machine, lecture seule | Le processus |
| Data / BSS | Variables globales | Le processus |
| Tas (heap) | `malloc` | Jusqu'à `free` |
| Pile (stack) | Variables locales, appels | La fonction |

Tu peux la voir en vrai :

```bash
cat /proc/self/maps
pmap -x <pid>
```

**Pile** : très rapide, mais petite (8 Mio par défaut pour le thread principal sur la plupart des distributions). **Tas** : grand et flexible, mais c'est à toi de le libérer.

## Les erreurs classiques

```c
// 1. Renvoyer l'adresse d'une variable locale
char *nom(void) { char b[32]; return b; }     // b n'existe plus au retour

// 2. Oublier la place du \0 final
char *s = malloc(strlen(src));                // il faut strlen(src) + 1

// 3. Utiliser après libération
free(p); p->x = 1;                            // use-after-free

// 4. Perdre le pointeur si realloc échoue
p = realloc(p, n);                            // passer par une variable temporaire
```

Ces erreurs sont des **comportements indéfinis** : le programme peut planter, fonctionner, ou fonctionner jusqu'au jour de la démo.

## Trouver l'erreur en deux minutes

AddressSanitizer donne la ligne exacte. C'est le premier réflexe.

```bash
gcc -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer app.c -o app
./app
```

| Message | Traduction |
|---|---|
| `heap-buffer-overflow` | Écriture ou lecture hors du bloc `malloc` |
| `stack-buffer-overflow` | Débordement d'un tableau local |
| `heap-use-after-free` | Utilisation après `free` |
| `detected memory leaks` | Mémoire jamais libérée |

Sans recompiler, utilise Valgrind. Il est plus lent, mais voit aussi les valeurs non initialisées :

```bash
valgrind --leak-check=full --track-origins=yes ./app
```

## Déboguer un segfault avec GDB

```bash
gdb --args ./app fichier.txt
(gdb) run
(gdb) bt            # la pile d'appels au moment du crash
(gdb) frame 2       # se placer dans la bonne fonction
(gdb) print p       # 0x0 ? pointeur nul
```

Après coup, avec systemd : `coredumpctl gdb`.

## Virtuelle ou physique ?

- **VSZ / VIRT** : mémoire réservée. Souvent énorme, rarement un problème.
- **RSS / RES** : mémoire physique occupée, bibliothèques partagées comprises.
- **PSS** : comme RSS, mais les pages partagées sont divisées entre les processus. C'est la mesure la plus juste pour additionner.

`malloc` qui réussit ne garantit pas que la mémoire physique existe : Linux pratique l'**overcommit** et n'attribue les pages qu'à la première écriture.
