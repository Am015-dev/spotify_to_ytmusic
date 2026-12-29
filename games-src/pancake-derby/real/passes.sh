#!/bin/sh
# passes.sh work bakeprogram: the phone's table and the runners of one moment with one of the twelve passes switched off, for ?pass=N (file 17; 9, water light, has no place on a dry table)
W=$1; B=$2; export GLYPHS=$W/glyphs.bin; mkdir -p $W/pass
for n in 1 2 3 4 5 6 7 8 10 11 12; do export PASS=$n; D=$W/pass/$n; mkdir -p $D
NAME=sun $B set tall $D 16 1.2 > /dev/null; [ $n = 11 ] || [ $n = 12 ] || [ $n = 6 ] || { $B figs $D 16 013 0 ab; $B figs $D 16 24 7 ab; $B figs $D 16 56 4 ab; }; done; echo ready > $W/pass/done
