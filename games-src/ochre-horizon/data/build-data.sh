#!/bin/sh
# Rebuild the card data: deck -> compare with the published facts -> game/src/data.js
set -e; cd "$(dirname "$0")"
python3 deck.py; node compare.js; python3 ext.py; python3 ../game/gen-data.py
