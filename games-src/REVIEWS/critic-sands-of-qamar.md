# Critic: sands-of-qamar (G3 vision, 20 Dec 2026)

Method: staging build (build-all --no-check), Chromium, title + Classic game vs computer after 7 played moves (dev hooks `go(validMoves)`),
2048x1146 DPR1 and 390x763 touch. Shots: desktop-title, desktop-mid, phone-title, phone-mid (not committed, each >200KB).
Note: `.staging/<slug>` has no media/ folder, so a raw staging open shows broken icons; I linked the deployed media. Not a game defect, but anyone screenshotting staging sees broken art.

## Scores (1-10)
| row | score |
|---|--:|
| layout | 6 |
| legibility | 6 |
| clarity of state | 5 |
| feel | 7 |
| phone | 5 |

## Defects
1. desktop-mid / Last moves card: lower right, it overlaps the painted table and sits flush to the right edge. It is the only panel off the grid, with 4px inset. Left dock is half empty below the phase strip while this floats over art. Med. feed.js, shell.js.
2. phone-mid: result bubble ("You built a palace on Hamlet D5...") covers the opponent panel (Teal score, coins), the one number a player needs next. Text is two dense lines, 3 facts. Violates rule 5 and 10. High. playable.js / score.js bubble placement.
3. phone-mid: board tiles pack a number badge, 3-4 meeples, x2 chip and a name into ~70px cells, so the meeple glyphs are ~10px and unreadable; the tile art competes with the pieces. Low contrast of faded tiles vs saturated. High. ui.js/ui2.js tile layout, grid fit.
4. phone-mid: three stacked info rows (player panel, "Tap a glowing tile" line, phase strip Bid/Move/Take/Sell, then a log line "You raise a palace...") say the same thing twice (rule 5). Board starts at y~200. Med. playable.js caption + log pill.
5. phone-mid: phase strip text ("Bid Move Take Sell", "Round 1") is ~12px with thin underline as the only current-phase cue, tap target ~20px high. Whose turn is a tiny "Your turn" word. Med-high. score.js turn tracker.
6. desktop-mid: pre-turn state reads as one-line text: "Last one: land on its colour" with an "i" chip at the bottom, at 16px but far from the board action (rule 10). The Undo last drop button is flush to the bottom edge with ~10px margin. Med. walkplan.js / ui.js.
7. desktop-mid: left player panels are a 400px column of two small boxes, then ~600px of empty table art (dead space); text 13-14px cap size in "People 0 · Goods 0" and the market captions (Market/Djinns/Supply are 13px, below the 16px desktop bar). Med. ui.js side layout, feed.js. Measured: 5 text nodes < 16px at 2048 wide.
8. desktop-mid: highlight for a selected tile (gold border) is the only cue, with ~8 tiles also drawn with blue border; with the Move phase it is unclear which tiles are legal vs just "Shrine" type. Med. ui2.js glow.
9. desktop-title: the 920px parchment card is left-aligned in a centred card: title and tagline hugging the left with ~420px of dead parchment on its right, ~250px empty above the title and below the buttons; title wraps to 2 lines though there is room. Secondary buttons use a different (blue-silver edge) style to the primary. Med. ui3.js start screen. (Also the banner art is not shown on this variant, unlike the earlier 1280 view.)
10. phone-title: the card sits mid-screen with equal dead sky above; "Journey map" and "Classic game" are 2 equal secondary buttons, one of which (Classic) is what repeat players want. Low. ui3.js.
11. phone-mid: top bar icons (Hints/Log/Rules/Menu) at ~45px wide are fine, but Djinns moved to the bottom dock, so Hints looks like a game action and the player is not told what Bid/Market/Djinns/Players do (4 equal tabs, no badge). Low-med. shell.js.
12. both: after the intro modal, the "Start playing" step is a pure tap-to-advance (rule 11). Low. coach.js.

## First-time-player read
Art and pieces feel rich and the gold glow on legal tiles is a good "tap here" cue. But the phone board is hard to parse (defect 3), the guidance sits in several places, and the desktop wastes its left side.

## Evidence for none-rows
Contrast: dark ink on cream everywhere checked by eye; no pale-on-parchment found. No clipped text seen in any of the 4 shots.
