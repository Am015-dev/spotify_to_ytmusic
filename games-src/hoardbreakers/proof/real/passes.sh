#!/bin/bash
# bash proof/real/passes.sh <outdir> <build folder> <laptop|phone>   the same turn with each pass switched off alone, four at a time
cd "$(dirname "$0")/../.."; export NODE_PATH=$(npm root -g); seq 0 12 | xargs -P 4 -I{} sh -c 'node proof/real/count.js '"$1"'/p{} '"$3"' '"$2"' "&pass={}" > /dev/null 2>&1 || echo "pass {} failed"'
