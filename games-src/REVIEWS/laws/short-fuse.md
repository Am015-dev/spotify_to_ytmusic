# short-fuse: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 01:11 UTC)

Played: Job 1 with two computer mates, Normal. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 46 distances, median 787 px (at most 350), 32 far (over 700 px), longest 1038 px.
  - 2 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire B, #"
  - 2 x line to touch: "Plum shows a #: wires right of it are # or higher." to lit "Your wire B, #"
  - 2 x touch to touch: "Now tap the crew wire that matches." to lit "Plum’s wire A"
  - 2 x line to touch: "Match! Your # and Plum's # are cut." to lit "Your wire A, #"
  - 1 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire C, #"
  - 1 x line to touch: "Plum shows a #: wires right of it are # or higher." to lit "Your wire F, #"
  - 1 x touch to touch: "Now tap the crew wire that matches." to lit "Teal’s wire E"
  - 1 x line to touch: "Match! Teal's # and Plum's # are cut." to lit "Your wire C, #"
- Law 2: 35 waits, 19 silent.
  - 6 x no instruction: "Match! Your # and Plum's # are cut."
  - 5 x no instruction: "Plum shows a #: wires right of it are # or higher."
  - 3 x no instruction: "Match! Teal's # and Plum's # are cut."
  - 2 x no instruction: "Miss! No # there."
  - 1 x no instruction: "Plum points at # of your wires and says # (Twin Probe)."
  - 1 x no instruction: "Teal points at # of your wires and says # (Twin Probe)."
  - 1 x no instruction: "Match! Your # and Plum's # are cut. All four #s are done."

## phone

- Law 1: 35 touches, 48 distances, median 416 px (at most 181), 30 far (over 362 px), longest 587 px.
  - 3 x touch to touch: "Now tap the crew wire that matches." to lit "Teal’s wire C"
  - 2 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire A, #"
  - 2 x line to touch: "Now tap your number to say it." to lit "Your wire B, #"
  - 2 x touch to touch: "Now tap your number to say it." to lit "Your wire B, #"
  - 2 x line to touch: "Miss! No # there." to lit "Your wire C, #"
  - 2 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire C, #"
  - 1 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire E, #"
  - 1 x line to touch: "Now tap your number to say it." to lit "Your wire D, #"
- Law 2: 35 waits, 15 silent.
  - 5 x no instruction: "Match! Your # and Plum's # are cut."
  - 3 x no instruction: "Plum shows a #: wires right of it are # or higher."
  - 3 x no instruction: "Match! Your # and Plum's # are cut. All four #s are done."
  - 2 x no instruction: "Miss! No # there."
  - 1 x no instruction: "Plum cuts both #s alone. All four #s are done."
  - 1 x no instruction: "Teal points at # of your wires and says # (Twin Probe)."

## Law 3

- 40 games each: random wins 10 % on Normal (under 10), 12.5 % on Easy (under 20), always the hint wins 97.5 % on Normal (under 60). One legal move only: 1.7 % of 178 decisions (under 25).
- The crew wins or loses together. The two computer mates play on the level, my seat plays at random or as the advisor.

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Show one wire: it helps your crew place the rest."
- 02.jpg: not my move: "You show a 3: wires left of it are 3 or lower."
- 03.jpg: not my move: "Teal is choosing"
- 04.jpg: laptop touch 2: "Plum shows a 2: wires right of it are 2 or higher."
- 05.jpg: laptop touch 3: "Now tap the crew wire that matches."
- 06.jpg: laptop touch 4: "Match! Teal's 4 and Plum's 4 are cut."
- 07.jpg: phone touch 4: "Plum cuts both 4s alone. All four 4s are done."
- 08.jpg: laptop touch 6: "Plum points at 2 of your wires and says 2 (Twin Probe)."
- 09.jpg: phone touch 6: "Match! Your 6 and Plum's 6 are cut."
- 10.jpg: laptop touch 8: "Now tap your number to say it."

- silent-1.jpg: laptop touch 2: no instruction: "Plum shows a 2: wires right of it are 2 or higher."
- silent-2.jpg: laptop touch 4: no instruction: "Match! Teal's 4 and Plum's 4 are cut."
- silent-3.jpg: laptop touch 6: no instruction: "Plum points at 2 of your wires and says 2 (Twin Probe)."
- silent-4.jpg: laptop touch 7: no instruction: "Match! Your 2 and Plum's 2 are cut."
- silent-5.jpg: laptop touch 15: no instruction: "Teal points at 2 of your wires and says 5 (Twin Probe)."
- silent-6.jpg: laptop touch 16: no instruction: "Match! Your 2 and Plum's 2 are cut. All four 2s are done."

Eye path of the worst move: ../laws/short-fuse-eye.jpg (blue = the line, black = my touch, red = too far)
