# Eternal Decks: rules check (engine audited line by line against RULES-SPEC.md, 11 Dec 2026)

Status after the fixes in this commit. "Was" = what the audit found before (why the owner saw "no real rules": on a fresh profile
relics, potions, elites, chests, rest upgrades, the shop and events were locked behind levels 1-4, and the first runs were one act).
Proof: `node rules-spec-test.js` (661 checks, one block per id) + `node rules-test.js` (957) + `playrun.js` (the table shows the engine every fight step).

| id | Rule | Status | Was | Engine (src/engine.js) | Proof |
|---|---|---|---|---|---|
| A1 | Run = 3 acts, ends at 0 HP or after the act 3 boss | ok | wrong: first runs were 1 act (actsOpen) | newRun `acts: 3`, afterNode | spec A1: fresh runs reach act 3 and can be won |
| A2 | Climb along linked rooms only | ok | ok | choices, goNode | spec A2 |
| A3 | Fight/Elite/Rest/Shop/Event/Chest/Boss from run 1; elites from floor 5 | ok | wrong: only fights and rests until level 1-4 | genMap (feats all on at level 0) | spec A3 over 30 fresh maps |
| A4 | HP carries between fights | ok | ok | R.hp | spec A4 |
| A5 | Normal fight: gold + 1 of 3 cards (or skip) | ok | ok | winCombat, takeGold, pickCard | spec A5 |
| A6 | Elite: + relic | ok | wrong: no elites/relics before level 1 | winCombat kind e | spec A6 |
| A7 | Boss: 1 of 3 boss relics, next act | ok | ok | winCombat boss, takeBossRelic, afterNode | spec A7 |
| A8 | Chest: relic + gold | ok | wrong: no chests before level 1 | goNode treasure | spec A8 |
| A9 | Rest: heal 30% or upgrade a card | ok | wrong: no upgrades before level 2 | restHeal, rest | spec A9 |
| A10 | Shop: cards, relics, potions, one removal, removal price rises | ok | wrong: no shop before level 3 | openShop, buy | spec A10 |
| A11 | Event results are what the option prints | ok | wrong: no events before level 4 | eventOpt, runRunOps | spec A11 (every gold option) |
| A12 | Relics; each hero starts with one | ok | wrong: no starting relic before level 1 | newRun gainRelic, relicHook | spec A12 |
| A13 | Potions: 3 slots, drink/throw, discard | ok | wrong: no potions before level 1 | gainPotion, usePotion, dropPotion | spec A13 |
| B1 | 3 Energy each turn, unspent lost | ok | ok | playerTurn | spec B1 |
| B2 | Draw 5; hand max 10, extra stays in draw pile | ok | ok | drawN | spec B2 |
| B3 | Played -> discard; hand discarded at turn end | ok | ok | playCard, endTurn | spec B3 |
| B4 | Empty draw pile: shuffle discard in | ok | ok | drawN | spec B4 |
| B5 | Cost <= Energy; Unplayable never | ok | ok | canPlay | spec B5 |
| B6 | Attacks hit Block first, then HP | ok | ok | hitEnemy | spec B6 |
| B7 | Block expires at its owner's turn start | ok | ok | playerTurn, endTurn | spec B7 |
| B8 | Intent shown = what the foe does (with Might, Dazed, your Exposed) | ok | wrong: with your Exposed the shown hit was 50% higher than the real one | intent, endTurn | spec B8: every attack move of every foe x 6 status mixes |
| B9 | End turn: foes act in order, then your turn | ok | ok | endTurn | spec B9 |
| B10 | Powers stay all fight, not discarded | ok | ok | playCard | spec B10 |
| B11 | Exhaust: gone for the fight, back next fight | ok | ok | playCard, startCombat | spec B11 |
| B12 | Win at all foes 0; lose at your 0 | ok | ok | onKill, loseRun | spec B12 |
| C1 | Exposed: +50%; on you it lasts through the foes' next attack | ok | wrong: your Exposed faded before the foes hit, so Exposed 1 from a foe never did anything | endTurn (expPre), tickDown | spec C1 |
| C2 | Dazed: -25% attack, fades at its owner's turn end | ok | ok | atkDmg, tickDown | spec C2 |
| C3 | Frail: -25% Block | ok | ok | gainBlock | spec C3 |
| C4 | Venom: start of turn, ignores Block, -1 | ok | ok | playerTurn, endTurn | spec C4 |
| C5 | Burn: end of turn, loses a third | ok | ok | endTurn | spec C5 |
| C6 | Might +1 per hit | ok | ok | atkDmg | spec C6 |
| C7 | Other statuses do what their text says | ok | wrong: Shell text said "no more than this per hit" (stack 1) but the engine caps at 12; Envenom text said "1 Venom" | data STATUS texts fixed | spec C7 |
| C8 | Statuses end with the fight | ok | ok | startCombat new state | spec C8 |
| D1 | How to play text (3 Energy, draw 5, intents) | ok | ok | = B1 B2 B8 B9 | spec D1 |
| D2 | Innate, Retain, Ethereal, Unplayable | ok | ok | startCombat, endTurn | spec D2 |
| D3 | Status cards and curses do what they say | ok | wrong: Doubt's Dazed was applied and ticked off in the same turn end | endTurn (doubts after tickDown) | spec D3 |
| D4 | Choose a card from hand, then the card resolves | ok | ok | runOps pend, choose | spec D4 |
| D5 | Card text = the ops the engine runs | ok | ok | cardLines from ops | spec D5, rules-test op list |
| D6 | Relic and potion text = effect | ok | ok | relicHook, usePotion | spec D6, rules-test relic/potion tests |
| D7 | Eternal card kept for later runs | ok | ok | finishRun vault | spec D7 |
| D8 | Levels unlock heroes and Eternal slots only | ok | wrong: levels locked core rules | data UNLOCKS | spec D8 |
| D9 | Ascension levels, one rule each | ok | ok | ASC | spec D9, rules-test |
| E1 | Energy gem shows Energy | ok | ok | ui combat #energy | playrun table check (every idle fight step) |
| E2 | Piles are card stacks with counts | ok | wrong: plain text buttons | ui piles + style .pile stacks | playrun table check |
| E3 | Intent token with numbers over each foe | ok | ok | foeHTML .intent | playrun table check |
| E4 | Block is a shield token with its number | ok | wrong: an unlabelled blue dot | .blk shield token | playrun table check |
| E5 | Statuses are tokens with a glyph and number | ok | wrong: identical dots; with 2+ foes only "2", "3" | stIcon glyphs, statuses tap to explain | playrun table check |
| E6 | HP bar per fighter, hits fly off | ok | ok | bars, floats | playrun table check |

Wrong or missing now: 0.
