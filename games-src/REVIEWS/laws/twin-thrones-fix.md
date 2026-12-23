# Twin Thrones: laws 1 to 3 repaired (23 Dec 2026, measured on 942cf0ef)

| | Before (979e418f) | After | Limit |
|---|---|---|---|
| Eye, laptop: median / jumps over 700 px | 373 / 3 | **306 / 0** (longest 687) | 350 / 0 |
| Eye, phone: median / jumps over 362 px | 177 / 4, stopped after 28 touches | **143 / 0** (longest 339), 35 touches | 181 / 0 |
| Waits without a clear order or a lit thing | 23 of 66 | **0 of 72** | 0 |
| Random wins, Normal / Easy | 0 / 0 % | 0 / 0 % | 10 / 20 % |
| Always the hint, Normal | 62.5 % | **47.5 %** | 60 % |
| Turns with one move only | 2.2 % | 2.2 % | 25 % |

## The freeze ("reading 'tag'")
When the rival answered a question of an add-on with "stop" (or any answer that changes nothing), there was nothing to tell. The code still read the first line of the empty list,
crashed, and the table stayed locked. Not only on the phone. Reproduced on the old build with the same message; `tap-test.js` run 3 now plays exactly this and passes.

## What changed
- The order line stands under the cards also while the wonders are chosen (it was top left), its words in the middle of the table.
- Laptop: the chosen card's slip covered the order line. Now it opens under it. Phone: Build, Sell, Wonder stand right under the line, the card's name below them.
- All 30 questions of the add-ons are orders now ("Keep one plot. The other goes back.", "Place a piece, or draw two plots.").
- "Keep one plot" was a list of four that had to be scrolled: now two plots and two buttons (on top, to the bottom).
- Pyramid cards no longer glow while a question waits that they cannot answer.
- The hint names what is good for you; what the rival wants you must see yourself. The rivals play as before; journey levels too.

## Still red
Laws 1 to 3: nothing. Strangers: the first read 9 of 10; "Free a marked card" did not say what to touch. That line and the hall line were reworded after the measurement
(d9934f58, words only) and a second stranger read both new pictures right: 10 of 10.
Red before and after, not touched: `overlap-test` and `face-test` (cut card names in Age III at 375 px and 1366 px). Seen: at 1366x768 the wonders' names run into their words.
`choice-test` passes its rules but took 43 s of 30 s while other tests ran; alone it passed on the old code.

![laptop](pics/twin-thrones-fix-laptop.jpg) ![phone](pics/twin-thrones-fix-phone.jpg)
