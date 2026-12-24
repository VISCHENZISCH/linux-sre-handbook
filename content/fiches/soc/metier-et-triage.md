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

## Une alerte, pas à pas

« Voyage impossible : `a.diallo` s'est connecté depuis Paris à 08 h 12, puis depuis Singapour à 08 h 31. » Personne ne fait ce trajet en 19 minutes.

**Commence par l'explication banale.** À qui appartient l'adresse de Singapour ? Si c'est le VPN de l'entreprise ou un opérateur mobile, l'alerte s'arrête peut-être là.

Ici, c'est un hébergeur. Compare les deux connexions :

| | 08 h 12 | 08 h 31 |
|---|---|---|
| Pays | France | Singapour |
| Réseau | Fibre grand public | Hébergeur |
| Appareil | Portable connu | Inconnu |
| MFA | Validé | Déjà satisfait par la session |

La dernière ligne compte le plus. La seconde connexion n'a pas eu à valider le MFA, comme si elle **continuait** la première. Ça ressemble à un cookie de session volé.

**Regarde la suite.** À 08 h 34, une règle de messagerie range tous les messages contenant « facture » dans un dossier caché. Personne ne fait ça par accident.

**Vérifie avec la personne, par téléphone.** Pas par courriel : l'attaquant le lirait. Elle est à Paris et n'a rien créé.

**Décide.** Vrai positif. Escalade, révoque les sessions, réinitialise le mot de passe, supprime la règle. Puis cherche si d'autres comptes se sont connectés depuis cette adresse.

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

## Les erreurs fréquentes

- **Clore parce que « ça arrive tout le temps ».** C'est la cachette idéale. Si la règle se trompe souvent, corrige-la.
- **Chercher ce qui confirme ta première idée.** Demande-toi plutôt quel indice te ferait changer d'avis, et va le regarder.
- **Garder une alerte trop longtemps.** Au bout de vingt minutes sans réponse, escalade avec ce que tu sais. Ce n'est pas un échec.
- **Écrire « RAS ».** Dans trois mois, personne ne saura ce que tu as vérifié.

## Exercice

Donne le verdict de chaque situation.

1. Un scanner de ports est détecté. C'est l'audit annuel, prévu et annoncé.
2. Une règle « PowerShell suspect » se déclenche sur le script d'inventaire quotidien, qu'elle n'aurait jamais dû viser.
3. Un client signale une fuite de données. Aucune alerte n'a sonné.
4. Un compte de service se connecte à 3 h depuis un pays où l'entreprise n'a personne. L'équipe confirme que ce n'est pas elle.

<details>
<summary>Voir la correction</summary>

1. **Vrai positif bénin.** La règle a vu juste, l'action était autorisée. Ajoute une exception limitée à cette adresse et à ces dates.
2. **Faux positif.** La règle est trop large. Affine-la au lieu de clore la même alerte chaque jour.
3. **Faux négatif.** Le plus grave des quatre. Demande-toi si les journaux existaient, puis si une règle les regardait.
4. **Vrai positif.** Escalade tout de suite. Un compte de service n'a en général pas de MFA, et souvent beaucoup de droits.

</details>
