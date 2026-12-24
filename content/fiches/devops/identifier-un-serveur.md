Tu viens de te connecter à une machine que personne n'a documentée. Voici comment la comprendre en quelques commandes, sans rien modifier.

## Qui écoute, et où

```bash
sudo ss -tlpn        # ports TCP en écoute, avec le programme
ps auxf              # processus en arbre
systemctl --failed   # services en échec
```

Un résultat simplifié :

```text
0.0.0.0:22       sshd
127.0.0.1:5432   postgres
0.0.0.0:8000     haproxy
```

Lis la colonne d'adresse avant celle du programme. `0.0.0.0` accepte tout le réseau, `127.0.0.1` seulement la machine elle-même. Ici, HAProxy est la porte d'entrée et PostgreSQL reste privé.

`netstat` donne la même chose, mais `ss` l'a remplacé.

## Remonter la chaîne

Suis le trajet d'une requête, maillon par maillon :

```text
client → HAProxy :8000 → application :9000 → PostgreSQL :5432
```

```bash
systemctl status webapp
systemctl cat webapp        # la vraie configuration du service
docker ps                   # si des conteneurs tournent
ls -l /proc/<pid>/cwd       # le dossier d'où il a été lancé
```

## Laisser une trace

Écris ce que tu as trouvé : rôle, propriétaire, dépendances. Vingt lignes dans le wiki suffisent, et la prochaine personne d'astreinte te remerciera. Ce sera peut-être toi.
