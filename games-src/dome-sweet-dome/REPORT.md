# Dome Sweet Dome: playable from menu to end (28 Dec 2026)
**Newest: the calm table, see proof/calm/REPORT.md. What stands below was written before it; points 2, 5 and 6 are partly out of date.**
Play: https://am015-dev.github.io/spotify_to_ytmusic/test/dome-sweet-dome/ (test page only; not on the shelf, not in games/dome-sweet-dome)

## Missing or weak, first
1. **The judge gate is not passed.** Five strangers, each new, played or read pictures. Marks (know what to do / tell things apart / world makes sense / play on): 7/5/5/6, 7/6/4/6, 6/6/4/6, 6/6/4/6, last 7/7/5/6. Needed: 7 each. Two are still under it. The last fixes (point 5 of "How it went") came after the last mark and were not marked again.
2. What they still miss: why people are lost (the printed game gives no defence, only more people), what a crate is good for, what the "leave first" number means.
3. **Speed on a real phone or laptop is not measured.** Here only software drawing exists. The table steps down by itself, but nobody has seen it on a phone.
4. Sound is made by code and nobody has listened to it.
5. The rivals' small globes show three toys each; on the phone they are tiny. A touch opens the full list.
6. The dark bubble of the first game covers the aim under the red pile on the phone while it is there.
7. One lost and restored graphics context leaves the brass a little darker. Without 3D a plain flat table is shown: it plays, it is not pretty.
8. Not made: journey or story mode, online play, undo, visual baselines, ui-audit run.

## What is there
- Menu, first game in 4 stages (one real whole game, every rule in it, "Try again" for a missed aim), normal game against 1 to 4 rivals (Easy, Normal, Hard), alone and the long game, two house rules simple or by lot, result with what took and what brought the people. Closed page: same moment again.
- 3D table from the tin look: my globe, rivals' globes on the shelf, robot, colonists who move in and float away, 45 own tin toys (one per building), every card with its own sign.
- Rules, engine, computer players and cards were not changed.

## Measured on the handed-in build
| What | Number |
|---|---|
| Law 1, the eye stays | laptop median 272 px (allowed 350), worst 570; phone median 156 px (allowed 181), worst 298; too far 0 and 0; no wait without a line |
| Law 2, what next | pictures 10 of 10 answered with a right touch or "wait", only 3 to 4 of them "sure"; asked on an earlier build |
| Law 3, random taps lose | 0 of 40 on Normal, 0 of 40 on Easy; careful play 27.5 % (chance 25 %); no row of touches without a choice |
| Law 4, nothing missing | 10 of 10 pieces, 13 of 13 rules (coverage.json), rules-test 181 passed |
| Whole games by real taps | 402x670, 375x553, 402x874, 1366x768, 2048x1085, 1 to 5 seats, all levels, one with 3D on: no fault left |
| Waiting | about 2 to 3 seconds a card, half of the waits under 1.5 s, worst about 10 s; a tap hurries |
| 3D | about 50 draws, 35,000 triangles; at most 30 pictures a second in motion, 8 at rest, 0 when hidden or calm; one context, given back on leaving; at most 2.6 million pixels |
| Size | page 350 KB, three.js 650 KB, pictures 500 KB |

## How it went
1. 25 minutes: rough whole game on the test page. 2. Stranger 1: words, dinner unseen, rivals too quick. 3. Own look: half the waiting time cut. 4. Strangers 2 to 4: a hidden question, causes for losses, plan icon (looked like a telescope), round summary, big hands without sliding. 5. Stranger 5: touch a building to read it, no useless question when all plans go, every question starts with a verb.
A real fault found on the way: after a change of seats or a returned graphics context the 3D table stayed wrong or hidden; `tools/life-test.js` now looks for it.

## For the coordinator
- Build: `python3 build.py [folder]`, then stamp-copyright.py. Look at `proof/play/phone.jpg` and `laptop.jpg`. Plan and contracts: TABLE.md.
- Tests: `play-test.js <WxH> <seed> [flat|3d] [seats] [level] [first]`, `tools/life-test.js`, `tools/back-test.js`, `tools/pace.js`, `rules-test.js`. Pictures of any moment: `tools/peek.js`.
- Not in games/test/index.html (told to touch only the game's folder): please add the link.
- The cheap worker does not run here: its key is refused as invalid. Code was written directly.
- Free parts: look/CREDITS.md (three.js MIT, two fonts OFL). Nothing else from outside.
