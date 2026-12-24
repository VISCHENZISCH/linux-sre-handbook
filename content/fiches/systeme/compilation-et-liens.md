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

## Une panne, pas à pas

Ton programme compile et marche chez toi. Sur le serveur :

```text
./app: error while loading shared libraries: libcalc.so.1:
cannot open shared object file: No such file or directory
```

La compilation n'y est pour rien. C'est le chargeur, au **démarrage**, qui ne trouve pas une bibliothèque :

```bash
ldd ./app
```

```text
libcalc.so.1 => not found
libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6
```

Elle existe peut-être, mais pas là où le chargeur regarde. Trois solutions, de la plus propre à la plus fragile :

1. **C'est une bibliothèque du système.** Installe son paquet. Si tu l'as posée dans `/usr/local/lib`, lance `sudo ldconfig`.
2. **Tu la livres avec ton programme.** Dis au binaire de la chercher à côté de lui :

```bash
gcc main.c -L. -lcalc -Wl,-rpath,'$ORIGIN' -o app
readelf -d app | grep RUNPATH
```

3. **Juste pour un essai.** `LD_LIBRARY_PATH=. ./app`. Ne le laisse pas dans un script : il touche aussi les programmes lancés ensuite.

Les apostrophes autour de `$ORIGIN` sont nécessaires. Sans elles, le shell le remplace par du vide.

## Les erreurs fréquentes

- **Vivre avec les avertissements.** Le jour où un vrai problème apparaît, il est caché parmi 200 autres. Corrige-les, puis ajoute `-Werror` dans le CI.
- **Oublier `extern "C"`.** Une bibliothèque C appelée depuis C++ donne un `undefined reference` alors que la fonction existe. C++ change le nom des fonctions.
- **Livrer un binaire avec AddressSanitizer.** Il est lent, gourmand, et pas fait pour la production.
- **Compiler avec `-march=native` pour un autre serveur.** Sur un processeur plus ancien, il s'arrête avec `Illegal instruction`.

## C, Rust ou Go ?

- **C** : noyau, embarqué, bibliothèques. Contrôle total, aucune protection.
- **Rust** : les mêmes usages, avec les erreurs mémoire refusées à la compilation, hors `unsafe`.
- **Go** : services et outils réseau. Ramasse-miettes et apprentissage rapide.

## Exercice

L'édition de liens échoue. Trouve l'erreur, et explique pourquoi les gardes `#ifndef` ne l'évitent pas.

```c compteur.h
#ifndef COMPTEUR_H
#define COMPTEUR_H
int compteur;
void ajouter(void);
#endif
```

```text
gcc main.c compteur.c -o app
multiple definition of `compteur'; first defined here
```

<details>
<summary>Voir la correction</summary>

`int compteur;` ne fait pas que déclarer la variable, il la **définit**. Les deux fichiers `.c` incluent l'en-tête, donc chacun crée sa propre variable `compteur`. L'éditeur de liens en trouve deux et refuse.

Les gardes évitent d'inclure l'en-tête deux fois dans le **même** fichier. Or `main.c` et `compteur.c` sont compilés séparément.

Annonce la variable dans l'en-tête, et crée-la à un seul endroit :

```c
// compteur.h
extern int compteur;

// compteur.c
int compteur = 0;
```

Ce code passait avant GCC 10, qui fusionnait ces doublons en silence. C'est pourquoi de vieux projets cessent de compiler après une mise à jour.

</details>
