#!/bin/sh
# mux.sh <n> <name>: silent frames + track -> delivery file (H.264, 60 fps, AAC 256k)
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 v$1.mp4)
ffmpeg -y -loglevel error -i v$1.mp4 -i m$1.wav -t $D -map 0:v -map 1:a -af "afade=t=out:st=$(echo "$D-0.35"|bc):d=0.35,volume=-1dB" -c:v libx264 -preset veryfast -crf 20 -maxrate 12M -bufsize 18M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart out/$2.mp4 && echo done $2
