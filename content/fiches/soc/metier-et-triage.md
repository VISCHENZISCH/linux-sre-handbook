On imagine des pirates sur grand écran. En vrai, le métier consiste surtout à lire, comparer, douter et bien écrire.

## Ce que fait un analyste SOC

Un SOC (*Security Operations Center*) surveille, détecte et répond. L'analyste reçoit des alertes et doit répondre à une seule question : **est-ce un incident ?**

| Niveau | Rôle | Question type |
|---|---|---|
| N1 | Trier les alertes, écarter les faux positifs | Cette alerte est-elle réelle ? |
| N2 | Enquêter, mesurer l'étendue | Quelles machines sont touchées ? |
| N3 | Chasser les menaces, écrire des détections | Qu'est-ce que nos règles ne voient pas ? |

## Trier une alerte en dix minutes

1. **Lire l'alerte et la règle.** Que détecte-t-elle exactement ?
2. **Identifier l'actif.** Poste d'un stagiaire ou contrôleur de domaine ?
3. **Identifier le compte.** Utilisateur, administrateur, compte de service ?
4. **Regarder autour.** Que s'est-il passé 15 minutes avant et après ?
5. **Comparer à l'habitude.** Est-ce déjà arrivé ? À la même heure ?
6. **Enrichir.** Réputation de l'IP, du domaine, du hash.
7. **Décider et écrire.** Clôturer, surveiller ou escalader, avec la raison.

> **Attention à VirusTotal.** Un fichier envoyé devient consultable par d'autres. Cherche d'abord par **hash**. N'envoie jamais un document interne.

## Les quatre verdicts

| | Menace réelle | Pas de menace |
|---|---|---|
| **Alerte** | Vrai positif | Faux positif |
| **Pas d'alerte** | Faux négatif | Vrai négatif |

Le faux positif fatigue l'équipe. Le faux négatif laisse passer l'attaquant. Régler une règle, c'est choisir l'équilibre entre les deux.

Il existe aussi le *vrai positif bénin* : la règle a raison, mais l'action était autorisée, comme un test d'intrusion prévu.

## Écrire une bonne note de clôture

> Le 12/03 à 14:02 UTC, `svc-backup` a échoué 40 fois à se connecter à `SRV-DB01` depuis `10.2.4.18`. Cause : mot de passe changé à 13:55 (ticket CHG-1042), ancienne valeur encore dans la tâche planifiée. Aucune connexion réussie suspecte. Clôturé en faux positif. Action : mise à jour de la tâche par l'équipe système.

Qui, quoi, quand, où, la preuve, la décision. Un collègue doit comprendre sans te rappeler.
