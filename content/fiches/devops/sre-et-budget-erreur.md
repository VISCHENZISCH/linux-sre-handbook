Les développeurs veulent livrer, l'exploitation veut que rien ne bouge. Le budget d'erreur remplace cette dispute par un nombre.

## SLI, SLO, SLA

- **SLI** : ce que tu mesures. « 99,95 % des requêtes ont réussi ce mois-ci. »
- **SLO** : ce que tu vises. « Au moins 99,9 %. »
- **SLA** : ce que tu as promis au client, avec des conséquences si tu ne le tiens pas.

Mesure du point de vue de l'utilisateur. Un CPU à 90 % ne gêne personne. Une page de paiement qui met huit secondes, si.

## Le calcul

Avec un SLO de 99,9 %, tu acceptes 0,1 % d'échec. C'est ton budget.

| SLO | Panne tolérée sur 30 jours |
|---|---|
| 99 % | 7 h 12 min |
| 99,9 % | 43 min 12 s |
| 99,95 % | 21 min 36 s |
| 99,99 % | 4 min 19 s |

Ou en requêtes : sur un million, 99,9 % en autorise mille en erreur.

**Il reste du budget ?** On livre. **Il est épuisé ?** On arrête les nouveautés et on répare. La règle se décide à froid, avec le produit, avant l'incident.

100 % n'est pas un bon objectif : chaque neuf de plus coûte très cher, et le réseau de l'utilisateur tombe plus souvent que ça.

## Alerter au bon moment

Une alerte doit demander une action humaine, maintenant. Alerte sur la **vitesse** à laquelle le budget se consomme (*burn rate*). À 1, il sera vide pile à la fin de la période. Google propose de réveiller quelqu'un à 14,4 sur une heure : 2 % du budget mensuel viennent de partir.

## Une panne, pas à pas

SLO de 99,9 % sur 30 jours. À 14 h, une nouvelle version sort, et 2 % des requêtes échouent. Personne ne crie : 98 % du trafic passe.

```text
vitesse = taux d'erreur / taux toléré = 2 % / 0,1 % = 20
budget vide en 30 jours / 20 = 36 heures
```

Une panne « légère » mange donc un mois de budget en un jour et demi. Voici la suite :

| Heure | Ce qui se passe |
|---|---|
| 14 h 00 | La version sort, 2 % d'erreurs |
| 14 h 43 | La moyenne sur une heure dépasse 1,44 % : l'alerte part |
| 14 h 50 | Retour à la version précédente |
| 14 h 55 | L'alerte s'arrête |

Une panne totale aurait déclenché la même alerte en moins d'une minute. Plus c'est grave, plus elle part vite.

Et pourquoi s'arrête-t-elle si tôt ? Google conseille d'exiger aussi que les **5 dernières minutes** dépassent le seuil. Sans cette deuxième fenêtre, elle sonnerait encore longtemps après la réparation.

## Les erreurs fréquentes

- **Promettre au client le même chiffre que l'objectif interne.** Garde le SLA en dessous du SLO. Tu seras prévenu avant de devoir rembourser.
- **Fixer l'objectif sans regarder le passé.** Mesure un mois d'abord. Un SLO jamais tenu finit ignoré.
- **En définir vingt.** Deux ou trois par service, sur ce que les gens font vraiment : se connecter, chercher, payer.
- **Viser plus haut que ses dépendances.** Si le prestataire de paiement tient 99,9 %, tu ne tiendras pas 99,99 % sans solution de secours.

## Le travail qui use

Le *toil* est manuel, répétitif, automatisable, et grandit avec le service. Google le limite à la moitié du temps de ses SRE. Note-le pendant deux semaines : tu sauras quoi automatiser en premier.

## Après l'incident

Un post-mortem sans coupable cherche ce qui a rendu l'erreur possible. « Paul a lancé la mauvaise commande » n'est pas une cause. « La commande de prod et celle de test se ressemblent à une lettre près » en est une, et elle se corrige.

## Exercice

Ton service reçoit 12 millions de requêtes en 30 jours, réparties régulièrement. Le SLO est de 99,9 %. Au dixième jour, tu comptes 9 000 erreurs. Quelle part du budget as-tu consommée, à quelle vitesse, et que décides-tu ?

<details>
<summary>Voir la correction</summary>

Le budget est de 0,1 % de 12 millions, soit **12 000 erreurs**. Tu en as consommé 9 000, donc **75 %**, en un tiers de la période.

```text
vitesse = 75 % / 33,3 % = 2,25
reste   = 3 000 erreurs, à 900 par jour = un peu plus de 3 jours
```

À ce rythme, tout sera consommé vers le treizième jour. Aucune alerte à 14,4 n'a sonné : c'est une fuite lente, pas un incendie. Google prévoit pour ce cas une alerte plus douce, sur trois jours, qui ouvre un ticket sans réveiller personne.

La décision : fais passer la recherche de ces erreurs avant les nouveautés dès maintenant, sans attendre que le budget soit vide. Commence par les regrouper par route, car quelques-unes expliquent souvent presque tout.

</details>
