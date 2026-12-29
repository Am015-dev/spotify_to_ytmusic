#!/bin/bash
# the whole proof of 65-cull.js: 60 places of the city, 12 tracks and the garage, phone and laptop; four runs at a time, results in proof/cull/all.txt (about 25 minutes without a graphics card)
cd "$(dirname "$0")"; T=$(mktemp -d); O=${1:-$T/bad}
{ for d in phone laptop; do for f in 0 10 20 30 40 50; do echo "$d city from=$f to=$((f+10)) at=5"; done; for f in 3 23 43; do echo "$d city from=$f to=$((f+1)) at=5,30,90"; done
  for t in grand hafen fraport sky nord sachs akro synt kifi pana fra_ufer ath_akti; do echo "$d track track=$t at=5,30,90"; done; echo "$d garage at=5,30,90"; done; } > $T/jobs
nl -w3 -nrz $T/jobs | xargs -P4 -L1 bash -c 'n=$0; timeout 400 node cull-same.cjs "$@" bad out='$O' > '$T'/$n.txt 2>&1; echo "exit $? $*" >> '$T'/$n.txt'
{ cat $T/[0-9]*.txt | grep -v "with menu\|with in$"; } > proof/cull/all.txt; grep -c " same " proof/cull/all.txt; grep "DIFFERENT\|ERROR\|^exit [1-9]\|film cull" proof/cull/all.txt
