#!/bin/bash
# bau.sh <id> [grob]: baut ein Reel vom Tonschnitt bis zur fertigen Datei. Was schon gerechnet ist und noch stimmt, bleibt liegen.
# grob = schnelle Vorschau der Gegenstaende (jedes fuenfte Bild), danach ansehen mit: GROB=1 ROHBILD=1 python3 dreh.py <id> still 0,0.5,1 blick.jpg
cd "$(dirname "$0")"; id=$1; P=${PYTHON:-python3}; export ARBEIT=${ARBEIT:-$(pwd)/../out/stimme}; BL=$ARBEIT/loop/bl; mkdir -p $BL ../out/fertig
dinge=$($P -c "import json; print(*dict.fromkeys(d['ding'] for d in json.load(open('reels/$id.json'))['dinge']))")
$P tonschnitt.py $id && $P szene-$id.py $2 || exit 1
if [ "$2" = grob ]; then for d in $dinge; do $P requisit.py $d $id-$d-grob.json z-$id-$d-grob > $BL/z-$id-$d-grob.log 2>&1; echo "$d rc=$?"; done; exit; fi
$P mischen.py $id && $P hoch.py $id || exit 1
for d in $dinge; do a=$(date +%s)                      # zwei Arbeiter mit je zwei Kernen
  for i in 0 1; do TEIL=$i/2 $P requisit.py $d $id-$d.json z-$id-$d > $BL/z-$id-$d.$i.log 2>&1 & p[$i]=$!; done
  wait ${p[0]}; r=$?; wait ${p[1]}; r=$r/$?; echo "$d rc=$r $(ls $BL/z-$id-$d/*.png | wc -l) Bilder $(( $(date +%s)-a )) s"; [ $r = 0/0 ] || exit 1; done
$P dreh.py $id fertig ../out/fertig/stimme-$id.mp4
