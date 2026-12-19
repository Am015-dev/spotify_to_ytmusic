# Crown City Smash: independent review (2026-12-19 15:28 UTC)

Build: `games-src/kot` -> `kot2.html`, md5 `bd384a5b89a192d3c4b18de12338c30a` (built from the working tree at review time).
Played on phone 390x763 and 375x553 (touch taps) and PC 1366x768 (mouse): title, intro card, lesson 1, two full turns
each incl. computer turns, rules, help cards, menu, end screen. Screenshots: reviewer scratchpad (`ph-*`, `ps-*`, `pc-*`, `ls-*`).

## Verdict: FAIL (bar is 7 on every row; 5 rows below 7)

| Row | Score | Evidence |
|---|---|---|
| understand | 6 | Intro card states goal and 3 rules clearly; dice faces labelled STAR/HIT/HEAL/ENERGY. But rules panel repeats the turn twice as numbered lists; lesson text sits in a top banner far from the dice; PC says the turn three times. |
| decisions | 6 | Real keep/reroll, stay/yield, buy, sweep decisions. First buy phase is usually dead ("Not enough ⚡: End turn"); on phone the dice tray hides the city and monsters during the roll, so you choose dice without seeing who is in Downtown. |
| challenge | 6 | Computer monsters hit and take Downtown (I went 10->5 hearts in 3 turns on PC); no difficulty seen on the quick-start path. |
| rules | 8 | Resolve matches the rulebook (stars for sets, energy, heal only outside, claws by city position); cc-smash/cc-market scenario verifiers back this. |
| stability | 5 | Computer turn freezes forever while the intro card is open: the player can roll/SMASH/End turn under it, then the next monster never moves (PC: 60+ s stuck at turn 2; 375x553: stuck at turn 1). Two 404 resource errors on load. No page errors. |
| looks | 7 | 3D city with lit windows and painted monster models is attractive on PC; painted title card. Phone roll screen is a big flat green tray over the board; ROLL/SMASH labels in dark pills on orange look pasted. |
| layout | 5 | Event toast ("Magmaw: +1♥ · hit Squidrik −1") overlaps the HOW TO PLAY and MENU panel titles (390x763). Title "Customise ▸" box breaks into two columns. Top-bar chips truncate names ("SQUID...", "SHROOM..."). Lessons panel opens on top of the still-open intro card (stacked modals). Help card has an empty grey band above the dice row. |
| motion | 6 | Computer turns play out with dice, toasts, "Tap to skip"; win camera swoop. Close-up end camera crops the winner's head; no clear fly-to-score for stars. |
| pc | 7 | Real wide layout: monsters on the board with name plates, scoreboard left, big painted cards in buy phase. Dice small (≈55 px) in a long empty tray; "DOWNTOWN" sign reads garbled. |
| consistency | 5 | Mixed button styles: orange with dark inner pill, cream parchment, grey ghost, purple drawer rows; two near-identical orange buttons (ROLL vs SMASH!) on phone, no single primary. Rules text in numbered lists (UI-BAR 5). |

gameplay_avg 6.2, visual_avg 6.0, overall 6.1.

## Top 5 defects (where)

1. **AI freezes while the intro card is open** (all sizes). Intro "Let's smash" card does not block the board, so a player can take a turn, but the next computer turn never starts until the card is dismissed. Repro: Play now, ignore the card, tap SMASH!, End turn. Fix: block board input under the card, or let the AI run regardless.
2. **Event toast overlaps panel titles** (390x763): toast line sits over the Rules and Menu drawer headers. Toast should hide or move under the top bar when a drawer is open.
3. **Rules panel says the turn twice** ("How a turn works" 1-5 and "Your turn in 5 steps" 1-3...), as numbered lists; help card repeats it again as run-on "1 Roll ... 2 Tap ..." prose. UI-BAR rules 5 and 11.
4. **Phone roll screen hides the board**: the green dice tray covers the city and monsters during your roll (390 and 375 wide); you cannot see who is in Downtown when deciding claws vs hearts. Also stacked modals: Lessons opens over the intro card.
5. **Button/title layout breaks**: title "Customise ▸ rules, expansions, ..." wraps into two columns; Play-now button puts its label in a dark pill above the main text; top-bar monster chips truncate names; lesson instruction banner is at the screen top, not next to the dice (UI-BAR 10).
