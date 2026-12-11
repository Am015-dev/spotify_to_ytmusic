# Round 3 strict review: Doorkick Dungeon, Wickdeep, Basileia (2026-12-11 14:30 UTC)

Review only, no game code changed. Builds = repo `games/<slug>/index.html` served locally (same files as the deploy of 11 Dec 11:18).

| Game | md5 | Engines | What was played with real taps/clicks |
|---|---|---|---|
| Doorkick Dungeon | `90307c1f88c004e50e37cb4d0ed300ef` | WebKit iPhone 15 (touch), Chromium 1912x936 | Title > Quick game > Me vs computer > Start, ~530 phone taps and ~1400 PC clicks (curse, help/refuse, kicks, fights, diary, menu). Finished game: a 3-seat game started by taps in "Watch the computer" ran to the end screen ("Grub wins", level 10) on WebKit in ~9 min (the PC watch run was stopped early). My own hero stayed at level 1-2 (my tap bot never equipped), so the end screen was not reached by my own hero. |
| Wickdeep | `c8f15a1eecd1546fc95138364d47de11` | same | Intro > Skip > Start > lesson "First Steps" to its end on both engines: phone ended in DEFEAT (exhausted, round 11), PC ended in VICTORY (round 11). Scenario 1 not reached this round. |
| Basileia | `82b444606ee9f6757bd22a31e2325c0f` | same | Title > story intro > campaign map > Chapter 1 brief > play. Phone reached turn 4-5 of 10 (relic 3 of 8 steps, walk-or-rest choices, Watch, rival beats); PC reached turn 2. Chapter end NOT reached by hand (bot kept falling into the rulebook, see BA-4). End screen seen only via `?scn=gw-result`. |

Resize: every game in Chromium at 1912x936 > 1366x768 > 1024x700 > 768x1024 > 393x659 > 852x393 (phone landscape) > back. Console: 0 page errors in all runs. Two "404" console lines mid-game on Doorkick PC (not reproduced on load; likely local-server path, low confidence). One WebKit Basileia run lost its page at step 84 while 6 browsers ran; an isolated rerun did not repeat it (unconfirmed, watch for it).

## Scores (1-10, owner view)

| Criterion | Doorkick | Wickdeep | Basileia |
|---|---|---|---|
| Looks like a board game | 8 | 6 | 7 |
| Readability | 7 | 5 | 6 |
| Touch targets | 7 | 7 | 7 |
| No overlap / clipping | 5 | 4 | 5 |
| Resize behaviour | 5 | 3 | 7 |
| Rules fidelity to the real game | 8 | 8 | 8 |
| Fun | 6 | 5 | 6 |
| **Overall (SCORES.csv scale)** | **6.2** (was 5.6) | **5.6** (was 4.8) | **6.0** (was 5.6) |

Fidelity notes stay generic here on purpose (real names only in private notes). All three keep the source game's structure: Doorkick (level 10 race, door/treasure decks, curses, help-for-treasure, 1,000 gold buys a level, level 10 only from a kill); Wickdeep (two cards per round, initiative from the lead card, top/bottom halves, lost/played piles, rest, modifier decks, elements, exhaustion loses); Basileia (action dice with faces, hidden relic walk, Watch box hunt, corruption track, nations' political track, rival points). Doorkick's monster penalty line uses the source game's exact term of art; rename it to be safe.

## Doorkick Dungeon: top 5 defects
1. **Phone hand still loses row 2.** With 5+ cards only one row fits; the second row's names ("Cleric", "Thief") peek out under the bottom action bar and cannot be read or tapped safely (dk-wk shots 135, 151). Fix in `games-src/munch/ph.js` / `tbl.css`: fan or overlap the whole hand inside one visible band above the bar.
2. **Door-kick animation draws over the Menu sheet.** Opening Menu during a rival's kick shows "Grub kicks the door..." and the spinning door on top of the menu rows (dk-wk 014). Fix z-order in `munch/bf.css` (kick layer below sheets) or pause the kick while a sheet is open.
3. **Phone landscape (852x393) is broken:** status "Lv 1/10" cut by the top-bar icons, hand cut at the bottom, right column is an empty parchment slab with one button (rs/doorkick-dungeon-852x393). Fix in `munch/rd.css` landscape rules: put the action button under the board and give the hand the free column.
4. **Detail sheets do not fit their content (UI-BAR 6/9).** PC card sheet "Loot the Leftovers" is a tall empty parchment; on phone the sheet repeats the card already big on the table and its art is cut by the sheet frame (dk-pc 109-135, dk-wk 151). Fix in `munch/shell.js` sheet sizing: height = content; skip the sheet when the card is already shown at full size.
5. **"+1 Lv" float and icons still drift.** The float pops over the top-bar hint button (dk-wk 135); the strength icon is a single sword in some states and crossed swords in others; the table switches between painted tabletop and plain dark planks. PC top bar has 6 buttons with "Lessons" (UI-BAR 4). Fix: anchor the float to the hero badge (`munch/bf.js`), one strength glyph, move Lessons into Menu.

