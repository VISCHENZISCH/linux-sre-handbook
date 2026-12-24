Il existe des centaines d'identifiants d'événements. Une quinzaine suffit pour la plupart des enquêtes.

## Linux

| Source | Ce qu'on y trouve |
|---|---|
| `/var/log/auth.log` (Debian) | SSH, sudo, su |
| `/var/log/secure` (RHEL) | La même chose |
| `journalctl` | Tous les services systemd |
| `/var/log/audit/audit.log` | Appels système et fichiers surveillés par auditd |
| `last`, `lastb` | Connexions réussies et échouées |

```bash
# IP qui échouent le plus en SSH
grep "Failed password" /var/log/auth.log \
  | grep -oE "from [0-9.]+" | sort | uniq -c | sort -rn | head

# Connexions réussies
grep "Accepted" /var/log/auth.log

# Commandes lancées avec sudo aujourd'hui
journalctl _COMM=sudo --since today
```

**Le signal important** n'est pas la suite d'échecs, banale sur Internet. C'est un `Accepted` venant d'une IP qui échouait juste avant.

## Windows : les identifiants à retenir

| ID | Signification |
|---|---|
| 4624 | Connexion réussie |
| 4625 | Connexion échouée |
| 4672 | Privilèges spéciaux attribués à une session |
| 4688 | Nouveau processus |
| 4720 | Compte créé |
| 4732 | Membre ajouté à un groupe local |
| 4769 | Ticket de service Kerberos demandé |
| 7045 | Nouveau service installé (journal Système) |
| 1102 | Journal de sécurité effacé |

Un **1102** mérite presque toujours une enquête : peu de gens effacent ce journal par hasard.

Pour 4624 et 4625, regarde le **type de connexion** :

| Type | Signification |
|---|---|
| 2 | Au clavier |
| 3 | Réseau (partage de fichiers) |
| 5 | Service |
| 10 | Bureau à distance (RDP) |

## Sysmon

Sysmon ajoute les détails que Windows ne journalise pas par défaut.

| ID | Événement |
|---|---|
| 1 | Création de processus, avec hash et parent |
| 3 | Connexion réseau (désactivé par défaut) |
| 11 | Fichier créé |
| 22 | Requête DNS |

La **relation parent-enfant** est la meilleure piste : `WINWORD.EXE` qui lance `powershell.exe` n'est presque jamais normal.

## Règle d'or : l'heure

Mets tous les journaux en UTC et synchronise les machines avec NTP. Avec cinq minutes de décalage, tu peux inverser la cause et l'effet.
