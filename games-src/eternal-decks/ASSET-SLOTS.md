# Nine Sleepers: pictures and the owner's own art
Every Sleeper is painted in three moods: asleep at the end of a row, grumpy on the Waking line, happy with a Gem (and on its power card). The pictures are drawn in code (`src/storybook.js`, `story-base.js`, `story-later.js`) and saved once: `node make-pictures.js [all | id,id] [folder] [--sheet file.png]` writes `games/eternal-decks/media/sl-<id>-<sleep|grump|happy>.webp` (400x464). The game loads only the webp files; if one is missing it shows the small drawn sign.

To use your own picture, put the file in `games/eternal-decks/media/` and name it in `ART` at the top of `src/ui.js`, with its ending (e.g. `ART.ash = 'media/eternal-ash.webp'`): it is then used for every mood. Never remove a wired owner file.

| slot | what | shown on | size (portrait card) |
|---|---|---|---|
| ash, salt, crown | Summit Eternals: Ashwing, Saltsinger, Hollow Crown | row end, Waking line, info window, their power cards | 3:4, 600x800 |
| lantern, bones, brew | Hollow Eternals: Pale Lantern, Rattlebones, Brewmother | same | 3:4, 600x800 |
| mirror, maze, coil | Hearth Eternals: Mirrorveil, Mazehorn, Deepcoil | same | 3:4, 600x800 |
| fox, count, dust | the fourth ones: Foxglove, Night Count, Dustwrap | same | 3:4, 600x800 |
| wind, ruff, lamp, ember | Bright Sleepers (chapters D, F): Windmane, Sunruff, Lampcurl, Embertail | same, no power card | 3:4, 600x800 |
| snow, eye, pond, clay | Drift Sleepers (chapters E, F, Pro): Snowmaul, Lone Eye, Pondshell, Claybound | same, no power card | 3:4, 600x800 |
| c1, c2, c3 | Clay One, Two, Three (Practice) | same, no power card | 3:4, 600x800 |
| heart | the power card that brings all Favors back (chapter F): still a drawn sign | power card | 3:4, 600x800 |
| wren, dark, tide | the old faces of the Journey (one mood each) | not shown any more, the Journey has standing figures (below) | square crop, 400x464 |

## The Journey (`jr-*.webp`, painted by `node make-journey.js`, see JOURNEY.md)
| slot | what | size |
|---|---|---|
| `jr-f-<who>-<mood>` | a whole standing figure, cut out, looking to the right, without arms | 424x628 |
| `jr-a-<who>` | one hanging arm of that figure | 120x200 |
| `jr-r-<room>` | a room as the stage of a scene; the middle must read alone on a phone | 1680x760 |
| `jr-t-<thing>` | a thing to hold, cut out | 156x162 |
| `jr-map-wide`, `jr-map-tall`, and `-day` | the whole house by night and in the morning; stops and rooms stand in `src/journey-map.js` | 3178x1536, 1005x4975 |

An own picture with the same name and shape takes the place of ours without a change in the code.
