#!/bin/sh
# passes.sh WORK: one table and four figures for each pass left out (99 = nothing left out, same small size), for ?pass=N and the proof sheet
cd "$(dirname "$0")" || exit 1
for n in 99 1 2 3 4 5 6 7 8 10 11 12; do python3 studio.py set "$1" tall 9 $n .5
  python3 studio.py figs "$1" goose 9 $n att; python3 studio.py figs "$1" captain 9 $n hold; python3 studio.py figs "$1" cod,mole 9 $n stand; done
