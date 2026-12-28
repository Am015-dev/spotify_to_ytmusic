# every picture of the table: sh all.sh <geo> <out>. Two lanes, about 35 minutes on 4 processor cores; a stopped bake goes on where it was. geo comes from export.js (plus litho.ttf)
cd "$(dirname "$0")"; G=$1; O=$2; mkdir -p $O; q() { python3 -u bake.py "$@" 2>&1 | grep --line-buffered -E "^[a-z]|Error" >> $O/log.txt; }
(q set:tall $G $O 100 48; q set:wide $G $O 100 48; q haze:tall $G $O 25 48; q haze:wide $G $O 25 48) & (q front $G $O 100 24; q rivals $G $O 100 24; q digits $G $O 100 20; q toys:0/1 $G $O 100 40; q icons:0/1 $G $O 100 40) & wait; echo done >> $O/log.txt
