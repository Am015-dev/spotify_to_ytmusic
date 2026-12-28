# Player review: Sands of Qamar + Wickdeep (first-time player, 1 Dec 2026)
Local build of games/ on :8779. Contact sheets: `<slug>/<slug>-{phone,pc}-sheet.jpg`; my hand-played run: `<slug>/hand-*`, `wickdeep/play-phone`; monkey: 300 taps each, 0 errors, 0 stuck.
Headless, so sound was not checked. Ranked by impact. Paths are relative to games-src/REVIEW/.

## Sands of Qamar: phone (402x874)
1. Picking who stays: the whole board turns grey and the tile being resolved is not marked. The "Ring colour = owner..." strip covers the meeple tray, so the next tap is hidden (`sands-of-qamar/hand-phone/04-tap-glow.png`). Fix: keep the active tile lit and pulsing, and hide the legend strip while the tray is open.
2. Journey stage 1 starts mid-game: You 129 stars and 29 coins against 58 for the rival, and the rival is already bidding (`hand-phone/01-_Start_the_journey.png`). A new player can't tell where those points came from. Fix: start the stage at 0, or show a "Story so far" card that explains the starting scores.
3. Information overload on the first screen: a 2-line stage banner, a hint bar, phase tabs and a toast ("Farid built a palace...") all sit on top of each other. The toast covers the Move/Take tabs (`hand-phone/03-Bazaar_4.png`). Fix: move toasts below the board, and turn the stage banner into a one-line chip that opens on tap.
4. The board is 30 tiles that look alike. The person icons and x2 badges are about 10 px, so tribes can't be read without zooming (`sands-of-qamar-phone/sq-board.png`). Fix: show a bigger tribe glyph per colour, and on the first turn coach-mark "hold a tile to read it".
5. The turn-order bid sheet takes about 25% of the screen on every turn, and its X never really goes away (`sq-board.png`). Fix: once a bid is made, collapse it to one row of chips.
6. The title is clipped: "SANDS OF QAMA" (`sands-of-qamar-phone/start.png`). Fix: fit the title text to the card width.
7. The help card "The goal: most points at the end wins" never says when the game ends or what scores (`sq-help.png`). Fix: add an end-trigger line plus a 3-row scoring summary.
8. Test gap: the "menu" scenario timed out (GXS.wait, see phone-flags.txt), and no scenario shows a win/lose screen. Fix: repair `?scn=menu` and add `?scn=end-win`/`end-lose`.

## Sands of Qamar: PC (1366x768)
1. The Djinns window shows 8 empty card frames with no art and no text (`sands-of-qamar-pc/sq-zoom.png`); on phone the art loads. Fix: drop lazy-load for those cards, or render the PC grid from the same component the phone uses.
2. The board text is small (top bar 14 px, market list about 12 px) while about 30% of the width is spent on goblet and scroll decoration (`sq-board.png`). Fix: widen the board and the right column, and scale the type to 16 px or more.
3. The action hint "Pick 2 turns: earlier costs more" is a tiny pill under the board, far from the bid chips on the left (`sq-uibar.png`). Fix: put it above the bid chips.
4. The menu/journey map is cramped: the act labels overlap the city art and the node labels are hard to read (`menu.png`). Fix: give the labels a background plate and space the nodes out.

## Wickdeep: phone (402x874)
1. The card rules are unreadable: ability lines ("makes Light", "Stuck", "+1 XP", "all next to you") are 11 px, while the art fills about 70% of each card (`wickdeep-phone/wd-board.png`). Fix: shrink the art band to about 40% and set the rules at 13 px or more.
2. Once two cards are picked, the art disappears and the cards become large empty beige halves. The board shrinks to about 25% of the screen, and the "EXIT" hex isn't highlighted (`wickdeep/play-phone/03-r0-go.png`). Fix: keep a small art strip on the cards, light the goal hex, and give the board more height.
3. Jargon is never taught: Stuck, Light, Hit back, Shield, lost/played piles. Fix: the first time each keyword appears, show a one-line tooltip, and add a glossary tab under Rules.
4. Tapping a picked card again silently unpicks it, so the coach text jumps back to "Step 1" (`play-phone/04-r1-card1.png`). Fix: show an "unpicked" toast, or require a tap on the slot to remove a card.
5. The title offers 3 overlapping ways in: Play, Learn to play and Lessons (`hand-phone/06-Play.png`). Fix: make "Start" the one first-run button; Lessons can live under Menu.
6. The campaign map has 210 clipped or offscreen flags: node labels are cut off, "Locked" labels sit on red overlays, and Act II is out of view (`wickdeep-phone/wd-camp.png`). Fix: stack the acts vertically with auto-scroll to the current node.
7. The hero strip truncates "10/10 HP · ..." (`wd-board.png`). Fix: show HP as a number and put the card count on a separate icon.
8. 5 story slides play before the menu (`hand-phone/00-04`). That's fine, but the art is the same on every slide. Fix: give each line its own vignette, or cut to 3 slides.

## Wickdeep: PC (1366x768)
1. 532 tiny-text flags. The hand cards are about 70 px wide in a bottom strip, the party panel text is 13-15 px, and the header is 15 px (`wickdeep-pc/wd-board.png`). Fix: build a larger hand fan (cards about 140 px), set the party panel at 16 px, and enlarge on hover.
2. The tutorial highlight ring on the town event sits between the two buttons, not on one of them (`wickdeep-pc/wd-town.png`). Fix: anchor the ring to the target element's rect after layout.
3. The Table window is mostly empty: long thin XP bars and tiny labels (`wd-table.png`). Fix: use a 2-column hero sheet with portrait, deck and items.
4. The board sits small inside a heavy frame, with a lot of dead wood-table space around it (`wd-board.png`). Fix: scale the board to the free height.
5. Good: the Victory screen with its choice and rewards is clear (`wd-result.png`). No defeat screen could be reached; check that one exists and reads the same way.

## Top 5: Sands of Qamar
1. Fix the empty Djinn art on PC: Sonnet.
2. Highlight the active tile and stop the legend covering the meeple tray: Sonnet.
3. Fix the first-screen clutter (toast placement, one-line stage chip, collapsing bid sheet): Opus.
4. Start journey stage 1 at 0, or add "Story so far", plus an end-trigger line in help: Sonnet.
5. Fit the title text, repair `?scn=menu`, add end-win/lose scenarios: Haiku.

## Top 5: Wickdeep
1. Card layout: smaller art band, 13 px+ rules on phone, bigger hand fan on PC: Opus.
2. Teach the keywords (first-use tooltips plus a glossary): Sonnet.
3. Keep the board readable while choosing actions (taller board, lit goal hex): Sonnet.
4. Campaign map: vertical acts, no clipping, auto-scroll: Sonnet.
5. Anchor the tutorial ring to its target, make one first-run Start button, fix HP truncation: Haiku.
