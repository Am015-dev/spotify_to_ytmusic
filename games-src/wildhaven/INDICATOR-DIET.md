# Wildhaven indicator diet (7 Dec 2026, on the tabletop build)

Owner on the live build: "does not play as a phone or PC game, a lot of distractions, a lot of confusion on steps, distraction on
indicators that do not work, inconsistent rules and unfair gameplay". Rule applied: every visible thing on the main screen is either
(A) a piece you can touch that does something now, or (B) printed board art (your zoo board with its map, enclosures and animals,
the printed appeal / conservation tracks, the printed action-card slots). Everything else left the table.

## The table now
- **Top strip = 4 icons**: Menu, Rules, Table view, Undo (tap = take back your last step when the game allows it; hold = replay the last move).
- **Your zoo board** (board art) with the printed appeal track on top and conservation track below. Tap a track = Table view.
  Tap an enclosure = its animal card. Lit spaces are raised with a gold rim; everything else lies flat.
- **The pieces for this step only**: the five action cards (pick step), building tiles, lit hand / display cards, the deck while drawing
  is the move, X-tokens only while you can spend them, choice tokens.
- **ONE sentence** where the turn mat was (17 px phone / 20 px PC, 4-10 words): on your turn it always names the step and what to do
  ("Your turn: pick an action card to play"); a refused tap answers there with the reason ("No money or space to build now");
  during the rival's turn it says what the rival just did. Tap it = the Rules book opens at that step's page.
- **ONE soft gold pulse** (2 s) per move, on the most important change (new building > new animal > played card > ...).

## Deleted from the table
Turn mat (4 printed steps, sliding marker, seat marker "Your turn / Juniper's turn"), the caption's advisor ("Pick Build: your animal
needs a pen"), the "Your zoo" plate, the coin stack, the reputation shield, helper meeples, the empty X-token dish, the scenario card at
the table edge, the rival's small board (PC left column), the market (display, deck, break track) when you cannot take from it,
the "Hand" label, filler words in the line ("... on the table"), recap lines on your own turn, gold rings on every changed piece.

## Where the information went
- **Table view** (top strip, or tap a track): whose turn, round, closing-time track, your goal + progress (journey), money, appeal,
  conservation, reputation, X-tokens, helpers, all tracks, your hand (tap = card zoom), each rival's zoo map and numbers, the display,
  the last 8 moves.
- **Inspect**: tap any card or enclosure = the big card.
- **Break card** / **result card**: income and the full score breakdown (FAIRNESS.md f).

## Tests
| Test | What it proves | Result |
|---|---|---|
| `node tests/diet-audit.js` / `--pc` / `--size 375x667` | INDICATOR AUDIT on 12 sampled states (keep, turn, action picked, build pick, build place, animals, cards, association, sponsors, rival move, bonus choice, game over): every visible element is touchable or board art; top strip = 4 icons; no text outside touchables; the sentence is ONE sentence of 4-10 words, >= 16 px; <= 8 lit pieces. FUZZER: every touchable tapped for real from the same saved state must change something visible (DOM, a window, the sentence, a shake). | SEE_AUDIT |
| `node tests/oracle.js` / `--pc` | UI moves == engine moves, 500 random states | SEE_ORACLE |
| `node tests/rules-text.js` | 27 rule statements in the Rules book / lessons == engine | PASS |
| `node tests/fair-test.js` | AI information hiding, levels, head starts, smaller tables | PASS |
| `?scn=` scenarios (build-all) | 29 phone scenarios incl. the rewritten board / coins / mat / starter / view checks | 29/29 |

## Proof sheets
`proof/diet1/`: phone with iPhone insets (59/34), 375x667, PC 1366x768.
