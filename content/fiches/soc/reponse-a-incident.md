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
