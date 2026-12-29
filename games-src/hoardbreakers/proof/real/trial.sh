#!/bin/bash
# A trial build into a folder of its own, the live game is not touched. bash proof/real/trial.sh <folder>
cd "$(dirname "$0")/../.." && mkdir -p "$1/models" && HB_MODELS="$1/models" python3 build.py && cp hoardbreakers.html "$1/index.html"
