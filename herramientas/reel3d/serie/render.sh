#!/bin/bash
# serie/render.sh <reel> <segundos>  -> /tmp/w/out/<reel>.mp4 (sin voz, portada 0,6 s al final)
set -e; cd "$(dirname "$0")/.."; R=$1; D=$2; F=/tmp/w/fr_$R; rm -rf $F; mkdir -p $F /tmp/w/out
N=4; for i in $(seq 0 $((N-1))); do a=$(python3 -c "print($D*$i/$N)"); b=$(python3 -c "print($D*($i+1)/$N)"); PORT=$((8800+RANDOM%900+i)) SCENE=scene_$R.html node render_env.js $F $a $b 30 1 > $F.$i.log 2>&1 & done; wait
node shot.js scene_$R.html $F cover > /dev/null
n=$(ls $F/f_*.jpg | wc -l); last=$(ls $F/f_*.jpg | tail -1 | sed 's/.*f_0*\([0-9]\+\).jpg/\1/'); echo frames $n last $last
for k in $(seq 1 18); do cp $F/s_cover.jpg $F/f_$(printf %05d $((last+k))).jpg; done
ffmpeg -v error -y -framerate 30 -i $F/f_%05d.jpg -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart /tmp/w/out/$R.mp4; cp $F/s_cover.jpg /tmp/w/out/$R-portada.jpg; ls -la /tmp/w/out
