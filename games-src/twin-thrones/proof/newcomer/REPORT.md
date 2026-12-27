# Twin Thrones: a newcomer's test (27 Dec, Easy rival)

Played by a script that makes real taps on legal, mostly random moves; I read its line log and pictures. No code changed.
- First game to the end: phone, laptop, phone 3D, laptop 3D. Normal game, all 6 extras, to the end: phone (lost 6 halls), laptop (won 62:53), phone 3D (lost 44:73). Laptop 3D normal: only into Age II.
- No console errors, no dead ends. All 161 named cards were found on the box pages; costs equal `content/*.json`. Edicts and decision cards have no name there: not compared.

## Faults, worst first
1. **The tip looks away from a lost game** (first game, laptop, Age III; `1-war-no-warning.jpg`). Pawn 2 steps from my city, Arsenal (3 shields) open, too dear for me. The line said "Terrace Gardens: 6 points for you or the rival". I built it, the rival took Arsenal and won. Expected: "Take or sell Arsenal, or the rival wins." Cause: `first.js` reasons() names only red cards I can pay for.
2. **The rival wins by six halls without a warning** (normal, phone, Age III; `2-halls-loss.jpg`). War and symbols have a red warning, halls have none (`ui.js` 240-243), and on a phone the halls hide behind a button. Expected: "Rival holds 5 of 6 halls".
3. **Full score: the total is broken** (any result > Full score, phone and laptop; `3-total-row.jpg`). "Points" sits in a button-like box, my total is cut on the phone, the rival's total is missing. Expected: a normal last row with both totals. On the phone the Title button is also pushed off the screen.
4. **Laptop: the seventh colour of my city is cut off** (normal, Age III; `4-city-cut.jpg`). With a shrine or guild next to six other colours, my speakers and plotters lie outside the panel.
5. **"Who starts?" covers the cards it is about** (every Age II and III, phone and laptop; `5-who-starts.jpg`). The two free cards are under the window; you must find "Hide" first.
6. **The hint about calling a god is easily lost** (normal, Age II). In all 4 games it was marked as shown, but the line never showed it in my logs; the shrine hint went the same way in 3. My taps are quick, and the rival's last sentence stays on the line for seconds after it is my turn. Expected: used up only once it was really on the line.
7. **Merchant Road takes 3 of my coins in silence** (first game and normal, phone). The line says only "Rival gains 3 coins". The war pawn does say "You lose 2 coins".
8. **Placing pieces is blind** (normal). "Place in 3 / Place in 4 / Move 5 → 4" says nothing about what a hall gives or who holds it.
9. **Wrong praise** (first game, 3D phone). After Moneylenders' Hall: "helps you pay for later cards". It gives points only, no coins.
10. **"Please wait. One moment..." while the game waits for me** (first game, after each age, under the "Go on" window).
11. **Names squeezed or cut on a phone** (`6-names-squeezed.jpg`): "ShrineofLamps", "TerraceGardens"; in "See Age I": "Speake", "Remec". A fifth wonder covers the rival's symbol count.
12. **Words a newcomer cannot know:** "All six win", "the richer city", "from the other city" (it is mine), "free if you own a chain symbol" on a card that is free now, "Wonder: none left" beside a wonder I have not built.
13. **After the first game "Play" starts with all 6 extras.** Gods, halls and plots come at once and none was in the first game. Expected: base box first, extras offered.
14. "I know this" stands twice on the screen after an age and does not say what it does.
