#!/bin/bash
# All rule tests at once, each on its own core, about a minute. bash t.sh [name ...]
cd "$(dirname "$0")"; o=$(mktemp -d); for t in "${@:-count look-test dusk-test rules-test cards-test box-test adv-test first-test decks-test.1 decks-test.2 decks-test.3}"; do for n in $t; do echo $n; done; done | xargs -P 4 -I{} sh -c 'n={}; timeout 170 node ${n%%.*}.js $(echo $n | sed -n "s/.*\.//p") > '$o'/$n.txt 2>&1; echo "exit $?" >> '$o'/$n.txt'
for f in $o/*.txt; do echo "== $(basename $f .txt): $(tail -2 $f | tr '\n' ' ' | cut -c1-200)"; grep -E '^FAIL|Error' $f | cut -c1-300; done; rm -r $o
