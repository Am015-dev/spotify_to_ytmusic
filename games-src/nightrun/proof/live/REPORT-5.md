# Nightrun live, PART NR-LIVE-5: MY SHIP NEW, better than before, LOOK NOT PASSED (3 of 10)
Source files only, nothing built into games/.

1. **Faults that stay.** Three judges still see the home made one within a second; marks 2, 3, 3. Named worst now: foes are flat white darts; whole picture blurred; pick-up ring and beam lie "on the glass"; near cars are toy boxes; pavements "grey mush".
2. **No judge saw the last step** (a third of the grain, less smear, shop light on the pavement). No real phone measured.
3. **My first pictures of the ship showed the light street of the start, not the live one**; its first judge (3, the old ship 2) judged that street. `qa/ship-close.js` waits for the live street now.
4. The new ship on a laptop was only tested for errors, not looked at. The fan gun on the nose is still the old lace of rods, only calmer.
5. The weak-phone check was red once by this job: it counted the four files of the ship as files of the street. The ship flies in both streets, so the check leaves out exactly these; every other file still counts.

**Against `?sky=avenue`: live better in 12 of 12 pairs (three judges, 4 of 4 each).** Foes easier to see: live 6, equal 1, old 5.

## What is new
| thing | before | now |
|---|---|---|
| my ship | plates by code, noise in every plate | `live/ship/`: `model.py` (shape), `make.py` (Blender, 15 s), `paint.py` (paint, wear, shut lines), `look.py` (picture). One violet, graphite flaps, orange bands, bare rims. 23,700 triangles, 0.65 MB. `film/my-ship.js` draws it; `?ship=old` shows the old one, which also flies when a file is missing (tried) |
| its light | walls of the old avenue | the signs it passes, windows, wet road, cars under it, lamps overhead; own shadow on the road was there already |
| near cars | drawn out like the road | sharp, one paint each, small warm lamps |
| pavement | grey | pale kerb, line, 96 walking people with umbrellas, shop light |
| signs | glow only | halo on the wall, long streaks on wet ground |

## Checks (final code unless said)
| check | result |
|---|---|
| live-test phone and laptop: same flight and score as the old street, 113 calls, 271,000 triangles at most | 0 failed |
| live-switch change, broken, lost (before the last look step) | 0 failed |
| live-switch weak | red at first, see 5; after the correction of the check 0 failed |
| live-start, one run each: first shot live 23.6 s, 18.4 MB; old street 23.0 s, 15.5 MB | ship costs about 0.65 MB before the first shot, the rest is the live street itself |
| foes against the street (Lab step, 6 to 28 s) | live 36 to 47, old 37 to 48 |

**For the coordinator:** the build copies `live/data/ship*` by itself; the four files must go online with the page.

## PICTURES
- round-5-ship.jpg | old and new ship, live street, near | gun on the nose is a bundle of rods; left wing nearly without gloss
- round-5-ship-blender.jpg | shape alone, four sides | cowl before the glass is a plain lump; petals of the engines end in thin sticks
- round-5-street.jpg | 12 s and 18 s, final code | cars boxy; people at the lower right run into the shop light; foes white and flat
- round-5-pairs.jpg | four pairs as judge 3 saw them, one step before the end | pair 4: ring and shots cover the foe

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy, ponytail, i-have-adhd read; fun-game-design only its first part, no rule of play changed |
| 2 | yes | ship first, then cars, pavement, signs; 402x874 |
| 3 | yes | live-test.js: same flight; missing file: old ship flies |
| 4 | no | same seconds before and after, but the light changes were not switched one by one |
| 5 | yes | cars smeared because the street blur took them along: repaired there, film/avenue-game.js BLUR |
| 6 | no | by code, 402x874, iPhone name; some runs took 60 to 150 s |
| 7 | yes | ship light tuned twice, then stopped; next ways in OPEN 19, 22 to 24 |
| 8 | yes | not passed, faults first |
| 9 | yes | 18-code-only.md read; the example's source not opened |
| 10 | no | games on sale stood beside ours for the judges, not every round |
| 11 | no | passes not switched one by one |
| 12 | no | cars and foes still plain |
| 13 | yes | references only looked at, kept outside the repo |
| 14 | no | stills only, no strip of movement judged |
| 15 | does not apply | no button or pick-up changed |

Twelve passes: not looked at one by one, so none is claimed as seen. Everything new is our own work: no scan, no licence needed.
