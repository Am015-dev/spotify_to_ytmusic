# Basileia: the indicator diet (7 Dec 2026)

Owner (7 Dec): "Basileia is unplayable: the gamers do not understand and are distracted with indicators that do nothing."

## The rule
Every visible thing on the main screen is exactly one of:
- **(A) a piece you can touch that does something now**: a die to lift or drag, a playable card, a deck to draw from, a glowing region,
  the relic figure, the Watch box and its hunt dice, the battle dice and battle tokens, the gold **Done** button, the 4 icons, the
  sentence (tap = its rulebook page). Touchable pieces are raised: soft shadow + gold rim.
- **(B) board art**: the map, the figures, buildings, goal flags (part of the figure; tap = the goal card), the printed road and kiln,
  and the three tracks printed flat on the board's top border (no numbers; tap = the Table view window).

Everything else was deleted from the main screen. Numbers and status live in ONE read-only window (Table view icon).

## What changed (src/tab2.js, tab2.css, mapview.js, drag.js; engine untouched)
| Before | Now |
|---|---|
| Top bar: Menu, Rules, 3 counter plaques (1/11, 0/12, 2/2), Table view, Undo | Exactly 4 icons: Menu, Rules, Table view, Undo |
| Relic road / Corruption / goal as UI plaques with numbers | Printed flat on the board's top border: squares + a pawn, no numbers; tap = Table view; lit only when a move uses them (step onto the Furnace Road, take corruption) |
| 6-label phase strip + "Your turn" pill + caption line | ONE sentence at the bottom edge, 17 px (20 px PC), 4-10 words, names the phase in the player's words ("Roll your dice: tap the tray", "Put hunt dice in the Watch box", "Pick up the Envoy die to walk the relic", "Night Court is acting", "No dice left: tap Done"); tap = the rulebook page of that phase |
| Gold rings with region name plates on every change, red battle ring, red/blue rings round goal flags, edge arrows with names, result lines for 3 s | ONE soft gold pulse (2 x 1 s) on the region that just changed; nothing else |
| Small cards always shown + blue/purple deck tiles + the rival's last card | Cards appear only when one can be played now: real faces (art, title, effect); decks appear only when drawing is the move |
| Dice 44 px with captions; spent dice greyed; dice the chapter does not use dimmed | Dice 58 px (64 px PC), pictures only; spent / unused dice leave the tray; a die that cannot act opens its inspect card |
| Round dish + hourglass cup | ONE big gold **Done** button, only when finishing is legal (end a march/muster, set a lifted die aside, pass with no dice, end the Watch); rolling = tap the tray |
| Watch box: a tag hanging under the road plaque with counters | In the Watch phase the tray holds big hunt dice and the Watch box (drag dice in); otherwise it is off the table (count in Table view) |
| Rival turn: seat token, red disc, captions, rings | Only "Night Court is acting" and its pieces/dice moving (a dark die flies from the sentence to where it acts) |
| Undo greyed when unusable, idle dice shake | Undo opens a card ("Nothing to take back"); idle dice open their inspect card: no dead taps |

Table view window: chapter + goal text, goal have/need, turn of limit, whose turn and phase, victory points both sides, relic steps and
corruption, Watch box dice, the rival's cards and dice, your hand (tap a card to read it), every nation's distance from war, the
phase's rule, star goals, "Rules for this phase".

## Acceptance
RESULTS
