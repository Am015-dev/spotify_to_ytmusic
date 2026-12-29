# NEBULA live, 29 Dec: NOT PASSED. Test page renewed: games/test/nebula-new/ (opens in the new look)
1. **Judges, two rounds: "same maker as a real game" 3 and 3, then 3.** Second round (one judge): what to do 4, tell apart 4, world 3, play on 3; the first round had been 6/6, 5/6, 3/4, 4/5. Two rounds without a better mark: stopped. After the second round three named defects were still repaired (smoke cut off in discs, shards thin as paper, white dots on wing tips); nobody has judged that state.
2. **Worst now:** shooter is often cut at the edge at the moment of the hit; at close range ships still crowd the picture; a shot at me washes the shooter magenta; card pictures of hulls without a painted card are now the board's ship, but dark and small, colours do not match yet; wreck and debris are boxes and tiles; no ship throws a seen shadow near by; more dice than the card says, without a reason (rules text, not touched); lesson hint covers dice words (not touched).
3. **Built:** `film-near.js`: low near camera for flight, shot, hit, end; the high view for everything one decides; the sky turns with it. Hits throw 22 and more torn plates, fire and smoke are torn rags, a hole burns where the shot struck. The square frame is a ring round the hull. Hulls with a painted card have its second colour on both sides. Meaningless far shots are gone. Switch `?near=0`.
4. **Found on the way:** who thought longer than 15 s over the dice never saw the shot; repaired. A close hull was missing in its first picture; repaired.
5. **Cost** (software drawing, no real phone tried, no speed claimed): same moment, phone: 86 calls high, 38 near; about 109,000 and 100,000 triangles.

Checks: `film-act-test` 28 of 28, `space-same 80` SAME, `ring-test` 9 of 9, `overlap-check` 4 ships: 1366x768 0, 402x874 1 (the known pair of rings); all before the last three look repairs. `rules-test` PASS on the first state; no rule file changed since. `near-play.js` (real taps, own clock), last three battles: 2 phone, 1 laptop, about 70 s each: one fault for .2 s while the camera travelled. Test page itself: opened and first game started at 402x874 and 1366x768, no error, no missing file. Not looked at: other moods, Low, great ships near by, double table, online, motion by eye (pictures of steps only).

## PICTURES
before-after-phone.jpg | same shot and hit, before, after, before, after | bolts are still short spikes, plates at the nose are plain
end-laptop.jpg | a ship breaks apart | first flash burns out to white, hot shards have halos
play-laptop-fly.jpg | rival flies, real taps | neighbours of the same kind crowd the mover, none is named in the picture
play-laptop-hit.jpg | shot at me, crowded | shooter cut at the right edge and magenta, dice box lies on another ship, card pictures dark
play-phone-aim.jpg | dice while the guns charge | large empty panel below the picture

## The 15 rules
| Rule | yes / no | Proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not loaded |
| 2 | yes | named fault first: before-after-phone.jpg, same staged turn, 402x874 |
| 3 | no | choices always from above (counted by near-play.js), but judges give "what to do" 4 to 6 |
| 4 | yes | ship off the picture: counted 53 times in one battle, 1 after the repair; `?near=0` brings the old view back |
| 5 | yes | rules untouched, space-same.js SAME |
| 6 | no | near-play.js takes about 80 s, film-act-test 66 s; the rest under a minute; phone emulated only |
| 7 | yes | stopped after two rounds at 3 |
| 8 | yes | NOT PASSED in the first line |
| 9 | no | space example's source and pictures not opened (another repository, outside my access); file 18 read, real game pictures measured by eye only |
| 10 | yes | camera, size, then light and surface |
| 11 | no | passes not switched one by one again |
| 12 | no | wreck, debris and pebbles are still plain boxes and tiles |
| 13 | yes | store pictures only for the judges, outside the repo |
| 14 | no | flights keep the weight of film-act.js; no strip of 8 pictures judged |
| 15 | does not apply | no button and no pick-up touched |

## The twelve passes (words of the last judge)
| Pass | seen / not seen | Proof |
|---|---|---|
| 1 | not seen | weak: good horizon, crushed blacks |
| 2 | seen | hulls, play-phone-aim.jpg |
| 3 | seen | panels and rock |
| 4 | not seen | weak |
| 5 | not seen | weak |
| 6 | not seen | missing near by |
| 7 | not seen | weak, smoke only |
| 8 | not seen | missing |
| 9 | does not fit | no water in space |
| 10 | not seen | weak, blue edge only |
| 11 | not seen | weak, flat clouds |
| 12 | seen | engines and sun, too strong on the phone |

**Another way, for the next worker:** frame shooter and target as one picture for shot AND hit (one camera, no second swing), then real shadows of the ships near by, then wreck and debris from real shapes.
