Une application lancée dans un `screen` finit par mourir un dimanche. Un service systemd redémarre tout seul, écrit ses journaux au bon endroit et peut tourner avec très peu de droits.

## Un service correct

```ini /etc/systemd/system/webapp.service
[Unit]
Description=Webapp
After=network-online.target
Wants=network-online.target

[Service]
User=webapp
ExecStart=/opt/webapp/bin/webapp
Restart=on-failure
RestartSec=5s

NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=/var/lib/webapp

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now webapp
systemd-analyze security webapp     # note l'isolation du service
```

`ProtectSystem=strict` met tout le système de fichiers en lecture seule. Il faut donc déclarer avec `ReadWritePaths` les dossiers où l'application écrit. C'est l'oubli classique.

`After=` règle l'**ordre** de démarrage, pas la dépendance. Pour exiger un autre service, ajoute `Requires=` ou `Wants=`.

## Modifier sans casser

Ne touche pas au fichier livré par un paquet : la prochaine mise à jour peut l'écraser. Pose tes réglages à côté.

```bash
sudo systemctl edit nginx           # crée un fichier override.conf
systemctl cat nginx                 # l'unité et ses ajouts, dans l'ordre
sudo systemctl restart nginx
sudo systemctl revert nginx         # retire tous tes ajouts
```

Une exception surprend tout le monde : `ExecStart=` ne se remplace pas, il s'ajoute. Vide-le d'abord avec une ligne `ExecStart=` seule, puis écris la nouvelle.

## Une panne, pas à pas

Tu viens de déployer. Le site ne répond plus.

```bash
systemctl status webapp
journalctl -u webapp -n 30 --no-pager
```

```text
Active: activating (auto-restart) (Result: exit-code)
Process: 4121 ExecStart=/opt/webapp/bin/webapp (code=exited, status=203/EXEC)
```

`203/EXEC` veut dire que systemd n'a même pas réussi à lancer le programme. Inutile de chercher un bug dans le code : il n'a pas tourné.

```bash
ls -l /opt/webapp/bin/webapp        # existe-t-il, est-il exécutable ?
head -1 /opt/webapp/bin/webapp      # un script : l'interpréteur existe-t-il ?
```

Ici, le fichier est arrivé sans le droit d'exécution. `sudo chmod +x`, un redémarrage, et le site revient. Corrige ensuite le script de déploiement, sinon la panne reviendra avec la prochaine version.

| Code | Ce que systemd n'a pas pu faire |
|---|---|
| `200/CHDIR` | Entrer dans `WorkingDirectory` |
| `203/EXEC` | Lancer le programme |
| `217/USER` | Trouver l'utilisateur de `User=` |
| `226/NAMESPACE` | Préparer l'isolation. Souvent, un dossier de `ReadWritePaths` n'existe pas |

## Les erreurs fréquentes

- **Oublier `daemon-reload`.** Tu modifies l'unité, tu redémarres, et l'ancienne version tourne encore.
- **Confondre `start` et `enable`.** Le premier lance maintenant. Le second lance au démarrage de la machine. `enable --now` fait les deux.
- **Relancer en boucle.** Au-delà de 5 démarrages en 10 secondes, systemd abandonne avec `start-limit-hit`. Corrige la cause, puis `systemctl reset-failed webapp`.
- **Écrire un secret dans `Environment=`.** Tout utilisateur de la machine peut le lire avec `systemctl show`. Utilise `LoadCredential=`.

## Mettre à jour sans surprise

```bash
sudo apt update && apt list --upgradable   # regarder d'abord
sudo apt upgrade
sudo apt-mark hold postgresql-17           # bloquer une version
apt-mark showhold
```

Un paquet bloqué ne reçoit plus ses correctifs de sécurité. Note la raison et une date pour le débloquer.

## Exercice

Ce service plante toutes les 5 secondes, depuis des heures. Pourtant, systemd ne l'arrête jamais avec `start-limit-hit`. Pourquoi, et comment lui dire d'abandonner après 5 échecs en 2 minutes ?

```ini webapp.service
[Service]
ExecStart=/opt/webapp/bin/webapp
Restart=on-failure
RestartSec=5s
```

<details>
<summary>Voir la correction</summary>

La limite par défaut est de 5 démarrages en 10 secondes. Avec une pause de 5 secondes, il n'y en a que deux ou trois dans cette fenêtre : la limite n'est jamais atteinte.

Il faut élargir la fenêtre. Ces deux réglages vont dans `[Unit]`, pas dans `[Service]` :

```ini webapp.service
[Unit]
StartLimitIntervalSec=120
StartLimitBurst=5
```

Le service passe alors en échec. `systemctl --failed` le montre, et ta supervision peut t'alerter. C'est mieux qu'une boucle silencieuse.

</details>
