set -e
cd /home/claude/reel_precios
D=41.2
python3 work/overlay.py $D | ffmpeg -hide_banner -loglevel error -y \
 -i work/base.mp4 \
 -f rawvideo -pix_fmt rgba -s 1080x1920 -r 30 -i - \
 -i dl/voz.mp3 -i dl/musica.mp3 \
 -filter_complex "\
[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v];\
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.0,apad=pad_dur=2[vo];\
[vo]asplit=2[vo1][vo2];\
[3:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.32,afade=t=out:st=40.0:d=1.2[mu];\
[mu][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[mud];\
[vo1][mud]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]" \
 -map "[v]" -map "[a]" -t $D -c:v libx264 -preset veryfast -crf 18 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out/MESHTACTICO_miles_vs_80.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact out/MESHTACTICO_miles_vs_80.mp4
