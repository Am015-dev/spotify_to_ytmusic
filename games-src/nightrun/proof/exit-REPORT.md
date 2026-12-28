# Leaving a run freezes the computer: report, 28 Dec 2026

**Publish this build.** Repair and test are in; the page in `games/` is not built yet.

## The answer
- **Most dangerous exit: leaving full screen, or any quick row of size changes.** Every new size threw away and rebuilt the whole 3D picture at once: 226 MB at 2560 x 1432. 20 sizes in about a second asked the card for **4,314 MB in flight**; now 413 to 643 MB. (Street: 2,591 to 2,888 MB in 20 slower changes.)
- **Second: no limit on waiting pictures.** With a card that needs 300 ms a picture, 12 to 20 pictures waited in line (60 on the small street test). Now never more than 1.
- **Guess, not proven:** that these two are what froze the owner's laptop. There is no real graphics card here and nobody has reproduced the freeze. The plain way out (pause > TITLE) was light before too: 2 pictures a second, no leak.

## Every way out, laptop 2560 x 1432
One graphics context in all rows, before and after, unless noted. MB = held on the card 1.5 to 2.5 s after leaving. Points = full-screen passes only, in millions a second (the city's own surfaces come on top). Stop = longest halt of the script.

| Way out | MB before > after | Buffers | Draws/s | Points/s | Stop ms |
|---|---|---|---|---|---|
| Flight, pause > TITLE | 381 > 70 | 108 > 107 | 218 > 225 | 50 > 9 | 90 > 194 |
| Flight, pause > RETRY (plays on) | 402 > 401 | 127 > 126 | 1432 > 1117 | 313 > 244 | 285 > 340 |
| Flight, game over | 396 > 88 | 123 > 124 | 784 > 364 | 189 > 76 | 274 > 379 |
| Flight, end of a stage | 335 > 81 | 131 > 131 | 243 > 240 | 43 > 7 | 221 > 176 |
| Flight full of shots and hits, then TITLE | 383 > 72 | 111 > 110 | 228 > 224 | 52 > 9 | 78 > 124 |
| Street, pause > TITLE | 382 > 71 | 157 > 156 | 238 > 246 | 52 > 9 | 164 > 170 |
| Street, pause menu left open | 382 > 382 | 151 > 151 | 624 > 506 | 145 > 118 | 139 > 189 |
| Street, result screen | 381 > 381 | 150 > 150 | 375 > 389 | 87 > 90 | 171 > 180 |
| Title, settings open | 378 > 68 | 99 > 99 | 237 > 241 | 52 > 9 | 170 > 127 |
| Hangar after a flight | 380 > 70 | 106 > 107 | 224 > 227 | 52 > 9 | 51 > 56 |
| Leaving full screen (20 sizes, plays on) | 383 > 386 | 115 > 120 | 5589 > 6049 | 1223 > 1276 | 200 > 185 |
| Tab in the background | 389 > 378 | 119 > 101 | 798 > **0** | 177 > **0** | 240 > 91 |
| Background and back (paused) | 390 > 389 | 120 > 119 | 732 > 735 | 163 > 169 | 338 > 259 |
| Page closed or left (context 1 > **0**) | 390 > **0** | 120 > 0 | 1674 > 0 | 367 > 0 | 395 > 166 |
| Browser back, then forward (page loads new) | 378 > 68 | 98 > 98 | 230 > 231 | 52 > 9 | 106 > 136 |
| Graphics lost (context 0, classic look goes on) | 1 > 0 | 3 > 3 | 0 > 0 | 0 > 0 | 212 > 176 |
| Look classic, then new (1 new context) | 377 > 67 | 95 > 92 | 241 > 243 | 52 > 9 | 128 > 238 |

- **Phone (402 x 670 @3):** 53 to 74 MB before and after; it was never the heavy case. Street pause menu 39.9 > 7.3 pictures a second; page left 71 > 0 MB.
- **Quality trial:** did not run again on any way out (0 readbacks).
- **Sound:** 1 sound context, 0 effect sources still playing after each of 6 exits (new build).
- The script stops are no better: the after-values lie between 0.6 and 2.2 times the before-values. They come from one run each on a shared machine without a card, so read them as noise, not as a gain.

## What changed
- `parts/render/film.js`: a new size waits until it has stood still for 200 ms; at most 3.7 million points (the owner's laptop, 3.65 million, stays full size); 0.6 million behind title and results; one unfinished picture at a time; two pictures over 250 ms = one step down at once, in menus too; a page that goes gives the context back.
- `film/street-game.js`: same brakes on the street; the pause menu no longer counts as "slow".
- `parts/street/foot.js`: 8 pictures a second behind pause and result, none when hidden; the street canvas is given back on leaving.
- `parts/hud/c.js`, `parts/core/lagfix.js`: nothing drawn when hidden; every menu at most 8 a second.

The street keeps its fixed shapes (a few MB) for the next visit; its full-size buffers go back.
The flight keeps full size while paused, so that RESUME does not jump.

## Tests
- `qa/exit-test.js`: before 12 red checks (flight 5, in and out 1, street 6), after 0. Ten real ins and outs, 20 sizes, hidden, slow card, page left and back. It runs at 1024 x 576, so that software drawing is quick enough; there 20 sizes build 16 sets before and 2.6 after (one after each real pause of 200 ms, and one at the end). The MB in the table above come from 2560 x 1432.
- "Memory level" and "one context" were already green before: there was no leak.
- Green: `film-test` (rules, fall), `film-street-test`, `focus-test`. Title, play, pause and game over look the same before and after.
- `footq-test`: 3 red, the same 3 on the build before this work. Its smoothing check now reads the canvas during the run, because the canvas is given back afterwards.

## Limits of these numbers
- Draw calls were counted, not carried out; the slow card is simulated. Pictures a second are held down by this machine: a real one draws more, so the "before" load was higher in life.
- Not tried: a real full-screen switch in Windows, a page really kept in the browser's back/forward cache (its events were sent by hand), a real iPhone.

## Next
The owner plays on the laptop, leaves full screen, then leaves a run. If it still freezes: `?look=classic` shows whether the 3D look is the cause.
