#!/bin/bash
# mux.sh i  -> out/final/fi.mp4 (mastered music) and out/final/fi_silent.mp4
set -e; i=$1; mkdir -p /home/user/hf/out/final
A=/home/user/work2/audio/m/final_$((i-1)).wav
ffmpeg -nostdin -loglevel error -y -i /home/user/hf/out/f$i.mp4 -i $A -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t 30 -movflags +faststart /home/user/hf/out/final/f$i.mp4
ffmpeg -nostdin -loglevel error -y -i /home/user/hf/out/f$i.mp4 -map 0:v -c:v copy -an -t 30 -movflags +faststart /home/user/hf/out/final/f${i}_silent.mp4
