#!/bin/bash
# All thirteen adventures with real taps at both sizes, three browsers at a time. bash adv-play.sh [seed] [easy|normal|hard]
cd "$(dirname "$0")"; export LVL=${2:-easy}
for a in bell tails miners toll kettle larder smoke king vault lamp gate night dragon; do for s in phone laptop; do echo "$s $a"; done; done | xargs -P 3 -L 1 sh -c 'timeout 170 node play-test.js $0 $1 '${1:-3}' || echo "NOT OK $0 $1"'
