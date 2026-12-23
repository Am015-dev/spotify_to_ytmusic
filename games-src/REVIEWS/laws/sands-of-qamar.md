# sands-of-qamar: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 00:57 UTC)

Played: Play (one rival on Normal). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 62 distances, median 586 px (at most 350), 18 far (over 700 px), longest 1091 px.
  - 2 x line to touch: "Bid for your first turn: higher plays earlier." to lit "free"
  - 2 x touch to touch: "Your turn: touch a tile to see where its people can go." to can "Shrine, # points. # Mason, # A"
  - 2 x line to touch: "Touch a lit tile to end your walk there." to go "Cancel"
  - 1 x line to touch: "Bid for your second turn: higher plays earlier." to lit "# coins"
  - 1 x line to touch: "Your turn: touch a tile to see where its people can go." to can "Hamlet, # points. # Traders, #"
  - 1 x line to touch: "Touch a lit tile to end your walk there." to lit "Hamlet, # points. # Sages, # S"
  - 1 x line to touch: "# Shadows: remove one person within # steps, leave a palace " to lit "Hamlet, # points. # Sages, # S"
  - 1 x touch to touch: "Your Shadows remove one person: touch a lit tile, or a rival" to go "Undo"
- Law 2: 35 waits, 12 silent.
  - 7 x nothing lit: "Your turn: touch a tile to see where its people can go."
  - 4 x nothing lit: "Your second turn: touch a tile to see where its people can go."
  - 1 x no instruction: "# Masons: earn # coins. +# points"
- Touched although not lit (the rules allow it): 3 x "Bazaar Stall, # points. # Sage", 2 x "Shrine, # points. # Mason, # A", 1 x "Hamlet, # points. # Traders, #", 1 x "Shrine, # points. # Mason, # S", 1 x "Oasis, # points. # Traders, # ", 1 x "Bazaar Stall, # points. # Maso". At 11 waits something could be touched that was not lit.

## phone

- Law 1: 35 touches, 62 distances, median 222 px (at most 181), 18 far (over 362 px), longest 575 px.
  - 2 x line to touch: "Touch a lit tile to end your walk there." to lit "Hamlet, # points. # Advisor, #"
  - 2 x line to touch: "Your turn: touch a tile to see where its people can go." to can "Bazaar Stall, # points. # Advi"
  - 1 x line to touch: "# Shadows: remove one person within # steps, leave a palace " to lit "Hamlet, # points. # Advisor, #"
  - 1 x touch to touch: "Your Shadows remove one person: touch a lit tile, or a rival" to go "Undo"
  - 1 x line to touch: "Your second turn: touch a tile to see where its people can g" to can "Bazaar Stall, # points. # Advi"
  - 1 x touch to touch: "Your second turn: touch a tile to see where its people can g" to can "Bazaar Stall, # points. # Advi"
  - 1 x line to touch: "Touch a lit tile to end your walk there." to lit "Oasis, # points. # Mason, # Ad"
  - 1 x touch to touch: "# Advisors: +# for passing Farid, leave a palm there. +# poi" to go "Walk there"
- Law 2: 36 waits, 12 silent.
  - 6 x nothing lit: "Your turn: touch a tile to see where its people can go."
  - 6 x nothing lit: "Your second turn: touch a tile to see where its people can go."
- Touched although not lit (the rules allow it): 4 x "Bazaar Stall, # points. # Advi", 1 x "Shrine, # points. # Shadows, #", 1 x "Shrine, # points. # Sage, # Sh", 1 x "Hamlet, # points. # Traders, #", 1 x "Oasis, # points. # Shadows, # ", 1 x "Shrine, # points. Nobody here.". At 11 waits something could be touched that was not lit.
- Nothing offered worked any more, the tool searched the other buttons 1 times: 1 x at "Your second turn: touch a tile to see where its people can g"

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 0 % on Easy (under 20), always the hint wins 52.5 % on Normal (under 60). One legal move only: 33.5 % of 5140 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Bid for your first turn: higher plays earlier."
- 02.jpg: not my move: "Farid bids 5 coins."
- 03.jpg: laptop touch 2: "Bid for your second turn: higher plays earlier."
- 04.jpg: laptop touch 3: "Your turn: touch a tile to see where its people can go."
- 05.jpg: laptop touch 4: "Touch a lit tile to end your walk there."
- 06.jpg: laptop touch 5: "2 Shadows: remove one person within 2 steps, leave a palace there. +0 points"
- 07.jpg: laptop touch 6: "Your Shadows remove one person: touch a lit tile, or a rival’s Advisor or Sage."
- 08.jpg: phone touch 8: "Summon a djinn? Touch Summon on its card."
- 09.jpg: laptop touch 14: "2 Masons: earn 6 coins. +6 points"
- 10.jpg: laptop touch 15: "Your second turn: touch a tile to see where its people can go."

- silent-1.jpg: laptop touch 3: nothing lit: "Your turn: touch a tile to see where its people can go."
- silent-2.jpg: laptop touch 14: no instruction: "2 Masons: earn 6 coins. +6 points"
- silent-3.jpg: laptop touch 15: nothing lit: "Your second turn: touch a tile to see where its people can go."

Eye path of the worst move: ../laws/sands-of-qamar-eye.jpg (blue = the line, black = my touch, red = too far)
