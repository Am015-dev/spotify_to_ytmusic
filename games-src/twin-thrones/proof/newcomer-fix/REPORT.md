# Twin Thrones: fixes for the newcomer's test of 27 Dec (not deployed; printed numbers and effects unchanged)
Fixed: 1 the line says "Take or sell X, or the rival wins" (or names the red card that saves you). 2 "Rival holds 4/5 of 6 halls" warning. 3 totals row whole. 4 seven colours fit on the laptop. 5 "Who starts?" lies at the top of the pyramid, the free cards stay in sight.
6 a tip counts as told only after 2.5 s on the line (the rival's lingering sentence is as before). 7 coins a wonder takes are said. 8 hall buttons give points, holder, edict. 9 praise says what the card does. 10 age window says "Tap Go on". 12 all five wordings. 14 one button, "No more tips".
11 names spaced, See Age I readable, a fifth wonder leaves the symbol count. Not fixed: "Scholars' Circle" and "Terrace Gardens" are still cut on a 375 px phone (same before the change).
13 after the first game, a player who never chose extras starts with the base box; extras stay under Boxes and cards.
Tests: newcomer-test.js (new), logic, reason, first, first-ui, cardtext, choice, boxes, boxes-tap, rules, table, phone-fix, laptop, look3d, lessons, endline, tap, journey-words pass; 8 scenarios open.
Red before and after, not mine: boxes-sheet-test and extras-check-ui (wait for [data-boxes] at 2048), overlap-test (5 name cuts at 375x667). hud-test needs a local server: not run.
