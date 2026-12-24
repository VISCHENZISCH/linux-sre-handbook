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

### Une enquête, pas à pas

Une alerte signale des échecs SSH sur `srv-web`. Regarde ce que fait cette adresse, du début à la fin :

```bash
sudo grep -h "203.0.113.50" /var/log/auth.log /var/log/auth.log.1
```

```text
02:14:07 sshd[4021]: Failed password for root from 203.0.113.50 port 50112 ssh2
02:14:09 sshd[4021]: Failed password for root from 203.0.113.50 port 50112 ssh2
02:31:55 sshd[4388]: Accepted password for deploy from 203.0.113.50 port 51840 ssh2
```

La troisième ligne change tout : l'attaquant est **entré**. Cherche ensuite ce que `deploy` a fait à partir de 02 h 31 :

```bash
sudo journalctl --since "02:31" --until "03:30" _COMM=sudo
sudo grep -hE "useradd|new user|session opened for user" /var/log/auth.log
last -F deploy
```

```text
02:33:10 sudo: deploy : COMMAND=/usr/sbin/useradd -m -G sudo support2
02:33:41 sshd[4419]: Accepted publickey for support2 from 203.0.113.50
```

En deux minutes, il s'est créé un compte administrateur avec sa propre clé. Changer le mot de passe de `deploy` ne suffirait donc pas.

Tu as l'heure d'entrée, le compte, la méthode et la porte de secours. Escalade avec ces quatre éléments, puis cherche `203.0.113.50` et `support2` sur **les autres serveurs**.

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

## Les erreurs fréquentes

- **Chercher un fichier qui n'existe plus.** Depuis Debian 12, `rsyslog` n'est plus installé par défaut. Sans lui, pas de `auth.log` : lis `journalctl -u ssh`.
- **Oublier les journaux archivés.** `grep` ne lit pas les `.gz`. Utilise `zgrep`, et vérifie jusqu'où remonte l'historique.
- **Croire les journaux d'une machine compromise.** Un administrateur peut les effacer. Seule la copie envoyée ailleurs en temps réel fait foi.
- **Compter sur 4688 sans l'avoir réglé.** Par défaut, il ne contient pas la ligne de commande. Active-la par stratégie de groupe, ou utilise Sysmon.

## Exercice

Raconte ce qui s'est passé sur `SRV-DB01`, en une phrase par ligne. Que fais-tu en premier ?

```text
03:02:11  4625 ×34  compte admin-sauve, type 3, depuis 10.2.4.77
03:04:50  4624      compte admin-sauve, type 3, depuis 10.2.4.77
03:04:50  4672      compte admin-sauve
03:05:22  7045      nouveau service « WinUpdSvc », C:\Windows\Temp\u.exe
03:19:03  1102      journal de sécurité effacé
```

<details>
<summary>Voir la correction</summary>

1. Quelqu'un essaie des mots de passe par le réseau, depuis une machine **interne**.
2. Il trouve le bon.
3. Ce compte est administrateur du serveur.
4. Il installe un service au nom rassurant. Un programme lancé depuis `Temp` n'a rien d'une mise à jour Windows.
5. Un quart d'heure plus tard, il efface ses traces.

Isole `SRV-DB01` **et** `10.2.4.77`. Cette dernière est sans doute déjà compromise : c'est de là que vient l'attaque. Désactive ensuite `admin-sauve`, puis cherche partout ailleurs ce compte, ce nom de service et l'empreinte de `u.exe`.

L'effacement local ne change rien si les journaux partaient déjà vers le SIEM. C'est même grâce à lui que tu lis ces lignes.

</details>
