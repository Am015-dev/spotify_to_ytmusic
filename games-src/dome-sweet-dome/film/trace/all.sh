# every picture of the shelf at night by our own tracer: sh all.sh <geo> <out> [samples of a toy] [of a room]. About 12 minutes on 4 cores. geo: node ../bake/export.js geo; python3 prep.py geo; node glyphs.js geo
cd "$(dirname "$0")"; G=$1; O=$2; N=${3:-80}; R=${4:-56}; T=${TRACE:-$O/trace}; mkdir -p $O; [ -x $T ] || g++ -std=c++17 -O3 -march=native -ffast-math -pthread trace.cpp -o $T || exit 1
J=$(python3 -c "
import json;D=json.load(open('$G/toys.json'));C=json.load(open('../../media/toys.json'));X='coin meal plan person leave agenda favour rule idea'.split()
print(' '.join('toy:'+k for k in D if k not in X and not (k[0]=='m' and k[1].isdigit())),' '.join('toy:m%d%s'%(k,p) for k in range(8) for p in 'abcdefgp'),'toy:sign1 toy:sign2 toy:scaffold toy:m0h toy:m0i toy:m2h toy:m2i',' '.join('icon:'+k for k in C if k in D))")
(ulimit -v 9000000; $T $G $O 160 glass smallglass; $T $G $O 90 board:0 board:1 board:2 board:3; $T $G $O $N digits; for i in 0 1 2 3; do $T $G $O $N rival:$i; done; $T $G $O $N $J; $T $G $O $R set:phone; $T $G $O $R set:laptop) > $O/log.txt 2>&1; echo done >> $O/log.txt
