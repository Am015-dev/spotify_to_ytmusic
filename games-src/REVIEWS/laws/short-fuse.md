# short-fuse: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 01:59 UTC)

Played: Job 1 with two computer mates, Normal. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 46 distances, median 787 px (at most 350), 32 far (over 700 px), longest 1038 px.
  - 2 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire B, #"
  - 2 x line to touch: "Your turn: tap a crew wire to guess." to lit "Your wire B, #"
  - 2 x line to touch: "Your turn: tap a crew wire to guess." to lit "Your wire E, #"
  - 2 x touch to touch: "Now tap the crew wire that matches." to lit "Plum’s wire A"
  - 2 x line to touch: "Your turn: tap a crew wire to guess." to lit "Your wire A, #"
  - 1 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire C, #"
  - 1 x line to touch: "Example: right of Teal's #, so #, # or #: noted." to lit "Your wire F, #"
  - 1 x touch to touch: "Now tap the crew wire that matches." to lit "Teal’s wire E"
- Law 2: 35 waits, 9 silent.
  - 2 x no instruction: "Example: right of Teal's #, so #, # or #: noted."
  - 2 x no instruction: "Which wire is cut?"
  - 2 x no instruction: "Tag a wire"
  - 1 x no instruction: "Example: left of Teal's #, so #, # or #: noted."
  - 1 x no instruction: "Example: right of Plum's #, so #: noted."
  - 1 x no instruction: "Example: right of Plum's #, so #, # or #: noted."

## phone

- Law 1: 35 touches, 48 distances, median 416 px (at most 181), 30 far (over 362 px), longest 587 px.
  - 3 x line to touch: "Your turn: tap a crew wire to guess." to lit "Your wire F, #"
  - 3 x touch to touch: "Now tap the crew wire that matches." to lit "Teal’s wire C"
  - 2 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire A, #"
  - 2 x line to touch: "Now tap your number to say it." to lit "Your wire B, #"
  - 2 x touch to touch: "Now tap your number to say it." to lit "Your wire B, #"
  - 2 x line to touch: "Tag a wire" to lit "Your wire C, #"
  - 2 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire C, #"
  - 1 x line to touch: "Show one wire: it helps your crew place the rest." to lit "Your wire E, #"
- Law 2: 35 waits, 6 silent.
  - 2 x no instruction: "Example: right of Plum's #, so #, # or #: noted."
  - 2 x no instruction: "Tag a wire"
  - 1 x no instruction: "Example: right of Teal's #, so #, # or #: noted."
  - 1 x no instruction: "Which wire is cut?"

## Law 3

- 40 games each: random wins 10 % on Normal (under 10), 12.5 % on Easy (under 20), always the hint wins 97.5 % on Normal (under 60). One legal move only: 1.7 % of 178 decisions (under 25).
- The crew wins or loses together. The two computer mates play on the level, my seat plays at random or as the advisor.

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Show one wire: it helps your crew place the rest."
- 02.jpg: not my move: "You show a 3: wires left of it are 3 or lower."
- 03.jpg: not my move: "Teal is choosing"
- 04.jpg: laptop touch 2: "Example: right of Teal's 4, so 4, 5 or 6: noted."
- 05.jpg: laptop touch 3: "Now tap the crew wire that matches."
- 06.jpg: laptop touch 4: "Your turn: tap a crew wire to guess."
- 07.jpg: laptop touch 6: "Which wire is cut?"
- 08.jpg: laptop touch 8: "Now tap your number to say it."
- 09.jpg: laptop touch 10: "Example: left of Teal's 3, so 1, 2 or 3: noted."
- 10.jpg: laptop touch 23: "Tag a wire"

- silent-1.jpg: laptop touch 2: no instruction: "Example: right of Teal's 4, so 4, 5 or 6: noted."
- silent-2.jpg: laptop touch 6: no instruction: "Which wire is cut?"
- silent-3.jpg: laptop touch 10: no instruction: "Example: left of Teal's 3, so 1, 2 or 3: noted."
- silent-4.jpg: laptop touch 23: no instruction: "Tag a wire"
- silent-5.jpg: laptop touch 25: no instruction: "Example: right of Plum's 6, so 6: noted."
- silent-6.jpg: laptop touch 32: no instruction: "Example: right of Plum's 4, so 4, 5 or 6: noted."

Eye path of the worst move: ../laws/short-fuse-eye.jpg (blue = the line, black = my touch, red = too far)
