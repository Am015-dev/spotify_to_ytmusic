# wickdeep: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 06:26 UTC)

Played: Play: a new campaign with two heroes (Warden and Ringer), the first adventure on Normal, the guide as offered (Auto). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 58 distances, median 445 px (at most 350), 11 far (over 700 px), longest 1293 px.
  - 1 x line to touch: "Wickwarden: tap a glowing start hex" to lit "Hex #,#"
  - 1 x touch to touch: "Bellringer: tap a glowing start hex" to can "Toll, initiative #. Top: Attac"
  - 1 x line to touch: "Bellringer: tap a glowing start hex" to lit "Hex #,#"
  - 1 x touch to touch: "Bellringer: tap a glowing start hex" to lit "Hex #,#"
  - 1 x line to touch: "Bellringer: move up to #" to lit "Hex #,#"
  - 1 x line to touch: "Bellringer: now a top. # step left." to lit "Hex #,#"
  - 1 x touch to touch: "Bellringer: now a top." to lit "Any card: Attack #"
  - 1 x line to touch: "Elite Saltknife # can stop on any lit tile. You decide." to lit "Hex -#,#"
- Law 2: 37 waits, 24 silent.
  - 6 x no instruction: "At #. Likely after: Saltknife."
  - 3 x no instruction: "At #. Likely before you: Saltknife."
  - 2 x nothing lit: "Bellringer: pick # cards"
  - 2 x no instruction: "Bellringer: one top, one bottom, your order."
  - 2 x no instruction: "Wickwarden: now a top. # step left."
  - 2 x no instruction: "Wickwarden: Anything else?"
  - 1 x nothing lit: "Wickwarden: pick # cards"
  - 1 x no instruction: "Bellringer: now a top. # step left."
- Touched although not lit (the rules allow it): 3 x "Toll, initiative #. Top: Attac", 3 x "Lights Out, initiative #. Top:", 2 x "Hooked Lantern, initiative #. ", 2 x "Hand Bell, initiative #. Top: ", 1 x "Lantern Swing, initiative #. T", 1 x "Tallow Bash, initiative #. Top". At 34 waits something could be touched that was not lit.
- Touches that changed nothing: 2 x can "Lights Out, initiative 90. Top: Attack 3"

## phone

- Law 1: 35 touches, 59 distances, median 347 px (at most 181), 28 far (over 362 px), longest 598 px.
  - 2 x line to touch: "At #. Likely after: Saltknife." to go "Go: play these # cards"
  - 2 x line to touch: "Bellringer: pick # cards" to can "Bellringer"
  - 2 x line to touch: "Bellringer: pick # cards" to go "Rest"
  - 1 x line to touch: "Wickwarden: tap a glowing start hex" to can "Chain Haul, initiative #. Top:"
  - 1 x line to touch: "Wickwarden: tap a glowing start hex" to can "Hooked Lantern, initiative #. "
  - 1 x line to touch: "Wickwarden: tap a glowing start hex" to can "Lantern Swing, initiative #. T"
  - 1 x line to touch: "Wickwarden: tap a glowing start hex" to can "Lights Out, initiative #. Top:"
  - 1 x line to touch: "Bellringer: tap a glowing start hex" to can "Dull Clang, initiative #. Top:"
- Law 2: 37 waits, 20 silent.
  - 5 x no instruction: "At #. Likely after: Saltknife."
  - 3 x nothing lit: "Wickwarden: pick # cards"
  - 3 x nothing lit: "Bellringer: pick # cards"
  - 2 x no instruction: "Bellringer: now a top."
  - 2 x no instruction: "Bellringer: Anything else?"
  - 1 x no instruction: "Wickwarden: one top, one bottom, your order."
  - 1 x no instruction: "Wickwarden: now a top."
  - 1 x no instruction: "Wickwarden: # damage: on which foe?"
- Touched although not lit (the rules allow it): 3 x "Hand Bell, initiative #. Top: ", 3 x "Bellringer", 3 x "Wickwarden", 2 x "Tallow Bash, initiative #. Top", 2 x "Toll, initiative #. Top: Attac", 1 x "Chain Haul, initiative #. Top:". At 32 waits something could be touched that was not lit.
- Touches that changed nothing: 1 x can "Hand Bell, initiative 25. Top: Attack 3.", 1 x can "Toll, initiative 24. Top: Attack 3 · ran"

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 0 % on Easy (under 20), always the hint wins 100 % on Normal (under 60). One legal move only: 16.8 % of 3426 decisions (under 25).
- First adventure of the road, Warden and Ringer. A co-op: every decision is the player's, foes move by the rules. Easy is the game's 'Easier'.

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Wickwarden: tap a glowing start hex"
- 02.jpg: not my move: "Bellringer's turn"
- 03.jpg: not my move: "Bellringer plays Move 2"
- 04.jpg: laptop touch 4: "Bellringer: tap a glowing start hex"
- 05.jpg: laptop touch 6: "Wickwarden: pick 2 cards"
- 06.jpg: laptop touch 7: "At 90. Likely before you: Saltknife."
- 07.jpg: laptop touch 9: "Bellringer: pick 2 cards"
- 08.jpg: laptop touch 10: "At 24. Likely after: Saltknife."
- 09.jpg: laptop touch 12: "Bellringer: one top, one bottom, your order."
- 10.jpg: laptop touch 14: "Bellringer: move up to 2"

- silent-1.jpg: laptop touch 6: nothing lit: "Wickwarden: pick 2 cards"
- silent-2.jpg: laptop touch 7: no instruction: "At 90. Likely before you: Saltknife."
- silent-3.jpg: laptop touch 9: nothing lit: "Bellringer: pick 2 cards"
- silent-4.jpg: laptop touch 10: no instruction: "At 24. Likely after: Saltknife."
- silent-5.jpg: laptop touch 12: no instruction: "Bellringer: one top, one bottom, your order."
- silent-6.jpg: laptop touch 15: no instruction: "Bellringer: now a top. 1 step left."

Eye path of the worst move: ../laws/wickdeep-eye.jpg (blue = the line, black = my touch, red = too far)
