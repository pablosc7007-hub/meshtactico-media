#!/bin/bash
# mk.sh '<json>' out.mp4
set -e; D=$(mktemp -d); cd /tmp && node $(dirname $(readlink -f $0))/rec.js $(dirname $(readlink -f $0))/anim.html "$1" $D 7
ffmpeg -v error -y -framerate 24 -i $D/f%04d.jpg -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p -movflags +faststart "$2"; rm -rf $D
