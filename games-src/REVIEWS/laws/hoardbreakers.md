# hoardbreakers: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 06:44 UTC)

Played: Play: the adventure the Play button opens for a new player, team as offered (you are the fighter, the cleric comes along), Normal. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 37 distances, median 728 px (at most 350), 24 far (over 700 px), longest 1292 px.
  - 5 x line to touch: "Your move is done. Touch the encounter pile." to lit "encounters"
  - 2 x line to touch: "You sit in a cage. You can strike, but not walk. Staying mea" to lit "encounters"
  - 1 x line to touch: "-# armour, and you cannot walk. You or a hero on your tile o" to go "Face it"
  - 1 x line to touch: "You sit in a cage. You can strike, but not walk. Staying mea" to go "Open my cage: # or more instea"
  - 1 x line to touch: "-# on your attacks. # or more at the end of your move ends t" to go "Face it"
  - 1 x line to touch: "Each turn the nearest monster on another tile jumps next to " to go "Face it"
  - 1 x line to touch: "You: +#, # damage." to go "Face it"
  - 1 x line to touch: "A new tile opens at the edge nearest to you. A guard stands " to go "Face it"
- Law 2: 35 waits, 24 silent.
  - 8 x no instruction: "# monsters are in reach. Staying means an encounter."
  - 3 x no instruction: "You sit in a cage. You can strike, but not walk. Staying means an encounter."
  - 2 x no instruction: "The Tusk Brute is in reach. Staying means an encounter."
  - 1 x no instruction: "All quiet. The green spaces lead on into the dark."
  - 1 x no instruction: "-# armour, and you cannot walk. You or a hero on your tile opens it: # or more "
  - 1 x no instruction: "-# on your attacks. # or more at the end of your move ends this."
  - 1 x no instruction: "Each turn the nearest monster on another tile jumps next to you. # or more ends"
  - 1 x no instruction: "You: +#, # damage."

## phone

- Law 1: 35 touches, 39 distances, median 174 px (at most 181), 3 far (over 362 px), longest 490 px.
  - 1 x line to touch: "Your move is done. Touch the tile stack." to lit "Lay a new tile here"
  - 1 x line to touch: "# hit points left, # surges for all." to lit "Walk here, # spaces"
  - 1 x touch to touch: "Left and Right: choose a monster in the light." to lit "Tunnel Newt"
- Law 2: 36 waits, 22 silent.
  - 4 x no instruction: "The Cave Bear is in reach. Staying means an encounter."
  - 3 x no instruction: "# hit points left, # surges for all."
  - 1 x no instruction: "All quiet. The green spaces lead on into the dark."
  - 1 x no instruction: "Dazed: that was your one action. Here the next tile waits."
  - 1 x no instruction: "-# armour, and you cannot walk. You or a hero on your tile opens it: # or more "
  - 1 x no instruction: "You sit in a cage. You can strike, but not walk. Staying means an encounter."
  - 1 x no instruction: "You can still walk. Staying means an encounter."
  - 1 x no instruction: "You: +#, # damage."
- Nothing offered worked any more, the tool searched the other buttons 1 times: 1 x at "A black arrow. Touch the encounter pile."

## Law 3

- 40 games each: random wins 10 % on Normal (under 10), 30 % on Easy (under 20), always the hint wins 90 % on Normal (under 60). One legal move only: 40.3 % of 1594 decisions (under 25).
- Fighter (me) and cleric (companion) in the first adventure Play opens. The companion and the hint are the game's own look-ahead advisor.

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "All quiet. The green spaces lead on into the dark."
- 02.jpg: not my move: "The Cage: -2 armour, and you cannot walk. You or a hero on your tile opens it: 10 or more instead of a blow."
- 03.jpg: not my move: "Anselm thinks."
- 04.jpg: laptop touch 2: "All quiet. Touch the tile stack or walk on."
- 05.jpg: laptop touch 3: "Your move is done. Touch the encounter pile."
- 06.jpg: laptop touch 4: "-2 armour, and you cannot walk. You or a hero on your tile opens it: 10 or more instead of a blow."
- 07.jpg: phone touch 4: "You lose 1 at the start of your turn. Beat a monster to end this."
- 08.jpg: laptop touch 5: "You sit in a cage. You can strike, but not walk. Staying means an encounter."
- 09.jpg: phone touch 6: "Left and Right: throw the die, or touch another card."
- 10.jpg: laptop touch 7: "-4 on your attacks. 10 or more at the end of your move ends this."

- silent-1.jpg: laptop touch 1: no instruction: "All quiet. The green spaces lead on into the dark."
- silent-2.jpg: laptop touch 4: no instruction: "-2 armour, and you cannot walk. You or a hero on your tile opens it: 10 or more "
- silent-3.jpg: laptop touch 5: no instruction: "You sit in a cage. You can strike, but not walk. Staying means an encounter."
- silent-4.jpg: laptop touch 7: no instruction: "-4 on your attacks. 10 or more at the end of your move ends this."
- silent-5.jpg: laptop touch 9: no instruction: "Each turn the nearest monster on another tile jumps next to you. 10 or more ends"
- silent-6.jpg: laptop touch 10: no instruction: "The Tusk Brute is in reach. Staying means an encounter."

Eye path of the worst move: ../laws/hoardbreakers-eye.jpg (blue = the line, black = my touch, red = too far)
