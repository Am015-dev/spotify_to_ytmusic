# Gloamwar: laws 1 to 3, one repair (23 Dec 2026)

| | before | after | limit |
|---|---|---|---|
| Laptop: far jumps / median / longest | 32 / 731 / 2166 px | 12 / 372 / 1428 px | 0 / 350 / 700 |
| Phone: far jumps / median / longest | 7 / 130 / 451 px | 8 / 191 / 443 px | 0 / 181 / 362 |
| Waits without a clear line | 26 of 79 | 0 of 73 | 0 |
| Stranger, ten pictures | 9 | 9 (unsure in 3 of the 9) | 10 |
| Random Normal / Easy / always the hint | 0 / 0 / 47.5 % | not played again: rival and hint unchanged | 10 / 20 / 60 |

Measured with measure-laws.js, 35 touches a size, laptop 2048x1085 (before: 2048x1146), phone 402x724. The measuring map changed too: "Change" in the opening
window is skipped (random touches never left that window), the slip beside an army counts as a window, "Put it back" beside the army as a button.
So part of the difference may come from the map and from another random path. An earlier phone run of nearly the same build gave 5 far, median 123: the phone is not better, only noisy.

**Changed**
- His last move: a red note at the place ("He marched here"), an arrow for a march, one quiet line with "Show again"; my order stays in the line. The phone stays where he acted.
- Laptop: "March where?" and "Put it back" stand beside the army; "Who marches?" with its figures and buttons opens there too.
- Windows: the close button lies under the window; on the phone windows sit low and "Draw a card" stands under the hand.
- Every line is an order with a verb, 8 words or fewer in the die lines. With a die in hand only what it can use is lit. The line no longer slides when the dice are gone.

**Still red, and why**
- Law 1 laptop: dice and line lie at the edge, the map is 2048 px wide. The first touch from die to army stays far. Only moving the dice or the map would cure it; both stay by order.
- Law 1 phone: from the bottom row to the top of a window or of the map.
- Law 2: picture 07, on the phone the lit places of a lifted die can lie outside the view.

**Checked:** 26 scenarios, phone and 1366x768. One is red, before and after alike: gw-result on the phone (two clipped numbers). New check: gw-did. The Playwright Test runner is not installed here, so the same checks ran through scn-run.js; no look check, no whole-game sweep.

Pictures: pics/gloamwar-fix-laptop.jpg, pics/gloamwar-fix-phone.jpg (the turn after his answer).
