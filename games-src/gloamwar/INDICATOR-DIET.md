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
| Gate | Result |
|---|---|
| **Indicator audit** `tools/diet-audit.js` (12 states x phone 402x874 + PC 1366x768; every painting element classified; every touchable object really tapped on a fresh page) | **24/24 PASS**: 0 elements that are neither touchable nor board art; every touchable responds; top strip exactly 4 icons; non-board text = 1 sentence; table-edge touchables <= 8 (max 8, Watch phase) |
| Sentence = engine phase (`tools/onegame-test.js` 1-3, full turns both sides) | Empire 111 renders, Court 104 renders: 0 mismatches; 4-10 words always; at most one pulse, on what changed (0 missed) |
| Engine untouched | rules-test 110/110, cards-test 96/96 + 96/96, camp-test 60 chapters OK, book-test 65/65 (RULES-AUDIT rows), names-test OK |
| Gauntlet 20 games | Empire 8 / Court 12 = 40% (band 35-85%), 0 errors |
| Blind tester (taps the one lit thing) | c01 won turn 3, c02 finished turn 4 (lost), c05 won turn 6; 0 stuck, 0 budget/overlay breaches, 0 errors. It found two bugs, fixed: the relic target panned off the board in c01 (the camera now glides to the lit target), and an empty roll tray |
| Monkey 1000 taps x 3 seeds | 0 errors, 0 stuck (each seed) |
| Scenarios (Playwright, phone) | 22/22 scenario specs PASS (gw-table, gw-rival, gw-gloam rewritten: one sentence per phase, no indicators, rival turn = "Night Court is acting"); 3 visual snapshot specs need the baselines pulled at deploy |
| Contact sheets `proof/diet1` (phone 402x874 with insets 59/34, 375x667, PC) | looked at; PC 0 flags after 16 px card text; phone 1 flag (12 px card text, at the minimum) |
| Deploy | build-all.py --deploy was refused by a permission check in this session: everything is committed and pushed, not yet live |

Audit table (final build):
```
pc    gw-army     elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
pc    gw-battle   elements A  9 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 1 PASS
pc    gw-card     elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
pc    gw-company  elements A  8 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 0 PASS
pc    gw-die      elements A 14 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 6 PASS
pc    gw-event    elements A 13 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 5 PASS
pc    gw-gloam    elements A 16 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 8 PASS
pc    gw-rival    elements A  8 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 0 PASS
pc    gw-scen     elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
pc    gw-small    elements A 10 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 2 PASS
pc    gw-table    elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
pc    gw-watch    elements A  9 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 1 PASS
phone gw-army     elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
phone gw-battle   elements A  9 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 1 PASS
phone gw-card     elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
phone gw-company  elements A  8 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 0 PASS
phone gw-die      elements A 14 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 6 PASS
phone gw-event    elements A 13 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 5 PASS
phone gw-gloam    elements A 16 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 8 PASS
phone gw-rival    elements A  8 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 0 PASS
phone gw-scen     elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
phone gw-small    elements A 10 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 2 PASS
phone gw-table    elements A 12 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 4 PASS
phone gw-watch    elements A  9 (all respond: yes) C 0 | icons 4 | text 1 | table-edge touchables 1 PASS
diet-audit: 24/24 PASS (0 elements that are neither touchable nor board art)
```

## Casual reviews
Two fresh casual-gamer reviews (Opus, persona: 30-year-old phone gamer, no board games; real taps at real speed with ?fx=1; no explanation; ~15 min).

| Review | Understood | Nothing distracted | Another round | FUN / CLARITY / TABLETOP / PACING / PHONE |
|---|---|---|---|---|
| CASUAL-REVIEW-11 | no | no | yes | 6 / 4 / 7 / 6 / 6 |
| CASUAL-REVIEW-12 | no | no | yes | 6 / 3 / 7 / 6 / 6 |

**PASS (all 'yes' from the last reviewer) is NOT met.**

Fixed after review 11 (shipped before review 12): a lost chapter says why on the result card; battle rounds say who won and the
losses, on both sides' turns; the camera never parks off the map; printed names on the border tracks (Relic road, Corruption, Goal);
a warning before marching out of a must-hold town; the sentence's tap area is its own words only.

Fixed after review 12: "they lost no" now reads "they lost none"; stale "dish" wording in the die card; a card you must discard or
play is always shown; the Watch-found choice says what to tap ("Found! Tap the Corruption track to take it"); the Watch result waits
for your tap instead of closing itself.

Still open (what reviewers still did not understand), for the next pass:
1. The rival acts after each of your dice (the real alternating rule): reviewers read it as "my turn ended".
2. Map marks a newcomer cannot read: the "+N" troop badges, the "?" (relic hidden) badge, grey towns, the kiln ring path, the siege
   tower. They are figure art, but need an inspect card on a plain tap (today only a long-press shows one).
3. Cards live only in Table view until one is playable; both reviewers wanted their hand on the main screen.
4. The battle tray's crests, shields and swords are unreadable; which army is mine is unclear.
5. The camera still follows rival moves in the zoomed chapters 1-5.