Improved since 10 Dec: hero now has its own face/name (Pip), chapter brief names all rivals, no "+0. 0 gold", fight bar buttons stay in place (no dead Kick taps seen), PC layout is clean and big.

## Wickdeep: top 5 defects
1. **Board goes fully black mid-turn on WebKit.** After picking cards, "Step 2 of 2: walk to the glowing exit" showed a black board with only the target ring (wd-wk 007); it came back a few taps later. A first-time player sees a broken game. Look at the board canvas redraw when the dock collapses (`wickdeep/src/ui11.js` phone layout / `ui1.js` camera).
2. **Phone landscape loses the board entirely** (852x393): only the hand shows, the hero chip sits on top of card 1, card names cut ("Lantern ...", "Molten ...", "yourse") (rs/wickdeep-852x393). Fix in `ui11.js`: in landscape put board left, hand right, or force a "turn your phone" hint.
3. **Title uses Doorkick's key art** (the door-kick scene with the trumpet knight) behind the Wickdeep logo, and shows a 4-hero roster (UI-BAR 7) (wd-title, wd-t2). The game has no own identity on its first screen. Fix in `wickdeep/src/ui3.js` title: own candle-cellar art, drop the roster.
4. **End screens are weak and contradictory.** Defeat = a small glitchy pixel sprite with "DEFEAT" over a black board, the only button is a small "Continue" bottom-right (wd-wk 043). PC Victory shows "VICTORY!" while a toast below still says "Goal met! You win when this round ends", and Continue is a tiny button in the corner (wd-pc 094). Fix in `ui3.js` results: one centred result panel with the reason and one big button.
5. **PC text and chrome still below the bar:** 103 text items under 16px at 1912 wide (card rows 13-14px), the INITIATIVE header still cut by the hero panel art, 6 top-bar buttons (Table, Monsters, Log, Rules, Menu, Lessons), pixel-font HP chip "10" on the hero token, "EXIT" letters clipped by the hex (rs/wickdeep-1912x936). Fix in `ui14.js` (PC desk) and `ui8.js` (card rows).

Improved since 10 Dec: no tooltip tap-through seen this round, board lit from first frame on PC, campaign map quote no longer cut. Still open: the rest prompt still answers itself ("Not needed yet: tap No"). The lesson can now be lost (exhaustion), so there is real pressure.

## Basileia: top 5 defects
1. **Translucent cards over the board.** Character/army/muster cards appear half-transparent on top of the map and over the very relic the hint says to tap ("Tap the relic to start this turn" under a ghosted "The Monks Watch" card, gw-wk-stuck 005; also "Imperial Counterstroke", table view panel). Fix in `gloamwar/src/tab2.js` card show: fully opaque card in a clear spot, or auto-dismiss before asking for the relic tap.
2. **Phone: empty dice tray band and cramped map.** A ~90 px empty maroon tray sits under the hint for most of the turn while the map above is cropped (gw-wk 077). Fix in `simple.js`/`tab2.js`: collapse the tray when it holds no dice.
3. **Lit regions bury the pieces.** Thick yellow outlines and fills of the walk/rest targets cover the relic, a rider and the pointer hand all in one spot (gw-wk 077). Fix in `mapview.js`: thinner outline, no fill under figures, pieces drawn above the highlight.
4. **Tapping the turn rail throws you into the rulebook.** Any tap on the phase strip opens Rulebook pages; my bots fell into it dozens of times and the PC run never got past turn 2 (gw-pc-rulebookloop). For a casual player it is the same trap. Fix in `book.js`: the strip opens a one-line phase tip, the rulebook only from Menu > Rules.
5. **Top tracks still unreadable and PC side text tiny.** Relic road / Corruption / Goal are hairline tick strips with no numbers at both sizes; on PC the instruction "Tap the relic to walk, or a city to rest" in the right column is ~12 px, and the map sits tilted with its right edge cut (gw-pc sheets). Also the "Envoy to the Basilissa" card uses a photographic old-master portrait that clashes with the flat vector art. Fix in `tab2.js` track render (show "3/8") and `table.js` PC column font >= 16px.

Improved since 10 Dec: the yellow box over Relic road is gone (now a gold marker), the PC board fills ~80% of the width instead of 25%, walk-vs-rest gives a real choice from turn 1, the empty-tray "Pick up a die" stall did not recur, resize behaves at every size (0 small-text or off-edge items, phone landscape shows the campaign map cleanly).

## Verdicts
- Doorkick: PLAYABLE ON PHONE yes (with the row-2 caveat); LOOKS LIKE A GAME yes; CHALLENGING moderate (rivals reach level 5 while a passive player sits at 1).
- Wickdeep: PLAYABLE ON PHONE yes in portrait, no in landscape; LOOKS LIKE A GAME partly (PC yes, phone dark and sparse); CHALLENGING yes (a lesson can be lost).
- Basileia: PLAYABLE ON PHONE yes; LOOKS LIKE A GAME yes; CHALLENGING not proven (chapter end not reached by hand).
- None of the three meets the deploy bar of every row >= 7.
