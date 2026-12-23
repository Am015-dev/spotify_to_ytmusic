# doorkick-dungeon: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 07:41 UTC)

Played: Play the full game: me and two computer heroes on Easy, five extras, as offered. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 58 distances, median 319 px (at most 350), 5 far (over 700 px), longest 1147 px.
  - 1 x touch to touch: "Play glowing cards, then end your turn" to go "End turn"
  - 1 x line to touch: "Grub finds no fight: still level #, strength #." to can "Finders, Keepers: On your turn"
  - 1 x touch to touch: "Grub finds no fight: still level #, strength #." to can "Victory Snack: In your fight: "
  - 1 x line to touch: "Use Ring of Undoing against the curse?" to can "Finders, Keepers: On your turn"
  - 1 x touch to touch: "Morwen finds no fight: still level #, strength #." to go "Continue"
- Law 2: 39 waits, 0 silent.
- Touched although not lit (the rules allow it): 4 x "Victory Snack: In your fight: ", 2 x "Brave Bucket:", 2 x "Finders, Keepers: On your turn", 1 x "The Broody Hat: Lose the headg", 1 x "Walking Haystack: -# if you br". At 24 waits something could be touched that was not lit.
- Touches that changed nothing: 1 x go "Victory Snack: In your fight: win it and", 1 x go "Finders, Keepers: On your turn, pick a r", 1 x go "The Broody Hat: Lose the headgear you we", 1 x go "Walking Haystack: -4 if you bring fire o"

## phone

- Law 1: 35 touches, 55 distances, median 173 px (at most 181), 6 far (over 362 px, 5 of them because the screen scrolled), longest 381 px.
  - 1 x line to touch (scrolled): "Play glowing cards, then kick the door" to lit "Level Heist: Pick a player. Th"
  - 1 x touch to touch: "Play glowing cards, then end your turn" to go "End turn"
  - 1 x line to touch (scrolled): "Play glowing cards, then end your turn" to lit "Curvy Cutlass: Not for Clerics"
  - 1 x line to touch (scrolled): "Empty room: tap Loot" to lit "Rent Out Your Aunt: On your tu"
  - 1 x line to touch (scrolled): "Tap your hero to go up a level" to lit "Curvy Cutlass: Not for Clerics"
  - 1 x touch to touch (scrolled): "Tap your hero to go up a level" to lit "Curvy Cutlass: Not for Clerics"
- Law 2: 38 waits, 0 silent.
- Touched although not lit (the rules allow it): 2 x "Empty Silver Armor: Undead. +#", 1 x "Cleric: Resurrection: when you". At 20 waits something could be touched that was not lit.
- Touches that changed nothing: 1 x go "Empty Silver Armor: Undead. +3 against W", 1 x go "Level Heist: Pick a player. They go down", 1 x go "Tonic of Pure Swagger: Go up a level. Pl"

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "How to win Be the first hero to reach level 10. Beat a monster: go up a level (big ones give 2). Sell 1,000 gold of items: go up a level. Le"
- 02.jpg: not my move: "You can’t win and run for it!"
- 03.jpg: not my move: "You roll 6: you get away!"
- 04.jpg: laptop touch 2: "Tap the big card: it rules everybody."
- 05.jpg: laptop touch 3: "Put the portal on the door."
- 06.jpg: laptop touch 4: "Losing! Add cards, get help, or run"
- 07.jpg: phone touch 4: "Tap a rival to use it"
- 08.jpg: laptop touch 5: "Play glowing cards, then end your turn"
- 09.jpg: laptop touch 6: "Victory Snack When you can play it: During any fight, yours or someone else’s. You can’t use this card right now."
- 10.jpg: phone touch 6: "Tap your hero to go up a level"


Eye path of the worst move: ../laws/doorkick-dungeon-eye.jpg (blue = the line, black = my touch, red = too far)
