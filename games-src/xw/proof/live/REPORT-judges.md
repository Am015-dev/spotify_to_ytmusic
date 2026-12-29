# NEBULA, the judges' faults, 29 Dec 03:12 to 04:25: LOOK NOT PASSED (3 of 10). Test page renewed: games/test/nebula-new/
1. **Six fresh judges, one each round, marks what to do / tell apart / world / play on / like a real game:** 5 4 4 4 4, then 3 3 3 3 3, 3 3 3 3 3, 5 5 3 4 3, 3 3 3 3 2, 3 3 3 3 3. No better after 70 minutes. First reason each time: the hulls are flat facets. They need new models (`OPEN.md` 1), not more numbers.
2. **The last repairs were seen by no judge:** larger panels, a miss flies over the hull, shorter exhaust, a steeper camera for ships close together.
3. **Costs more:** see "Cost". Drawn by software; no real phone tried.
4. **Found on the way:** (a) on laptops the side panels cover 16.5 % of the picture on either side, camera and check both counted that as seen: this was "shooter cut at the edge"; (b) the names were placed before the camera moved, one picture late; (c) the board was framed with the near camera's lens when a turn began early: a rival lay under the tray, in the old build too.

## The list
| Fault | ticked / open | Proof |
|---|---|---|
| shooter cut at the moment of the hit | ticked | same check, 45 s laptop: before 12 times, after 0; phone 0 |
| ships crowd the picture close by | open | gap and neighbours now count when the camera is placed; judge 6 still saw two ships overlap, repaired after that, not judged |
| shot at me washes the shooter magenta | ticked | not named by six judges; light of own guns -86 % near by |
| card pictures dark, small, other colours | open | light, size, side colour done (cards.jpg); painted portraits are the owner's and still differ |
| wreck and debris are boxes | open | bevelled plates, keel, torn skin (wreck.jpg), seen by no judge; the far wreck was named four times and is gone from the near view |
| no seen shadow near by | open | still named missing or weak |
| more dice than the card says | ticked | "+1 close", "+1 far", "+1 cover" beside the dice; not named again |
| lesson hint covers dice words | ticked | hint stands outside the box; overlap check, first game, 0 |
| bolts are short spikes | ticked | long, parallel, their way stays half a second; last named by judge 2 for crossing, repaired |
| first flash white, hot shards with halos | open | flash and halos down; "blast is a sticker" stays |
| the mover is not named | ticked | name on the ship, way and ring ahead of it |
| dice box lies on a ship (laptop) | ticked | low strip on the bar, ships are framed above it |
| large empty panel (phone) | ticked | bar only as high as words and dice |
| one light with the planet; blast lights them | ticked | key, rim and blue fill come from star and world of that very picture; rocks and hulls turn orange (before-after-laptop.jpg) |
| result told before the shot lands (new) | ticked | words wait for the bolt; the counters at the top do not (`OPEN.md` 10) |
| planet smeared (new), one brown for both sides (new) | first open, second ticked | worked out once at 2048; blue and red hulls, "blue/red itself reads" (judge 3) |

## Checks (last code)
`rules-test` PASS; `film-act-test` 28 of 28; `space-same 80` SAME; `ring-test` 9 of 9; `overlap-check` laptop 0 in 192 looks, phone 2 kinds (ring on ring, move sign on ring), both also in the old build; `near-play` 0 faults on both sizes; the page itself opens and starts a game at 402x874 and 1366x768, no error, no missing file. No rule file changed.

## Cost
Software drawing, 402x874, old and new in turn, twice: one near picture 0.65 s before, 0.72 s now (+11 %); page ready 8.3 s before, 10.2 s now (the planet is worked out once; map halved on phones for that). Near pictures: 28 to 58 draw calls, 135,000 to 166,000 triangles (before 28 to 51, 110,000 to 146,000).

## PICTURES
judges/before-after-laptop.jpg | same moment, 03:13 and 04:16 | blast now small and flat, hull parts glow evenly
judges/phone-hit.jpg | my shot misses, phone | large facets on my hull, lower half of the picture says nothing
judges/laptop-fly.jpg | rival flies | second red ship cut at the lower left, ring crosses rocks
judges/laptop-hit.jpg | shield takes a hit | card shows a grey Ember, the ship is blue
judges/wreck.jpg | near a dead ship | torn plates look like splinters, one rock stands in the wreck
judges/phone-fly.jpg | rival flies, phone | two thirds black, my ship tiny at the right edge
judges/cards.jpg | generated card pictures | freighter cut at the right, pale against the board

## The 15 rules
| Rule | yes / no | Proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design, film-look read |
| 2 | yes | first line of the old report first, before-after-laptop.jpg |
| 3 | no | choices stay in the high view, but judges give "what to do" 3 to 5 |
| 4 | yes | old build measured with the repaired check: 12 cuts, new 0 |
| 5 | yes | lens, late names and hidden panels repaired at their cause |
| 6 | no | film-act-test 66 s, overlap-check about 4 minutes; phone emulated only |
| 7 | yes | wreck removed after three forms; hulls handed on after two rounds without a better mark |
| 8 | yes | NOT PASSED in the first line |
| 9 | no | file 18 read; the space example's source not opened |
| 10 | yes | camera, then light, then surfaces |
| 11 | no | passes not switched one by one |
| 12 | no | hulls are still large flat faces |
| 13 | yes | store pictures only for the judges, outside the repo |
| 14 | no | no strip of 8 pictures judged |
| 15 | does not apply | no button and no pick-up changed |

## The twelve passes (last judge)
| Pass | seen / not seen | Proof |
|---|---|---|
| 1 | seen | before-after-laptop.jpg, weak on the phone |
| 2 | not seen | "square speckles", made larger since, not judged |
| 3 | seen | rocks; weak on hulls |
| 4 | not seen | weak, hulls one material |
| 5 | not seen | weak, hull joints |
| 6 | not seen | weak, no ship shadow on rocks |
| 7 | not seen | missing |
| 8 | not seen | weak, canopies only |
| 9 | not seen | weak, dull star on the sea |
| 10 | not seen | weak, edges only |
| 11 | not seen | weak, haze of the planet; far rocks now fade |
| 12 | seen | engines |
