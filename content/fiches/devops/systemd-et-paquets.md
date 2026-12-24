Une application lancée dans un `screen` finit par mourir un dimanche. Un service systemd redémarre tout seul, écrit ses journaux au bon endroit et peut tourner avec très peu de droits.

## Un service correct

```ini
# /etc/systemd/system/webapp.service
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

## Mettre à jour sans surprise

```bash
sudo apt update && apt list --upgradable   # regarder d'abord
sudo apt upgrade
sudo apt-mark hold postgresql-17           # bloquer une version
apt-mark showhold
```

Un paquet bloqué ne reçoit plus ses correctifs de sécurité. Note la raison et une date pour le débloquer.
