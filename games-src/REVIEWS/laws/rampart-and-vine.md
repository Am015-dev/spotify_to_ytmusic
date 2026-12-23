# rampart-and-vine: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 01:02 UTC)

Played: Play vs computer (one rival, Easy). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 51 distances, median 578 px (at most 350), 16 far (over 700 px), longest 999 px.
  - 9 x line to touch: "Add a follower, or Skip." to go "Skip"
  - 3 x touch to touch: "Add a follower, or Skip." to go "Skip"
  - 3 x line to touch: "Place it on a yellow square." to lit "Place tile here: column #, row"
  - 1 x line to touch: "Add a follower, or Skip." to lit "Place follower here"
- Law 2: 35 waits, 0 silent.

## phone

- Law 1: 35 touches, 62 distances, median 284 px (at most 181), 20 far (over 362 px), longest 567 px.
  - 4 x line to touch: "Place here, or turn the tile." to can "Turn the tile"
  - 4 x line to touch: "Place here, or turn the tile." to lit "Place tile here: column #, row"
  - 3 x line to touch: "Add a follower, or Skip." to go "Skip"
  - 3 x line to touch: "Place it on a yellow square." to lit "Place tile here: column #, row"
  - 2 x touch to touch: "Place here, or turn the tile." to can "Turn the tile"
  - 2 x touch to touch: "Place here, or turn the tile." to lit "Place tile here: column #, row"
  - 2 x touch to touch: "Add a follower, or Skip." to go "Skip"
- Law 2: 39 waits, 0 silent.
- Touched although not lit (the rules allow it): 4 x "Turn the tile". At 27 waits something could be touched that was not lit.
- Nothing offered worked any more, the tool searched the other buttons 4 times: 4 x at "Place here, or turn the tile."
- Touches that changed nothing: 1 x any "Cobalt: follower on the town"

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 2.5 % on Easy (under 20), always the hint wins 42.5 % on Normal (under 60). One legal move only: 0.2 % of 2190 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Place it on a yellow square."
- 02.jpg: not my move: "Cobalt draws a tile."
- 03.jpg: not my move: "Cobalt lays a town tile."
- 04.jpg: laptop touch 2: "Add a follower, or Skip."
- 05.jpg: phone touch 2: "Place here, or turn the tile."
- 06.jpg: laptop touch 29: "Place it on a yellow square. Last follower in hand."
- 07.jpg: laptop touch 33: "Place it on a yellow square. No followers left: just the tile."
- 08.jpg: laptop touch 3: "Place it on a yellow square."
- 09.jpg: laptop touch 26: "Add a follower, or Skip."
- 10.jpg: phone touch 17: "Place here, or turn the tile."


Eye path of the worst move: ../laws/rampart-and-vine-eye.jpg (blue = the line, black = my touch, red = too far)
