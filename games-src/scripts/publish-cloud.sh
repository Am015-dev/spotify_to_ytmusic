#!/usr/bin/env bash
# publish-cloud.sh <slug> [slug ...]: check, publish and push games, one after the other, in a clean checkout of the branch. Only the COORDINATOR runs it (owner, 31 Dec; playbook 6.18).
# Only games/<slug> and look-known/<slug>.json are committed here;
# the coordinator renews the shared lists (status, updates, DEPLOYS.md).
set -u; cd "$(dirname "$0")/.."; BR=alex/brave-carson-rbpmlk; O=$(mktemp -d); export NODE_OPTIONS="--require $PWD/scripts/pwfix.js"
sync() { for i in 1 2 3 4 5; do git fetch -q origin $BR && git merge -q --no-edit FETCH_HEAD && return 0; sleep 5; done; echo "FAIL merge"; return 1; }
for g in "$@"; do echo "--- $g $(date -u +%H:%M)"; sync || exit 1
  python3 scripts/build-all.py $g --no-check --out $O/p > $O/$g-b.log 2>&1 || { tail -5 $O/$g-b.log; echo "FAIL build $g"; continue; }
  mkdir -p .staging; rm -rf .staging/$g; cp -r $O/p/$g .staging/
  VS=$g python3 - > $O/$g-pic.log 2>&1 <<'P'
import importlib.util,os,subprocess
s=importlib.util.spec_from_file_location('b','scripts/build-all.py');b=importlib.util.module_from_spec(s);s.loader.exec_module(b)
subprocess.run(['bash','scripts/baselines.sh','pull']); web,base=b.start_server(b.SRC/'.staging'); g=os.environ['VS']
subprocess.run(['node_modules/.bin/playwright','test','scripts/visual.spec.js','--project=phone','--project=tablet','--project=wide','--reporter=line','--update-snapshots'],env=dict(os.environ,VIS_SLUGS=g,JOBS='4',GX_URL=base)); web.kill()
for i in range(4):
    if subprocess.run(['bash','scripts/baselines.sh','push','approve '+g]).returncode==0: break
P
  python3 scripts/build-all.py --deploy --out $O/n $g > $O/$g.log 2>&1
  if ! grep -q "^PASS  $g .*deployed" $O/$g.log; then grep "^FAIL\|GUARD\|build stopped\|✘" $O/$g.log | head -8; echo "FAIL $g, log $O/$g.log"; git checkout -q -- ../games; continue; fi
  git add ../games/$g look-known/$g.json 2>/dev/null; python3 scripts/release-check.py $g || { echo "FAIL release $g"; git restore -q --staged .; git checkout -q -- ../games; continue; }; git commit -qm "Live: $g"; git checkout -q -- ../games
  ok=; for i in 1 2 3 4 5 6; do sync && git push -q origin HEAD:$BR && { ok=1; break; }; sleep 5; done; [ $ok ] || { echo "FAIL push $g"; exit 1; }
  w=$(git show HEAD:games/$g/index.html | md5sum); r="not live yet"; for i in $(seq 1 24); do [ "$(curl -s "https://am015-dev.github.io/spotify_to_ytmusic/$g/?x=$RANDOM" | md5sum)" = "$w" ] && { r="live $(date -u +%H:%M)"; break; }; sleep 10; done; echo "$g $r"
done
