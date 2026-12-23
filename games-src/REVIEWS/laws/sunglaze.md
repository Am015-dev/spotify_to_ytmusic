# sunglaze: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 00:49 UTC)

Played: Quick game against Tamsin (Easy), without orders. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 52 distances, median 774 px (at most 350), 31 far (over 700 px), longest 1064 px.
  - 10 x touch to touch: "×# Tap a glowing rack" to lit "Rack #"
  - 6 x line to touch: "Your turn: tap a colour" to can "Yellow"
  - 5 x touch to touch: "×# Tap a glowing rack" to lit "Floor: break them"
  - 4 x line to touch: "Your turn: tap a colour" to can "Blue"
  - 3 x line to touch: "Your turn: tap a colour" to can "Snowflake"
  - 2 x line to touch: "Your turn: tap a colour" to can "Black"
  - 1 x line to touch: "Your turn: tap a colour" to can "Red"
- Law 2: 35 waits, 18 silent.
  - 18 x nothing lit: "Your turn: tap a colour"
- Touched although not lit (the rules allow it): 6 x "Yellow", 4 x "Snowflake", 4 x "Blue", 2 x "Black", 2 x "Red". At 18 waits something could be touched that was not lit.

## phone

- Law 1: 35 touches, 49 distances, median 195 px (at most 181), 7 far (over 362 px), longest 455 px.
  - 4 x touch to touch: "×# Tap a glowing rack" to lit "Rack #"
  - 3 x touch to touch: "×# Tap a glowing rack" to lit "Floor: break them"
- Law 2: 35 waits, 21 silent.
  - 19 x nothing lit: "Your turn: tap a colour"
  - 2 x nothing lit: "Nothing fits: tap any tile"
- Touched although not lit (the rules allow it): 7 x "Black", 5 x "Blue", 4 x "Snowflake", 3 x "Red", 2 x "Yellow". At 21 waits something could be touched that was not lit.

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 2.5 % on Easy (under 20), always the hint wins 32.5 % on Normal (under 60). One legal move only: 4.4 % of 1061 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Your turn: tap a colour"
- 02.jpg: not my move: "Tamsin took the Sun: −1, starts next round"
- 03.jpg: not my move: "Tamsin takes 1 red → rack 1"
- 04.jpg: laptop touch 2: "×1 Tap a glowing rack"
- 05.jpg: phone touch 17: "Nothing fits: tap any tile"
- 06.jpg: laptop touch 3: "Your turn: tap a colour"
- 07.jpg: laptop touch 16: "×2 Tap a glowing rack"
- 08.jpg: laptop touch 29: "Your turn: tap a colour"
- 09.jpg: phone touch 7: "Your turn: tap a colour"
- 10.jpg: phone touch 21: "×2 Tap a glowing rack"

- silent-1.jpg: laptop touch 1: nothing lit: "Your turn: tap a colour"
- silent-2.jpg: phone touch 17: nothing lit: "Nothing fits: tap any tile"

Eye path of the worst move: ../laws/sunglaze-eye.jpg (blue = the line, black = my touch, red = too far)
