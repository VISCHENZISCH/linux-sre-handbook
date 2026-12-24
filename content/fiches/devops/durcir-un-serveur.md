Un serveur exposé reçoit ses premières tentatives de connexion en quelques minutes. Ce n'est pas personnel, ce sont des robots. Voici de quoi les décourager.

## SSH : des clés, pas de mots de passe

```text
# /etc/ssh/sshd_config.d/10-durcissement.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AllowUsers deployer admin
```

```bash
sudo sshd -t && sudo systemctl reload ssh    # « sshd » sur RHEL
```

**Garde ta session ouverte** et teste la connexion dans un autre terminal. Si tu t'es trompé, c'est ta seule porte de sortie.

Changer le port 22 réduit le bruit dans les journaux. Ça n'arrête pas quelqu'un qui te vise.

## Un pare-feu qui refuse par défaut

```bash
sudo ufw default deny incoming
sudo ufw allow OpenSSH        # avant « enable », sinon tu t'enfermes dehors
sudo ufw allow 80,443/tcp
sudo ufw enable
```

**Attention avec Docker** : un port publié avec `-p` passe à côté des règles UFW. Publie sur `127.0.0.1:8080:80` si seul un proxy local doit y accéder.

## Ensuite

- `fail2ban` bannit les adresses qui insistent.
- `unattended-upgrades` installe seul les correctifs de sécurité.
- `sudo lynis audit system` te donne une liste de points à améliorer.

Les CIS Benchmarks vont beaucoup plus loin. N'applique pas tout d'un coup : certaines règles cassent des applications.
