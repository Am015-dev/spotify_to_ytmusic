# vinegrave: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 06:15 UTC)

Played: Play: the full game, as offered (one computer rival on Normal, every extra box on, as the title starts it). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 58 distances, median 585 px (at most 350), 29 far (over 700 px), longest 1631 px.
  - 2 x line to touch: "Your turn. Your portrait shows the wheel. Engine cards turn " to go "Pass"
  - 2 x line to touch: "Your turn. Tamsin did # more thing, +# points." to go "Pass"
  - 2 x line to touch: "Your turn. Tamsin did # more things: beat a guardian and fou" to go "Pass"
  - 2 x line to touch: "Your turn. Red moon: each round two items and two artifacts " to go "Pass"
  - 2 x line to touch: "Your turn. Tamsin beats the Stone Ape: +# ." to go "Pass"
  - 1 x line to touch: "Your turn. Your portrait shows the wheel. Engine cards turn " to can "Theodolite, item, # coins. Gai"
  - 1 x touch to touch: "Your turn. Your portrait shows the wheel. Engine cards turn " to go "Pass"
  - 1 x line to touch: "Your turn. Tamsin did # more thing, +# points." to can "Motorbike, item, # coins. Gain"
- Law 2: 35 waits, 26 silent.
  - 8 x no instruction: "Your turn. Tamsin beats the Stone Ape: +# ."
  - 3 x no instruction: "Your turn. Your portrait shows the wheel. Engine cards turn it."
  - 3 x no instruction: "Your turn. Tamsin did # more thing, +# points."
  - 3 x no instruction: "Your turn. Red moon: each round two items and two artifacts leave the stall."
  - 3 x no instruction: "Your turn. Tamsin did # more things: beat a guardian and climbed to step #, +# "
  - 2 x no instruction: "Round # gave You Tamsin Cards # +# This round # +# Tamsin leads # to #, by card"
  - 2 x no instruction: "Your turn. Tamsin did # more things: beat a guardian and found a ruin, +# point"
  - 1 x no instruction: "Round # gave You Tamsin Idols # +# Guardians # +# Cards # +# Dread # +# This rou"
- Touched although not lit (the rules allow it): 1 x "Theodolite, item, # coins. Gai", 1 x "Motorbike, item, # coins. Gain", 1 x "Deep ruin. Travel Jeep and Jee", 1 x "Tusk Horn, artifact, # compass", 1 x "Supply Crate, item, # coins. T", 1 x "Hidden ruin. Travel Jeep and #". At 23 waits something could be touched that was not lit.

## phone

- Law 1: 35 touches, 58 distances, median 171 px (at most 181), 2 far (over 362 px), longest 484 px.
  - 1 x line to touch: "Who leads you?" to go "Nico Farrow Writes an article "
  - 1 x touch to touch: "Your turn. Write where you stand. Your portrait shows the pa" to lit "Interview. Gain # coin, then y"
- Law 2: 35 waits, 32 silent.
  - 5 x no instruction: "Your turn. Tamsin plays Pack Llama +# +# −# ; Idol in a shrine +# +# ."
  - 4 x no instruction: "Your turn. Tamsin did # more things, +# points."
  - 3 x no instruction: "Your turn. Write where you stand. Your portrait shows the papers."
  - 3 x no instruction: "Your turn. Tamsin beats the Plumed Mother +# ."
  - 3 x no instruction: "Your turn. Tamsin brings the magnifier to step # +# +# ; Gift of Plumed Mother +"
  - 2 x no instruction: "Your turn. Tamsin buys Pack Llama +# ; Patron Letter +# ; Fine Brush +# ; Word L"
  - 2 x no instruction: "Round # gave You Tamsin Cards # +# This round # +# Tamsin leads # to #, by card"
  - 2 x no instruction: "Your turn. Tamsin did # more thing, +# points."
- Touched although not lit (the rules allow it): 2 x "The climb to the temple", 1 x "Hidden ruin. Travel Boat and #", 1 x "Stall", 1 x "Pearl Cove. Travel Boot. Gives", 1 x "Hollow Tree. Travel Boat. Give". At 27 waits something could be touched that was not lit.

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 0 % on Easy (under 20), always the hint wins 50 % on Normal (under 60). One legal move only: 2 % of 1680 decisions (under 25).
- 2 players. Hint = the first step of the game's own round plan (the lamp); questions from cards have no hint, there the computer's Normal answer is used.

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Who leads you? The first three are the easiest to play."
- 02.jpg: not my move: "Tamsin plays Patron Letter."
- 03.jpg: not my move: "Tamsin plays Patron Letter. +1 coin"
- 04.jpg: laptop touch 2: "Pick one, then its place. The other goes away."
- 05.jpg: phone touch 2: "Your turn. Write where you stand. Your portrait shows the papers."
- 06.jpg: laptop touch 3: "Your turn. Your portrait shows the wheel. Engine cards turn it."
- 07.jpg: laptop touch 6: "Round 1 gave You Tamsin Cards 0 +4 This round 0 +4 Tamsin leads 12 to 8, by cards."
- 08.jpg: phone touch 6: "Your turn. Tamsin buys Pack Llama +1 ; Patron Letter +1 ; Fine Brush +1 ; Word List +1 ."
- 09.jpg: laptop touch 7: "Your turn. Tamsin did 1 more thing, +3 points."
- 10.jpg: laptop touch 10: "Round 2 gave You Tamsin Idols 0 +2 Guardians 0 +5 Cards 0 +2 Dread 0 +1 This round 0 +10 Tamsin leads 22 to 8, by cards."

- silent-1.jpg: laptop touch 3: no instruction: "Your turn. Your portrait shows the wheel. Engine cards turn it."
- silent-2.jpg: laptop touch 6: no instruction: "Round 1 gave You Tamsin Cards 0 +4 This round 0 +4 Tamsin leads 12 to 8, by card"
- silent-3.jpg: laptop touch 7: no instruction: "Your turn. Tamsin did 1 more thing, +3 points."
- silent-4.jpg: laptop touch 10: no instruction: "Round 2 gave You Tamsin Idols 0 +2 Guardians 0 +5 Cards 0 +2 Dread 0 +1 This rou"
- silent-5.jpg: laptop touch 13: no instruction: "Your turn. Tamsin did 3 more things: beat a guardian and found a ruin, +10 point"
- silent-6.jpg: laptop touch 16: no instruction: "Your turn. Red moon: each round two items and two artifacts leave the stall."

Eye path of the worst move: ../laws/vinegrave-eye.jpg (blue = the line, black = my touch, red = too far)
