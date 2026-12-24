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

### Une panne, pas à pas

Un service de virements se fige une fois par semaine. Pas d'erreur, 0 % de CPU, plus aucune réponse. C'est la signature d'un deadlock. Demande à chaque thread où il est :

```text
Thread 3
#2  pthread_mutex_lock (mutex=<B>)
#3  virer (de=<A>, vers=<B>) at banque.c:15
Thread 2
#2  pthread_mutex_lock (mutex=<A>)
#3  virer (de=<B>, vers=<A>) at banque.c:15
```

L'un vire de A vers B et attend B. L'autre vire de B vers A et attend A. Chacun tient ce que l'autre veut. Le code avait l'air sage :

```c
pthread_mutex_lock(&de->m);
pthread_mutex_lock(&vers->m);
```

L'ordre dépend du sens du virement. Impose le même pour tous, par numéro de compte :

```c
if (de == vers) return;                 // sinon, on se bloque soi-même
struct compte *un   = de->id < vers->id ? de : vers;
struct compte *deux = de->id < vers->id ? vers : de;
pthread_mutex_lock(&un->m);
pthread_mutex_lock(&deux->m);
```

Pourquoi une fois par semaine ? Il faut que les deux virements inverses tombent au même instant. Pour le provoquer en test, ajoute un `usleep(1000)` entre les deux verrous : le programme se fige presque aussitôt.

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

## Les erreurs fréquentes

- **Sortir d'une fonction sans rendre le verrou.** Un `return` au milieu, sur une erreur, et tout le monde attend. Prévois une seule sortie.
- **Lire sans verrou « parce que c'est juste une lecture ».** Si un autre thread écrit au même moment, c'est aussi une course.
- **Régler le problème avec `sleep`.** Tu changes le moment de la panne, pas la panne.
- **Oublier `pthread_join`.** Quand `main` se termine, tous les threads s'arrêtent avec lui, même au milieu d'une écriture.

## Exercice

Chaque opération est atomique, donc ce retrait est sûr. Vrai ou faux ?

```c
atomic_int solde = 100;

void retirer(int montant) {
    if (atomic_load(&solde) >= montant)
        atomic_fetch_sub(&solde, montant);
}
```

<details>
<summary>Voir la correction</summary>

**Faux.** Chaque ligne est atomique, pas les deux ensemble. Deux threads peuvent lire 100 en même temps, passer le test tous les deux et retirer 100 chacun. Le solde tombe à −100.

C'est rare, donc dangereux : sur 20 000 essais avec deux threads, le solde est devenu négatif 21 fois.

La solution lisible, c'est un verrou autour du test **et** du retrait. Sans verrou, il faut retirer seulement si la valeur n'a pas changé depuis la lecture :

```c
bool retirer(int montant) {
    int vu = atomic_load(&solde);
    while (vu >= montant)
        if (atomic_compare_exchange_weak(&solde, &vu, vu - montant))
            return true;               // sinon, vu contient la nouvelle valeur
    return false;
}
```

ThreadSanitizer ne dit rien ici : il n'y a pas de course sur la mémoire. C'est la logique qui est fausse.

</details>
