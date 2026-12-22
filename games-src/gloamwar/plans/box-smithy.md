# Spec: the switchboard for boxes, and the first box "smithy" (coverage.json x5)

Rules engine only, no page. Plain ES5 globals in one scope (load.js); match the style of engine.js. Never write names of published games or their places.

## Switchboard: new file src/x.js, loaded directly after cards.js
In load.js (both file lists), build.py (dict SRC) and src/body.html (script tag after cards.js).
- `XBOX = { smithy: { n: 'The fallen smithy', year: 2021 } }`; more boxes come later. `XCARDS = []`.
- `XK(box, rep, no, deck, type, n, cb, art, pre, eff, text, tab)` builds a card object exactly like `K()` in cards.js, id `'x' + box + '-' + deck.toLowerCase() + no`, plus `x: box`, `rep: id of the base card it replaces, or null`.
  It goes into XCARDS and `CARD[id]`, never into CARDS (CARDS stays the 96 base cards).
- `newGame(o)`: `o.x = {smithy: 1, towns: 1}` sets `G.x` only when a key is truthy. Without `o.x` the JSON of G is byte-identical to today's for the same seed, at the start and after 60 computer moves.
- `deckIds(G, k)`: base ids of deck k, minus those replaced by a card of an active box, plus the cards of active boxes. newGame shuffles this list (same order as today without boxes).
  The card count in checkInvariants compares with the sum of deckIds over the four decks, not with 96.
- `useMap(G)`: called at the top of newGame, validMoves, performMove, sideToAct, checkInvariants, vpOf. Changes the entries of the global REG (nat, set) for the active boxes and puts the originals back for a game without them.
  Nearly free when nothing changes: compare a key string first.
- `setupOf(G)`, `reinfOf(G)` replace the direct reads of SETUP and REINF in newGame and checkInvariants. Figures of a nation never change in number: reserve = base total minus what stands on the board.

## Box smithy
- Map: hammerdeep `pt`, `strong` (a stronghold of the Night Throne: 2 points for the Empire when it takes it, never points for the Court). brightwater nat null, `fort`. ironreach `city` (df). With `G.x.towns` also westdelve `city` and steppegate `city`.
- Set-up: hammerdeep {pt:[2,0,0]}; brightwater empty; ferrystone {hl:[2,0,1]}; westdelve {df:[2,0,0]}; ironreach {df:[2,0,1]}; the rest as SETUP. `G.pol.df.a` true from the start.
- Cards, same battle half (cb), type and picture (art) as the card they replace; `{region}` in a text becomes its name as in K:
  - dc17 -> "News from Home": sepx extra 1; then, with sylwen or brokk in ferrystone, ironreach or oakthrone: hl wakes and 1 step, df 1 step, gr 1 step.
  - ds04 -> "The Book under the Mountain": charmove; then with any companion in ironreach or westdelve: df at war at once, then raise 1 df unit of either kind ('u') in the region of that companion (both: the player chooses).
  - ds19 -> "Men of the Ruins": raise 1 hl unit ('u') and 1 hl leader in ONE region adjacent to brightwater, or in brightwater itself when an Empire army stands there; then draw 1 from DS. The region need not belong to hl;
    it holds no Court army and is no settlement held by the Court.
  - ds22 -> "Smiths of Chalkeia": the same with df.
  - gs20 -> "The Pits Fill Again": 3 pt regulars in gallowmere and 3 in either cragmaw or hammerdeep (the player chooses one of the two).
  - gs22 -> "Out of the Fells": the player chooses: either all of today's gs22, or 1 pt regular in each of rookwold, ashhollow and cinderwold and 1 pt elite in one of these three.
- The gift of brokk (GIFT in effects.js, heroActs) works in ironreach and westdelve instead of a df stronghold; westdelve is a town and still counts.
- Every place that hard-codes hammerdeep as an Empire stronghold (effects.js, ai.js, engine.js) must work when it belongs to pt.

## Tests: x-smithy-test.js, style of heroes-test.js
One line for every point above: map and points, set-up per region, totals per nation, each of the six cards played once with its result, gift of brokk, option towns, REG restored after a new base game,
deckIds has 24 per deck, six computer games (AI.move for both sides, seeds 1-6, at most 4000 moves) with checkInvariants empty after every move, base games unchanged.
