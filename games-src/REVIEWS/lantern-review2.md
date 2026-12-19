# Lantern Dive: independent review 2, 2026-12-19T16:53Z
Build md5 a68f2ad96fc7284f3da177ae8cdccbf7 (build-all.py --no-check). Played ?scn=ld-board with real taps via MCP at 393x659 (iPhone 15) to the end
(job, predict, signal/Ready, 10 tricks, end sheet), Playwright 375x553 touch and 1366x768 to trick 1; runChecks ld-board + menu; naive.js sweeps. 0 JS errors.
**Verdict: FAIL** (bar 7 every column). Scores unchanged from review 1 (6.4): challenge, looks, layout, motion, pc, consistency under 7.

| Row | Score | Note |
|---|---|---|
| understand | 7 | Clear job/predict wording. A "New rule" popup needs an OK tap (UI-BAR 11); prompt cut at 375x553. |
| decisions | 7 | Job, prediction, signal, which card: real choices. |
| challenge | 5 | Random card taps + "predict 2" won dive 3 first try. naive.js 150 games/4p: d3 51/57%, d5 (default) 29/36%, d7 15% (last/first card). |
| rules | 8 | Engine explains jobs in one line; end sheet lists each job with a tick. |
| stability | 8 | 0 page errors over a full dive + 2 partial; runChecks ld-board 375x553 FAILS (text clipped, see layout). |
| looks | 6 | End art lovely. Card faces still a small icon in a dark box, number in the corner (not redesigned). |
| layout | 5 | Defects 1-3 below. |
| motion | 6 | Cards slide, dashed target slot; nothing new since review 1. |
| pc | 6 | 1366x768: table centred but ~45% of width empty side space; opponents are small chips at the edges; hand cards end 4px from the screen bottom. |
| consistency | 6 | Gold art bar buttons, parchment Pass/number tiles, flat red "OK" pill and yellow end banner: 3-4 button styles; "Lessons" bar button styled differently. |

## Defects (repro)
1. **Top bar still 6 buttons** (Hints, Jobs, Log, Rules, Lessons, Menu) at 375x553 AND 1366x768 (count visible button.gx-ibtn after ?scn=ld-board).
   lantern-fix2-final.md says Lessons left the bar; it did not. UI-BAR 4.
2. **Prompt clipped at 375x553**: runChecks ld-board 375x553 -> "text clipped: Tap a job to take it." (#prompt scrollHeight 48 > clientHeight 32);
   in play it shows "Follow Coral i...". UI-BAR 9.
3. **Small-phone hand**: 375x553 hand is 10 cards in one overlapping row, 44x62 px each (fix2 claims 50x70; measured 44x62).
4. **Pointless tap**: predict step opens a "New rule" card with an OK button that teaches nothing the number picker does not already say; it covers the player seat (iPhone 15). UI-BAR 11.
5. **Challenge**: a no-thought player wins about 1 in 3 default (d5) dives and over half of d3 dives. Raise floor or make the crew AI stop carrying.
Phone (iPhone 15): job card "Predict (secret)" fills the table during job pick; the Pass button overlaps the Sumi job chip under it.
Shots: games-src/.reports/mcp-shots/r2_*.png and reviewer scratchpad ld/ld_375x553.png, ld_1366x768.png.
