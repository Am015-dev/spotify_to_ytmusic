# kaiten-kitchen: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 10:00 UTC)

Played: Play, Start the meal: you against two computer diners on Easy, Dipping Bowls on (as offered), rivals at the speed Fast (Menu). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 37 distances, median 250 px (at most 350), 0 far (over 700 px), longest 627 px.
- Law 2: 35 waits, 0 silent.

## phone

- Law 1: 35 touches, 39 distances, median 159 px (at most 181), 0 far (over 362 px), longest 267 px.
- Law 2: 35 waits, 0 silent.

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 5 % on Easy (under 20), always the hint wins 25 % on Normal (under 60). One legal move only: 11.1 % of 1080 decisions (under 25).
- The hint is the lightbulb's own advice (hlpSuggest in ui10.js).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Your turn Tap a dish to take it."
- 02.jpg: not my move: "Picks are in Everyone has chosen."
- 03.jpg: not my move: "You You take Steam Bun: +1."
- 04.jpg: laptop touch 10: "Round 1 scored Kofi leads. Tap Next round."
- 05.jpg: phone touch 10: "Round 1 scored A tie. Tap Next round."
- 06.jpg: phone touch 16: "Your turn Tap Sticks, or take a dish."
- 07.jpg: phone touch 20: "Your turn Now tap a second dish."
- 08.jpg: phone touch 19: "Your turn Now tap two dishes."
- 09.jpg: laptop touch 2: "Your turn Tap a dish to take it."
- 10.jpg: laptop touch 35: "Your turn Tap Sticks, or take a dish."


Eye path of the worst move: ../laws/kaiten-kitchen-eye.jpg (blue = the line, black = my touch, red = too far)
