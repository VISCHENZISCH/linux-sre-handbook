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

## Une panne, pas à pas

Le site marche une fois sur deux, selon qui essaie. Deux répartiteurs se partagent l'adresse `10.0.0.10` avec Keepalived. Regarde qui la porte, sur **chacun** :

```bash
ip -br addr show | grep 10.0.0.10
```

Les deux répondent. C'est un *split-brain* : chaque machine croit l'autre morte et prend l'adresse. Le secours ne reçoit donc plus les annonces du titulaire.

```bash
sudo tcpdump -ni eth0 vrrp
```

Sur le secours, les paquets de `10.0.0.11` arrivent bien. Le réseau est bon, c'est le pare-feu local qui les jette ensuite : `tcpdump` voit les paquets **avant** lui. Keepalived utilise VRRP, un protocole à part, ni TCP ni UDP. Ouvrir un port n'y change rien.

```bash
sudo iptables -I INPUT -p vrrp -s 10.0.0.11 -j ACCEPT    # l'autre répartiteur
```

Fais la même chose de l'autre côté, puis écris la règle dans la configuration de ton pare-feu, sinon elle disparaîtra au redémarrage.

Pour une base de données, deux primaires en même temps sont bien plus graves : chacun accepte des écritures différentes. C'est pour ça que Patroni s'appuie sur un vote, avec etcd par exemple.

## Les erreurs fréquentes

- **Voter à deux.** Il faut une majorité. À deux, si l'un tombe, l'autre n'en a plus. Prends trois votants, dans trois zones si possible.
- **Garder les sessions en mémoire.** Une instance tombe et ses utilisateurs sont déconnectés. Range les sessions dans Redis ou en base.
- **Tester la base dans le contrôle de santé.** Elle ralentit, toutes les instances se déclarent malades, et le répartiteur n'a plus personne.
- **Oublier la durée de vie du DNS.** Avec un TTL d'une journée, des visiteurs iront encore à l'ancienne adresse le lendemain. Baisse-le avant une migration.

## IaaS, PaaS, SaaS

La vraie question est : qui se lève la nuit ?

- **IaaS** (EC2, Compute Engine) : le fournisseur gère le matériel, toi le système et au-dessus.
- **PaaS** (App Service, Heroku) : tu ne gères que ton application et tes données.
- **SaaS** (Gmail, Salesforce) : tu gères les comptes et ce que tu y mets.

Dans les trois cas, tes données et tes accès restent ta responsabilité.

## Exercice

Trois serveurs se partagent le trafic, chacun à 75 % de sa capacité. « On a trois machines, on est redondants. » Est-ce vrai ? À partir de combien de serveurs l'est-on ?

<details>
<summary>Voir la correction</summary>

Non. Le trafic représente 3 × 75 = 225 % d'un serveur. Si l'un tombe, les deux autres doivent en prendre 112 % chacun. Ils saturent, et la panne d'une machine devient une panne complète.

| Serveurs | Charge normale | Après la perte d'un serveur |
|---|---|---|
| 3 | 75 % | 112 % |
| 4 | 56 % | 75 % |
| 5 | 45 % | 56 % |

Il en faut **quatre**. La règle : avec N serveurs, ne dépasse pas (N − 1) / N de la capacité. À trois, c'est 66 %, et moins en pratique pour garder une marge.

Un déploiement retire aussi un serveur à la fois. Si l'un tombe à ce moment-là, il t'en manque deux.

</details>
