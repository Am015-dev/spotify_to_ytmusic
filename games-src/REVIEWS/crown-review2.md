# Crown City Smash: independent re-review (2026-12-19 16:55 UTC)

Build `build-all.py --no-check crown-city-smash` at 0c76fa6b -> md5 `a73f7d25a6a0803364a2b706aae36f80`. Played via game-dev MCP
(iPhone 15 393x659: 1 full game won, 1 random-tap game lost) + Playwright 375x553, 390x844, 1366x768. 0 page errors, 0 failed requests.

## Verdict: FAIL (bar 7 on every row; 5 rows below 7). Overall 6.1 -> 6.7

| Row | Was | Now | Evidence |
|---|---|---|---|
| understand | 6 | 7 | Intro card clear; board + Downtown now visible above the tray during your roll; "If you resolve now: ..." preview. |
| decisions | 6 | 6 | First buy phase still dead: 1⚡ vs cheapest card 3⚡, only move is "End turn" (seed of the Play-now game, turn 1). |
| challenge | 6 | 6 | Mindless policy (resolve first roll, always stay Downtown, buy anything) won 20★ vs 3 computer monsters in ~3 min. Random taps did lose. |
| rules | 8 | 8 | Resolves match the log (4×3 = 4★, hearts wasted in the city, crowned at turn end). Rules panel now one short list. |
| stability | 5 | 8 | Freeze fixed: AI only pauses while the intro card is open and resumes on "Let's smash"; longest still gap 8 s; 404s gone. Dev-only: GXDEV_GAME().summary.over stays false on the win screen. |
| looks | 7 | 7 | 3D city strong on PC; phone labels still dark inner pills on orange (Roll, SMASH!, Play now). |
| layout | 5 | 6 | Toast no longer over drawers. Still: top chips truncate ("Magma"+crown, "Shroomh..."), event toast cut ("Magmaw: +1★ · took", 390x844), Customise row cut on title at 393 wide. |
| motion | 6 | 6 | Computer card buy opens a full card modal over the board, with a resolve bubble ("+3⚡, smashes Magmaw −2") pasted on the card art that disagrees with the toast above ("Boltbox: +1⚡ · hit Magmaw −1"). |
| pc | 7 | 7 | Real wide layout. Turn said 3 times ("R1 · Your turn · Roll", "Roll 1/3 · Keep dice, then Roll", "ROUND 1 · Voltusk is rolling · 2 rerolls left"); 60 px dice in a 1300 px empty tray; red hint on green unreadable; DOWNTOWN sign garbled. |
| consistency | 5 | 6 | Roll + SMASH! grouped, SMASH! ringed as primary (good). Still: bottom bar "Goal/You/Magmaw ★" repeats chip numbers (UI-BAR 5); cream/orange/purple button styles mixed. |

gameplay_avg 7.0, visual_avg 6.4, overall 6.7.

## Fix next (repro)
1. Decisions/challenge: Play now, take turn 1 -> buy phase with 1⚡ and no affordable card; AI loses to "resolve at once + stay". Skip dead buy phases, make AI hit the Downtown holder harder.
2. Layout: 390x844 Play now -> chips truncate names; toast line cut at screen width. Shorten toast, drop crown overlap on chip name.
3. Motion: watch a computer buy -> card modal hides the city; drop the resolve bubble from the card art, say the event once.
4. PC 1366x768: keep one turn line (drop two of the three), centre Reroll/SMASH under the dice, dice >= 80 px, hint text readable.
5. Consistency: remove the bottom star bar or the chip stars; one button skin (no dark inner pill).
