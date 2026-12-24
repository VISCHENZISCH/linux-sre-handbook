Le jour de l'incident, personne ne lit un document de quarante pages. Ces étapes tiennent en tête.

## Les six étapes

Le modèle PICERL du SANS reste le plus simple à retenir. Depuis 2025, le NIST rattache plutôt la réponse aux fonctions de son cadre CSF 2.0 : l'idée est la même, mais la préparation y prend plus de place.

1. **Préparation** : contacts, accès, sauvegardes testées, procédures.
2. **Identification** : confirmer l'incident et son étendue.
3. **Confinement** : arrêter la propagation.
4. **Éradication** : retirer l'attaquant et la faille d'entrée.
5. **Rétablissement** : remettre en service et surveiller de près.
6. **Leçons apprises** : compte rendu sans chercher de coupable.

> **L'erreur fréquente.** Nettoyer trop vite. Supprimer un malware sans connaître l'étendue prévient l'attaquant, qui garde ses autres accès.

## Conserver les preuves

Collecte du plus volatil au plus durable : **mémoire, connexions et processus, disque, journaux distants**. Isole du réseau, mais n'éteins pas la machine si la mémoire compte : un redémarrage l'efface.

```bash
# Premier état d'une machine Linux suspecte
date -u
ss -tupan
ps auxwwf
lsof +L1                       # fichiers supprimés encore ouverts
ls -la /proc/*/exe 2>/dev/null | grep deleted
systemctl list-timers --all
cat /etc/crontab; ls -la /etc/cron.*
find / -xdev -mtime -2 -type f 2>/dev/null | head -100
```

Écris les résultats sur un support externe, calcule leur empreinte avec `sha256sum` et note qui a fait quoi. Si la machine est compromise par un rootkit, ses propres commandes peuvent mentir.

## Un incident, pas à pas

`srv-web` est à 100 % de CPU depuis la nuit. `top` montre un processus `kworkerds`, lancé par `www-data`. Le nom imite les tâches du noyau, mais celles-ci tournent en root.

**1. Observe sans rien toucher.**

```bash
sudo ls -l /proc/6120/exe /proc/6120/cwd
sudo ss -tnp | grep 'pid=6120'
```

```text
/proc/6120/exe -> /tmp/.x/kworkerds (deleted)
ESTAB  10.0.0.5:44102  198.51.100.7:3333
```

Le programme a effacé son propre fichier. C'est un mineur de cryptomonnaie, connecté à son serveur.

**2. Garde la preuve.** Tant que le processus vit, le noyau garde une copie du fichier effacé :

```bash
sudo cp /proc/6120/exe /mnt/preuves/kworkerds
sha256sum /mnt/preuves/kworkerds
```

Le tuer trop tôt aurait détruit cette copie.

**3. Isole**, avec le pare-feu ou le groupe de sécurité. Garde seulement ton propre accès.

**4. Cherche ce qui le relance, puis l'entrée.**

```bash
sudo crontab -l -u www-data
sudo find /var/www -name '*.php' -newermt '2026-03-01' -ls
```

Tu trouves un `image.php` déposé dans le dossier des envois : le site acceptait n'importe quel fichier.

**5. Reconstruis.** Corrige le formulaire, redéploie sur une machine neuve et change tous les secrets que `www-data` pouvait lire. Nettoyer l'ancienne laisserait toujours un doute.

Un mineur fait du bruit. Celui qui est entré par la même porte pour voler des données n'en fait pas : cherche aussi ses traces.

## Rançongiciel : la première heure

1. Isoler les machines touchées du réseau, sans les éteindre.
2. Déconnecter et protéger les **sauvegardes**.
3. Désactiver les comptes compromis.
4. Prévenir la direction et le juridique par un canal **hors** du réseau touché.
5. Identifier la famille et le point d'entrée.
6. Restaurer seulement après avoir fermé ce point d'entrée.

En cas de fuite de données personnelles, le RGPD impose une notification à l'autorité **sous 72 heures** après en avoir pris connaissance, sauf si le risque pour les personnes est improbable.

## Les mesures qui comptent

- **MTTD** : temps moyen pour détecter.
- **MTTR** : temps moyen pour répondre ou rétablir. Précise toujours lequel.
- **Dwell time** : durée de présence de l'attaquant avant sa découverte.

## Les erreurs fréquentes

- **Parler de l'incident sur la messagerie compromise.** L'attaquant lit tes plans. Prépare un autre canal à l'avance.
- **Restaurer une sauvegarde prise après l'intrusion.** Tu remets l'attaquant en place. Trouve d'abord la date d'entrée.
- **Ne changer qu'un mot de passe.** Pense aux clés SSH, aux jetons d'API, aux sessions ouvertes et aux comptes de service.
- **Ne rien noter pendant l'action.** Une personne écrit l'heure et chaque geste. Deux jours après, plus personne ne s'en souvient.

## Exercice

Calcule le temps de présence de l'attaquant, le temps pour confiner et le temps pour rétablir. Quand expire le délai du RGPD ?

```text
02/03 22:10  l'attaquant entre par une faille du site
09/03 08:30  première alerte
09/03 10:00  fuite de données personnelles constatée
09/03 11:00  serveur isolé
10/03 18:00  service rétabli
```

<details>
<summary>Voir la correction</summary>

- **Présence avant découverte** : du 02/03 à 22 h 10 au 09/03 à 08 h 30, soit **6 jours, 10 heures et 20 minutes**.
- **Confinement** : 2 h 30 après l'alerte.
- **Rétablissement** : 33 h 30 après l'alerte.
- **RGPD** : les 72 heures partent du moment où tu as **connaissance** de la violation, ici le 09/03 à 10 h. Le délai expire le **12/03 à 10 h**. Tu peux envoyer une première notification incomplète, puis la compléter.

L'équipe a réagi vite. Le vrai problème est la semaine de silence avant la première alerte. C'est là que la suite du travail doit porter : quel journal aurait pu montrer l'entrée ?

</details>
