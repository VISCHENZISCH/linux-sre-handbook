La matrice impressionne au premier regard. Prends-la comme un dictionnaire : on l'ouvre quand on cherche un mot.

## À quoi sert ATT&CK

MITRE ATT&CK catalogue ce que font réellement les attaquants. Il donne un vocabulaire commun : « T1059.001 » veut dire la même chose dans tous les SOC.

- **Tactique** : le but. *Pourquoi ?* Exemple : obtenir un accès initial.
- **Technique** : la méthode. *Comment ?* Exemple : le phishing (T1566).
- **Procédure** : la réalisation précise par un groupe donné.

## Suivre une attaque

| Étape | Tactique | Technique | Trace à chercher |
|---|---|---|---|
| 1 | Accès initial | T1566 Phishing | Journal de messagerie |
| 2 | Exécution | T1059.001 PowerShell | Sysmon 1, événement 4104 |
| 3 | Persistance | T1053.005 Tâche planifiée | Événement 4698 |
| 4 | Accès aux identifiants | T1003.001 Mémoire de LSASS | Sysmon 10 |
| 5 | Déplacement latéral | T1021.001 RDP | 4624, type 10 |
| 6 | Exfiltration | T1041 Par le canal C2 | Volume sortant, proxy |

## La pyramide de la douleur

Plus un indicateur est difficile à changer pour l'attaquant, plus il a de valeur pour toi.

| Indicateur | Pour le changer, l'attaquant doit |
|---|---|
| Hash de fichier | Recompiler : trivial |
| Adresse IP | Changer de serveur : facile |
| Domaine | En acheter un autre : simple |
| Artefacts réseau et système | Modifier son outil : agaçant |
| Outils | En trouver d'autres : difficile |
| **TTP (comportements)** | **Réapprendre son métier : très difficile** |

Bloquer un hash aide aujourd'hui. Détecter un comportement aide encore dans six mois.

## Bien l'utiliser

Ne cherche pas à colorier toute la matrice. Choisis les techniques des groupes qui visent ton secteur, vérifie que tu as les **journaux** nécessaires, écris la détection, puis **teste-la** avec Atomic Red Team sur une machine de laboratoire.
