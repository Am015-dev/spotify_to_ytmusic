# Wickdeep final check (11 Dec, build 8685c5bc)
1. Done: scenarios 1-5 each played to a win and to a loss with 0 stuck states and 0 errors in 3 consecutive WebKit iPhone 15 runs (per run: 3 coach-following games + 1 random-tap game per scenario).
2. Coach-following bot won 40 of 45 games; random taps lost 14 of 15 in the series (1 win in 20 over all runs, near the 2.3% fuzz rate).
3. Gates on this build: rules-test 815/815, truth-test basic 195/195, build-all --quick wickdeep PASS, all 14 lessons PASS (phone and PC).
4. Fixed this round: coach never rings a different hex than the helper's (off-screen hex/target brought on screen, off-edge hex recentred); old-game animations stop when a new game starts; new scenario clears the busy lock; test-tool false alarms (Sound Wall filter, lesson tap timing).
5. Left: "Zoom in" at full zoom still takes a tap with no effect (harmless); random taps can very rarely win scenario 5.
