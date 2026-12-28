# FINISH: the battle in the new look, playable from start to win (28 Dec, 19:27 to 20:19). Weakest point first
**Not reached: 7 everywhere.** Four judges, each new, saw stills from real play beside the taxi film and today's game:
| Round | what to do | tell apart | world | play on | light | material | depth |
|---|---|---|---|---|---|---|---|
| 1 | 7 | 6 | 6 | 6 | 5 | 4 | 6 |
| 2 | 7 | 6 | 6 | 6 | 6 | 4 | 5 |
| 3 | 7 | 6 | 6 | 6 | 6 | 5 | 6 |
| 4 | 7 | 6 | 6 | 6 | 6 | 5 | 6 |
| today's game, same judges | 6 | 6 to 7 | 3 | 3 to 4 | 2 | 2 | 2 |

`finish-1` to `finish-4.jpg` = the rounds. `finish-5.jpg` = after the last repairs, **seen by no judge**. The judges saw stills only, no movement and no sound.

## Still weak
1. **Material (5).** At 30 to 50 points a hull shows little wear. The ship size is the owner's word ("huge on map"), so it stays. A trial with larger ships pushed the phone camera from 395 to 486 away and was taken back.
2. **Ships that touch.** Shot, shield and number still lie close together when two bases stand side by side.
3. **The owner's picture of my ship is brown, on the board it is steel with blue.** Paint moved towards the picture, not all the way: blue says whose it is.
4. **Darker than the film:** mean 39 laptop, 33 phone (film 65 and 85); under grey 40: 70 and 78 % (film 33 and 13 %). Deep black was ordered, but the playbook calls such values too black.
5. **Side panels, move pad over a board corner, small card picture of one rival:** as in today's game, not touched.

## What is new
- The battle hangs over a broken dockyard with lit windows and deck lamps (`film-deep.js`, one draw call); a second yard far behind it. Darker, softer, without most lamps behind the board.
- One star, always on the side the hulls are lit from. Cloud only near the star, black elsewhere. Four moods.
- Hulls: large panels that do not match, rust, soot, a hot edge towards the star and a dark side. Great ships, which still looked like blue toys, got steel and plates too.
- Grid a third as strong as before, brighter round the ship that acts. Range fans clearer; ships one may shoot get a red frame.
- Shot lights both hulls and the rocks. Shield, "-1 shield", "-2 hull". End of a ship 2.0 s (was 2.6), a tap ends it. Frames and names go while it happens. Result words come with the hit, not before.
- Dice in a tray half as large on the laptop; it covers no ship if there is room.
- Menu, Settings, **Look: Classic / New**, off by default, credit line and licence below it. `?look=film` and `?look=today` win over it.

## Speed and safety (software drawing, NO real graphics card: no speed claimed)
| | laptop, High | phone, Medium |
|---|---|---|
| draw calls | 72 to 84, planning 131 | 64 to 76, planning 123 (before this job 141) |
| triangles | 265,000 to 270,000 | 48,000 to 53,000 |
| passes | shadow, scene (4 samples), bright, 6 blur, finish = 10 | shadow, scene = 2 |

- The phone goes over its 100 draw calls while planning. A great battle with 24 ships needs 421 on the laptop.
- `finish-guard.js`, all OK: one context, at most 10 pictures a second at rest, none on a hidden page, never a second unfinished picture, 12 size changes = 1, picture capped at 2.1 million points, steps down by itself, card given back on leaving. The sky is worked out in 12 strips.
## Same game
`rules-test.js` pass. `space-same.js 80`: 3 battles, rules and places SAME. `film-act-test.js` 28 of 28 (the guard is switched off there, it compares every picture). `frame-check.js`: 100 waits, 0 cut.
**Played to "You won!" by real taps from the title:** phone 7, 11 and 12 rounds, laptop 22 rounds (`finish-play.js`, the page's clock moved by hand). These wins were at quality Low; the pictures at Medium and High.
## Of the older lists
Done: dice over the breaking ship, words before the hit, great ships, 2048x1085, moods, wreck, credit line. **Not done:** iPhone and any real card, the 40 classes without a portrait beyond the new surface, three sides, online, reduced motion by eye, double-width table. The phone picture of a great-ship mission is very small (camera 722 away).
Not as ordered: rounds 3 and 4 were pushed together. Not published, nothing built into `games/`.
