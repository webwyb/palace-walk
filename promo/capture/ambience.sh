#!/bin/sh
# Slice the recorded site soundscape into beds and loop the calm one (run from promo/).
set -e
cd footage
ffmpeg -loglevel error -y -i soundscape.webm -ar 48000 -ac 2 soundscape.wav
ffmpeg -loglevel error -y -ss 0.5  -t 15   -i soundscape.wav -af loudnorm=I=-26:TP=-6:LRA=11 -ar 48000 amb-calm.wav
ffmpeg -loglevel error -y -ss 16.5 -t 14   -i soundscape.wav -af loudnorm=I=-26:TP=-6:LRA=11 -ar 48000 amb-rain.wav
ffmpeg -loglevel error -y -ss 35.5 -t 14.5 -i soundscape.wav -af loudnorm=I=-26:TP=-6:LRA=11 -ar 48000 amb-walk.wav
ffmpeg -loglevel error -y -i amb-calm.wav -i amb-calm.wav -i amb-calm.wav \
  -filter_complex "[0][1]acrossfade=d=2:c1=tri:c2=tri[a];[a][2]acrossfade=d=2:c1=tri:c2=tri" amb-calm-long.wav
