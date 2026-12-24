#!/usr/bin/env bash
# Calcule les photos encore provisoires, une par une, puis les réduit pour le site.
# S'arrête s'il manque de la mémoire. Relance-le : les images déjà calculées sont gardées.
set -euo pipefail
ici=$(cd "$(dirname "$0")" && pwd); atelier=${ATELIER:-$HOME/.cache/openbook-rendu}; sortie=$ici/../../public/photos
mkdir -p "$atelier/final"; cd "$atelier"
[ -x v/bin/python ] && [ -d tex ] || { echo "Blender ou les textures manquent dans $atelier : voir $ici/README.md"; exit 1; }
cp "$ici/scenes.py" scenes-final.py  # les textures sont lues à côté du script
cp "$ici/accueil.py" accueil.py
for n in "${@:-port coffre phare puce livre}"; do for s in $n; do
  img=$atelier/final/$s.png
  if [ ! -s "$img" ]; then
    libre=$(awk '/MemAvailable/ {print int($2 / 1048576)}' /proc/meminfo)
    [ "$libre" -ge 6 ] || { echo "Il faut 6 Go de mémoire disponible, il y en a $libre. Ferme des applications, puis relance."; exit 1; }
    case $s in port|coffre|phare|puce) script="accueil.py -- $s 1920 48";; *) script="scenes-final.py -- $s clair 1920 16";; esac
    echo "Calcul de $s…"
    FILS=${FILS:-9} systemd-run --user --scope -q -p MemoryMax=4G -p MemorySwapMax=0 nice -n 12 ./v/bin/python $script "$img" > "final/$s.log" 2>&1 || { rm -f "$img"; echo "$s a échoué : lis $atelier/final/$s.log"; exit 1; }
  fi
  for l in 640 1280 1920; do convert "$img" -resize "${l}x" -unsharp 0x0.6+0.5+0.01 -quality 84 "$sortie/$s-$l.webp"; done
  echo "$s est prête"
done; done
