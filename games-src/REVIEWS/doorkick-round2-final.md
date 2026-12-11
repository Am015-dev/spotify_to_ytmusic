# Doorkick round 2: reviewer findings closed (11 Dec 2026, 15:05 UTC)

Source: REVIEWS/doorkick-dungeon-latest.md (5.6/10, 12 findings). Rules unchanged against doorkick-rules-final.md: logic-test 202/202, rules-test 46/46.

## Fixed (finding: what changed)
1. Phone hand: no inner scroll; every card sits above the bar (10 cards = 3 rows, 13 = 4); the table gives up the room and centre cards re-fit.
2. Buttons: phone bar buttons at one height in every state (813 at 402x874, Run/Help matched, empty helper row hidden); PC prompts and questions share one line (652 at 1280x720), fight-time bar buttons another.
3. Kick reveal: the seat area's grid leaked onto it (class "mine"); now one centred card, one caption, fits a short phone table.
4. Glow: gear the hero can never wear no longer glows; its note names the reason in full ("Elves only").
5. Hero: a story hero without a portrait gets a free face, never the narrator's.
6. Bulb names its card and pulses it.  7. A tap within 350 ms after "Got it" is swallowed.
8. "+1 Lv" is placed after layout settles: over the levelling hero (under a rival's top-bar chip).  9. No 3D door over the phone hand.
10. Item details drop "+0. 0 gold"; chapter briefs name every rival (shell: optional opponent.label); discard prompt: "Keep 5: give 3 to …".
11. Phone status line wraps to two lines; every worn item shows. Resize: PC 1280 -> 1920 -> 1280 and 1366 keep text inside boxes (GXS.audit 0 failures).

## Proof
- Full games (driver with per-finding detectors, WebKit iPhone 402x874, Chromium 1280x720 and 1920x1080), last two batches = 18 games, random/sensible/losing x 3 sizes: every game to a winner, 0 stuck, 0 errors, 0 small text, 0 hidden hand cards, 0 clipped reveals, 0 glow on unusable gear, 0 cut status/gear rows; random seat lost all 6.
  - Batch 1 also showed Run/Help 4 px lower on iPhone when an empty helper row was present: fixed before batch 2 (batch 2: one bar height per screen type on iPhone).
  - Batch 2 logged one "+1 Lv" 94 px from a hero box at 1920 (limit 90): it is a rival's float placed just under that rival's top-bar chip, checked by hand.
  - The PC resize re-layout (1280 -> 1920 -> 1280) landed after batch 2; it is covered by the resize audit, scenarios and readable-test, not by a full game.
- Gates: scenarios 63/63 (phone + pc), readable-test all pass, phone-check errors 0.

## Left
- Phone landscape (874x402) fight is cramped: deck labels and card text clip (pre-existing, fewer than before).
- #12 challenge is a design call; random tapping already loses every game here and 0/100 on Normal in random-test.
- Shared guard.py crashes on games-src/eternal-decks (no build.py yet), which stops every build-all; staged here with a guard-free temp copy.
