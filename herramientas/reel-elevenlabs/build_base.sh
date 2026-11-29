set -e
cd /home/claude/reel_precios
G="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"
ffmpeg -hide_banner -loglevel error -y \
 -i dl/v01.mp4 -i dl/v02.mp4 -i dl/v03.mp4 -i dl/v04.mp4 -i dl/v05.mp4 -i dl/v06.mp4 -i dl/v07.mp4 -i dl/v08.mp4 -i dl/v09.mp4 \
 -filter_complex "\
[0:v]trim=0:4.55,setpts=PTS-STARTPTS,$G[s1];\
[1:v]trim=0:4.05,setpts=PTS-STARTPTS,$G[s2];\
[2:v]trim=0.3:3.55,setpts=PTS-STARTPTS,$G[s3];\
[3:v]trim=0:2.8,setpts=PTS-STARTPTS,$G[s4];\
[4:v]trim=0:4.95,setpts=PTS-STARTPTS,$G[s5];\
[5:v]trim=1.0:4.38,setpts=PTS-STARTPTS,$G[s6];\
[6:v]trim=0:3.07,setpts=PTS-STARTPTS,$G[s7];\
[7:v]trim=0:4.75,setpts=PTS-STARTPTS,$G[s8];\
[8:v]setpts=1.33*(PTS-STARTPTS),$G,trim=0:6.65,setpts=PTS-STARTPTS[s9];\
[1:v]trim=1.0:5.04,setpts=1.0*(PTS-STARTPTS),$G,trim=0:3.75,setpts=PTS-STARTPTS[s10];\
[s1][s2][s3][s4][s5][s6][s7][s8][s9][s10]concat=n=10:v=1:a=0,\
eq=contrast=1.06:saturation=1.08:gamma=0.98,vignette=PI/5,noise=alls=7:allf=t,format=yuv420p[v]" \
 -map "[v]" -c:v libx264 -preset veryfast -crf 16 -r 30 work/base.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 work/base.mp4
