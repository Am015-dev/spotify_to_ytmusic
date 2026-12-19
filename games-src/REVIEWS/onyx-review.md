# Onyx Atelier: independent review (2026-12-19 15:55 UTC)

Build: `python3 build.py` in games-src/onyx-atelier, md5 d8d666aae0d1ae637b1b1b68448ad22d.
Played in Chromium with real taps/clicks at 390x763, 375x553, 360x640 and 1366x768: title, How to play, Lessons (1-4),
story map, take-gems turns with the rival's reply (4 turns at 390x763, 1 at the other sizes), hint, jewel market.
No page errors at any size. Not reached: the end screen (no quick way to force it; not scored from evidence).

## Verdict: FAIL (layout 4, stability 5; bar is 7 on every row)

| Row | Score | Evidence |
|---|---|---|
| understand | 6 | Title is clean (one primary, difficulty row, Story, Learn, How to play). Lesson cards say what and why, with check boxes. But the lesson card is a big cream panel that covers the board (see defects 1, 2). Phone dock repeats counts (tokens, crowns, 0/3 kept). |
| decisions | 7 | Take 1-3 gems in a line vs buy a jewel vs keep vs Favour vs Refill; hint line "Take Ruby, Onyx, Ruby." names a real choice. Lesson 1-4 turns are scripted so depth was not tested. |
| challenge | 6 | Rival took gems and kept a jewel in 4 turns, no stall. Easy/Normal/Hard offered. Whether Normal punishes lazy play was not shown in 4 turns. |
| rules | 7 | Rules panel, 9 lessons, labelled-screen tour (Menu, Status, Log, Hint, Rules, Rival, Gem board...). Lesson tap targets are real rules. |
| stability | 5 | At 375x553 the lesson card and a `.twin` overlay sit on top of Take/Cancel (elementFromPoint at their centres returns DIV.twin): the lesson step "Tap Take" cannot be done, a normal click times out; only "Skip this step" gets past it. Header Menu/Rules/Log taps did not open anything while a lesson card was up (390x763). |
| looks | 7 | Faceted gems, gold coins, black/gold art-deco frame are coherent and readable at 73px cells. |
| layout | 4 | 375x553: board shrinks to 285px and the lesson card covers its lower rows and the action buttons. 390x763: lesson card covers the top of the board; Jewel market sheet hides the board with the lesson text far from the glowing jewel (UI-BAR rule 10). Lesson buttons ?, -, x are 36x36 and Use a Favour 40x44 (< 44). 360x640: 11px numbers in the market (jewel costs). |
| motion | 6 | Rival turn resolves within ~2s with a banner ("Rival took 2 Ruby, 1 Onyx. Your turn"). Nothing stuck, but no visible move animation was seen in the shots. |
| pc | 6 | Real layout with side panels (Kept, patrons, jewel tiers). Board only 410-415px of a 768px viewport, so gems stay small; lesson buttons 36px. Text >= 16px. |
| consistency | 6 | Cream lesson panel and parchment help against the dark deco UI; 12px "Lesson 2 of 9" label (< 13px); header says "Take gems, or buy a jewel" then "Add gems in line, or Take" (varied instruction lines). |

gameplay 6.2, visual 5.8, overall 6.0.

## Top 5 defects

1. 375x553: lesson card covers Take/Cancel and the lower board; "Tap Take" step is untappable until Skip (cov.js: elementFromPoint = DIV.twin). Dock the card below the board or shrink it to one line.
2. Lesson card is a top/mid banner over the board at 390x763 and 360x640, far from its target (jewel in the market sheet, Take button) - UI-BAR rule 10 wants a bubble with an arrow beside the target.
3. Tap targets under 44px: lesson ?, -, x (36x36 at every size), Use a Favour (40x44).
4. Text under 13px on phones: "Lesson N of 9" 12px; jewel-market numbers 11px at 360x640 (.twin/market cards).
5. PC: board stays ~415px of 768px high and 1366 wide; gems and market read small, lesson overlay buttons 36px. Header Menu/Rules/Log did not respond while a lesson card was open (390x763).

Scratch scripts/shots in the reviewer scratchpad (ph-game0, ph-t1-after, ps-cov).
