# twin-thrones: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 06:16 UTC)

Played: Play: the full game against the computer, as offered (Easy, every add-on box on). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 53 distances, median 373 px (at most 350), 3 far (over 700 px), longest 1229 px.
  - 1 x line to touch: "Pick a wonder. You get #." to lit "Bronze Titan # points, # shiel"
  - 1 x line to touch: "Pick a wonder. You get #." to lit "Sacred Playhouse # points, see"
  - 1 x line to touch: "Pick a wonder. You get #." to lit "Merchant Road # points, +# coi"
- Law 2: 37 waits, 10 silent.
  - 4 x no instruction: "The other goes back."
  - 3 x the line left its place (#,#, usually #,#): "Pick a wonder. You get #."
  - 2 x no instruction: "One of the two."
  - 1 x no instruction: "Speakers put pieces in halls: most pieces hold one."
- Touches that changed nothing: 1 x lit "Speaker: 1 action: place in hall 1 or 2,", 1 x lit "Stake Fence: 1 shield"

## phone

- Law 1: 28 touches, 41 distances, median 177 px (at most 181), 4 far (over 362 px, 1 of them because the screen scrolled), longest 439 px.
  - 1 x line to touch: "Pick a wonder. You get #." to lit "Plot House When chosen: draw a"
  - 1 x line to touch: "Pick a wonder. You get #." to lit "Merchant Road # points, +# coi"
  - 1 x touch to touch: "The other goes back." to lit "Roadside Inn: +# coins"
  - 1 x touch to touch (scrolled): "The other goes back." to go "Forged Deed Take an unbuilt ri"
- Law 2: 29 waits, 13 silent.
  - 8 x no instruction: "The other goes back."
  - 3 x the line left its place (#,#, usually #,#): "Pick a wonder. You get #."
  - 1 x no instruction: "One of the two."
  - 1 x no instruction: "Speakers put pieces in halls: most pieces hold one."
- Touches that changed nothing: 1 x go "The Mender Raise one of your wonders fre"
- STOPPED: the game stood still: nothing to press after 29 touches
- Page errors: Cannot read properties of undefined (reading 'tag')

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 0 % on Easy (under 20), always the hint wins 62.5 % on Normal (under 60). One legal move only: 2.2 % of 1619 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Pick a wonder. You get 4."
- 02.jpg: not my move: "Rival takes Moon Grove."
- 03.jpg: not my move: "You take Bronze Titan."
- 04.jpg: phone touch 2: "The other goes back."
- 05.jpg: laptop touch 4: "Free a marked card: take its mark, place a god."
- 06.jpg: laptop touch 5: "Build it, sell it, or raise a wonder."
- 07.jpg: laptop touch 6: "Speakers put pieces in halls: most pieces hold one."
- 08.jpg: laptop touch 8: "Take a glowing card."
- 09.jpg: laptop touch 11: "1 action left. Tap a glowing hall."
- 10.jpg: laptop touch 27: "One of the two."

- silent-1.jpg: laptop touch 1: the line left its place (257,91, usually 823,1042): "Pick a wonder. You get 4."
- silent-2.jpg: laptop touch 6: no instruction: "Speakers put pieces in halls: most pieces hold one."
- silent-3.jpg: laptop touch 27: no instruction: "One of the two."
- silent-4.jpg: laptop touch 29: no instruction: "The other goes back."

Eye path of the worst move: ../laws/twin-thrones-eye.jpg (blue = the line, black = my touch, red = too far)
