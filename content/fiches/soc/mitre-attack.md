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

## Un incident, pas à pas

Trois lignes de Sysmon, sur le même poste, en neuf minutes. Traduis-les.

```text
10:02  WINWORD.EXE → powershell.exe -enc SQBFAFgA…
10:05  powershell.exe → schtasks.exe /create /tn "Mise à jour" /sc onlogon …
10:11  powershell.exe ouvre lsass.exe (événement 10)
```

| Heure | Ce que l'attaquant veut | Technique |
|---|---|---|
| 10 h 02 | Exécuter son code | T1059.001 PowerShell |
| 10 h 05 | Revenir après un redémarrage | T1053.005 Tâche planifiée |
| 10 h 11 | Voler des mots de passe | T1003.001 Mémoire de LSASS |

La traduction ne sert pas qu'au rapport. Elle te dit **où regarder** :

- **Avant.** Il manque l'accès initial. Word a ouvert un document : cherche le courriel, et les autres destinataires.
- **Après.** Avec des mots de passe volés, l'étape suivante est souvent le déplacement latéral. Cherche des connexions 4624 depuis ce poste vers les serveurs.

Chaque trou dans la chaîne est une question. Soit l'attaquant n'a pas fait cette étape, soit tu ne l'as pas vue.

## Les erreurs fréquentes

- **Colorier une case en vert parce qu'une règle existe.** PowerShell a des centaines d'usages, ta règle en voit un. Note plutôt : journaux présents, règle écrite, règle testée.
- **Confondre tactique et technique.** « Persistance » est un but, « tâche planifiée » un moyen. On détecte des moyens.
- **Accuser un groupe à partir des techniques.** Presque tous utilisent PowerShell et le phishing.
- **Tester en production sans prévenir.** Atomic Red Team lance de vraies techniques. Prends une machine isolée et préviens l'équipe.

## Exercice

L'attaquant recompile son outil et change de serveur. Laquelle de ces trois règles marche encore, et pourquoi ?

1. L'empreinte SHA-256 du fichier est `9f86d0…`.
2. Une connexion part vers `198.51.100.7`.
3. Un processus qui n'est pas un outil de sécurité connu lit la mémoire de `lsass.exe`.

<details>
<summary>Voir la correction</summary>

Seule la **troisième**. Un fichier recompilé a une autre empreinte. Un nouveau serveur a une autre adresse. Mais pour voler des mots de passe en mémoire, il faut toujours lire LSASS : c'est tout en haut de la pyramide.

Elle demande plus de travail. Il faut Sysmon 10 bien réglé, et une liste des programmes qui lisent LSASS pour de bonnes raisons, comme l'antivirus.

Garde quand même les deux premières. Elles sont gratuites, précises, et utiles pour chercher **dans le passé** : cette adresse a-t-elle déjà été contactée ? Donne-leur seulement une date de fin.

</details>
