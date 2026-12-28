# every picture of the table: sh all.sh <geo> <out>. About 25 minutes on 4 processor cores; the page needs all of it.
cd "$(dirname "$0")"; G=$1; O=$2; mkdir -p $O; q() { python3 bake.py "$@" 2>&1 | grep -E "^[a-z]|Error" >> $O/log.txt; }
(q set:tall $G $O 100 48; q haze:tall $G $O 25 48) & (q toys:0/1 $G $O 100 56; q icons:0/1 $G $O 100 48) & (q set:wide $G $O 100 48; q haze:wide $G $O 25 48; q front $G $O 100 32) & wait
[ "$3" = more ] && { q rivals $G $O 100 24; q digits $G $O 100 24; }; echo done >> $O/log.txt
