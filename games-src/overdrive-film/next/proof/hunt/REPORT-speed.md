# What a picture costs (OD-SPEED, 29 Dec, 06:08 to 07:15 UTC). NOT PASSED
1. **Goal "script under 4 ms, slowed 4 times": missed by far.** City 95.5 ms, circuits 41 to 49 ms (before: 116.5 and 50 to 58). The old "3.3 ms" left the drawing out and was not slowed.
2. **Start under 6 s at 20 Mbit/s: the menu yes (5.3 to 5.7 s, nothing gained), the city no (29 s after the tap, nothing gained).** Both on this machine, not slowed. Slowed 4 times: menu 15 to 16 s, city 79 to 92 s.
3. **Lighter picture: it was already there and works, by an imitated clock only.** 22 pictures a second: all five steps and the smaller size within 2 s. Back at 60: all given back after 45 s. An even 30 a second counts as the phone's own limit and gives nothing up, on purpose (60-frames.js).
4. **No phone has been measured.** Script time comes from this machine's processor slowed 4 times; the card draws nothing here, so the time of the card is unknown.
5. City card memory about 390 MB by the game's own estimate, circuits 185: not lowered.

| place, processor slowed 4 times | script, middle value ms | styles ms | orders to the card | thousand triangles | sent KB | card MB (estimate) |
|---|---|---|---|---|---|---|
| city before / after | 116.5 / **95.5** | 12.1 / **1.9** | 337 / 334 | 1335 / 1334 | 830 / 788 | 398 / 387 |
| `grand` before / after | 57.9 / **48.9** | 4.5 / 5.3 | 353 / 360 | 1610 / 1538 | 358 / 340 | 188 / 188 |
| `nord` before / after | 50.3 / **40.7** | 4.5 / 4.7 | 326 / 330 | 1712 / 1652 | 361 / 343 | 181 / 182 |
| `akro` before / after | 50.7 / **42.4** | 4.7 / 4.6 | 367 / 372 | 1936 / 1893 | 347 / 330 | 181 / 184 |

One run each, 120 pictures; the same build differs by 5 to 10 ms from run to run. "After" also holds what others pushed to the circuits until 06:52 (orders, triangles).

## What was repaired (`06-speed.js`, and small lines in the files named)
| cause, found by profile | repaired | effect |
|---|---|---|
| city: 317 of 653 draw orders were for sets with nothing in them; the whole look was set up, then nothing drawn | such an order ends at once, one in 64 goes through so that its program stays ready | city about 106 to 90 ms, two runs |
| the race HUD was hidden and shown again in every city picture; two hints asked the browser for the look of the whole page each time | 30-race.js, 46-hud.js: hidden once; hints asked ten times a second | styles 12.1 to 1.9 ms |
| three files searched the whole scene by name in every picture, mostly for things that are not there | who makes the thing hands it in (`FILM.named`) | 8.4 ms city, 3.8 ms circuit |
| every place worked out anew, moved or not; two of three objects are hidden | only what moved or hangs on it; hidden things have their turn every half second | about 5 ms city, 3 ms circuit |
| sorting of race texts asked for the layout in every picture | 48-race-tidy.js: when a text or button changes, else ten times a second | about 3 to 1.4 ms |
| eight cars went three times through all their parts; figures too tall were looked for 15 times a second | build.py: list kept until the parts change; four times a second | about 2 ms |

Names over the rivals (`CR_hbStep`, OPEN-hunt-2 6): 0.1 ms slowed in this count. They were not the cost; the sorting of texts was.

## Loading, in this order
`index.html` 2.60 MB packed (5.9 MB open), three and its parts from the CDN, `models.js` 16 KB, `km.js` 590 KB: the menu. For the city 21 models (about 800 KB) and 31 parts `xc/` one after another. The city's time is computing, not the line: 47 of 85 s (slowed) build the ground, houses and props.
Tried and taken out again: keeping the answers "how far to the next road" (22.8 to 10.8 million questions, same answers in 150,000 comparisons). The city did not start sooner: 29.4 and 29.7 s.

## Is the picture the same?
- `speed-check.cjs same`: a frozen moment with and without `06-speed.js`, point by point. Final build, city and three circuits, two moments each: 0 points differ, 8 of 8; all 600 to 2000 seen objects stand where the old way puts them.
- One more city moment also differed from itself (both times with the file on), so it says nothing.
- That check covers only `06-speed.js`. The HUD lines: hud-check green (phone); texts on the page the same at the 3 moments compared between old and new build.
- Old against new build, separate runs: circuit .008 and .083 % of points differ clearly, city 1.9 % (the traffic stands elsewhere).
- Race hunt, three parts: green (58, 52, 58 s); after that only the road shortcut above was taken out.
- City hunt: events, foot and HUD green. People in a wall 1 to 2, with `?speed=0` 1, in one run of the old build 0; the old fault of OPEN-hunt-2 10, mostly its places.

Checks: `python3 build.py`, then `node speed-check.cjs cost | same | shots <dir> | load` (four places need up to 2 minutes, two about 1).

## PICTURES
speed/city-pair.jpg | city, first mission, old build, new build, difference | differs at the horizon: the brown car before the arch stands elsewhere, traffic starts at another moment
speed/sheet.jpg, 1 and 2 | `grand`, most crowded moment, old and new | no difference seen; both: the sign SHORTCUT hides the road behind it
speed/sheet.jpg, 3 | city, lightest picture (504 x 1096, all five steps) | trees and signs at the horizon lose their edges, car and road stay
speed/sheet.jpg, 4 | `nord`, fast, rivals beside me | a yellow part is cut by the right edge; not from this job
speed/sheet.jpg, 5 | `akro`, fast | the shadow of my car lies apart from it, to the lower right; not from this job, not looked into

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read (first 120 lines of each); fun-game-design not opened |
| 2 | yes | the part named in the job, names over the rivals, was counted first: 0.1 ms; phone 402x874 |
| 3 | yes | no rule of the game touched |
| 4 | yes | table above, same places before and after; `?speed=0` switches `06-speed.js` off |
| 5 | yes | nothing hidden or left out of the picture |
| 6 | no | speed-check with four places up to 2 minutes, city hunt 105 s for three parts, 68 s for the fourth |
| 7 | yes | the road shortcut brought nothing and was taken out, not tuned |
| 8 | yes | lines 1 to 5 |
| 9 | does not apply | no 3D look work |
| 10 | does not apply | no 3D look work |
| 11 | does not apply | no 3D look work |
| 12 | does not apply | no 3D look work |
| 13 | does not apply | no references used |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no button or pick-up changed |
