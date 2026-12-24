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

## Une panne, pas à pas

Cette fonction libère une liste chaînée. Sur une machine elle marche, sur une autre elle plante :

```c liste.c
static void liberer(struct noeud *tete) {
    for (struct noeud *n = tete; n; n = n->suivant)
        free(n);
}
```

AddressSanitizer répond en une seconde :

```text
ERROR: AddressSanitizer: heap-use-after-free
READ of size 8 at 0x502000000018 thread T0
    #0 in liberer liste.c:6
0x502000000018 is located 8 bytes inside of 16-byte region
freed by thread T0 here:
    #0 in free
    #1 in liberer liste.c:7
```

Lis-le en trois temps :

1. **Où ça casse** : une lecture, ligne 6.
2. **Où dans le bloc** : à 8 octets du début. C'est le champ `suivant`, juste après l'entier et son remplissage.
3. **Qui l'a libéré** : le `free`, ligne 7.

La boucle libère `n`, puis lit `n->suivant` dans la mémoire qu'elle vient de rendre. Prends l'adresse suivante **avant** :

```c
static void liberer(struct noeud *tete) {
    while (tete) {
        struct noeud *suivant = tete->suivant;
        free(tete);
        tete = suivant;
    }
}
```

## Les erreurs fréquentes

- **Mesurer un tableau reçu en paramètre avec `sizeof`.** Dans la fonction, c'est un pointeur : 8 octets sur une machine 64 bits. Passe la taille à part.
- **Multiplier dans `malloc`.** `malloc(n * taille)` peut déborder et donner un bloc minuscule. `calloc(n, taille)` vérifie.
- **Libérer deux fois.** Décide clairement qui possède chaque bloc, et mets le pointeur à `NULL` après `free`.
- **Prendre un RSS stable pour l'absence de fuite.** Et l'inverse : `free` ne rend pas toujours la mémoire au système tout de suite.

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

## Exercice

Cette fonction copie une chaîne. Elle marche avec `alice` et plante, un jour, avec `alexandrine`. Trouve les deux erreurs.

```c
char *copie(const char *s) {
    char *d = malloc(sizeof s);
    strcpy(d, s);
    return d;
}
```

<details>
<summary>Voir la correction</summary>

**`sizeof s`** donne la taille du pointeur, pas celle du texte : 8 octets sur une machine 64 bits. `alice` en demande 6 avec le `\0`, ça passe. `alexandrine` en demande 12, et `strcpy` écrit au-delà. Même là, le programme peut sembler marcher. AddressSanitizer, lui, le voit : `WRITE of size 12`.

**`malloc` peut échouer** et renvoyer `NULL`. `strcpy` écrirait alors à l'adresse zéro.

```c
char *copie(const char *s) {
    size_t n = strlen(s) + 1;
    char *d = malloc(n);
    if (!d) return NULL;
    memcpy(d, s, n);
    return d;
}
```

La bibliothèque a déjà cette fonction : `strdup`. L'appelant doit libérer le résultat.

</details>
