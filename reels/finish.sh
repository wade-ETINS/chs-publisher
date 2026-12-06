#!/bin/bash
# finish.sh EP HOOK SCENE  -> renders reel from tts/renters/<ep>, cover, 1 s cover intro; outputs in /tmp/<ep>/ and copies to out/
set -e
EP=$1; HOOK=$2; SCENE=$3; SER=${EP%-ep*}; N=${EP#*-ep}; N=$((10#$N))
case $SER in renters) SNAME="Renters 101";; newcomer) SNAME="Newcomer 101";; esac
R=/mnt/project-files/renters-101/reels; T=/tmp/$EP; mkdir -p $T
cp /home/user/chs-publisher/tts/$SER/$EP/* $T/
cp /tmp/rb/$EP/beats.json $R/beats-$EP.json
cd $R && REEL_HTML=reel_renters.html node make_reel.js /tmp/rb/$EP/beats.json $T/durations.json $T $T/body.mp4
node make_cover.js "{\"series\":\"$SNAME\",\"ep\":$N,\"hook\":\"$HOOK\",\"scene\":\"$SCENE\",\"t\":1.2}" $T/cover.png
cd $T && python3 -c "from PIL import Image; Image.open('cover.png').convert('RGB').save('$EP-cover.jpg',quality=90)"
ffmpeg -y -loglevel error -loop 1 -framerate 30 -t 1 -i $EP-cover.jpg -f lavfi -t 1 -i anullsrc=r=44100:cl=stereo -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 20 -r 30 -c:a aac -b:a 160k -shortest c.mp4
ffmpeg -y -loglevel error -i body.mp4 -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 20 -r 30 -c:a aac -ar 44100 -ac 2 -b:a 160k b.mp4
printf "file c.mp4\nfile b.mp4\n" > l.txt && ffmpeg -y -loglevel error -f concat -i l.txt -c copy -movflags +faststart $EP-final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $EP-final.mp4
cp $EP-final.mp4 $EP-cover.jpg $R/out/
