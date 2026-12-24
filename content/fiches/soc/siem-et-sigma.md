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

## Avant de mettre une règle en production

1. Rejoue-la sur 30 jours de journaux.
2. Compte les alertes par jour. Au-delà de quelques-unes, affine-la.
3. Écris ce que l'analyste doit faire quand elle se déclenche.
