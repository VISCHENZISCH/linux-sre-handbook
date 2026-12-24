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

## Une panne, pas à pas

Tu as copié ta clé sur le serveur, mais il la refuse :

```text
deployer@srv: Permission denied (publickey).
```

Le client ne dit pas pourquoi, exprès. La raison est dans le journal du serveur. Ouvre-le depuis ta session restée ouverte :

```bash
sudo journalctl -u ssh -n 20        # « sshd » sur RHEL
```

```text
Authentication refused: bad ownership or modes for directory /home/deployer
```

La clé est bonne, ce sont les droits qui ne vont pas. Si un autre utilisateur peut écrire dans ton dossier, il peut y ajouter sa propre clé. SSH refuse donc de s'y fier.

```bash
sudo chown -R deployer:deployer /home/deployer/.ssh
sudo chmod go-w /home/deployer
sudo chmod 700 /home/deployer/.ssh
sudo chmod 600 /home/deployer/.ssh/authorized_keys
```

Rien d'utile dans le journal ? Lance `ssh -v deployer@srv` de ton côté. Les lignes `Offering public key` montrent quelles clés partent vraiment.

## Les erreurs fréquentes

- **Recharger sans vérifier.** `sshd -t` ne dit rien si tout va bien. Une faute de frappe peut empêcher SSH de redémarrer.
- **Oublier un compte dans `AllowUsers`.** Tous ceux qui n'y sont pas sont refusés, y compris le compte de déploiement ou de sauvegarde.
- **Ouvrir un port « pour tester ».** Il sera encore ouvert dans deux ans. `sudo ufw status numbered` les liste, `sudo ufw delete 3` en retire un.
- **Donner `NOPASSWD: ALL` partout.** Une clé volée devient alors un accès root. Limite `sudo` aux commandes nécessaires.

## Ensuite

- `fail2ban` bannit les adresses qui insistent.
- `unattended-upgrades` installe seul les correctifs de sécurité.
- `sudo lynis audit system` te donne une liste de points à améliorer.

Les CIS Benchmarks vont beaucoup plus loin. N'applique pas tout d'un coup : certaines règles cassent des applications.

## Exercice

Tu as interdit les mots de passe, vérifié avec `sshd -t` et rechargé le service. Pourtant, le serveur les accepte encore. Voici les deux fichiers :

```text
# /etc/ssh/sshd_config.d/50-cloud-init.conf
PasswordAuthentication yes

# /etc/ssh/sshd_config.d/99-durcissement.conf
PasswordAuthentication no
```

<details>
<summary>Voir la correction</summary>

Pour SSH, c'est la **première** valeur lue qui compte, pas la dernière. Les fichiers sont lus dans l'ordre alphabétique : `50` passe avant `99`, donc `yes` gagne.

Renomme ton fichier pour qu'il passe en premier, puis demande au serveur ce qu'il a vraiment retenu :

```bash
cd /etc/ssh/sshd_config.d
sudo mv 99-durcissement.conf 10-durcissement.conf
sudo sshd -T | grep -i passwordauthentication
sudo systemctl reload ssh
```

`sshd -t` vérifie la syntaxe. `sshd -T` affiche la configuration effective : c'est elle qu'il faut contrôler.

</details>
