#!/bin/bash
# bash proof/real/one.sh <outdir> <build folder> [extra query]   phone and laptop at once
cd "$(dirname "$0")/../.."; export NODE_PATH=$(npm root -g); for z in phone laptop; do node proof/real/count.js "$1" $z "$2" "$3" > "$1.$z.log" 2>&1 & done; wait; cut -c1-330 "$1.phone.log" "$1.laptop.log"
