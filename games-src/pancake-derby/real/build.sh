#!/bin/sh
# build.sh out: compiles the picture maker (one file, no libraries)
g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 "$(dirname "$0")/bake.cpp" -o "$1"
