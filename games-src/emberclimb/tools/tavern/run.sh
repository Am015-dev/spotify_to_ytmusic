#!/bin/sh
# run.sh <python with bpy> <work dir> <media dir>: photograph everything again and pack it. About 25 minutes on four cores
cd "$(dirname "$0")" && for k in flat tok relic fig scene; do "$1" render.py $k "$2"; done && "$1" flat.py "$2" && "$1" pack.py "$2" "$3"
