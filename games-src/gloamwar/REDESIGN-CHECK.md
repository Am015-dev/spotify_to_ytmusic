# Gloamwar redesign check (5 Dec 2026): simple play

Owner verdict: "impossible to play… the gamer does not have to wonder what to do next". The play screen is redesigned; the
rules engine is unchanged. Code: `src/simple.js` + `src/simple.css` (default on; the old screen stays as "full controls",
`?full=1` or localStorage `gw-full=1`).

## What changed
- **Turn rail** (top): Lantern, Roll, You, Rival, Check. The current step is lit, done steps are ticked, "You 3" = dice left.
- **Hero strip** (top): the Kiln road as a track with the lantern token moving along it (gates, then the Ashen Road), the taint
  meter (12 cells), turn of the chapter limit and the chapter goal.
- **One primary button.** Each decision shows ONE lit button (the move the AI's own scoring rates best, plus the chapter goal
  bonus) and at most two secondary buttons of a different kind, each with a one-line consequence ("the hunt finds it 42% of the
  time", "your 4 troops vs 2"). The button text is the move: "Attack Cragmaw", "Walk the lantern", "Rally Hearthlands".
  Follow-up steps (which army, discards, troop placement, card targets) are played for you, matching the button's target.
- **Easy by default, deep later.** Easy difficulty is the default. Chapters 1-5 offer only lantern / battle / march choices (plus
  what the chapter goal needs, e.g. Rally in c05); rally, cards, heroes and the Lamp join from chapter 6 as the campaign unlocks
  them, with a green "New" tag on first sight. No coach bubbles, no advisor, no odds chips; the ? shows one line on why the lit
  move is good (Rules one tap away).
- **Calm focus map.** Regions dimmed; armies are plain coloured stacks without numbers except at the places of the current
  step; place names only for those places; the step's places glow and the map pans/zooms there. "All" shows the dense map.
- **Battle scene**: full-screen, both armies with painted art (reused card art), unit icons and counts, rolled dice with hits lit
  (under 300 ms roll animation), "Round 2: you lose 1, they lose 2", "Victory at Northmarch!", one Continue. Card use is a visible
  optional step: "Play Grey Mantles: ignore 1 hit" vs "Fight without a card".
- **The Company's step**: when the lantern walks into hunt dice, a hunt moment shows the lantern, the hunt dice and
  "Unseen. The lantern walks on." or "Found! +2 taint".
- **Rival turn**: the dock narrates it ("Gloam's move · Dawn marches to Heronmarsh") while the map pans to it; Skip plays it fast.
- **Roll** is a real tap ("Roll dice") once the rival has sent its hunt dice; the **Check** screen at each new turn sums up
  (lantern steps, taint, points) and moves on by itself.

## Acceptance
| Gate | Result |
|---|---|
| (a) blind tester taps only the lit button, chapter 1 | finished, won turn 2-3, **0 stuck** (402x874 and 1366x768) |
| (a) blind tester, chapter 5 | finished in 7 runs, 0 stuck (won 4: turn 5, 7, 8, 11; lost 3: taint twice, turn limit once) |
| (a) exactly one primary at every screen | `tools/blind-test.js` asserts it at every screen: badPrimary **0** in every run |
| (b) visible interactive elements per step on phone | max **6** (menu, ?, All, primary, 2 secondary) in every run; asserted (>6 fails) |
| (c) real choices per turn from chapter 6 | c07 (Gloam) 2.75, c08 8, c12 4, c20 4; quick game as Gloam 3.9. All >= 1.5 |
| (d) play review (UI-BAR rows, below) | all rows >= 7 |
| (e) contact sheets phone 402x874 + PC 1366x768 | `proof/redesign1/gloamwar-{phone,pc}-sheet.jpg`: **0 flags** each (0 tiny, 0 low contrast, 0 clipped) |
| (e) 375x667 and 430x932 | `proof/redesign1/gloamwar-375x667-sheet.jpg`, `-430x932-sheet.jpg` from blind runs; looked at, no overlap or clipping seen |
| monkey 1000 taps x 3 seeds | seeds 1, 2, 3: **0 errors, 0 stuck** |
| scenarios | **13/13** (new: gw-rail, gw-focus, gw-scene; gw-board and gw-gloam now play the simple screen) |
| rules | rules-test 110/110, cards-test 96/96 + 96/96, camp-test OK (60 chapters) |
| gauntlet (20 AI games) | Dawn 35%, Gloam 55%, 0 errors (engine unchanged) |

Commands: `node tools/blind-test.js c01|c05|quick [W] [H] [D|G]` (SHOTS=dir saves screens);
`SCN_SLUGS=gloamwar node_modules/.bin/playwright test --project=phone -g gw-` (from games-src).

## Play review: 3 games through the real UI (blind tester at turbo, screenshots looked at)
Games: c01 Dawn 402x874 (won turn 3), c05 Dawn 402x874 (won turn 11), c01 Dawn 1366x768 (won turn 2); plus c07 and a quick game
as the Gloam.

| UI-BAR row | Before | Now | Why |
|---|---|---|---|
| 1 Text size/contrast | 7 | 8 | sheets 0 tiny / 0 low contrast; sub-lines 13px phone, 17px PC |
| 2 Inset | 7 | 7 | dock, scene and why-box have 12-24px insets |
| 3 One button style per role | 6 | 8 | one gold primary, outlined secondaries, same in dock and scene |
| 4 Top bar | 6 | 9 | menu, ?, All; the rest is the hero strip and the rail (no buttons) |
| 5 Say it once | 5 | 7 | one prompt line + one consequence per button; numbers on the map only where the step is |
| 6 Panels fit content | 6 | 7 | dock fits its 1-3 buttons; PC side shows the last 3 moves, some space left below |
| 7 Start screen | 7 | 7 | unchanged: one Start (goes straight to the campaign map; lessons stay in Help) |
| 8 Wide layout | 6 | 7 | PC: big map, side dock, battle scene 760px with large dice |
| 9 Nothing cut | 7 | 8 | 0 clipped/offscreen flags at 402x874 and 1366x768 |
| 10 Guide next to target | 7 | 7 | no guide bubbles left; the lit step's places glow and the map pans to them |
| 11 No pointless taps | 3 | 7 | follow-ups play themselves; the Check screen moves on by itself; Roll is the one ritual tap |
| Game feel | 4 | 7 | dice roll animation, hits lit, hunt moment, lantern slides along the road, sfx |
| Meaningful choices / turn | 0.4 | 2.75-8 | each choice is a different kind of move with its consequence shown |

## Weak / next
- The lit move is the AI's pick, so a player who only taps the lit button plays like the AI (wins about half of chapter 5 on Easy).
- The old full-controls screen still exists for scenarios gw-cards/nations/rules/menu/company/muster/battle (they test the windows
  and the full dock).
- 375x667: the map is short (about 250px) while choosing; it pans to the target, so the place stays visible.
