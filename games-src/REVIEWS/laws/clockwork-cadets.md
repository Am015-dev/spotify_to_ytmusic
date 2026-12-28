# clockwork-cadets: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-28 00:32 UTC)

Played: Play: mission 1, The Boiler Heart, Easy, you with 2 computer partners. Law 3: only your seat plays at random, the two partners think at the level of the game; a mission not won is lost. The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 51 distances, median 312 px (at most 350), 0 far (over 700 px), longest 564 px.
- Law 2: 35 waits, 3 silent.
  - 3 x no instruction: "You: Spare Drum."

## phone

- Law 1: 35 touches, 52 distances, median 181 px (at most 181), 2 far (over 362 px), longest 376 px.
  - 1 x line to touch: "Which way do you look first? Touch an arrow." to lit "left"
  - 1 x line to touch: "You: Spare Drum." to lit "left"
- Law 2: 35 waits, 3 silent.
  - 2 x no instruction: "You: Spare Drum."
  - 1 x no instruction: "You: Cross Coil."

## Law 3

- 40 games each: random wins 77.5 % on Normal (under 10), 27.5 % on Easy (under 20), always the hint wins 95 % on Normal (under 60). One legal move only: 0 % of 5571 decisions (under 25).
- The game prints no hint; the stand-in for a hint is the partner's own thinking in my seat.

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "Touch the space where you start."
- 02.jpg: laptop touch 2: "Which way do you look first? Touch an arrow."
- 03.jpg: laptop touch 3: "Your pick: take 1 card."
- 04.jpg: laptop touch 4: "Take Leaping Arc? Hit 1 of the 3 spaces in front of you. If a beetle falls, leap 1 more time to a target on the slant from it."
- 05.jpg: laptop touch 6: "Take Furnace Dash? Walk 1 ahead, then hit the space on your left and on your right."
- 06.jpg: phone touch 6: "Take Seeker Dart? Hit 1 target within 1."
- 07.jpg: laptop touch 7: "Touch a card, then a slot."
- 08.jpg: laptop touch 8: "Furnace Dash: touch a slot, or scrap it."
- 09.jpg: phone touch 8: "That was your line. Go on. Beetles and partners may still move."
- 10.jpg: phone touch 10: "Seeker Dart: touch a slot, or scrap it."

- silent-1.jpg: laptop touch 20: no instruction: "You: Spare Drum."
- silent-2.jpg: phone touch 33: no instruction: "You: Cross Coil."

Eye path of the worst move: ../laws/clockwork-cadets-eye.jpg (blue = the line, black = my touch, red = too far)
