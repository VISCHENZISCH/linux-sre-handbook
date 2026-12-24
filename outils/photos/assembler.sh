# fond les deux moitiés sur 128 px
n=$1; read wd h < <(identify -format "%w %h" $n-d.png); wg=$(identify -format "%w" $n-g.png)
convert $n-d.png \( -size ${h}x128 gradient:white-black -rotate 90 \( -size $((wd-128))x$h xc:white \) +append \) -alpha off -compose CopyOpacity -composite $n-dm.png
convert -size $((wg+wd-128))x$h xc:black $n-g.png -geometry +0+0 -composite $n-dm.png -geometry +$((wg-128))+0 -compose over -composite -alpha off -depth 8 $n.png && rm $n-g.png $n-d.png $n-dm.png
