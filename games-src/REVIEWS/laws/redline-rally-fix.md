# Redline Rally: laws 1 to 3, repaired (23 Dec 2026)

Measured on Race: two laps of the first circuit, three rivals on Normal. The big button of a first visit is First game; it was not measured.

| | before | after | limit |
|---|---|---|---|
| Eye, laptop: median / far | 470 px / 0 (only 4 touches) | **134 px / 0** (longest 535) | 350 / 0 |
| Eye, phone: median / far | 203 px / 0 (only 10 touches) | **139 px / 0** (longest 280) | 181 / 0 |
| Waits without an order or a light | 13 of 15 | **0 of 70** | 0 |
| Stranger | not asked | 7 of 10, then **10 of 10** | 10 |
| Random on Normal / Easy | 0 / 0 % | 0 / 0 % | 10 / 20 |
| Always the hint | 52.5 % | 52.5 % | 60 |
| One legal move only | 0 % | 0 % | 25 |

The "before" run stopped early because the map entry did not know the question about throwing cards away; its eye numbers are weak.

## What changed
- Nothing glowed. Now the gears and cards I can touch do, then only the cards still missing, then Ready.
- Every line starts with an order; the facts stand small under it ("Press Ready, or change your cards." / "Speed 4: you stop before the corner.").
- The line has one place at the hand, on both sizes, with its answers beside it. On the phone it no longer lies on the road; the road there is about 85 px lower than before, of which the old line covered about 50.
- Phone: gear stick and speed dial changed places, the stick is nearer to the cards. While I answer, the buttons cover the row of laid cards; with more than five answers (full race) also part of the dials.
- "Lay 1" looked like a button and did nothing: now a plain count, "0 of 1 laid". "Reveal!" no longer looks like a button.
- Rules, rivals and hint unchanged.

## Tests
- Green on the last layout: table, full table, lessons, phone scenarios 10 of 10. Green before the last layout steps: turn, journey 620, shop.
- After the measurement only the shadow behind the count changed, and one scenario check was added.
- Red: laptop scenario `menu` (a place name on the journey map is covered), red in the live build too.
- Not run: rules, golden and expansion tests (engine untouched). Picture baselines not compared; the table changed, so they need new ones. Nothing deployed.

![phone](pics/redline-rally-fix-phone.jpg) ![laptop](pics/redline-rally-fix-laptop.jpg)
