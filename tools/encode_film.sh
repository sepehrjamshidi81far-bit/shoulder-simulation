#!/usr/bin/env bash
set -euo pipefail
cd /home/sepehr/Downloads/shoulder-sumilation
ffmpeg -y -hide_banner -loglevel error \
  -framerate 24 -i video/frames/%05d.jpg \
  -i video/audio/master_mix.wav \
  -filter_complex "[0:v]fade=t=in:st=0:d=0.45,fade=t=out:st=116.0:d=1.0,format=yuv420p[v];[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.15,afade=t=out:st=116.2:d=0.8,aresample=48000,aformat=channel_layouts=stereo[a]" \
  -map "[v]" -map "[a]" -t 117 \
  -c:v libx264 -preset medium -crf 18 -profile:v high -level 4.1 -movflags +faststart \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  video/shoulder-incident-film.mp4
ffmpeg -y -hide_banner -loglevel error -ss 42.5 -i video/shoulder-incident-film.mp4 -frames:v 1 -q:v 2 video/poster.jpg
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=index,codec_name,codec_type,width,height,r_frame_rate,channels -of json video/shoulder-incident-film.mp4
