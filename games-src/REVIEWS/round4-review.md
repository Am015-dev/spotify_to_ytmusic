# Round 4 strict review: Wildhaven, Onyx Atelier, Sunglaze, Perch & Plume (2026-12-11 18:30 UTC)

Review only, no game code changed. Builds = repo `games/<slug>/index.html` served locally by `gx-serve.js`.

**Engine caveat:** WebKit is not installed in this container (only Chromium; installing browsers is not allowed here). So the "iPhone 15"
runs are Chromium at 393x659 with touch, a mobile iPhone user agent and real `touchscreen.tap`. Re-check anything Safari-specific on WebKit.
PC = Chromium 1912x936 with mouse clicks.

| Game | md5 | What was played with real taps/clicks |
|---|---|---|
| Wildhaven | `b18cd7ab…` | Title > Quick game (1 rival, Normal, Full) > starting hand > turns into round 2-3 on phone and PC (~2,600 taps each, glow-following bot). **Finished game NOT reached:** the bot got stuck reopening card detail sheets ("Keep this card", "Night Screecher") with no clear way on. A first-timer can hit the same loop. Also 900 random taps per size, plus the Journey map. |
| Onyx Atelier | `dc704d42…` | Title > lesson 1 (random taps), then 2 full games by taps (the game's AI picks the move): phone **lost 19-22**, PC **won 20-19**, 43-45 turns. 0 errors, 0 audit defects. |
| Sunglaze | `15ac6807…` | Title > Begin > a full game on each size (25-26 turns) to the "Tamsin wins" card. 0 errors. |
| Perch & Plume | `8db597d5…` | Title > Quick game > Start the year > full year to the result screen, twice per size (phone 94 and 104 taps, PC 318 and 324 taps). 0 errors, 0 covered targets. |

Resize (Chromium, mid-game): 1912x936 > 1366x768 > 1024x700 > 768x1024 > 393x659 > 852x393 > 1912x936. No horizontal page scroll in any game. Text under the floor (13 px phone / 16 px at >= 1024 wide): Onyx 25 items on PC (lesson panel 12-15 px), Perch 20-104 on PC (food chips and top bar at 14 px), Sunglaze 4-11 (floor −1 chips, "Middle", rival line at 13-15 px). Wildhaven was measured on the Journey map only.

## Scores (1-10, owner view)

| Criterion | Wildhaven | Onyx | Sunglaze | Perch |
|---|---|---|---|---|
| Looks like a board game | 6 | 6 | 8 | 7 |
| Readability | 6 | 6 | 7 | 7 |
| Touch targets | 7 | 7 | 7 | 7 |
| No overlap / clipping | 4 | 5 | 5 | 6 |
| Resize behaviour | 5 | 6 | 4 | 5 |
| Rules fidelity to the real game | 8 | 8 | 9 | 8 |
| Fun | 5 | 7 | 7 | 6 |
| **Overall (SCORES.csv scale)** | **5.4** (same) | **6.5** | **6.8** | **6.5** |

Fidelity notes stay generic on purpose: Wildhaven keeps the 5 action cards with slot strength, X-tokens, the hex zoo map with pens, two tracks that close, and the break. Onyx keeps the gem board, refill with a favour for the rival, a 3-tier jewel pyramid, crowns that bring patrons, and the 20 pt / 10 crown / 10 in one colour win. Sunglaze keeps factories, the middle with the first-taker marker, pattern rows, wall scoring, floor penalties, and end bonuses. Perch keeps three habitat rows whose strength grows with birds, food feeder, eggs, round goals and 4 rounds that get shorter.

## Wildhaven: top 5 defects
1. **The card detail sheet traps you.** Tapping a hand or display card opens a sheet ("Estuary Crocodile: Keep this card", "Night Screecher"). In the starting hand and mid-turn the tap bot circled through these sheets for 2,000+ taps and never got back to the turn. The card's bottom row (★+1, rep +1) is also cut by the sheet edge. Fix in `wildhaven/src/windows.js`: the sheet fits the card (height = content) and always has one primary that moves the turn on. Close goes back to the same prompt.
2. **Starting hand fan hides names** on phone: 8 overlapping cards, names cut ("Fleece Alpaca" covered, "ck Tapir", "Asi Scout"). Fix in `table.css`/`table.js` hand layout: two rows, or a scroll strip with full names.
3. **PC layout puts things far from the board** (1912x936): the pen picker is a thin column right of the board, the hand is a tiny fan in the top right cut by the screen edge, and the instruction "Finish this step before another card" sits bottom-left, far from the lit pens (UI-BAR 8, 10). Fix in `table.css` (PC grid): hand under the board at readable size, the step line next to the lit target.
4. **Mixed card art styles:** flat clip-art animals (crocodile, bat) next to painted cards (fox, action cards). Also the card body is a tall empty cream area. Fix in `art.js`: one style per card set, and size the card to its text.
5. **Turn feedback is thin:** on phone, only 2 of 5 action cards showed in X-token mode, with slots 3-5 empty frames ("X-token: tap the card to move to slot 1"). The top player chips show two bare numbers with no labels. Fix in `play.js`/`render.js`: keep all 5 cards visible (dim the ones you can't use), and label the money and score chips.

## Onyx Atelier: top 5 defects
1. **End screen is a small box in a black void** ("Rival wins / You 19 pts · Rival 22 pts", same on PC at 1912 wide). No board, no breakdown of where the points came from. Fix in `onyx-atelier/src/ui.js` result: full result panel with jewels/patrons/crowns per player and the board dimmed behind.
2. **Phone main screen is just a 5x5 gem grid.** The jewels, which are the whole game, sit behind a "Market" tab. It reads like a match-3, not a two-player card duel. Fix in `ui.js` phone layout: show the 3 jewel rows (small) above or below the board, with the Market tab for detail.
3. **Lesson 1 fights other panels:** with Patrons open, the lesson's floating "Gem board" label points at empty black (the board is hidden). The lesson panel covers the Patrons sheet at 393 and 852 wide, and it uses 12-15 px text on PC. Fix in `tutor.js`: close sheets before a label step, place the label next to a visible target, 16 px on PC.
4. **Status line covered by flying art:** "Rival bo[ugh]t … Brooch" is half-hidden under the flying jewel thumbnail in the top bar. "Rival gets a Favour" floats over the gold gem in the board centre on PC. Fix in `ui.js` fx: fly to the seat strip, not across the status text, and pin toasts off the board.
5. **All patrons share one silhouette portrait.** The jewel card in the zoom sheet (Ring I) shows an empty frame with a big black void above the sheet on phone. Fix in `art.js` (4 distinct patron faces) and the sheet height in `ui.js`.

## Sunglaze: top 5 defects
1. **Middle pool breaks at 1024-1366 wide:** it turns into a tall narrow strip running from the top factory disc to the bottom ones, overlapping both, with tiny tiles (1024x700 and 1366x768 shots). At 1912 it is a proper grid. Fix in `azul/game/src/skin.css`/`ui9.js` middle layout: grid with a max height between the discs.
2. **Round banners overlap the middle:** "Round 4" and "Last round!" plus the sub-line draw on top of the Middle pool and its label, so the text reads "Last ro[Middle]und!" and "A wall Middle be full" (phone). Fix in `extra.css`: banner above the factories, or hide the Middle label while it shows.
3. **Rival said twice:** the top bar has "Tamsin 12" and the next bar again has "Tamsin 12 ▾board" (UI-BAR 5). On phone the Middle tiles are ~10 px pips early in a round. Fix in `ui9.js`: one rival chip that opens the board, and bigger middle tiles on phone.
4. **PC small and faded text:** "Your turn: tap a colour" is a pale translucent pill. Floor chips "−1", "Middle", and "Tamsin needs 1 black for rack 3" are 13-15 px at >= 1024 wide. Fix in `skin.css`: solid pill, 16 px floor.
5. **Title screen:** "Rival" portraits with the chosen name ("Tamsin") floating far right under the grid. "More options" hugs the bottom edge of the card at 393x659. The result card on PC is small and centred over a dimmed board, with empty space around it. Fix in `shell.css`/`ui9.js` start card and result sizing.

## Perch & Plume: top 5 defects
1. **Phone hand is off screen:** at 393x659 (and at 852x393) only the card names peek out under the action buttons ("Juniper Waxwing", "Nettle Coot"). The player must drag a sheet up to see what they can play. Fix in `perch-and-plume/src/turnui.js`/`screens.js`: compact hand row (art + cost) always visible, or a smaller board on short phones.
2. **Quick game setup overlap:** with 4-5 players the sticky "Start the year" and "Back" buttons cover the Round goals and Who starts rows (phone). Fix in `screens.js`: footer outside the scroll area, with padding-bottom equal to its height.
3. **Played birds are unreadable on the board:** phone slots show ~30 px art crops with a number badge over them. On PC the bird art fills the slot but with no name or points. The habitat backgrounds are blurry upscaled painting crops. Fix in `render.js`: name + points strip on each played bird, and a sharper or plainer row background.
4. **Rival turn said twice:** "Fern played … (+3)" in a popup that covers the board, plus the same line in the yellow bar (UI-BAR 5). "Fern's birds" sheet is a bare grid with 11 px food counts and half a sheet of empty cream (UI-BAR 6). Fix in `flow.js`/`turnui.js`: one line, popup only on request; size the rival sheet to its content.
5. **PC hand carousel stops half-way:** the previous card shows as a cut stub on the left ("4 ints") and the effect text runs out at the right edge ("take 1 berry from th"). The score row has a stray dot ("You 0 . Fern 0"). Result chips (Birds 20, Eggs 12, Round goals 5) don't say whose they are. Fix in `turnui.js` carousel snap and `screens.js` result: show both players' breakdown.

## Verdicts
- Wildhaven: PLAYABLE ON PHONE partly (the card-sheet loop); LOOKS LIKE A GAME yes on the map, weak in the sheets; CHALLENGING not proven (end not reached).
- Onyx Atelier: PLAYABLE yes; LOOKS LIKE A GAME on PC yes, on phone no (cards hidden); CHALLENGING yes (both games decided by 1-3 points).
- Sunglaze: PLAYABLE yes; LOOKS LIKE A GAME yes, the best of the four; CHALLENGING yes against a naive player; mid-width PC is broken.
- Perch & Plume: PLAYABLE yes; LOOKS LIKE A GAME yes on PC, cramped on phone; CHALLENGING yes (a naive player loses by 14-42).
- None of the four meets the deploy bar of every row >= 7.
