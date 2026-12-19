#!/bin/bash
# usage: scripts/prepush-gate.sh <slug>   (run from repo root or games-src). Refuses (exit 1) unless the game's gate-wide row is all zero.
# Pre-existing failures are NOT excused: fix them or push nothing. Paste the printed row into your final report.
set -u
slug="${1:?slug}"; cd "$(dirname "$0")/.."
out=$(mktemp -d)
python3 scripts/build-all.py "$slug" --no-check >/dev/null 2>&1   # into .staging: the page gate-wide serves (it never read $out) || { echo "BUILD FAILED $slug"; exit 1; }
node scripts/gate-wide.js "$slug" --out "$out/gate" | tee "$out/gate.txt"
total=$(grep -E "^$slug +[0-9]" "$out/gate.txt" | awk '{print $NF}' | head -1)   # the stdout table row: slug ... TOTAL
if [ -z "${total:-}" ] || [ "$total" != "0" ]; then echo "GATE FAIL $slug total=${total:-?} (must be 0)"; exit 1; fi
echo "GATE PASS $slug"
