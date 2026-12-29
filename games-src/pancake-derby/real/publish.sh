#!/bin/sh
# publish.sh: the test page with the live look switched on, build time and notice in it. Only games/test/pancake-derby
cd "$(dirname "$0")/.." && PD_LOOK=live python3 build.py && cd ../.. && python3 games-src/orch/pages/fresh.py pancake-derby && python3 games-src/scripts/stamp-copyright.py games/test/pancake-derby/index.html
