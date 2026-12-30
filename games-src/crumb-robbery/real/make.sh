#!/bin/sh
# Works out every picture of the real look by code: sh real/make.sh <raw folder outside the repo> <what> [draft]   what: base | light, contact (for src/live.js) | roll | pass | lit | off | figs | back | all    (needs only g++ and Python with Pillow)
# CARS=3|5|6 sh real/make.sh ...: the same for another length of train, into pics/c3, c5, c6 (base, light, lit, roll; everything else serves all lengths)
set -e; D=$(cd "$(dirname "$0")" && pwd); R=$1; W=$2; mkdir -p "$R"; N4=${CARS:-4}; O="$D/pics"; T="$R/trace"; [ "$R/trace" -nt "$D/trace.cpp" ] && [ "$R/trace" -nt "$D/scene.h" ] && [ "$R/trace" -nt "$D/back.h" ] && [ "$R/trace" -nt "$D/cast.h" ] && [ "$R/trace" -nt "$D/coach.h" ] || g++ -O3 -march=native -ffast-math -fno-finite-math-only -fopenmp "$D/trace.cpp" -o "$R/trace"
if [ "$3" = draft ]; then P="987 1748"; L="1366 768"; N=20; M=12; else P="1480 2622"; L="2048 1152"; N=${RAYS:-72}; M=${LRAYS:-32}; fi; if [ $N4 != 4 ]; then R="$R/c$N4"; O="$D/pics/c$N4"; mkdir -p "$R" "$O"; [ $N4 -gt 5 ] && P=$(echo $P | sed "s/^987/1334/; s/^1480/2000/"); fi; is() { [ "$W" = all ] || [ "$W" = "$1" ]; }
for k in ${KIND:-phone laptop}; do [ $k = phone ] && S=$P || S=$L
  is light && "$T" $k $S 1 "$R/$k" probe=1 side=1 cars=$N4 && cp "$R/$k-light.json" "$O/"; is base && "$T" $k $S $N "$R/$k" side=1 cars=$N4; is lit && "$T" $k $S $M "$R/$k-lit" lit=1 side=1 cars=$N4; if is base || is lit; then python3 "$D/pack.py" "$R" $k $S "$O"; fi
  if is off && [ $N4 = 4 ] && [ $k = phone ]; then for n in ${PASSES:-1 2 3 4 5 6 7 8 10 11 12}; do "$T" phone 987 1748 16 "$R/phone-off$n" off=$n; done; python3 "$D/offs.py" "$R" "$O"; fi; done
for k in ${KIND:-phone laptop}; do [ $k = phone ] && { S="1110 1967"; G="370 656"; if [ $N4 -gt 5 ]; then S="1500 1967"; G="500 656"; fi; } || { S="1536 864"; G="512 288"; }   # the rolling track, six pictures
  if is roll; then "$T" $k $G 48 "$R/$k-g" side=1 cars=$N4; python3 "$D/glow.py" "$R" $k $G "$O"; for n in 0 1 2 3 4 5; do GLOW="$R/$k-g.glow:$(echo $G | tr ' ' :)" "$T" $k $S 32 "$R/$k-roll$n" roll=$(python3 -c "print($n/6)") move=.05 side=1 cars=$N4; done; python3 "$D/rolls.py" "$R" $k $S "$O"; fi; done
[ $N4 = 4 ] || exit 0
if is pass; then for k in ${KIND:-phone laptop}; do [ $k = phone ] && S="1480 2622" || S="2048 1152"; "$T" $k $S 64 "$R/$k-pass" side=2; python3 "$D/passes.py" "$R" $k $S "$O"; done; fi   # firs, lamp, rocks that pass, each alone
if is coach; then for k in ${KIND:-phone laptop}; do [ $k = phone ] && S="1480 2622" || S="2048 1152"; "$T" $k $S 96 "$R/$k-coach" side=3; python3 "$D/coach.py" "$R" $k $S "$O" $([ $k = phone ] && echo cards); done; fi   # the pieces of box x1 (coach.h)
if is contact; then "$T" contact "$R/c.raw"; python3 -c "import sys; from PIL import Image; Image.frombytes('L', (448, 64), open(sys.argv[1] + '/c.raw', 'rb').read()).convert('RGB').save(sys.argv[2] + '/contact.webp', quality=92, method=5)" "$R" "$O"; fi
if is figs; then "$T" phone 1206 2622 ${FRAYS:-64} "$R/a" figs=1; python3 "$D/figs.py" "$R" "$O"; fi
if is back; then "$T" back 4800 1200 0 "$R/b"; python3 "$D/strips.py" "$R" "$O"; fi
