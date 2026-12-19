# Meadowfold review 2 (2026-12-19 16:16 UTC): FAIL (consistency 6), overall 7.1

Review only, no game code changed. Build `python3 build.py` (meadowfold.html md5 `0ff16466`), played through the game-dev MCP
(iPhone 15 393x659 with real taps; act/newGame for a computer-vs-computer game to the end) plus Playwright DOM checks at
375x553, 390x844 and 1366x768. 0 page errors, 0 console errors, no 404 on any size.

| understand | decisions | challenge | rules | stability | looks | layout | motion | pc | consistency |
|---|---|---|---|---|---|---|---|---|---|
| 7 | 7 | 7 | 8 | 8 | 7 | 7 | 7 | 7 | **6** |

gameplay 7.4, visual 6.8, overall 7.1 (was 6.7; layout 5 -> 7).

## What got fixed (verified)
- Layout: valley is 86% of width at 375x553 (323x275 svg, ~65% visible hex area) and 390x844; no button overlaps, no text under
  13 px (16 px on PC), nothing cut by the edge on any of the 3 sizes. Side rail sits in its own column.
- Rival turn: ~3 s of visible placements (one per ~0.4 s, blue rings, "Placed 2 of 3") then a recap card held ~3.6 s
  ("Rival took field, 2 leaves / Placed 3 of 3 / Invited Hill Sheep / +2 points: trees +2").
- Card zoom previews the habitat on your own valley with "+water" on the dashed hex: excellent.
- Normal AI vs Normal AI ended 80-95 after 10 rounds; end table has no Spirit row with spirits off.

## Below 7: consistency 6
1. End screen: a dark rounded pill (top-right, ~360-383 x 10-50 CSS px on iPhone 15) pokes out over the result panel's
   top-right corner, and the "Last round! Riv..." banner shows cut behind it. Repro: act newGame {humans:0}, wait for "Rival wins".
2. Said twice: after the rival's turn the status line reads "Rival +2: trees +2." and the recap card under it repeats
   "+2 points: trees +2" (UI-BAR 5). The rival status line "Rival's turn: blue rings show its moves. Tap to speed up." is 10 words (> 8).
3. Log grammar: "You takes Canopy Toucan." / "You takes pocket 3." (game log, any game where seat 0 is "You").
4. Card zoom drawer (390 wide): the preview valley's last hex row is cut by the drawer's bottom edge. Repro: Play now, tap any animal card.

## Near the bar (7, watch)
- understand: after placing all 3 tokens the line says "Done? Tap End turn. / All placed." with no nudge that an animal can still be
  taken this turn (legal moves still list 5 cards). Lesson 1 card sits at y 110-224 while its glowing pockets are at y 593 (UI-BAR 10:
  guide next to target).
- pc (1366x768): Hint/Rules/Menu buttons sit on the valley's top-right corner (elementFromPoint under Hint = hex polygon); cards are
  ~140 px wide next to an 806 px valley, leaving a ~200 px empty void between the cards and the tray at game start.
