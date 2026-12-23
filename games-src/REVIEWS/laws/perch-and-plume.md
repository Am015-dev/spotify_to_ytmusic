# perch-and-plume: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-22 23:48 UTC)

Played: Play: the full game, as offered (you and one computer player on Easy). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 58 distances, median 814 px (at most 350), 36 far (over 700 px), longest 1491 px.
  - 5 x line to touch: "Take # bird card." to go "Use the wetland"
  - 5 x touch to touch: "Take # bird card." to go "Use the wetland"
  - 2 x line to touch: "Take # food." to go "Use the forest"
  - 2 x touch to touch: "Take # food." to go "Use the forest"
  - 2 x line to touch: "Take # card: touch a bird above, or the deck." to lit "Deck, # birds"
  - 2 x touch to touch: "Take # card: touch a bird above, or the deck." to lit "Deck, # birds"
  - 1 x line to touch: "Goal: most points after # rounds. Birds, eggs, round goals a" to go "Harbour Pelican, # points, Wet"
  - 1 x touch to touch: "Goal: most points after # rounds. Birds, eggs, round goals a" to go "Harbour Pelican, # points, Wet"
- Law 2: 35 waits, 11 silent.
  - 10 x nothing lit: "Your turn: touch a row to use it, or a bird to play it."
  - 1 x no instruction: "Ember Lark: # points. The lifted food pays."
- Touched although not lit (the rules allow it): 6 x "Wetland", 2 x "Forest", 2 x "Grassland". At 11 waits something could be touched that was not lit.

## phone

- Law 1: 35 touches, 60 distances, median 252 px (at most 181), 24 far (over 362 px, 5 of them because the screen scrolled), longest 640 px.
  - 2 x line to touch: "Take # card: touch a bird above, or the deck." to lit "Deck, # birds"
  - 1 x line to touch (scrolled): "Goal: most points after # rounds. Birds, eggs, round goals a" to go "keep rodent"
  - 1 x touch to touch: "Keep # things in total: birds and food. We picked a good sta" to go "Ember Lark, # points, Grasslan"
  - 1 x line to touch: "Keep # things in total: birds and food. We picked a good sta" to go "Keep these"
  - 1 x touch to touch: "Take # card: touch a bird above, or the deck." to lit "Deck, # birds"
  - 1 x line to touch: "Take # card: touch a bird above, or the deck." to lit "Sedge Snipe, # points, Wetland"
  - 1 x touch to touch: "Take # card: touch a bird above, or the deck." to lit "Sedge Snipe, # points, Wetland"
  - 1 x line to touch (scrolled): "Your turn: touch a row to use it, or a bird to play it." to lit "Sedge Snipe, # points, Wetland"
- Law 2: 35 waits, 11 silent.
  - 8 x nothing lit: "Your turn: touch a row to use it, or a bird to play it."
  - 1 x no instruction: "No nest has room for an egg."
  - 1 x no instruction: "Sedge Snipe: # points. The lifted food pays."
  - 1 x no instruction: "Rust Swallow: # points. The lifted food pays."
- Touched although not lit (the rules allow it): 3 x "Wetland", 3 x "Forest", 1 x "Grassland". At 10 waits something could be touched that was not lit.

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 2.5 % on Easy (under 20), always the hint wins 30 % on Normal (under 60). One legal move only: 6.2 % of 3008 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Goal: most points after 4 rounds. Birds, eggs, round goals and your bonus card score."
- 02.jpg: not my move: "This space gives 1 food."
- 03.jpg: not my move: "Done. Now Fern plays."
- 04.jpg: phone touch 2: "Keep 5 things in total: birds and food. We picked a good start; tap to change it."
- 05.jpg: phone touch 4: "Your turn: touch a row to use it, or a bird to play it."
- 06.jpg: laptop touch 6: "Take 1 food."
- 07.jpg: phone touch 6: "Take 1 card: touch a bird above, or the deck."
- 08.jpg: laptop touch 7: "Take 1 food: touch a die."
- 09.jpg: phone touch 8: "No nest has room for an egg."
- 10.jpg: laptop touch 9: "Take 1 bird card."

- silent-1.jpg: laptop touch 5: nothing lit: "Your turn: touch a row to use it, or a bird to play it."
- silent-2.jpg: laptop touch 16: no instruction: "Ember Lark: 2 points. The lifted food pays."
- silent-3.jpg: phone touch 8: no instruction: "No nest has room for an egg."
- silent-4.jpg: phone touch 13: no instruction: "Sedge Snipe: 0 points. The lifted food pays."
- silent-5.jpg: phone touch 30: no instruction: "Rust Swallow: 3 points. The lifted food pays."

Eye path of the worst move: ../laws/perch-and-plume-eye.jpg (blue = the line, black = my touch, red = too far)
