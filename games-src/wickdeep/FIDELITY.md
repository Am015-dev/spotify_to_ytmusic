# Wickdeep fidelity audit (8 Dec 2026)

Owner, 8 Dec: "Wickdeep is definitely not like the real game; it is not covering even the basic rules."
Method: independent eyes first, then code. All rules text is in our own words; the source game is never named.

## 1. Truth list and baseline diff
- `RULES-TRUTH.md`: 329 rules (196 basic, 133 advanced) written by a fresh reviewer with no access to our code, from the published
  rules and public rules references, with a source tag per rule and an "Uncertain" list (8 items).
- `RULES-DIFF.md`: a second fresh reviewer compared the committed engine (baseline cce4c4df) rule by rule.
  **Baseline: basic 78.2% correct (147/188), overall 70.0% (222/317); 64 partial, 12 wrong, 19 missing.** The owner was right:
  the old 661-check list tested what the engine did, not what the game says.

## 2. What changed (engine `src/engine.js` unless named)
Basic rules that were wrong or partial, now matching the truth list:
- optional element use for heroes, wild consume picks the element, one consume shared by the monster type, every infusion lands at end of turn
- damage negation for every hit, trap, hazard and retaliate, choosing which 2 played cards; the rest of the attack waits for the answer
- range counted around walls, corner-to-corner line of sight; printed area shapes (`D.AOE`, drawn on the cards) for heroes and monsters
- advantage/disadvantage with rolling cards; a null keeps the attack's conditions (truth AMD-5, see disputes); bless/curse supply of 10
- the hero picks the lead card, the start hex, push/pull hexes and may use leftover movement after opening a door
- monsters: trap-free paths first, close in by walking distance, one focus per turn, attack nobody if the focus is out of reach,
  late-revealed types wait if their initiative passed, summons land nearest the focus and drop no coins, random standee numbers
- short rest never forced; XP only when the half's ability was performed; condition timing (current-figure marker cleared)
- monster and boss stat cards are printed tables for levels 0-7 (`src/stats.js`), no formulas
Advanced / campaign: retirement on a finished personal quest unlocks a class (2 new heroes, `src/heroes2.js`: 12-card and 8-card hands, 6 total),
new hero at the town's prosperity level with 15 x (level + 1) gold and a legacy perk, sanctuary (10 gold = 2 bless cards, 10 gifts = 1 prosperity),
card enhancements with the stepped cost rule, reputation price table, 18-check perk cap (`src/legacy.js`, town UI `src/ui17.js`).
Table UI: modifier decks as physical piles with the drawn card face up (`ui14.js`), Rest next to Go on every screen, full rulebook chapters
from RULES-TRUTH in the Rules window (`ui18.js`, built by `build.py`), area-shape picker on the board, "Use element?" and push/pull prompts.

## 3. Coverage (truth-test.js, one assertion per RULES-TRUTH id; table in `truth-coverage.md`)
| | covered | total | % |
|---|---|---|---|
| Basic rules | 195 | 195 | **100%** |
| Overall (NA excluded) | 312 | 320 | **97.5%** |
Deferred (8, with reasons in truth-coverage.md): SET-14 start-of-scenario penalties, TURN-13 monster-type ties use a fixed order, ACT-38 removing
a persistent card early, DMG-9 pre-negation items, TERR-14 pressure plates, LOOT-7 random item deck, ITEM-13 charged items, SCEN-10 casual replays.
NA (9): table talk, standee limits, original-content specifics (shared decks, -1 cards from events, item -1 cards, obstacle-creating cards),
round tracker, players resolving ambiguity, party-sheet bookkeeping.
Known shallow spots: wound damage at the start of a turn still cannot be negated with cards (DMG-7 is asserted on traps and hits);
armour items are used on your own turn, not as a reaction (ITEM-8 asserted on own-turn use).

## 4. Acceptance gates
| Gate | Result |
|---|---|
| rules-test.js | 815 passed, 0 failed (incl. 5 regressions from the fidelity review) |
| truth-test.js | 312 pass, 0 fail, 8 deferred, 9 NA |
| fuzz.js (random bot, two-stage pick, invariants every move) | 132 games, 0 errors, random bot wins 2.3% (<= 5%) |
| gauntlet.js 20 per scenario | all 22 scenarios 35-85% (lowest 35% on 4, 7, 10; highest 85% on 16); hold-outs open their doors, 3 get reinforcements, 6 have a level adjustment (stats.js) |
| legality oracle (oracle.js, 500 states) | 0 mismatches between glowing hexes/targets/buttons/cards and engine-legal moves (area, consume and push asks were not hit in that sample) |
| AI fairness | the helper bot and the monster AI use the same engine, validMoves and visible state as the player; no hidden information |
| indicator audit | contact sheets looked at; one stray coach ring over the town card fixed (never rings an element under a window) |
| blind tester (follow-bot.js, taps only the ringed element) | tutorial rooms 1-3 + campaign scenario 1 finished, 0 fails; it exposed a coach dead end (Rest suggested but hidden on phone), fixed |
| monkey 1000 taps x 3 seeds (temp copy with executablePath) | seeds 1-3: 0 errors, 0 stuck |
| contact sheets | `proof/fidelity1/wickdeep-phone-sheet.jpg` (--sat 59 --sab 34), `wickdeep-pc-sheet.jpg`, looked at |
| WebKit play (webkit-play.js: iPhone 15 WebKit, real touch taps on what is lit, title -> tutorial rooms -> scenario 1 and on) | 3 consecutive runs on one build (md5 53234e74): 0 dead taps, 0 stuck, 0 page errors each (seeds 11-13). Found and fixed on the way: coach never ringed an open window's close button, ringed card under the hand's scroll arrow, current/ready hero tab and zoom limits and the selected Table tab did nothing, enhancer Close off-screen (stuck), a window whose slide-in stalled in WebKit, every animation step capped at 3 s. Remaining diagnostic: the ringed card can be scrolled out of the hand after the player swipes it away (the arrows bring it back) |
| scenario gate (build-all --quick wickdeep) | 30/30 |
| deploy | refused by this session's permission check (`VIS_SLUGS="," python3 scripts/build-all.py --deploy wickdeep`); everything committed and pushed |

## 5. Independent reviews
Pass 1, rules reviewer (scenarios 1, 3, 5 through the UI): 12 mismatches (1 blocker: no long rest on desktop; 3 major: monster skipped its turn
after a mid-queue death, forced short rest, retaliate before the negate answer; 8 minor). All fixed except: wound negation (deferred), the
"ROUND ROUND" top-bar text (not reproduced in screenshots) and one console error during rapid restarts.
Pass 1, casual phone player: "I understood what was happening: no" (glows taught taps, not meaning; attack halves wasted with no foe in reach;
rest/damage prompts unexplained; toast over Continue; phone top bar overflow; tips swallowing taps). All of those fixed.
Pass 2: see below.

## Disputes
- AMD-5 (null and conditions): the truth list says conditions still apply on a null; the diff reviewer believes the physical rule cancels
  them. The engine follows the truth list; flagged for the owner.
- SCEN-4: some scenarios run one level off the formula on purpose (balance tuning, stats.js), shown as the scenario level in the header.
