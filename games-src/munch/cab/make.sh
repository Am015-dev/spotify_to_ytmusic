#!/bin/sh
# Works out every picture of the cab look: sh cab/make.sh <raw folder outside the repo> <base | kick | off | all> [draft]     (g++, Python with Pillow; about 25 minutes for all on 4 cores, no graphics card)
set -e; D=$(cd "$(dirname "$0")" && pwd); R=$1; W=$2; mkdir -p "$R"; T="$R/trace"; g++ -O3 -march=native -ffast-math -fno-finite-math-only -fopenmp "$D/trace.cpp" -o "$T"; python3 "$D/pack.py" art "$R" "$D"
is() { [ "$W" = all ] || [ "$W" = "$1" ]; }
P="1560 1400"; L="2048 720"; N=${RAYS:-56}; M=${KRAYS:-28}; [ "$3" = draft ] && { P="780 700"; L="1024 360"; N=16; M=12; }
if is base; then "$T" ledge 1536 460 $N "$R/ledge" art="$R/art"; python3 "$D/pack.py" ledge "$R" "$D"; fi   # the stone under the hand of cards
for k in ${KIND:-phone laptop}; do [ $k = phone ] && { S=$P; F="1092 980"; C=252,96,588,716; } || { S=$L; F="1536 540"; C=552,56,430,484; }; [ "$3" = draft ] && [ $k = phone ] && { F="546 490"; C=126,48,294,358; }; [ "$3" = draft ] && [ $k = laptop ] && { F="768 270"; C=276,28,215,242; }
  if is base; then "$T" $k $S $N "$R/$k-shut" art="$R/art"; "$T" $k $S $N "$R/$k-open" t=99 art="$R/art"; python3 "$D/pack.py" base "$R" "$D" $k $S; fi
  if is kick; then i=0; for t in .001 .04 .08 .12 .15 .18 .21 .24 .27 .30 .33 .36 .42 .52 .80 1.20; do "$T" $k $F $M "$R/$k-k$i" t=$t crop=$C art="$R/art"; i=$((i+1)); done; python3 "$D/pack.py" kick "$R" "$D" $k $F $C; fi
  if is off && [ $k = phone ]; then for n in ${PASSES:-0 1 2 3 4 5 6 7 8 11 12}; do "$T" phone 780 700 24 "$R/off-shut$n" off=$n art="$R/art"; "$T" phone 780 700 24 "$R/off-open$n" off=$n t=99 art="$R/art"; "$T" phone 546 490 20 "$R/off-kick$n" off=$n t=.21 crop=126,48,294,358 art="$R/art"; done; python3 "$D/pack.py" off "$R" "$D"; fi; done
