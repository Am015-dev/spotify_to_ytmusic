# Gloamwar stability round (1 Dec 2026): handoff

- Rules audit: `RULES-AUDIT.md`, 65 rows, all PASS; 9 rows were wrong or missing and are fixed:
  - Siege Ladders helped Dawn stormers too; cancel cards failed when the other card had a lower initiative; defenders could waste siege-only cards.
  - Gloamriders could share a region with Dawn pieces (two sides in one army object); armies entering now drive lone enemy leaders off.
  - Garrisons stayed inside the walls after the besieger left; a garrison killed by a card did not hand over the settlement.
  - Gloam Lamp now changes a die to any face but the Gaze (notes updated); the tile invariant never fired (operator precedence).
- Tests:
  - `node rules-test.js`: 110 checks, one or more per audit row.
  - `node cards-test.js`: every one of the 96 event halves played from a real game state and its effect asserted; all 96 combat halves asserted.
  - `node fuzz.js [games] [jobs]`: AI-vs-AI at easy/normal/hard for both sides plus every 10th game random-move. After EVERY move it checks: the move is legal, the invariants hold, save/load is exact, and undo + replay gives identical state. Last result in `proof/fuzz-last.json`: 2000 games, 883,681 moves, 0 failures (2 Dec). Win rates per pairing: Dawn 49-63%, Gloam 37-51%.
- AI 2x faster (memo of army-move scores per decision, precomputed second ring and settlement lists), same moves on the same seed.
- UI:
  - Phone map: overlapping tokens spread apart (`MV.spread`), and unrelated tokens fade while you pick. The other session's `MV.setTarget` dim and zoom are kept.
  - Cards window: real card faces in a grid.
  - PC windows (cards, nations, Company) size to their content.
  - PC menu: 17px tabs and rows, 680px wide.
- build-all knows `gloamwar` now; its sweep runs rules-test + cards-test.
- Weak / next: a few components are still text only (Lamps count, hunt-tile list) rather than token pictures. The 40-turn cap ends some random-move games without a winner (that is expected).
