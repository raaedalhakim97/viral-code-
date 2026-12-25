#!/bin/bash
# Two Blocks Count Pi: 1080x1920, 60 fps, 4,440 frames in 12 chunks, 4 at a time.  usage: run_pi_blocks.sh OUTDIR
cd "$(dirname "$0")"; O=$1; mkdir -p "$O"; N=4440; S=370
seq 0 $S $((N - 1)) | xargs -P 4 -I{} sh -c 'n=$(printf %04d {}); node render.mjs scene_pi_blocks.js "'"$O"'/c_$n.mp4" 1080 1920 {} $(({} + '$S')) > "'"$O"'/log_$n.txt" 2>&1'
for f in "$O"/c_*.mp4; do echo "file '$(basename "$f")'"; done > "$O/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$O/list.txt" -c copy "$O/video.mp4"
ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -show_entries format=duration -of default=nw=1 "$O/video.mp4"
grep -h "PAGE ERROR" "$O"/log_*.txt; echo PI-DONE
