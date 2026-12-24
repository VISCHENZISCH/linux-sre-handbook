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

## Le reste du calendrier

- **Chaque jour** : sauvegardes terminées, erreurs nouvelles.
- **Chaque semaine** : correctifs de sécurité, d'abord en préproduction.
- **Chaque mois** : restauration d'essai, comptes inutiles, certificats qui expirent.
