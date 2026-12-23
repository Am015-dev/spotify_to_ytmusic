# tidewake: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 06:14 UTC)

Played: Play, Set sail: the full game as offered (two computer rivals on Medium, all four extras). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 54 distances, median 486 px (at most 350), 9 far (over 700 px), longest 1597 px.
  - 4 x touch to touch: "Start here? Tap again: other mark." to go "Start here"
  - 2 x line to touch: "Tap a square on the edge to start there." to lit "Start here: #L / #R / #U / #D"
  - 1 x line to touch: "Tap a square on the edge to start there." to lit "Start here: #U / #D"
  - 1 x touch to touch: "Tap a square on the edge to start there." to lit "Start here: #U / #D"
  - 1 x line to touch: "Tap a square on the edge to start there." to lit "Start here: #L / #R"
- Law 2: 39 waits, 11 silent.
  - 9 x no instruction: "Your turn. A #, # or # wakes the leviathans."
  - 1 x no instruction: "You win! Yours is the last junk afloat. # turns, # junk afloat, # leviathan move"
  - 1 x no instruction: "You win! Yours is the last junk afloat. # turns, # junk afloat, # leviathan mov"
- Touched although not lit (the rules allow it): 2 x "Tile #, does not sink now", 1 x "Tile #, sinks". At 12 waits something could be touched that was not lit.
- Touches that changed nothing: 1 x go "Other mark", 1 x go "Turn", 1 x lit "Tile 1, does not sink now", 1 x go "See the result"

## phone

- Law 1: 35 touches, 55 distances, median 172 px (at most 181), 4 far (over 362 px, 2 of them because the screen scrolled), longest 601 px.
  - 2 x touch to touch: "Start here? Tap again: other mark." to go "Start here"
  - 1 x line to touch (scrolled): "Choose Choose which wake to follow, and in which direction." to go "Ride the wake from port # (to "
  - 1 x touch to touch (scrolled): "Choose Choose which wake to follow, and in which direction." to go "Ride the wake from port # (to "
- Law 2: 37 waits, 11 silent.
  - 9 x no instruction: "Your turn. A #, # or # wakes the leviathans."
  - 1 x no instruction: "You sank Vey is the last junk afloat. Your junk sank: the leviathan Brinemaw swa"
  - 1 x no instruction: "You sank Vey is the last junk afloat. Your junk sank: the leviathan Saltshade bl"
- Touched although not lit (the rules allow it): 1 x "Tile #, does not sink now". At 8 waits something could be touched that was not lit.
- Touches that changed nothing: 1 x go "Other mark", 1 x lit "Start here: 4L / 4R"

## Law 3

- 40 games each: random wins 27.5 % on Normal (under 10), 27.5 % on Easy (under 20), always the hint wins 42.5 % on Normal (under 60). One legal move only: 1.1 % of 265 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Tap a square on the edge to start there."
- 02.jpg: not my move: "You start here."
- 03.jpg: not my move: "Vey starts here."
- 04.jpg: laptop touch 2: "Start here? Tap again: other mark."
- 05.jpg: laptop touch 4: "Your turn. A 6, 7 or 8 wakes the leviathans."
- 06.jpg: phone touch 4: "Tap a tile to turn it, then Place."
- 07.jpg: laptop touch 6: "✖ Sunk! Brann's junk Because the Rogue Wave caught it. Its capsize roll was too low. It happened on Brann's turn. The red mark on the board "
- 08.jpg: phone touch 6: "Choose Where does the Rift Gate go?"
- 09.jpg: phone touch 8: "Choose Choose which wake to follow, and in which direction."
- 10.jpg: laptop touch 9: "✖ Sunk! Vey's junk Because the leviathan Reefwyrm blocked its path. It happened on Vey's turn. The red mark on the board shows where."

- silent-1.jpg: laptop touch 4: no instruction: "Your turn. A 6, 7 or 8 wakes the leviathans."
- silent-2.jpg: laptop touch 10: no instruction: "You win! Yours is the last junk afloat. 5 turns, 1 junk afloat, 6 leviathan move"
- silent-3.jpg: laptop touch 22: no instruction: "You win! Yours is the last junk afloat. 8 turns, 1 junk afloat, 27 leviathan mov"
- silent-4.jpg: phone touch 13: no instruction: "You sank Vey is the last junk afloat. Your junk sank: the leviathan Brinemaw swa"
- silent-5.jpg: phone touch 29: no instruction: "You sank Vey is the last junk afloat. Your junk sank: the leviathan Saltshade bl"

Eye path of the worst move: ../laws/tidewake-eye.jpg (blue = the line, black = my touch, red = too far)
