Un programme à plusieurs threads peut marcher mille fois et casser la mille et unième. Ce n'est pas de la malchance.

## Processus ou thread ?

| | Processus | Threads |
|---|---|---|
| Mémoire | Séparée | Partagée |
| Un crash touche | Lui seul | Tout le processus |
| Communication | Tubes, sockets, mémoire partagée | Variables, avec verrous |
| Création | Plus coûteuse | Plus légère |

Pour Linux, les deux sont des tâches créées par `clone()`. Seul change ce qu'elles partagent.

## La course critique

```c
compteur++;   // en réalité : lire, ajouter 1, écrire
```

Deux threads peuvent lire 5 en même temps et écrire 6 tous les deux. Une incrémentation est perdue.

```c
// Solution 1 : un verrou
pthread_mutex_lock(&m);
compteur++;
pthread_mutex_unlock(&m);

// Solution 2 : un entier atomique, suffisant pour un simple compteur
atomic_fetch_add(&compteur, 1);
```

> `volatile` ne protège **pas** des accès concurrents en C. Il interdit seulement certaines optimisations du compilateur.

## Le deadlock

Le thread A tient le verrou 1 et attend le 2. Le thread B tient le 2 et attend le 1. Personne n'avance.

**La règle simple :** tous les threads prennent les verrous dans le **même ordre**. Garde aussi les sections critiques courtes, sans entrée-sortie à l'intérieur.

```bash
# Voir où chaque thread est bloqué
gdb -p <pid> -batch -ex "thread apply all bt"
```

## Attendre une condition

```c
pthread_mutex_lock(&m);
while (file_vide())                 // while, jamais if
    pthread_cond_wait(&c, &m);      // libère m, dort, reprend m
traiter();
pthread_mutex_unlock(&m);
```

Le `while` est obligatoire : le thread peut se réveiller sans raison (*spurious wakeup*), ou un autre thread peut avoir pris l'élément avant lui.

## Trouver les courses

```bash
gcc -g -O1 -fsanitize=thread app.c -o app -pthread && ./app
```

ThreadSanitizer indique les deux accès en conflit. Il ne voit que les chemins réellement exécutés, et ne se combine pas avec AddressSanitizer.

## Combien de threads ?

- Calcul pur : environ le nombre de cœurs.
- Attente réseau ou disque : davantage, ou une boucle d'événements avec `epoll`.
- Au-delà, les **changements de contexte** coûtent plus qu'ils ne rapportent.
