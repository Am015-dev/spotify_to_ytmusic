#!/bin/sh
# Works out every picture of the real look by code: sh real/make.sh <raw folder outside the repo> <what> [draft]   what: base | light, contact (for src/live.js) | roll | pass | lit | off | figs | back | all    (needs only g++ and Python with Pillow)
set -e; D=$(cd "$(dirname "$0")" && pwd); R=$1; W=$2; mkdir -p "$R"; [ "$R/trace" -nt "$D/trace.cpp" ] && [ "$R/trace" -nt "$D/scene.h" ] && [ "$R/trace" -nt "$D/back.h" ] && [ "$R/trace" -nt "$D/cast.h" ] || g++ -O3 -march=native -ffast-math -fno-finite-math-only -fopenmp "$D/trace.cpp" -o "$R/trace"
if [ "$3" = draft ]; then P="987 1748"; L="1366 768"; N=20; M=12; else P="1480 2622"; L="2048 1152"; N=${RAYS:-72}; M=${LRAYS:-32}; fi; is() { [ "$W" = all ] || [ "$W" = "$1" ]; }
for k in ${KIND:-phone laptop}; do [ $k = phone ] && S=$P || S=$L
  is light && "$R/trace" $k $S 1 "$R/$k" probe=1 side=1 && cp "$R/$k-light.json" "$D/pics/"; is base && "$R/trace" $k $S $N "$R/$k" side=1; is lit && "$R/trace" $k $S $M "$R/$k-lit" lit=1 side=1; if is base || is lit; then python3 "$D/pack.py" "$R" $k $S "$D/pics"; fi
  if is off && [ $k = phone ]; then for n in ${PASSES:-1 2 3 4 5 6 7 8 10 11 12}; do "$R/trace" phone 987 1748 16 "$R/phone-off$n" off=$n; done; python3 "$D/offs.py" "$R" "$D/pics"; fi; done
for k in ${KIND:-phone laptop}; do [ $k = phone ] && { S="1110 1967"; G="370 656"; } || { S="1536 864"; G="512 288"; }   # the rolling track, six pictures
  if is roll; then "$R/trace" $k $G 48 "$R/$k-g" side=1; python3 "$D/glow.py" "$R" $k $G "$D/pics"; for n in 0 1 2 3 4 5; do GLOW="$R/$k-g.glow:$(echo $G | tr ' ' :)" "$R/trace" $k $S 32 "$R/$k-roll$n" roll=$(python3 -c "print($n/6)") move=.05 side=1; done; python3 "$D/rolls.py" "$R" $k $S "$D/pics"; fi; done
if is pass; then for k in ${KIND:-phone laptop}; do [ $k = phone ] && S="1480 2622" || S="2048 1152"; "$R/trace" $k $S 64 "$R/$k-pass" side=2; python3 "$D/passes.py" "$R" $k $S "$D/pics"; done; fi   # firs, lamp, rocks that pass, each alone
if is contact; then "$R/trace" contact "$R/c.raw"; python3 -c "import sys; from PIL import Image; Image.frombytes('L', (448, 64), open(sys.argv[1] + '/c.raw', 'rb').read()).convert('RGB').save(sys.argv[2] + '/contact.webp', quality=92, method=5)" "$R" "$D/pics"; fi
if is figs; then "$R/trace" phone 1206 2622 ${FRAYS:-64} "$R/a" figs=1; python3 "$D/figs.py" "$R" "$D/pics"; fi
if is back; then "$R/trace" back 4800 1200 0 "$R/b"; python3 "$D/strips.py" "$R" "$D/pics"; fi
