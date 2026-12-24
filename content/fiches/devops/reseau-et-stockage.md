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

## Agrandir un disque sans arrêter le service

LVM ajoute une couche entre les disques et les systèmes de fichiers. On assemble des disques (PV) en un groupe (VG), puis on y découpe des volumes (LV).

```bash
sudo pvcreate /dev/sdb
sudo vgextend data_vg /dev/sdb
sudo lvextend -L +10G --resizefs /dev/data_vg/data_lv
```

`--resizefs` agrandit aussi le système de fichiers. Sans lui, le volume grandit, mais `df` ne change pas.

Vérifie deux fois le nom du disque avec `lsblk` avant `pvcreate`. Et souviens-toi que XFS sait grandir, mais pas rétrécir.
