Quand deux machines ne se parlent plus, on accuse vite le réseau. Teste les couches une par une et tu sauras si c'est vrai.

## Du câble à l'application

```bash
ip addr ; ip route              # ai-je une adresse et une route ?
dig +short api.exemple.com      # le nom se traduit-il ?
nc -vz 10.0.0.12 5432           # le port répond-il ?
curl -v https://api.exemple.com # et l'application ?
```

La première commande qui échoue te montre où chercher. Un `ping` sans réponse ne prouve rien : beaucoup de pare-feu bloquent ICMP.

Si tout semble bon, regarde passer les paquets :

```bash
sudo tcpdump -ni any host 10.0.0.12 and port 5432
```

Tu vois des SYN partir et rien revenir ? Un pare-feu les jette, ou la machine d'en face est éteinte.

## Une panne, pas à pas

La base vient de déménager sur `10.0.0.12`. L'API n'arrive plus à s'y connecter.

```bash
nc -vz 10.0.0.12 5432
```

```text
nc: connect to 10.0.0.12 port 5432 (tcp) failed: Connection refused
```

Lis bien le message, il élimine déjà la moitié des causes :

| Message | Ce qu'il veut dire |
|---|---|
| `Connection refused` | La machine a répondu : rien n'écoute sur ce port, ou un pare-feu rejette |
| `Connection timed out` | Aucune réponse : pare-feu qui jette, machine éteinte, mauvaise route |
| `No route to host` | Machine injoignable sur le réseau local, ou refus d'un pare-feu |
| `Name or service not known` | Le nom ne se traduit pas : c'est le DNS |

Le réseau fonctionne donc. Va voir sur le serveur qui écoute, et où :

```bash
sudo ss -ltnp 'sport = :5432'
```

```text
LISTEN 0 200 127.0.0.1:5432 0.0.0.0:* users:(("postgres",pid=812,fd=6))
```

PostgreSQL n'écoute que sur `127.0.0.1` : il n'accepte que les connexions de sa propre machine. Dans `postgresql.conf`, ajoute l'adresse privée à `listen_addresses`, puis **redémarre** : un simple rechargement ne suffit pas pour ce réglage.

```ini postgresql.conf
listen_addresses = 'localhost,10.0.0.12'
```

Si le message devient `no pg_hba.conf entry for host`, tu as avancé d'une couche. Le réseau est bon, il reste à autoriser le client dans `pg_hba.conf`.

## Agrandir un disque sans arrêter le service

LVM ajoute une couche entre les disques et les systèmes de fichiers. On assemble des disques (PV) en un groupe (VG), puis on y découpe des volumes (LV).

```bash
sudo pvcreate /dev/sdb
sudo vgextend data_vg /dev/sdb
sudo lvextend -L +10G --resizefs /dev/data_vg/data_lv
```

`--resizefs` agrandit aussi le système de fichiers. Sans lui, le volume grandit, mais `df` ne change pas.

Vérifie deux fois le nom du disque avec `lsblk` avant `pvcreate`. Et souviens-toi que XFS sait grandir, mais pas rétrécir.

## Les erreurs fréquentes

- **Tester depuis la mauvaise machine.** Ça marche depuis ton poste ? Ça ne dit rien du serveur qui a le problème. Teste depuis lui.
- **Croire que `ip addr add` reste.** Le réglage disparaît au redémarrage. Écris-le dans Netplan, NetworkManager ou systemd-networkd.
- **Modifier `/etc/resolv.conf` à la main.** Il est souvent généré, donc écrasé. `resolvectl status` montre les serveurs DNS utilisés avec systemd-resolved.
- **Se tromper dans `/etc/fstab`.** La machine peut ne plus démarrer. Lance `sudo findmnt --verify` avant de redémarrer, et ajoute `nofail` aux disques secondaires.

## Exercice

Tu ajoutes 20 Go à un volume presque plein. La commande réussit, mais `df -h` affiche toujours 50 Go. Que manque-t-il ?

```bash
sudo lvextend -L +20G /dev/data_vg/data_lv
```

<details>
<summary>Voir la correction</summary>

Le volume a grandi, pas le système de fichiers posé dessus. Il manquait `--resizefs`. Tu peux finir maintenant, sans démonter. Regarde d'abord le type :

```bash
findmnt -no FSTYPE /data
sudo resize2fs /dev/data_vg/data_lv   # ext4 : on donne le volume
sudo xfs_growfs /data                 # XFS : on donne le point de montage
```

Lance seulement la ligne qui correspond. `df -h` affiche ensuite 70 Go, à peu de chose près.

</details>
