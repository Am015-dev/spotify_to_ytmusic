#!/bin/sh
# passes.sh builtfolder out: my turn on the phone with every pass on, then with each one switched off (?pass=N), and the old table
D=$(dirname "$0"); mkdir -p $2; DPR=2 PDQ=look=real node $D/../calm/moments.js $1 $2/on 402x874 turn; for n in 1 2 3 4 5 6 7 8 10 11 12; do DPR=2 PDQ="look=real&pass=$n" node $D/../calm/moments.js $1 $2/$n 402x874 turn; done; DPR=2 node $D/../calm/moments.js $1 $2/old 402x874 turn
