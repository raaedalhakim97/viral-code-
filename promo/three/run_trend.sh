#!/bin/bash
# One trend short, 1080x1920 at 60 fps, rendered in chunks and muxed with its mastered sound.
# usage: run_trend.sh FILM AUDIO.wav OUTDIR [parallel]
cd "$(dirname "$0")"; F=$1; O=$3/$F; mkdir -p "$O"; N=$(node -e "import('./trend_timeline.mjs').then(m=>console.log(m.FILMS['$F'].dur*60))"); S=$(( (N + 7) / 8 ))
seq 0 $S $((N - 1)) | xargs -P "${4:-4}" -I{} sh -c 'n=$(printf %04d {}); e=$(({} + '$S')); [ $e -gt '$N' ] && e='$N'; node render.mjs scene_trend_'$F'.js "'"$O"'/c_$n.mp4" 1080 1920 {} $e > "'"$O"'/log_$n.txt" 2>&1'
for f in "$O"/c_*.mp4; do echo "file '$(basename "$f")'"; done > "$O/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$O/list.txt" -c copy "$O/video.mp4"
X="-c:v libx264 -preset medium -b:v 4200k -maxrate 8000k -bufsize 12000k -pix_fmt yuv420p -profile:v high -passlogfile $O/pp"
ffmpeg -v error -y -i "$O/video.mp4" $X -pass 1 -an -f null /dev/null && ffmpeg -v error -y -i "$O/video.mp4" -i "$2" $X -pass 2 -map 0:v -map 1:a -c:a aac -b:a 192k -movflags +faststart "$3/$F.mp4"
echo "$F: $(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$3/$F.mp4") of $N frames, $(stat -c %s "$3/$F.mp4") bytes"; grep -h "PAGE ERROR" "$O"/log_*.txt; echo TREND-DONE
