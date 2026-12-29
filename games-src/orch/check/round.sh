#!/bin/bash
# Before Nightrun and Overdrive go online (coordinator only): trial builds outside games/, quick checks, joined pictures. About 5 minutes.
#   games-src/orch/check/round.sh [folder for results]     then look at nr.jpg and od.jpg. A black ship in the pictures fl/ is only the file way of play-judge.
# Go online afterwards: python3 games-src/overdrive-film/next/publish.py --write; python3 games-src/orch/pages/publish-nr.py; scripts/stamp-copyright.py; scripts/offline-manifest.py;
#   git checkout -- games-src/nightrun/MODULES-COMPACT.md; guard.py must say "guard: ok"; git add games/mainhattan-nightrun games/mainhattan-overdrive; commit; fetch, merge, push; then lt.cjs and fl.cjs on the online page.
cd "$(dirname "$0")/../../.."; R=$PWD; C=$R/games-src/orch/check; O=${1:-$(mktemp -d)}; mkdir -p $O/nb; N=$O/nb; O=$(cd $O; pwd); N=$O/nb
export NODE_PATH=$(npm root -g):$R/games-src/node_modules NODE_OPTIONS="--require $R/games-src/scripts/pwfix.js"
for d in media music icons; do ln -sfn $R/games/mainhattan-nightrun/$d $N/$d; done
for d in live scan scan-ground; do rm -rf $N/$d; cp -r games/mainhattan-nightrun/$d $N/$d; done   # real copies: the build writes into them, a link would change the live game
python3 games-src/scripts/guard.py | grep -v ^warning | cut -c1-300
python3 games-src/orch/pages/publish-nr.py $N/index.html | tail -1; python3 games-src/overdrive-film/next/build.py >/dev/null; git checkout -q -- games-src/nightrun/MODULES-COMPACT.md
ST=$R/games-src/.staging/overdrive-next; U="$N/index.html?look=new&street=new&sky=live&film=0&shot=1&shots=2"
(PAGE_DIR=$ST timeout 110 node $C/relay.cjs relay 33.4 3; PAGE_DIR=$ST timeout 150 node $C/dr.cjs grand; SHOTS=$O/hud timeout 240 node games-src/overdrive-film/next/hud-check.cjs phone race,ride,mission,cityrace | tail -6; PAGE_DIR=$ST timeout 150 node $C/cd.cjs) > $O/od.txt 2>&1 &
(NR_DIR=$N timeout 200 node games-src/nightrun/qa/hunt.cjs | tail -1; for s in 99 7; do SEED=$s timeout 120 node games-src/nightrun/qa/hunt-foot.cjs $N | grep -E "RED|GREEN"; done; GAME_DIR=$N timeout 100 node games-src/nightrun/qa/shield-read.cjs | grep -oE "^(new|holder|idle|random) +beat him [0-9/]+"
 GAME_DIR=$N STAGES=1,5,8,13 DIFFS=normal RUNS=8 PAR=2 timeout 240 node games-src/nightrun/qa/stages.cjs | grep "^| [0-9]" | cut -c1-150
 PICS=8 SECS=40 STAGE=3 timeout 200 node games-src/orch/play-judge.cjs "$U" flight $O/fl | grep -E "^RED|^GREEN|hits on"; PICS=8 SECS=40 timeout 200 node games-src/orch/play-judge.cjs "$U" foot $O/ft | grep -E "^RED|^GREEN|hits on"; timeout 200 node $C/live.cjs $N $O/lv live) > $O/nr.txt 2>&1 &
wait; cut -c1-260 $O/od.txt $O/nr.txt
cd $O; python3 - <<'P'
from PIL import Image
import glob
for n,fs in (('nr',sorted(glob.glob('fl/*.jpg'))[1:4]+['lv-live-fly.jpg']+sorted(glob.glob('ft/*.jpg'))[:4]),('od',sorted(glob.glob('hud/*.jpg')))):
    im=[Image.open(f).convert('RGB') for f in fs if glob.glob(f)]
    if not im: continue
    im=[i.resize((int(i.width*620/i.height),620)) for i in im]; o=Image.new('RGB',(sum(i.width for i in im),620)); x=0
    for i in im: o.paste(i,(x,0)); x+=i.width
    o.save(n+'.jpg',quality=82)
P
echo "results: $O"; date -u +%T
