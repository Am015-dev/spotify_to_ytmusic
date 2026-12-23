# doorkick-dungeon: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 06:48 UTC)

Played: Play the full game: me and two computer heroes on Easy, five extras, as offered. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 55 distances, median 773 px (at most 350), 30 far (over 700 px), longest 1916 px.
  - 2 x line to touch: "Morwen finds no fight: still level #, strength #." to go "Continue"
  - 1 x line to touch: "Hireling: takes the fall for you, once." to go "Ready"
  - 1 x line to touch: "The big card rules everybody. Tap it." to go "Kick!"
  - 1 x line to touch: "You find Ram-Horned Fire King, strength #" to can "Potted Grudge: -# if you bring"
  - 1 x line to touch: "Losing! Add cards, get help, or run" to go "Run (sure)"
  - 1 x touch to touch: "Losing! Add cards, get help, or run" to go "Run (sure)"
  - 1 x line to touch: "Gear up, then end your turn" to go "End turn"
  - 1 x line to touch: "Keep #: discard #" to lit "Cold Shower: Halve the level o"
- Law 2: 39 waits, 5 silent.
  - 2 x no instruction: "Gear up, then kick the door!"
  - 1 x no instruction: "Hireling: takes the fall for you, once."
  - 1 x no instruction: "You find Ram-Horned Fire King, strength #"
  - 1 x no line
- Touched although not lit (the rules allow it): 1 x "Potted Grudge: -# if you bring", 1 x "Halfling: Once per turn, sell ", 1 x "Zappy Dart: +# to either side ", 1 x "Full-Plate Pyjamas: Not for Ba", 1 x "Cold Shower: Halve the level o", 1 x "Teach a Parrot: Go up a level.". At 28 waits something could be touched that was not lit.
- Touches that changed nothing: 1 x go "Full-Plate Pyjamas: Not for Bards.", 1 x go "Cold Shower: Halve the level of one mons", 1 x go "Teach a Parrot: Go up a level. Play on a", 1 x go "The Long Tunnel: The lowest-level player"

## phone

- Law 1: 35 touches, 53 distances, median 194 px (at most 181), 5 far (over 362 px, 3 of them because the screen scrolled), longest 401 px.
  - 1 x touch to touch: "Gnome: a monster card adds its level." to go "End turn"
  - 1 x line to touch (scrolled): "Grub curses you: Honest Appraisal. Your best item is a fake." to lit "Gnome: Fighting alone, play on"
  - 1 x touch to touch (scrolled): "Gnome Fighting alone, play one monster from your hand as an " to go "Close"
  - 1 x touch to touch (scrolled): "The big card rules everybody. Tap it." to go "Kick!"
  - 1 x touch to touch: "no line" to go "Use Weighted Die"
- Law 2: 41 waits, 9 silent.
  - 6 x no line
  - 2 x no instruction: "Gnome: a monster card adds its level."
  - 1 x no instruction: "Hireling: takes the fall for you, once."
- Touched although not lit (the rules allow it): 2 x "Skull in Green Smoke: Undead. ", 2 x "Buzzsaw of Mayhem:", 2 x "Finders, Keepers: On your turn", 1 x "Clumsy Bones: Undead. +# again". At 25 waits something could be touched that was not lit.
- Touches that changed nothing: 2 x go "Buzzsaw of Mayhem:", 2 x go "Finders, Keepers: On your turn, pick a r", 1 x go "Skull in Green Smoke: Undead. +3 against", 1 x go "Clumsy Bones: Undead. +4 against Bards a"

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 2.5 % on Easy (under 20), always the hint wins 45 % on Normal (under 60). One legal move only: 16.5 % of 4544 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "How to win Be the first hero to reach level 10. Beat a monster: go up a level (big ones give 2). Sell 1,000 gold of items: go up a level. Le"
- 02.jpg: not my move: "Grub plays Crowned Bottle: level +1"
- 03.jpg: not my move: "You find a portal: Signpost to Nowhere"
- 04.jpg: laptop touch 2: "Hireling: takes the fall for you, once."
- 05.jpg: laptop touch 3: "The big card rules everybody. Tap it."
- 06.jpg: laptop touch 4: "You find Ram-Horned Fire King, strength 20"
- 07.jpg: phone touch 4: "Skull in Green Smoke Undead. +3 against Clerics. Level 6 · 2 treasures. Mishap: You breathe it in: lose 2 levels. When you can play it: Afte"
- 08.jpg: laptop touch 5: "Losing! Add cards, get help, or run"
- 09.jpg: laptop touch 6: "Gear up, then end your turn"
- 10.jpg: phone touch 6: "Morwen curses you: Flying Rock. It hits your hand: you have one hand less."

- silent-1.jpg: laptop touch 2: no instruction: "Hireling: takes the fall for you, once."
- silent-2.jpg: laptop touch 4: no instruction: "You find Ram-Horned Fire King, strength 20"
- silent-3.jpg: laptop touch 23: no instruction: "Gear up, then kick the door!"
- silent-4.jpg: laptop touch 39: no line
- silent-5.jpg: phone touch 10: no instruction: "Gnome: a monster card adds its level."

Eye path of the worst move: ../laws/doorkick-dungeon-eye.jpg (blue = the line, black = my touch, red = too far)
