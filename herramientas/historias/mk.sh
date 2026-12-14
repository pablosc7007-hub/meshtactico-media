#!/bin/bash
# Uso: mk.sh '<json {seed,k,h,p,f}>' /ruta/absoluta/salida.mp4   (vídeo de historia 7 s)
set -e; DIR=$(dirname "$(readlink -f "$0")"); D=$(mktemp -d)
(cd /tmp && node "$DIR/rec.js" "$DIR/anim.html" "$1" "$D" 7)
ffmpeg -nostdin -v error -y -framerate 24 -i "$D/f%04d.jpg" -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p -movflags +faststart "$2"; rm -rf "$D"
