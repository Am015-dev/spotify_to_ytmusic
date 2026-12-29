# the table with one of the twelve passes left out, for the proof sheet: sh passes.sh <geo> <finished frames> <work folder> <built page> <pass>... ; the page itself switches 11 and 12 (?pass=N)
cd "$(dirname "$0")"; G=$1; F=$2; W=$3; B=$4; shift 4; T=${TRACE:-$F/trace}; MEN=$(for t in 0 1 2 3 4; do for p in a b e f g; do echo m$t$p; done; done); TOYS="${TOY:-windowbox rockclub banner swapshop robot crate}"; export SOME="$TOYS $(echo $MEN) digit rival0 rival1 rival2"
for N in "$@"; do D=$W/f$N; rm -rf $D; mkdir -p $D $W/p$N; for f in $F/info-*.json $F/digit*.f4 $F/rival*.f4 $F/smallglass.f4; do ln -sf $f $D/; done; LANES=${LANES:-4} OFF=$N DRAFT=66 $T $G $D 24 set:phone > /dev/null; OFF=$N $T $G $D 36 glass $(for t in $TOYS $MEN; do echo toy:$t; done) > /dev/null; cp -r $B/. $W/p$N/; python3 pack.py $D $W/p$N/real > /dev/null; python3 - $W/p$N <<'P'
import sys, re, json; d = sys.argv[1]; h = open(d + '/index.html').read(); i = h.index('window.DSD_REAL = ') + 18; j = h.index('; if (window.DSD_REAL', i); open(d + '/index.html', 'w').write(h[:i] + open(d + '/real/film.json').read() + h[j:])
P
echo pass $N; done
