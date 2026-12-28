# Brief: make it publishable (22 Dec 2026, owner: "use all workers and speed up to publish")
Read PLAYBOOK-MISTAKES.md first (wins over every other file). Your games are in your order. One game after the other, the first one finished and pushed before the next.
Time: about 45 minutes a game. No new features, no redesign: find what would embarrass us on the live site and fix it. Bigger wishes go into the report as one line.

Per game
1. Its row in playbook chapter 7, its lines in REVIEWS/suite-22dec/PLAY-STARTS.md and the audits, its REPORT.md: the open faults are your list.
2. Press EVERY button on the title at 402x724 (dpr 3, touch) and 2048x1085 (dpr 1.25, mouse): First game, Play, Journey, options, rules. Play starts the full real game (3.5c).
   NEW 17:38: the First game shows the whole real table from the first second, nothing hidden or locked, and says the aim first (playbook 2.3, 2.3b).
3. Play by taps, not through the engine, with a public rule summary beside you: the first game to its end at one size, a normal game to its end at the other, one journey stage. Look
   before each tap. Anything stuck, covered, cut off, contradictory, too fast, or against the rules: fix it, or list it if it takes more than 20 minutes.
4. Rival fair (3.13): random play under 10 %, the hint under 60 %. Tune computer players only.
5. Checks: scripts/prepush-gate.sh <slug> down to 0; `python3 scripts/build-all.py <slug>` (without --deploy) down to one kind of failure: "snapshot" or "screenshot" lines of the
   picture check (title, menu, board). Those are the owner's to approve: never run --approve-visual, never switch that check off, never weaken a test.
6. Pictures the page needs that are not yet under games/<slug>/media: ADD them there under new names (6.12). Never replace or delete one there. Never touch games/<slug>/index.html.
7. Write REVIEWS/publish/<slug>.md, 12 lines at most: first line exactly "READY" or "NOT READY: <the one reason>"; then what you played to the end and at which size, what you fixed, what is
   left, the last lines of the two checks. READY only if you would give it to a stranger today and only picture checks are red. Add two pictures of the real game, title and mid-game,
   phone and laptop side by side, as REVIEWS/publish/<slug>-title.jpg and <slug>-play.jpg, each under 250 KB. No original names in any file.
Push after each fix: git fetch origin alex/brave-carson-rbpmlk and merge first, git add explicit paths, never force; plain one-line commits without attribution trailers or model
names; no pull request, no deploy. Never ask, never wait (6.11). Another worker makes the cards of a hand stay in place (scripts/hand-still.js) in several games: merge often.
End with one line per game: READY or NOT READY and why.
