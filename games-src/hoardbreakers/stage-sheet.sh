#!/bin/bash
# the die's film and sheet from the pictures of stage-film.js (die d20 d1 foe). OUT=... bash stage-sheet.sh
P="$(cd "$(dirname "$0")" && pwd)/proof/film"; cd "${OUT:-/tmp/stage}"; F="ffmpeg -y -loglevel error"
$F -framerate 25 -i die-phone/%04d.jpg -framerate 25 -i d20-phone/%04d.jpg -framerate 25 -i d1-phone/%04d.jpg -framerate 25 -start_number 60 -i foe-phone/%04d.jpg -filter_complex "[0][1][2][3]concat=n=4,format=yuv420p" -c:v libx264 -crf 27 $P/stage-die-phone.mp4
$F -start_number 14 -i die-phone/%04d.jpg -vf "select='not(mod(n\,3))',crop=804:780:0:440,scale=268:-1,tile=8x1" -frames:v 1 r1.jpg
$F -i die-phone/0044.jpg -i d20-phone/0056.jpg -i d1-phone/0049.jpg -i foe-phone/0098.jpg -filter_complex "hstack=4,scale=2144:-1" r2.jpg; $F -i r1.jpg -i r2.jpg -filter_complex vstack -q:v 3 $P/stage-die.jpg
