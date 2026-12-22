#!/bin/bash
# usage: scripts/prepush-gate.sh <slug>   (run from repo root or games-src). Refuses (exit 1) unless the game's gate-wide row is all zero.
# 0 = the game may be called ready. Not 0 = NOT READY, but never a reason to keep work in the container or to ask somebody (22 Dec):
#   no more failures than before you started -> push to the shared branch and list them; more, or unsure -> scripts/save-work.sh <slug> "<what fails>".
# Paste the printed row into your final report.
set -u
slug="${1:?slug}"; cd "$(dirname "$0")/.."
out=$(mktemp -d)
# build into .staging: that is the page gate-wide serves (it never read $out)
python3 scripts/build-all.py "$slug" --no-check >/dev/null 2>&1 || { echo "BUILD FAILED $slug"; exit 1; }
node scripts/gate-wide.js "$slug" --out "$out/gate" | tee "$out/gate.txt"
total=$(awk -v s="$slug" '$1==s{print $NF}' "$out/gate.txt" | head -1)
if [ -z "${total:-}" ] || [ "$total" != "0" ]; then echo "GATE FAIL $slug total=${total:-?} (ready = 0). Do not ask: no worse than before = push and list it; worse = scripts/save-work.sh $slug \"<what fails>\""; exit 1; fi
# optional: playbot rules/strategy check (reports; blocks only with PLAYBOT_STRICT=1), only for games that carry a RULES-CHECKLIST.json (source dir from build-all.py)
dir=$(grep -oE "\"$slug\": *\(\"[^\"]+" scripts/build-all.py | sed 's/.*("//' | head -1)
if [ -f "$dir/RULES-CHECKLIST.json" ] || [ -f "$slug/RULES-CHECKLIST.json" ]; then
  node scripts/playbot.js "$slug" --stage .staging --no-build --out "$out/playbot.md" || { echo "PLAYBOT FAIL $slug (see $out/playbot.md)"; [ "${PLAYBOT_STRICT:-0}" = 1 ] && exit 1; }
fi
echo "GATE PASS $slug"
