# TABLETOP-SPEC.md: the simulated-board-game standard (owner, 7 Dec 2026)
> **PLAYBOOK-MISTAKES.md (22 Dec) wins where this file differs: sizes, text, pacing, tutorials, worker count, looking at pictures.**

Owner (verbatim): "Both games still need full redesign. They are not games for PC or phone, a lot of distractions. They should look like the
simulated board game without distractions. This is the power of the [digital board game]."

## The idea
A digital board game is powerful because THE TABLE IS THE INTERFACE: a real-looking board, real-looking pieces, cards in your hand, dice you roll.
No dashboard. No coach bubbles, toasts, banners, stat chips, progress pips, advisor chips, tab rails, log panes on the main screen.
The rules engine already enforces the rules, so the screen only has to show the table and let you touch it.

## Hard rules for the main screen (phone and PC)
1. ONE surface: the board/table fills the screen edge to edge (phone: portrait table, PC: widescreen table). Pieces and cards are painted objects ON it.
2. Chrome budget: a single slim top strip with at most 4 icons (Menu, Rules, Zoom/Table view, Undo) and NOTHING else on it. No numbers there.
3. Information lives ON the table, as the physical thing it is on a real board: scores on a score track around the board edge, money/resources as stacks
   of tokens at your seat, turn = a glowing seat/first-player token, round = a marker on a round track. Not as HUD numbers.
4. Your hand = a fan of real cards at the bottom edge (tap to lift and read, tap again or drag onto the board to play). Opponents' hands = card backs.
5. Zero overlays during play: no bubbles, toasts, banners, floaters-with-text, pop-up "Continue" buttons (a small "Tap to go on" at the table edge is right). Feedback is physical: pieces move, dice roll,
   tokens slide to the track, a flash on the changed thing. At most ONE quiet line of text (max 8 words) at the table edge, only when a choice is required.
6. Legal moves: pieces you can move/play are subtly raised and lit; legal targets show as soft glows on the board. Nothing else lights. Illegal taps do nothing (soft shake).
7. Inspect by touching: tap/long-press any piece, card, tile or token to lift it large with its text (a card zoom, closes by tapping outside). That replaces tooltips, glossaries and info panels.
8. Dice and random draws happen on the table: a dice tray area, real dice tumble (up to 1 s) and settle, and STAY until you pick them up or play them. Deck = a physical deck you tap; draws fly to the hand.
9. Opponents' turns are visible as physical moves (pieces glide, cards flip face-up), one move at a time each waiting for a tap anywhere, said in one line; a small seat marker shows who acts. A 'Speed' toggle in Menu.
10. Teaching is a ghost hand + a soft pulse on the ONE thing to touch, a rulebook window (Menu), and scripted starter setups. No lesson popups over the table.
11. Everything secondary (settings, rulebook, log, scores table, undo history, journey map, stats) is a closable window (X >= 44 px, tap outside) reached from Menu. Never on the table.
12. Sound: real tabletop sounds (dice rattle, card slide, token clack, wood knock), synthesized, mute in Menu.
13. Text on the table >= 14 px phone / 16 px PC, only on cards/tiles (real printed text), never floating.
14. Art: placeholder is fine (owner wires Google Flow images into the named slots later); the LAYOUT must be right with any image.

## Test it (acceptance)
- Count visible non-table UI elements on the main screen at every step: <= 4 icons + <= 1 text line (assert in a test for 10 states).
- Screenshot test: 'No overlay' = no element with position fixed/absolute over the board except the card zoom and windows (assert).
- Blind tester (taps only the lit thing) completes the first game turn cycle.
- A 5-minute casual-gamer review (persona, real taps) must say: 'it feels like playing the real board game' and list 0 distractions.
