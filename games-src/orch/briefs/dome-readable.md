# [DOME] READABLE: every word on every board can be read on the owner's phone
BINDING, read first: games-src/orch/WORKER-PLAYBOOK.md and games-src/styles/builder.md. Skills karpathy-guidelines, ponytail, impeccable (audit), i-have-adhd. Model: SONNET. One round, about 20 minutes, one deliverable.
TEST (playbook 6.17, `knowledge/testing.md`): never play the game through; every board you check is a scene `?scn=` in `src/scn.js`, built directly (today there are 2; add end lost, end won, details open, card sheet, menu, normal turn).
SPEED: machine speed only, `scripts/turbo.js` or `scripts/quick-shots.js`; no `waitForTimeout` over 300 ms.
Owner, 30 Dec 12:24 UTC, iPhone, the end screen ("Ines wins"): "Very bad not readable at all".
What his picture shows (iPhone, 920x1999 picture, three device pixels to one): brown letters on brown wood; the right half of the board is dark purple, so "21, 9, 3, 0" and the X nearly vanish; every letter has a second light brown edge under it, so words look printed twice; the line "What cost people, what brought them" is worst, underlined on top of that.
Files: `dome-sweet-dome/film/real.css`, `film/style.css`, only if needed `src/title.js`. NEVER write into `games/`; the coordinator publishes. Rules, engine and pictures stay.
## Found by reading (check, do not believe)
1. `film/real.css:34`: `#win.result .sheet:after` lies OVER the text and multiplies it with #140a30 at 45 % from the left third to the right edge. Light belongs under the text, never over it.
2. `film/real.css:22`: `text-shadow:0 1px 0 #ffeec4b0` and three `drop-shadow` filters on the board that holds the text. My guess for the doubled letters: the phone's browser gives the filter's hard brown edge (#8a5a2c, 3px) to each letter. Chromium here may not show it, so do not wait to see it: no filter on anything that holds text, and no light hard text-shadow under dark letters. The shadow of the board goes on a layer behind that holds no text.
## Do
- Repair the end screen: dark letters on an evenly light board, right half as light as the left. Body text at least 17 px, numbers larger. Look and place of the board stay.
- Then the same two faults everywhere in this game (`grep` for multiply, filter, text-shadow on every element that holds text: `.go`, `.plate`, `#detail`, `#now`, `#bubble`, sheets, tags). Also in his picture: "nearly empty" under Otto lies across the glass edge of the big globe; give it a plain ground.
- `dome-sweet-dome/qa/readable.cjs`: takes real pixels (not CSS values) behind and in each text on: end screen lost, end screen won, details open, card sheet, menu, a normal turn. Contrast at least 7:1 on boards, 4.5:1 elsewhere, at 402x874 with the iPhone's own name and touch (scale 3), 375x553 and 2048x1146; the ground under one line of text varies by less than 15 % in lightness. Red on the version online first, then green.
## Done when
readable.cjs green at three sizes, before and after numbers in the report; `scripts/scenarios.spec.js` for dome-sweet-dome green on phone and phone-s; no other text got worse. At most 8 pictures, first the end screen at 402x874 beside the version online.
Push after every step (sources only). Report `dome-sweet-dome/proof/readable/REPORT.md`: faults first, table of the 15 rules, `## PICTURES`. No attribution, no model names, no session links, no original names. Never ask, never wait. Last act: 5 lines.
