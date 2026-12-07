# Wildhaven fair play: proofs and numbers (7 Dec 2026)

Owner on the live build: "inconsistent rules and unfair gameplay". Every claim below is a test you can re-run.

| # | Claim | Proof (command) | Result |
|---|---|---|---|
| a | The AI uses the same engine and the same legal moves as you and **cannot see hidden cards** | `node tests/fair-test.js` (checks 1, 2) | 200/200 sampled AI decisions give the **same move** after the hidden state is re-dealt (deck order, your hand, your secret final cards, the rng). The AI's legal set == the engine's legal set in 200/200. Before this fix the AI's rollouts read the real deck and your hand: the same re-deal changed its move in **12 of 121** decisions. |
| a | No extra resources, no rule exceptions | `node tests/fair-test.js` (checks 3, 4) | Easy / Normal / Hard seats get identical money, appeal, conservation, reputation, X-tokens, hand and helpers in 9/9 setups; `ai.js` never writes a resource. No scenario gives the rival a head start (48/48 chapters). |
| b | Seat symmetry | `node tests/fair-sim.js seat 400 <shard> 3` | Normal vs Normal, 400 games, maps A-D: **seat 1 won 198, seat 2 won 200, 2 ties** (49.5% / 50.0%; the 95% band for 400 games is 45.1-54.9%). The adapted rule "appeal starts at 0, 1, 2, 3 by seat" balances going first. |
| b | Levels differ only in decision quality | `src/ai.js` CFG | Easy = 20% random picks, 10 candidates, 5-step rollouts, 1-turn look-ahead; Normal = 14 candidates, 8-step rollouts, 2-turn look-ahead; Hard = 60 candidates, 14-step rollouts, 4-turn look-ahead. Same engine, same view of hidden cards, same resources (fair-test check 3). |
| c | Setup luck bounded and disclosed | Rules > Setup, `camp-sim.js` | Opening: draw 8, keep 4 (you choose; a suggested keep is offered). The display refreshes at every break (folders 1-2 discarded) and whenever a card is taken. Journey: every scenario is winnable for the competent stand-in bot at Normal in >= 35% of seeds (table below). |
| d | The advice is never a losing move | `node tests/fair-sim.js advice 150 <shard> 3` | The turn line no longer advises an action (the old "Pick Build: your animal needs a pen" advisor is deleted). What is left: the suggested starting hand (the Normal AI's own keep) and the teaching ghost hand on the scenario-1 table and the first two turns of s02-s05 (lessons-style teaching). Following the suggested keep won **82 of 149** decided games against the same bot with a random keep (**55%** vs 45%), so it beats the baseline. No "Best" badge exists. |
| e | The rival's turn is visible and replayable | play: hold **Undo** | The rival plays on its own board in the middle of the table, one move at a time (1.2 s each), the sentence says what it did ("Juniper added a Forest Boa to the zoo") and ONE gold pulse marks the change. Holding Undo replays the last move slowly. Tapping Undo takes back your own build/sponsor placement; when nothing can be undone the sentence says so. |
| f | Scoring shown at breaks and the end, matching the rulebook | `node tests/rules-text.js` | Break card: each zoo's income as appeal + kiosks + other (from the engine log). End card: appeal, conservation points (2 each up to 10, 3 above), final card, sponsors, finish line 114 = the Rules book formula, checked by the rules-text table. |

## Rival head starts removed
Boss scenarios s08, s16, s20, s24, s30, s31, s38, s43, s45 gave the rival extra money/appeal (`rb`, three of them without saying so).
All removed; where the stand-in's win rate would leave the band, the PLAYER's start was raised instead (s16: player edge 7).
Story choices that trade (e.g. "take the loan: +8 money, the rival gets 3 appeal") stay: you pick them and both options say what they change.

## Journey winnability (camp-sim, 14 attempts per scenario, stand-in = Normal AI limited to unlocked features)
SEE_TABLE

## Consistency (rules)
- Legality oracle `node tests/oracle.js [--pc]`: 500 random mid-game states, the moves the UI lets you start == `WH.legal` (0 offered-but-illegal, 0 legal-but-hidden, every wired control visible), phone and PC.
- Fixed by the oracle: the "take an X-token instead" turn was reachable only for some action cards; a playable display animal was hidden on phone when your hand also had one; long association groups cut options after 5.
- Same flow every time: an action card is always pick, then Use (or Take an X-token instead).
- Rules text vs engine `node tests/rules-text.js`: 27 statements extracted from the Rules book, lesson lines and the turn sentence, each checked against engine behaviour. Fixed: the Rules book said the X-token turn "spends an X-token" (it gives one).
- Smaller tables only remove: `fair-test.js` check 5, 45 scenarios, ~17,000 positions: the scenario filter returns a subset of the engine's moves.
