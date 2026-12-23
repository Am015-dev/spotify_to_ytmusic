# hoardbreakers: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 08:22 UTC)

Played: Play: the adventure the Play button opens for a new player, team as offered (you are the fighter, the cleric comes along), Normal. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 42 distances, median 428 px (at most 350), 5 far (over 700 px), longest 1049 px.
  - 2 x line to touch: "Walk, or touch a lit monster." to lit "Walk here, # spaces"
  - 1 x line to touch: "Your move is done: touch the tile stack." to lit "Lay a new tile here"
  - 1 x line to touch: "Walk, or touch a lit monster." to lit "Ember Fiend"
  - 1 x line to touch: "Touch a lit monster." to lit "Cave Bear"
- Law 2: 35 waits, 2 silent.
  - 1 x no instruction: "Coal Viper Within # tile: slides up and bites. +#, poison Else: # tile closer Ar"
  - 1 x no instruction: "Wand of Frogs Instead of a blow, once: a monster within # tiles turns into anoth"

## phone

- Law 1: 35 touches, 40 distances, median 147 px (at most 181), 3 far (over 362 px), longest 433 px.
  - 1 x line to touch: "Your move is done: touch the tile stack." to lit "Lay a new tile here"
  - 1 x line to touch: "Walk, or touch a lit monster." to lit "Deep Digger"
  - 1 x touch to touch: "Rush In: throw the die." to lit "encounters"
- Law 2: 35 waits, 2 silent.
  - 1 x no instruction: "Berta Miner. Armour #, walks # spaces, a surge heals #. Iron stomach: +# on the"
  - 1 x no instruction: "Fang Pick +# on the die next to you. # or more does # more. It works all the ti"

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Touch a lit space to walk."
- 02.jpg: not my move: "Berta is dazed: one action next turn."
- 03.jpg: not my move: "Berta is poisoned: 1 damage each turn."
- 04.jpg: laptop touch 2: "Walk on, or touch the tile stack."
- 05.jpg: laptop touch 3: "Your move is done: touch the encounter pile."
- 06.jpg: laptop touch 4: "Walk, or touch a lit monster."
- 07.jpg: phone touch 4: "Throw again, or let it go."
- 08.jpg: laptop touch 5: "Your move is done: touch the tile stack."
- 09.jpg: laptop touch 7: "Rush In: throw the die."
- 10.jpg: phone touch 8: "Touch a lit space."

- silent-1.jpg: laptop touch 16: no instruction: "Coal Viper Within 1 tile: slides up and bites. +7, poison Else: 1 tile closer Ar"
- silent-2.jpg: laptop touch 21: no instruction: "Wand of Frogs Instead of a blow, once: a monster within 2 tiles turns into anoth"
- silent-3.jpg: phone touch 13: no instruction: "Berta Miner. Armour 17, walks 5 spaces, a surge heals 4. Iron stomach: +5 on the"
- silent-4.jpg: phone touch 14: no instruction: "Fang Pick +1 on the die next to you. 19 or more does 1 more. It works all the ti"

Eye path of the worst move: ../laws/hoardbreakers-eye.jpg (blue = the line, black = my touch, red = too far)
