# Wildmark staged first game
- Stages: A turn; Five animals; Acorns and the market; The end. Each has an opening card and a closing card with my numbers; bar "Stage N of 4: name"; "I know this" skips that stage's tips; reload brings the card back.
- Added: each animal's pattern is said once when it first shows in the market; the end screen gives both scores by way of scoring.
- play.js: all stages by real taps, 402x724, 1366x768 and flat: 7 cards, 0 errors; smoke.js passes.
- Helper (pictures only): "Most points after 20 turns: biggest land groups plus animal patterns. A turn: take a column, place the tile, put the animal or skip." Played 3 full-game turns.
- Repaired after the helper: it saw only the first card (a tap during the rival's move closed the others); cards now stay until their button. Not rechecked by a second helper.
- Still weak: the full game shows other scoring cards (bears differ) and extras (waymarks, keystones) with no "this changed".
