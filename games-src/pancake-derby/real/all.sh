#!/bin/sh
# all.sh work bakeprogram spp_figs spp_set scale: every picture of the game, then pack.py. Final: 49 49 2 (about 20 minutes on 4 cores), draft: 9 9 1
W=$1; B=$2; D=$(dirname "$0"); mkdir -p $W/racers $W/props $W/shadows $W/set; export GLYPHS=$W/glyphs.bin; [ -f $GLYPHS ] || node $D/glyphs.js $GLYPHS
$B outlines $W/shadows > $W/shadow.json 2>/dev/null
for l in tall wide; do k=$5; [ $l = wide ] && k=$(python3 -c "print(1+($5-1)*.4)"); $B set $l $W/set $4 $k > $W/$l.json; SUN=0 $B set $l $W/set $4 $k > /dev/null; done
$B props $W/props $3; $B figs $W/racers $3 0123456 0123456789 ab; echo ready > $W/done
