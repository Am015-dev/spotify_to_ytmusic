# 16. Directing: how notes turn a draft into a film (owner's link, 28 Dec)
Source: [Directing a Space Battle](https://ezjones.github.io/posts/directing-a-space-battle/), 23 Dec 2026, by the maker of our taxi example. Article read in full, told in our words; its pictures and films were not opened. The code (github.com/ezjones/space-battle, MIT licence, says the article) was looked at on 28 Dec: README read, source files not.
**In one minute:** first draft after 27 minutes, finished after about 36 hours: 58 notes, 14 drafts (3 of them grey), 237 pictures the AI opened to check itself. The first draft had good light and a bad film. The notes made it.

## How a round goes
1. A person watches the last draft and writes down picture numbers and what bothers them. Every draft has its number printed on every picture, grey ones and colour ones.
2. The AI changes the code, draws a handful of small test pictures, looks at them itself and repairs, often several times before anybody sees them.
3. It draws a full draft, searches it for flicker and stray pictures, and answers EVERY note one by one, also with what it still finds not good enough.
4. Small tools measure what a still hides: how large the hero is on the screen through the whole film (finds the places where one loses it), near misses, jerks.

## Good notes
| Rule | Example from the article |
|---|---|
| Say what is wrong, not how to repair it | "looks like plastic" and "needs more weight" were enough |
| Number and verdict | one cut goes, one stays longer, one is thrown out: three rounds from 19 cuts to 15 |
| A picture beats words | one reference picture did more for the explosions than any description |
| Expect to take things back | reflections, sparks, the swarm and the dust all went up and then down again |
| Look at full size before the long render | two hours were lost: tiny dust became slanted lines, "rain in space" |

## What was wrong and what helped
| One saw | Cause | Cure | For us |
|---|---|---|---|
| ship looks like plastic | the same soft shine everywhere | raised plates, hatches, vents, bolts, pipes; then worn paint, chipped edges, dirt in the seams, scorch at the engines | Nebula's hulls, Overdrive's cars |
| then too shiny | mirror plates look fake | worn metal, soft shine | never answer "more reflection" with a mirror |
| big ship looks small and flat | flat armour, and the sun BEHIND the camera hides all relief | real ribs, pipes, turrets; a high light from the side | first turn the light, then add shape |
| explosion looks like a sticker | fire with a little soot | the other way round: thick lobes of smoke like a cauliflower, fire only in the cracks; then fewer sparks | Nightrun bosses, Nebula's end of a ship |
| the end of a giant looks like a toy | it broke in one second | slow: pieces part slowly, first blinding light, then the wave, then the breaking; a short pause before the blast | large = slow |
| swarm cannot be seen | red lights in front of a ship full of red lights | another colour: green; then lights hidden behind smoke, not drawn on top | the colour of danger must be free in the picture (page 8) |
| too much at once | swarm, shots and explosions together | fewer: 230 ships down to 158, and all others stopped shooting | one event at a time |
| hero in the middle all the time | camera glued to it | the camera sometimes falls behind and catches up | films and replays only, never while the player steers or thinks |
| movement too light | reacts at once | leans late, overshoots, settles; slow motion only for the big hits | page 2 |
| cockpit open to space | built for one second, looked at for a minute | closed model | build a thing for the longest time it will be seen |

## Cuts (idea for our win films and replays, not tried)
One battle is worked out once; several cameras film the same battle, all in step, so one can cut anywhere and a blast is on the same picture in every view. Only fixed lenses (24, 35, 50 mm), no zoom inside a cut. Early shots long, later ones shorter. A person's face or visor that mirrors the battle joins inside and outside.

## How it is built (README of the code)
- Everything is a function of time, two clocks: script time and film time; a speed curve between them IS the slow motion, the shutter follows it.
- Flight: smooth curve at 120 steps a second, then the hull follows on a damped spring. The camera chases a place beside the hero on its own spring, a second spring aims it. Shake comes from the same list of blasts that draws them.
- The hero is drawn with the camera of the middle of the moment: it stays sharp while the background streaks.
- Smoke: each picture point remembers how much smoke lies in 12 depths, so sparks and lamps drawn later sit behind it correctly.
- Fire: one cloud worked out beforehand, 3 kinds in 40 steps; lobes pushed out in three sizes with creases where the fire shows.
- Plates: squares cut again and again into rectangles, each with its own shade, shine and slight tilt. Fine detail widens and fades with distance, so nothing flickers.
- 26 materials, no picture files. 2 to 3 seconds for ONE picture on a strong card: a look to learn from, not to copy into a game that draws 60 a second.

## Limits the article names
The AI sees stills, no film: shake, rhythm of the cuts and the feeling of weight are for a person to judge. It guesses times badly (said 35 to 45 minutes, took 74). Two jobs on one graphics card crashed the driver: send work in small pieces.

## What changes for our work
1. Every grey film and every film we hand in carries picture numbers, so the owner can say "at 412 I lose the ship". (Our `?grey=1` pages show numbers; the films from the workers did not always.)
2. A worker answers the owner's notes one by one, with "still not good enough" where it is so.
3. New check: size of my piece on the screen over the whole game; under a limit = lost.
4. "It looks flat" = first look where the sun stands.
5. After each "more" plan one round of "less".
Back to [3D look](README.md).
