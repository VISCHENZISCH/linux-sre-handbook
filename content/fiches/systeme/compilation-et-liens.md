Les messages du compilateur font peur parce qu'ils sont longs. Lis le premier, ignore les autres, et repère l'étape qui a échoué.

## De la source à l'exécutable

| Étape | Commande | Résultat |
|---|---|---|
| Préprocesseur | `gcc -E a.c` | `#include` et macros remplacés |
| Compilation | `gcc -S a.c` | Assembleur, `a.s` |
| Assemblage | `gcc -c a.c` | Objet, `a.o` |
| Édition de liens | `gcc a.o b.o -o app` | Exécutable ELF |

Savoir **quelle étape** échoue donne la moitié de la réponse.

## Traduire les erreurs

| Message | Étape | Que faire |
|---|---|---|
| `fatal error: x.h: No such file` | Préprocesseur | Installer le paquet `-dev`, ajouter `-I` |
| `implicit declaration of function` | Compilation | Inclure le bon en-tête |
| `undefined reference to 'f'` | Liens | Ajouter le `.o` ou `-lbib`, **après** les sources |
| `multiple definition of 'x'` | Liens | Mettre `extern` dans le `.h`, la définition dans un seul `.c` |
| `cannot open shared object file` | Exécution | Installer la bibliothèque, vérifier avec `ldd` |
| `version GLIBC_2.38 not found` | Exécution | Compiler sur un système aussi ancien que la cible |

L'ordre compte : `gcc main.c -lm` fonctionne, `gcc -lm main.c` peut échouer.

## Statique ou dynamique ?

- **Dynamique** (`.so`) : binaire petit, bibliothèque partagée et corrigée une seule fois.
- **Statique** (`.a`) : tout est dans le binaire. Facile à déployer, mais il faut recompiler à chaque correctif.

```bash
ldd ./app                  # bibliothèques nécessaires (binaire de confiance seulement)
readelf -d ./app           # la même information, sans rien exécuter
nm -D --defined-only libx.so
```

## Les options à connaître

```bash
# Développement
gcc -std=c17 -Wall -Wextra -g -Og -fsanitize=address,undefined app.c -o app

# Production, avec durcissement
gcc -O2 -D_FORTIFY_SOURCE=3 -fstack-protector-strong \
    -fPIE -pie -Wl,-z,relro,-z,now app.c -o app
```

| Protection | Effet |
|---|---|
| Canari de pile | Détecte un débordement avant le retour de fonction |
| PIE + ASLR | Rend les adresses imprévisibles |
| NX | Interdit d'exécuter la pile et le tas |
| RELRO | Protège la table des fonctions externes |

> **« Ça marche en -O0 mais pas en -O2 »** : ce n'est presque jamais le compilateur. Ton code contient un comportement indéfini que l'optimisation révèle. Lance UBSan.

## C, Rust ou Go ?

- **C** : noyau, embarqué, bibliothèques. Contrôle total, aucune protection.
- **Rust** : les mêmes usages, avec les erreurs mémoire refusées à la compilation, hors `unsafe`.
- **Go** : services et outils réseau. Ramasse-miettes et apprentissage rapide.
