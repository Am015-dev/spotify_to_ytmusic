#!/usr/bin/env bash
# Onyx Atelier tests, code only (no browser): golden, rules, scenarios, 20,000-game self-play, hint correctness. < 5 min on 4 cores.
# bash test/run.sh          FULL=1 bash test/run.sh  (hint check on 2,000 games, ~8 min)
set -e
cd "$(dirname "$0")/.."
t0=$(date +%s)
node --test test/golden.test.js test/scenarios.test.js
QUICK=1 node rules-test.js
node test/sim.js
node test/hint.js "${HINT_GAMES:-$([ -n "$FULL" ] && echo 2000 || echo 200)}"
echo "all tests passed in $(( $(date +%s) - t0 )) s"
