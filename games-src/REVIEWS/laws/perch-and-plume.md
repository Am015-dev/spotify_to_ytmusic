# perch-and-plume: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 02:12 UTC)

Played: Play: the full game, as offered (you and one computer player on Easy). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 57 distances, median 850 px (at most 350), 37 far (over 700 px), longest 1391 px.
  - 3 x line to touch: "Take # food." to go "Use the forest"
  - 3 x touch to touch: "Take # food." to go "Use the forest"
  - 2 x line to touch: "Take # food: touch a die." to go "No more"
  - 2 x line to touch: "Take # bird card." to go "Use the wetland"
  - 2 x touch to touch: "Take # bird card." to go "Use the wetland"
  - 2 x line to touch: "Take # card: touch a bird above, or the deck." to lit "Deck, # birds"
  - 2 x touch to touch: "Take # card: touch a bird above, or the deck." to lit "Deck, # birds"
  - 2 x line to touch: "Take # card: touch a bird above, or the deck." to go "No more"
- Law 2: 35 waits, 17 silent.
  - 11 x nothing lit: "Your turn: touch a row to use it, or a bird to play it."
  - 4 x no instruction: "Goal: most points after # rounds. Birds, eggs, round goals and your bonus card s"
  - 1 x no instruction: "No nest has room for an egg."
  - 1 x no instruction: "Rust Ibis: # points. The lifted food pays."
- Touched although not lit (the rules allow it): 5 x "Wetland", 4 x "Forest", 2 x "Grassland". At 12 waits something could be touched that was not lit.

## phone

- Law 1: 35 touches, 58 distances, median 157 px (at most 181), 6 far (over 362 px, 1 of them because the screen scrolled), longest 514 px.
  - 2 x line to touch: "Take # food: touch a die." to lit "rodent die"
  - 1 x line to touch (scrolled): "Goal: most points after # rounds. Birds, eggs, round goals a" to go "Prairie Walker Birds that live"
  - 1 x touch to touch: "Touch a lit space: Tidal Wren can live there." to lit "# food"
  - 1 x line to touch: "Take # food: touch a die." to lit "fish die"
  - 1 x touch to touch: "Take # food: touch a die." to lit "fish die"
- Law 2: 35 waits, 11 silent.
  - 6 x nothing lit: "Your turn: touch a row to use it, or a bird to play it."
  - 2 x no instruction: "# birds + # food = # ✓ Secret bonus card (scores at the end):"
  - 1 x no instruction: "Goal: most points after # rounds. Birds, eggs, round goals and your bonus card s"
  - 1 x no instruction: "No nest has room for an egg."
  - 1 x no instruction: "Tidal Wren: # points. The lifted food pays."
- Touched although not lit (the rules allow it): 6 x "Forest", 2 x "Grassland", 1 x "Wetland". At 11 waits something could be touched that was not lit.

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 0 % on Easy (under 20), always the hint wins 20 % on Normal (under 60). One legal move only: 1.3 % of 3023 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Goal: most points after 4 rounds. Birds, eggs, round goals and your bonus card score."
- 02.jpg: not my move: "Fern plays now. Then it is your turn."
- 03.jpg: not my move: "This space gives 1 food."
- 04.jpg: phone touch 2: "3 birds + 2 food = 5 ✓ Secret bonus card (scores at the end):"
- 05.jpg: phone touch 4: "Your turn: touch a row to use it, or a bird to play it."
- 06.jpg: laptop touch 6: "Take 1 food."
- 07.jpg: laptop touch 7: "Take 1 food: touch a die."
- 08.jpg: phone touch 10: "Willow Loon: 6 points. Or pay with:"
- 09.jpg: laptop touch 12: "No nest has room for an egg."
- 10.jpg: laptop touch 17: "Take 1 bird card."

- silent-1.jpg: laptop touch 1: no instruction: "Goal: most points after 4 rounds. Birds, eggs, round goals and your bonus card s"
- silent-2.jpg: laptop touch 5: nothing lit: "Your turn: touch a row to use it, or a bird to play it."
- silent-3.jpg: laptop touch 12: no instruction: "No nest has room for an egg."
- silent-4.jpg: laptop touch 23: no instruction: "Rust Ibis: 4 points. The lifted food pays."
- silent-5.jpg: phone touch 2: no instruction: "3 birds + 2 food = 5 ✓ Secret bonus card (scores at the end):"
- silent-6.jpg: phone touch 28: no instruction: "Tidal Wren: 2 points. The lifted food pays."

Eye path of the worst move: ../laws/perch-and-plume-eye.jpg (blue = the line, black = my touch, red = too far)
