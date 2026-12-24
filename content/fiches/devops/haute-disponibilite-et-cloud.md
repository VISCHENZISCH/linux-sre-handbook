Prends ton schéma et barre un élément au hasard. Si tout s'arrête, tu as trouvé un SPOF, un point de défaillance unique.

## Les endroits où il se cache

| Couche | Solution courante |
|---|---|
| Entrée | Deux répartiteurs et une IP virtuelle (Keepalived) |
| Application | Plusieurs instances sans état local |
| Base de données | Un primaire, des réplicas, une bascule gérée (Patroni) |
| Réseau et électricité | Plusieurs zones ou salles |
| **Humain** | Deux personnes qui connaissent la procédure |

On oublie souvent le DNS, le certificat et le compte cloud dont une seule personne a le mot de passe.

## Un réplica n'est pas une sauvegarde

Un `DELETE` malheureux est répliqué aussitôt. Il te faut les deux.

La réplication asynchrone peut aussi perdre les dernières transactions lors d'une bascule. La réplication synchrone l'évite, au prix d'écritures plus lentes.

## Basculer exprès

```bash
patronictl list
patronictl switchover        # bascule planifiée, cluster en bonne santé
```

`failover` est fait pour les urgences et peut perdre des données. Pour un exercice, c'est `switchover`.

Il faut un nombre **impair** de votants, au moins trois. Avec deux, chacun peut croire que l'autre est mort et devenir primaire : c'est le *split-brain*.

## IaaS, PaaS, SaaS

La vraie question est : qui se lève la nuit ?

- **IaaS** (EC2, Compute Engine) : le fournisseur gère le matériel, toi le système et au-dessus.
- **PaaS** (App Service, Heroku) : tu ne gères que ton application et tes données.
- **SaaS** (Gmail, Salesforce) : tu gères les comptes et ce que tu y mets.

Dans les trois cas, tes données et tes accès restent ta responsabilité.
