set -e
cd /home/claude/reel_precios
G="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"
BG="gblur=sigma=16,eq=brightness=-0.16:saturation=0.9"
ffmpeg -hide_banner -loglevel error -y \
 -i r14/apertura.mp4 -i dl/v06.mp4 -i dl/v02.mp4 -i dl/v04.mp4 -i dl/v05.mp4 \
 -filter_complex "\
[0:v]setpts=1.2*(PTS-STARTPTS),$G,trim=0:6.05,setpts=PTS-STARTPTS[s1];\
[1:v]setpts=1.37*(PTS-STARTPTS),$G,$BG,trim=0:6.9,setpts=PTS-STARTPTS[s2];\
[2:v]setpts=1.2*(PTS-STARTPTS),$G,$BG,trim=0:6.0,setpts=PTS-STARTPTS[s3];\
[3:v]setpts=1.23*(PTS-STARTPTS),$G,$BG,trim=0:6.2,setpts=PTS-STARTPTS[s4];\
[2:v]reverse,setpts=1.58*(PTS-STARTPTS),$G,$BG,trim=0:7.95,setpts=PTS-STARTPTS[s5];\
[4:v]setpts=1.08*(PTS-STARTPTS),$G,trim=0:5.4,setpts=PTS-STARTPTS[s6];\
[4:v]reverse,setpts=1.0*(PTS-STARTPTS),$G,trim=0:4.5,setpts=PTS-STARTPTS[s7];\
[s1][s2][s3][s4][s5][s6][s7]concat=n=7:v=1:a=0,\
eq=contrast=1.06:saturation=1.08:gamma=0.98,vignette=PI/5,noise=alls=6:allf=t,format=yuv420p[v]" \
 -map "[v]" -c:v libx264 -preset veryfast -crf 16 -r 30 r14/base.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 r14/base.mp4
D=43.0
python3 work/overlay2.py | ffmpeg -hide_banner -loglevel error -y \
 -i r14/base.mp4 -f rawvideo -pix_fmt rgba -s 1080x1920 -r 30 -i - \
 -i r14/voz.mp3 -i r14/musica.mp3 \
 -filter_complex "\
[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v];\
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,apad=pad_dur=2[vo];\
[vo]asplit=2[vo1][vo2];\
[3:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.32,apad=pad_dur=3,afade=t=out:st=39.2:d=1.6[mu];\
[mu][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[mud];\
[vo1][mud]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]" \
 -map "[v]" -map "[a]" -t $D -c:v libx264 -preset slow -crf 21 -maxrate 14M -bufsize 28M -profile:v high -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out/MESHTACTICO_reel14_lora_chirp.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/MESHTACTICO_reel14_lora_chirp.mp4
