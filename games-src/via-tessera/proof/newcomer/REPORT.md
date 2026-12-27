# Via Tessera: a newcomer's test (27 Dec, rival level Easy)

Played by a script that makes real taps: lessons by following the finger, normal games by legal, mostly random moves; I read its line log and pictures. No code changed.
- Lessons 1 to 8: phone and laptop, all solved with 3 stars. Normal game, 2 players, the 5 extras that are on by default, to the end: phone (31:232), laptop (34:201).
- No console errors. Costs of market decks I and II and the text of the 27 forum tiles equal `content/*.json`. Other maps, team play and Nemo: not played.

## Faults, worst first
1. **"Produce" promises goods I do not get** (normal with fish market, storehouse full, phone and laptop; `1-produce-promise.jpg`). "Produce in Montara? You +3 fish, Rival +1", then only "Rival +1 tool": my turn was wasted. Also "+3 fish, +1 good" gave 3 fish, and Emmora "+3 fish" gave nothing. Expected: the number that fits, and "storehouse full". Cause: `ui2.js` line 92 does not look at the free space.
2. **After the last lesson there is nowhere to go** (lesson 8 > All lessons > ×, phone and laptop; `2-after-last-lesson.jpg`). A finished board, an empty line, grey cards. Only Menu > New game leads out. Expected: a big "Play a real game".
3. **The Envoy can be played when there is nothing to copy** (laptop, my first turn, and again later). Only after playing it: "Nothing to copy: tap Done". Expected: a warning before, on the card or on "Play Envoy".
4. **"Rival paies 1 fish"** (every stall the rival uses). Expected "pays". Cause: `ui2.js` line 153 turns every y into "ies".
5. **The rival's fish sums do not add up** (laptop): "Rival paies 1 fish at the bricks stall: +1 brick, −2 fish". Probably two stalls in one line.
6. **The result does not say why the game ended** (both games). Expected: "Rival built the 15th house" or "The market is empty". On the laptop I saw no "last turn" notice after the rival's last house; on the phone the empty market did announce it.
7. **Fish market: the way round is not shown.** Stalls stand in two columns with "skip 8: 8 coins" beside "skip 6"; nothing shows the direction or that the small red house is me.
8. **A second tap on a region cancels it** (Governor). I expected it to confirm; the line goes back to "Tap a glowing region" without a word.
9. **Texts that do not fit the fish market:** Harbour Clerk "sell 1 bonus good", Tax Farmer "the coins of that marker", Quartermaster "the bonus good of a region". With fish there are no markers.
10. **All 5 extras are on in the first real game**, and the lessons teach none of them. Expected: base game first.
11. The title says "with 5 extras", the box page "Base box + 4 expansions". The level went from Normal to Easy after the lessons without a word.
12. Small words: "Costs 1 tools"; "at the roof prices" is never explained.
