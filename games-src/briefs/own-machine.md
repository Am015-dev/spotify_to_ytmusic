# Any task for a worker on its own machine (not 3D: for 3D read three-d.md)
Read CLAUDE.md and your game's MODULES.md (python3 games-src/scripts/modmap.py writes it); cd games-src && npm install first. Skills karpathy-guidelines, ponytail.
- Owner's rules: only printed content may be playable, numbers and effects exact, wording and pictures ours. No original name of a game, publisher, person or printed character in the repo; no AI attribution.
- Change only the files your task names; other workers change other files of the same game at the same time. New code in new files named for what they hold, under 120 KB, no function name reused.
- Tests: only what your change can break, once at the end; guard.py; the game's boxes and menu scenario (scripts/scn-run.js) if the page changed. Look at phone 402x724 and laptop 2048x1085 pictures of what you changed.
- Hand in: commit explicit paths under games-src/<folder>/ only, with proof/<task>/REPORT.md (8 lines) and at most 6 JPG pictures under 300 KB each. git fetch, merge origin/alex/brave-carson-rbpmlk, push to alex/brave-carson-rbpmlk, never force, no pull request, never change games/<slug>/index.html (that publishes). Then stop.
