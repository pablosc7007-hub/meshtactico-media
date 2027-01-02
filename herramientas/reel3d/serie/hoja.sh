#!/bin/bash
# hoja de contactos: serie/hoja.sh <reel> t1 t2 ... -> /tmp/w/hoja_<reel>.jpg
cd "$(dirname "$0")/.."; R=$1; shift; D=/tmp/w/s_$R; rm -rf $D; timeout 110 node shot.js scene_$R.html $D "$@"; cd $D; a=(); for t in "$@"; do a+=(-i s_$t.jpg); done; n=$#
ffmpeg -v error -y "${a[@]}" -filter_complex "$(python3 -c "
n=$n;print(''.join(f'[{i}]scale=400:-1[v{i}];' for i in range(n))+''.join(f'[v{i}]' for i in range(n))+f'xstack=inputs={n}:fill=black:layout='+'|'.join(f'{(i%6)*400}_{(i//6)*711}' for i in range(n)))")" -q:v 4 ../hoja_$R.jpg
