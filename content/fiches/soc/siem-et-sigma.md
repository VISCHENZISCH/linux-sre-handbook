Un SIEM ne détecte rien tout seul. Il répond aux questions que tu lui poses, et une règle est une question posée en continu.

## Ce que fait un SIEM

Un SIEM collecte les journaux, les met au même format, les relie entre eux et alerte. Exemples : Splunk, Microsoft Sentinel, Elastic, Wazuh.

Ne le confonds pas avec :

- **EDR** : agent sur le poste, voit les processus et peut isoler la machine.
- **XDR** : EDR élargi au réseau, à la messagerie et au cloud.
- **SOAR** : automatise la réponse avec des playbooks.

## Une règle Sigma

Sigma est aux journaux ce que YARA est aux fichiers : un format commun, converti ensuite vers ton SIEM.

```yaml office-powershell.yml
title: PowerShell lancé par une application Office
status: experimental
logsource:
  category: process_creation
  product: windows
detection:
  selection:
    ParentImage|endswith:
      - '\WINWORD.EXE'
      - '\EXCEL.EXE'
    Image|endswith:
      - '\powershell.exe'
      - '\pwsh.exe'
  condition: selection
falsepositives:
  - Macros internes légitimes
level: high
tags:
  - attack.execution
  - attack.t1059.001
```

```bash
# Convertir pour Splunk
sigma convert -t splunk -p sysmon regle.yml
```

## Trois recherches utiles

**Force brute réussie**, en SPL (Splunk) :

```text
index=windows EventCode IN (4624, 4625)
| stats count(eval(EventCode=4625)) AS echecs,
        count(eval(EventCode=4624)) AS succes
        BY src_ip, user
| where echecs > 20 AND succes > 0
```

**Password spraying** : une IP, beaucoup de comptes, peu d'essais par compte.

```text
index=windows EventCode=4625
| bin _time span=15m
| stats dc(user) AS comptes BY src_ip, _time
| where comptes > 15
```

La même idée en KQL (Sentinel) :

```text
SecurityEvent
| where EventID == 4625
| summarize comptes = dcount(TargetUserName)
    by IpAddress, bin(TimeGenerated, 15m)
| where comptes > 15
```

Les seuils sont des points de départ : règle-les sur ton propre trafic.

## Une panne, pas à pas

La règle « force brute réussie » n'a rien signalé depuis trois semaines. Bonne nouvelle ? Avant, elle sonnait deux fois par semaine.

**Une règle muette a deux explications :** il ne se passe rien, ou elle ne voit plus rien. Demande à chaque machine quand elle a parlé pour la dernière fois :

```text
| tstats latest(_time) AS dernier WHERE index=windows BY host
| eval retard_h = round((now() - dernier) / 3600, 1)
| where retard_h > 24
| sort - retard_h
```

```text
host      retard_h
DC01      509.3
DC02      509.1
```

Les deux contrôleurs de domaine se taisent depuis 21 jours, soit la date de la dernière mise à jour des agents. La règle va bien, ce sont les journaux qui n'arrivent plus.

Rétablis la collecte, puis **rejoue** la règle sur ces trois semaines. Si les machines ont gardé leurs journaux, l'agent peut souvent les renvoyer.

Fais ensuite de cette recherche une alerte à part entière. Une source importante qui se tait doit sonner en une heure. Un attaquant commence parfois par là.

Attention, `tstats` ne montre que les machines déjà vues pendant la période choisie. Compare avec ton inventaire pour trouver celles qui n'ont **jamais** envoyé.

## Avant de mettre une règle en production

1. Rejoue-la sur 30 jours de journaux.
2. Compte les alertes par jour. Au-delà de quelques-unes, affine-la.
3. Écris ce que l'analyste doit faire quand elle se déclenche.

## Les erreurs fréquentes

- **Copier une règle sans vérifier les champs.** Elle cherche `src_ip`, tes journaux disent `IpAddress`. Aucune erreur, juste zéro résultat, pour toujours.
- **Ne jamais la tester.** Provoque l'événement sur une machine de test et regarde si l'alerte arrive.
- **Écrire des exceptions trop larges.** Exclure `C:\Outils\` entier, c'est indiquer à l'attaquant où poser ses fichiers.
- **Collecter tout « au cas où ».** Le stockage coûte cher et noie l'utile. Pars des questions que tu veux poser.

## Exercice

La règle Sigma plus haut sonne chaque matin : `EXCEL.EXE` lance `powershell.exe -File C:\Outils\rapport.ps1`, le rapport légitime de la comptabilité. Ajoute une exception. Quel risque garde-t-elle ?

<details>
<summary>Voir la correction</summary>

On ajoute un filtre, puis on le retire de la sélection :

```yaml office-powershell-v2.yml
detection:
  selection:
    ParentImage|endswith:
      - '\WINWORD.EXE'
      - '\EXCEL.EXE'
    Image|endswith:
      - '\powershell.exe'
      - '\pwsh.exe'
  filter_rapport:
    ParentImage|endswith: '\EXCEL.EXE'
    CommandLine|endswith: '-File C:\Outils\rapport.ps1'
    User|contains: 'compta'
  condition: selection and not filter_rapport
```

`endswith` est plus strict que `contains` : avec `contains`, il suffirait d'ajouter ce chemin quelque part dans une autre commande. Limiter au compte de la comptabilité réduit encore le trou.

Il reste un risque : si quelqu'un peut **modifier** `rapport.ps1`, il passe sans bruit. Retire le droit d'écriture sur ce fichier et surveille ses modifications. Mieux encore, remplace la macro par une tâche planifiée, et supprime l'exception.

</details>
