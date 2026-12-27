Task: do the fixes of speed-27dec/REPORT.md, worst first, one commit per game.
Fixed: perch-and-plume (title 18-20 s > 1-2 s), stitchwise (first move -1.6 s), rampart-and-vine (4.8 s freeze > 0.3 s).
Left: the other seven, each under 1 s or outside what a worker may commit; reasons in ../FIXED.md.
Pictures: seeded old/new comparison at 402x724 and 2048x1085, no visible difference.
Tests: build-all --quick (only snapshot checks fail, baselines absent), rules tests, guard ok.
Not checked: real phone; Stitchwise result pictures (by code reading only).
Not published: games/ untouched; each fix needs a build-all --deploy run.
Found on the way: Crown City Smash draws 9 portraits it never shows (one-line fix, not measurable here).
