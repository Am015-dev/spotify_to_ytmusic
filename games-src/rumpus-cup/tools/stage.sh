#!/bin/sh
# Builds the registered page (build-all adds the shared menu styles) and puts it beside its pictures and 3D file in games/rumpus-cup, where the tools here open it. Not a deploy: do not commit games/rumpus-cup.
cd "$(dirname "$0")/../.." && python3 scripts/build-all.py rumpus-cup --no-check | tail -1 && cp .staging/rumpus-cup/index.html ../games/rumpus-cup/index.html
