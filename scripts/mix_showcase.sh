#!/usr/bin/env bash
# voice + ducked score + sound design → -14 LUFS.  mix_showcase.sh <voice> <music> <sfx> <out>
set -e
ffmpeg -hide_banner -loglevel error -y -i "$1" -i "$2" -i "$3" -filter_complex "
[0:a]highpass=f=85,equalizer=f=280:t=q:w=1:g=-2,equalizer=f=3400:t=q:w=1.1:g=3,equalizer=f=8500:t=q:w=1:g=2,acompressor=threshold=0.09:ratio=3:attack=6:release=130:makeup=2,pan=stereo|c0=c0|c1=c0,volume=${VO:-1.6},asplit=2[v][k];
[1:a]volume=${MU:-0.95}[m0];[m0][k]sidechaincompress=threshold=0.03:ratio=3:attack=25:release=420[m];[2:a]volume=${FX:-0.5}[f];
[v][m][f]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9" -ar 48000 "$4"
