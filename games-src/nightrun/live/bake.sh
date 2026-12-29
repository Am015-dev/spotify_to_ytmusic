#!/bin/sh
# bake.sh <work folder outside the repo> [rays, 128] [bounces, 4]: world.js -> light.webp, light-way.webp, air.webp. Again after every change of world.js that moves a chart (index.html says so)
set -e; cd "$(dirname "$0")"; mkdir -p "$1"; node bake-world.js "$1/world.bin"; g++ -O3 -march=native -std=c++17 -ffast-math -pthread -w -o "$1/bake" bake.cpp; "$1/bake" "$1/world.bin" "$1" "${2:-128}" "${3:-4}"; python3 bake-pack.py "$1" 2048 18 28 200
