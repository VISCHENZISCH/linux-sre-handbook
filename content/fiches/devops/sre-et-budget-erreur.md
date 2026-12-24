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

## Le travail qui use

Le *toil* est manuel, répétitif, automatisable, et grandit avec le service. Google le limite à la moitié du temps de ses SRE. Note-le pendant deux semaines : tu sauras quoi automatiser en premier.

## Après l'incident

Un post-mortem sans coupable cherche ce qui a rendu l'erreur possible. « Paul a lancé la mauvaise commande » n'est pas une cause. « La commande de prod et celle de test se ressemblent à une lettre près » en est une, et elle se corrige.
