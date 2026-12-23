# crown-city-smash: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 02:29 UTC)

Played: Play now: you against three computer monsters. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 56 distances, median 294 px (at most 350), 1 far (over 700 px), longest 743 px.
  - 1 x touch to touch: "Cards cost #⚡, you have #⚡: End turn" to go "✔ End turn save your ⚡"
- Law 2: 35 waits, 4 silent.
  - 1 x no instruction: "Be first to # ★ , or the last monster standing."
  - 1 x no instruction: "Magmaw hit you for #: # hearts left."
  - 1 x no instruction: "Boltbox hit you for #: # hearts left."
  - 1 x no instruction: "# Growth Spurt PERMANENT Heal # when you buy this. Your maximum hearts go up by "
- Touched although not lit (the rules allow it): 1 x "Growth Spurt, costs # energy. ", 1 x "Second Skull, costs # energy. ", 1 x "Quick Mend, costs # energy. At". At 18 waits something could be touched that was not lit.

## phone

- Law 1: 35 touches, 54 distances, median 124 px (at most 181), 1 far (over 362 px), longest 370 px.
  - 1 x touch to touch: "Keep more, roll the other #, or SMASH" to go "Roll the # unkept dice, # roll"
- Law 2: 35 waits, 3 silent.
  - 1 x no instruction: "Be first to # ★ , or the last monster standing."
  - 1 x no instruction: "Boltbox hit you for #: # hearts left."
  - 1 x no instruction: "Glacyx hit you for #: # hearts left."
- Touched although not lit (the rules allow it): 2 x "Bargain Hunter, costs # energy", 1 x "Mind Peek, costs # energy. Aft". At 27 waits something could be touched that was not lit.

## Law 3

- 40 games each: random wins 2.5 % on Normal (under 10), 7.5 % on Easy (under 20), always the hint wins 35 % on Normal (under 60). One legal move only: 35.2 % of 1076 decisions (under 25).
- Against three computer monsters, as the Play button offers; a fair share would be 25 %.

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Be first to 20 ★ , or the last monster standing."
- 02.jpg: not my move: "Magmaw rolls 6 dice"
- 03.jpg: not my move: "Magmaw: claws hit nobody"
- 04.jpg: laptop touch 2: "Tap dice to keep, then roll the rest"
- 05.jpg: laptop touch 3: "Keep more, roll the other 5, or SMASH"
- 06.jpg: laptop touch 4: "Cards cost 3⚡, you have 2⚡: End turn"
- 07.jpg: phone touch 4: "No rolls left: tap SMASH"
- 08.jpg: phone touch 6: "Boltbox hit you for 1: 9 hearts left."
- 09.jpg: laptop touch 9: "Tap a card to read, or End turn"
- 10.jpg: laptop touch 10: "3 Twist Ending PERMANENT Before resolving, you may turn one die to any face. Then discard this card."

- silent-1.jpg: laptop touch 1: no instruction: "Be first to 20 ★ , or the last monster standing."
- silent-2.jpg: laptop touch 12: no instruction: "Magmaw hit you for 1: 8 hearts left."
- silent-3.jpg: laptop touch 21: no instruction: "Boltbox hit you for 1: 7 hearts left."
- silent-4.jpg: laptop touch 28: no instruction: "4 Growth Spurt PERMANENT Heal 2 when you buy this. Your maximum hearts go up by "
- silent-5.jpg: phone touch 7: no instruction: "Glacyx hit you for 2: 7 hearts left."

Eye path of the worst move: ../laws/crown-city-smash-eye.jpg (blue = the line, black = my touch, red = too far)
