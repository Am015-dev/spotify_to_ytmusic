# Critic 3: sands-of-qamar (G3 vision, third pass, 20 Dec 2026)

Method: staging build after 63baaa4d (build-all --no-check), Chromium with deployed media. Shots viewed: desktop 2048x1146 title, classic setup card, mid-game (8 own turns, round 1, Move phase); phone 390x763 title + mid-game. Shots not committed. Note: the title is now a 3-button journey card (Start the journey / Journey map / Classic game); the setup card sits behind "Classic game".

## Scores (1-10), second pass in brackets
| row | score |
|---|--:|
| layout | 7 (6) |
| legibility | 7 (7) |
| clarity of state | 7 (7) |
| feel | 7 (7) |
| phone | 7 (7) |

## Critique 2: status
1. Last moves card flush right / left dock half empty: PARTLY FIXED. The corner card is gone; the left dock now shows two score panels plus one claim note, inset ~12px. But below them ~650px of bare table art remains, and the claim note is 13px text.
2. Phone result bubble over opponent: FIXED (stays fixed). Both panels visible.
3. Phone tile badges: FIXED. Class badges readable, one per class; x2/x3 chips still sit at tile corners (low).
4. Phone stacked info rows: NOT FIXED. Hint "Tap a glowing tile to lift people", green claim note, and the "You plant a palm" log pill still make three rows (board starts y 215). "Last one" line is gone.
5. Phone phase strip: FIXED (hint is now a single i-chip line; no regression).
6. Desktop pre-turn hint far from board / Undo flush to bottom edge: PARTLY FIXED. Hint pill is now centred directly under the board, but the "Burhan pay 1 Sage" chip sits ~10px from the bottom edge, ~13px text.
7. Desktop sub-16px text: NOT FIXED. Score panel lines ("37 coins", "People 4 · Goods 0 · Djinns 9"), Market/Djinns labels, chip text, "Round 1" are 13-15px at 2048 wide (rule 1 needs 16).
8. Legal-tile ambiguity on desktop: NOT FIXED. Roughly 25 of 30 tiles carry a gold ring; only the planned tile (yellow fill) stands out. Cue still says nothing.
9. Desktop title card dead parchment: FIXED. Card is centred, title on one line, one big primary button, ample balance. Secondary buttons still use blue-silver edge style (low). Phone: title wraps to 2 lines with a lamp icon; card mid-screen, acceptable.
10. Phone equal secondary buttons: FIXED (primary is clearly larger and filled).
11. Phone bottom tabs unexplained: NOT FIXED (low). Bid / Market / Djinns / Players equal tabs, no badge.
12. Not re-tested (coach intro skipped by script).

Defect A (setup card taller than viewport): FIXED. Card fits at 2048x1146 with ~80px margin, primary "Play vs computer" full width and largest; "Back to the journey" is a small button top left. Remaining: "Back to the journey" is a mixed-style small button above the player-count segmented control, and "More ways to play" is a bare text link at the card's bottom-left, ~16px from the ornament.
Defect B (empty djinn box / dead gap in Market column): FIXED. Market column is compact; "My djinns · 1" is a one-line bar, Burhan card is full-width and readable.
Defect C (too many glowing tiles): NOT FIXED (see 8).
Defect D (Last moves 6 lines): FIXED by removal.
Defect E (phone faded tile contrast): partly fixed; faded tiles are lighter, name labels are readable.
Defect F (phone top buttons 4px from edge): FIXED. Buttons now ~44px with ~4px gap but clear of the edge and not clipped.

## New defects
1. med / desktop mid: the game title "Sands of Qamar" at the top left reads at ~12px, low contrast against the carved border, and "Round 1" sits right beside it; the round is the only turn-context and is tiny. Rule 1 and 4.
2. med / desktop mid: the left dock shows only whose-panel info; the actual "whose turn" is not stated anywhere. "You" panel has a gold outline but no "Your turn" label. Rule 6.
3. low / desktop mid: claim note "You claimed Shrine D4: +12 / Ring = owner · palm +3 · palace +5" floats over the board's top edge between two tiles, partly covering the "6" badge of a Stall tile. Rule 10 and 9.
4. low / desktop mid: the right panel's market item labels (Wheat, Spice, Mystic) are ~14px, the "45 left" chips ~13px.
5. low / phone mid: board fills the width with ~0 gap to screen edges (tiles to x=0 and x=390); rule 2.
6. low / phone mid: "You +4: +2 Sages x2" and the log pill both say what just happened (rule 5).

## First-time-player read
Desktop now reads as one composed screen: centred board, scores left, market right, one hint under the board, title and setup cards laid out for wide screens. The remaining weakness is that everything on the board says "tap me" (all tiles ringed) and the small text. Phone is unchanged and playable.

## Deploy verdict
All five rows are 7. Still open before calling it a 8: sub-16px text on desktop (7), ring-on-everything legal cue (8), and the three-row info stack on phone (4). Items 7 and 8 are rule-1 and clarity misses, but none is a blocker; visual deploy allowed under the "every row >= 7" rule provided the orchestrator views the shots.
