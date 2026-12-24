Personne ne veut de sauvegardes. Ce qu'on veut, c'est pouvoir restaurer. La nuance se découvre en général le mauvais jour.

## 3-2-1

Trois copies, sur deux supports, dont une ailleurs. Garde-en au moins une **hors ligne ou non modifiable** : beaucoup de rançongiciels cherchent les sauvegardes et les détruisent en premier.

## RPO et RTO, deux questions à poser au métier

- **RPO** : combien de données peut-on perdre ? Une sauvegarde par nuit, c'est jusqu'à 24 heures de perte.
- **RTO** : combien de temps peut-on rester arrêté ?

Si la réponse est « zéro et zéro », montre le prix. La réponse change souvent.

## Un script qui échoue bruyamment

```bash
#!/usr/bin/env bash
set -euo pipefail

jour=$(date +%F)
dest=/backup/$jour
mkdir -p "$dest"

pg_dump -U postgres -Fc boutique > "$dest/boutique.dump"
tar -czf "$dest/etc.tar.gz" /etc
rsync -a "$dest" backup@coffre:/vault/

curl -fsS https://surveillance.exemple/ping/backup   # prouve qu'il a fini
```

Sans `set -euo pipefail`, un `pg_dump` raté laisse un fichier vide et le script continue. Le dernier appel sert de preuve de vie : c'est son **absence** qui doit déclencher l'alerte.

## Tester la restauration

```bash
createdb essai && pg_restore -d essai boutique.dump
```

Fais-le tous les mois, chronomètre en main. Tu connaîtras ton vrai RTO.

## Une panne, pas à pas

Le serveur de base est mort. Tu en montes un neuf et tu restaures le fichier de la nuit :

```bash
createdb boutique
pg_restore -d boutique boutique.dump
```

```text
pg_restore: error: could not execute query: ERROR:  role "app" does not exist
Command was: ALTER TABLE public.commandes OWNER TO app;
```

Les données sont là, mais pas les comptes. `pg_dump` sauvegarde **une base**. Les rôles et leurs mots de passe appartiennent au serveur entier, et ils ne sont pas dans le fichier.

Pour repartir tout de suite, recrée le rôle, puis recommence dans une base vide :

```bash
createuser --pwprompt app
dropdb boutique && createdb boutique
pg_restore --exit-on-error -d boutique boutique.dump
```

Attention, `dropdb` efface la base. Ici elle vient d'être créée. Vérifie toujours sur quel serveur tu es.

Ajoute ensuite les rôles à ton script. Ce fichier contient les empreintes des mots de passe : protège-le.

```bash
pg_dumpall -U postgres --globals-only > "$dest/roles.sql"
```

Une restauration d'essai sur un serveur **neuf** aurait montré le problème. Sur l'ancien, le rôle existait déjà et tout semblait bon.

## Les erreurs fréquentes

- **Garder la copie sur le même disque.** Il meurt, elle meurt avec lui.
- **Prendre `rsync --delete` pour une sauvegarde.** Un fichier effacé par erreur disparaît aussi de la copie au passage suivant. Garde plusieurs versions, avec `restic` ou `borg` par exemple.
- **Ranger la clé de chiffrement sur le serveur sauvegardé.** Le jour où il brûle, tes sauvegardes sont illisibles.
- **Copier les fichiers d'une base en marche.** Un `tar` de `/var/lib/postgresql` pris à chaud donne une copie incohérente. Passe par `pg_dump` ou `pg_basebackup`.

## Le reste du calendrier

- **Chaque jour** : sauvegardes terminées, erreurs nouvelles.
- **Chaque semaine** : correctifs de sécurité, d'abord en préproduction.
- **Chaque mois** : restauration d'essai, comptes inutiles, certificats qui expirent.

## Exercice

Ce script affiche « Sauvegarde réussie » toutes les nuits. Le mot de passe de la base a pourtant changé il y a trois mois. Que contient le fichier, et pourquoi le script n'a-t-il rien vu ?

```bash
#!/usr/bin/env bash
set -e
pg_dump boutique | gzip > /backup/boutique.sql.gz
echo "Sauvegarde réussie"
```

<details>
<summary>Voir la correction</summary>

Le fichier est une archive `gzip` valide, mais vide : environ 20 octets. `pg_dump` échoue et n'envoie rien. `gzip` compresse ce rien sans se plaindre.

Dans un tube, Bash ne retient que le code de la **dernière** commande. `gzip` a réussi, donc `set -e` ne voit pas d'erreur. Avec `pipefail`, le script s'arrête :

```bash
set -euo pipefail
pg_dump boutique | gzip > /backup/boutique.sql.gz
[ "$(stat -c %s /backup/boutique.sql.gz)" -gt 100000 ]   # adapte le seuil
echo "Sauvegarde réussie"
```

Le contrôle de taille rattrape d'autres cas, comme une base vidée par erreur. Il ne remplace pas une vraie restauration.

</details>
