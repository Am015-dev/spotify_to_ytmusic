# Wickdeep: rules notes

Wickdeep is a cooperative tactical dungeon-crawl campaign for 1 to 4 heroes (the player controls all of them; default 2).
The rules follow the compact starter edition of the top-ranked co-op card-driven dungeon crawler, written here from the
builder's own knowledge of the genre's rules. Every hero, card, monster, item, map and story beat is our own design
(see COMPONENTS.md for how the structure maps). Engine: `src/engine.js`. Checked by `rules-test.js` and `truth-test.js` (one assertion per RULES-TRUTH rule).

## Setup
- Pick a scenario on the campaign map. Each hero brings exactly its hand size in ability cards.
- Scenario level = ceil(average hero level / 2), plus the difficulty setting (Easier -1, Harder +1). Solo play uses the
  2-hero monster set at +1 level.
- Level sets: monster stats, trap damage (2 + L), coin value (2,2,3,3,4,4,5,6 gold), win bonus XP (4 + 2L).
- The start room is revealed. Monsters are placed per party size (columns for 2, 3 and 4 heroes: none, normal or elite).
- Each hero gets 2 secret goals and keeps 1 (3 completed goals = 1 perk).

## Round
1. **Card choice.** Each hero picks 2 cards from hand, or declares a long rest. A hero who cannot play 2 cards and cannot
   rest (fewer than 2 played cards) is exhausted.
2. **Monster cards.** Each monster type on the board reveals the top card of its 8-card ability deck.
3. **Initiative.** Everyone acts from the lowest initiative. A hero uses the lower of its two cards (ties: the other card);
   a long rest is 99. On a tie a hero goes before a monster.
4. **Hero turn.** Play the top half of one card and the bottom half of the other, in either order. Any top may be played as
   Attack 2 and any bottom as Move 2 instead. Summons act just before their owner.
   - Played cards go to the played (discard) pile; a half with the LOST mark sends its card to the lost pile;
     persistent halves stay active until their charges run out (then lost); summon cards stay until the summon dies.
   - Infusions make an element strong at the end of the turn. Coins under you are picked up at the end of your turn.
5. **Monster turn.** Each monster of the type acts (elites first, then by number) following its card:
   - Focus: the enemy it can attack with the least movement; ties go to the closest, then the lowest initiative.
     Invisible figures cannot be focused.
   - Move: to the hex that lets it attack its focus (and as many extra targets as the card allows) with the least movement;
     ranged monsters avoid standing next to their target. With no attack possible, it gets as close as it can.
     Monsters avoid traps and brine unless no other path exists; they never open doors.
   - Then the card's attack, heal, shield, retaliate, infusion and specials (bosses).
6. **End of round.** Elements wane (strong -> fading -> gone). Round shields and retaliates end. Decks that drew a reshuffle
   card (monster decks; modifier decks that drew x2 or MISS) are reshuffled. Heroes with 2+ played cards may short rest.

## Resting and exhaustion
- **Short rest** (end of round): lose a random played card, return the rest to hand. You see the card first and may take
  1 damage to swap it for another random card, once.
- **Long rest** (initiative 99): choose a played card to lose, return the rest, heal 2, refresh spent items.
- **Exhaustion**: at 0 HP, or when you cannot play 2 cards or rest. You may lose 1 hand card or 2 played cards to ignore
  one source of damage.

## Attacks
- Attack value + bonuses (+1 against a poisoned target), then a modifier card: +0 (6), +1 (5), -1 (5), +2, -2, x2, MISS.
  x2 doubles, MISS deals nothing and applies no effects. Rolling perk cards add to the next card.
- Advantage (Strong, some effects) draws two and keeps the better; disadvantage (Muddle; a ranged attack against an adjacent
  target) keeps the worse; both cancel.
- Shield reduces damage (pierce ignores shield). Retaliate damages an attacker within its range after the attack.
- Conditions: Poison, Wound, Stuck (immobilize), Disarm, Stun, Muddle, Hidden (invisible), Strong (strengthen), Curse, Bless.
  Timed ones end at the end of the figure's next turn. Healing cures poison (no HP) and wound.
- Line of sight: blocked by walls and closed doors, not by figures or obstacles. Push and pull move the target 1 hex per point.

## Map
- Doors open when a hero steps in, revealing the next room and its monsters (they act this round in initiative order).
- Obstacles block movement; traps deal trap damage once; brine deals half trap damage on each entry; rubble costs 2 moves.
- Jump ignores figures, obstacles and terrain except where you land. Flying monsters ignore terrain.

## Campaign
- 25 scenarios in four acts, branching unlocks, 4 bosses. Losing keeps XP and gold; you can retry.
- XP: card XP marks + win bonus. Levels at 45, 95, 150, 210, 275, 345, 420, 500 XP.
- Each level: choose a new card of your level or lower (it joins your pool; your hand stays at hand size) and a perk.
- Gold buys items (head, body, legs, two hand slots or one two-hand item, small items = level / 2 rounded up).
  Items are "spent" (back after a long rest) or used once per scenario.

## Simplified on purpose (8 Dec 2026, after the fidelity audit; see RULES-TRUTH.md, RULES-DIFF.md, truth-coverage.md)
Fixed in the audit (no longer simplified): damage negation is offered for every hit, trap and retaliate (pick which 2 played cards);
push/pull hexes are chosen by the attacker; element use is optional (wild consume picks the element); line of sight is corner to corner
and range is counted around walls; printed area shapes (D.AOE) replace the old "splash"; stat cards are printed tables per level (foes.js);
the hero picks the lead card and the start hex; monsters keep one focus per turn and only attack it; rolling cards follow the
advantage/disadvantage rule; a null still applies the attack's conditions (truth AMD-5; disputed by the diff reviewer, kept per the truth list).
Still simplified: wound damage at the start of a turn cannot be negated with cards; armour items are offered when you are hit and on your own turn.
Hold-out scenarios (survive / protect) start with their doors open and some get end-of-round reinforcements (scenario special rules).

## [unverified]
- The starter edition's exact counts of monster types, items, perks per class and secret goals; 13 types + 4 bosses since 22 Dec night (below). (Items 52, secret goals 32 and events 22 now match the published counts.)
- Exact level-up card rule (we let a hero pick any unpicked card of its level or lower, one per level).

## 22 Dec 2026, night: heroes, foes and items by the published numbers (rule 3.5d)
Source: the public data files of a companion app (read as reference), compared by script. `node test/published.js` checks every number against `test/published.json` (neutral ids).
| Part | Now | Check |
|---|---|---|
| Hero cards (src/cards.js) | level, initiative, both halves, lost, elements, XP of all cards of the 4 heroes, incl. the opening A and B cards | 392 of 392 card halves and foe cards the same; 11 read by hand (test/published-read.json says why) |
| Hit points 1 to 9, hand sizes, perks | the published lists | same script |
| 13 foes + 4 bosses (src/foes.js) | values per level 0 to 7, action decks, boss specials; no more hit point factors of our own | same script |
| 36 item kinds, 52 cards (src/gear.js) | slot, price, copies, use, effect; shop opens in the published groups | same script |
| Names, wording, pictures | ours | names compared with the public list: none the same |

Our own and staying so for now: all maps, adventures, events, story (next task: SCENARIOS-PLAN.md), regions and their rules, the Old Well, the two house heroes (behind "House heroes: two of our own").
Seven old foe kinds of our maps are played by the nearest published kind (`D.MON_AS`). Only the number of extra foes per adventure is tuned (src/tune.js).

### Missing or doubtful, not invented
- Each hero has one printed ability card at level 5 (two at each of levels 2-4 and 6-9). The number that looked missing in each series is the "do not open until level 5" stop card. 144 printed ability cards, 144 in the game.
- The Ratcatcher card rc11 has number 0 in the public list; we keep 0.
- Hit points of a foe that is raised from the dead: not stated; we give full hit points.
- Range of the "heal 1, an ally" modifier card: not stated; we heal the most hurt friend anywhere.
- "Three traps in an empty hex" is read as three traps in three hexes.
- The first two level-1 cards that join in learning room 3 are inferred from card order; opening hands (6 A, then 2 B, then 2 level-1) come from a community answer.
- Chosen by the game, not by the player: who gets the splash or the rest damage, who is healed by a kill, which element a foe takes when any will do, which shot an overwatch takes.
- The Soot Whirl carries foes only.
- 32 battle goals: the public list has names and values, no conditions. 5 of ours are published kinds, 27 our own.

## Gate A, 22 Dec 2026: the gaps of the rules audit closed
Source kinds: RB = public rulebook PDF, G = public guides and reviews (fan wiki refused our reader), O = our own design in the same kind and strength.
| Published | Ours before | Ours now | Source |
|---|---|---|---|
| Each hero has one signature way of playing: a thrown weapon that sticks (+3), hits its carrier harder and comes back | Bellringer: attack N, push | the Clapper: throw with any ranged attack +3, it sticks in the foe, `cl+2` hits the carrier harder, `fetch` / `call` bring it back, a dead carrier drops it, walk over it to pick it up | G; card texts O |
| Pulls foes in; a lasting shield whose armour hurts foes that attack from next to you (no hit back needed, works at 0 damage) | Wickwarden: attack N, shield | `pull3`, `drag` (every foe), `p:spk` barbed shield, `+shd` (your Shield adds to the hit) | G; card texts O |
| Makes a foe attack the foe next to it with the hero's own modifier deck; lets friends attack; lays curses | Lamplighter: attack N, heal N | `force`, `give`, `fmove`, `hexes` | G; card texts O |
| Breaks obstacles for bonuses | Ratcatcher: attack N with poison | `dig` (bless, damage around), `br+2`, `heap` raises one (never cuts the room in two) | G for breaking; raising is O |
| 52 item cards | 42 | 52 (i43 to i52: three charged, one ward that swallows a hit, pull, loot, jump, curse remover, refresher, push 3) | count RB; items O |
| 32 battle goals, deal 2 keep 1, some worth 2 checks | 10 | 32 (`pub: 1` = 5 kinds found on public pages; the other new ones O) | count RB, kinds G |
| 22 event cards, one after a won scenario, two choices, not used again | 12 | 22 (e13 to e22, some change how the next scenario starts) | count RB; events O |
| Players order two foe groups at the same number | built 22 Dec by the turn rework, still listed as missing | tested (truth TURN-13) | RB |
| A lasting card can be put away at any time by its owner | no button | tap your hero: Put it away (truth ACT-38) | RB |
| Scenario and event effects at the start (damage, curse, condition) | none | scenarios 14, 18, 22 and 9 event choices (SET-14) | RB; which ones O |
| Pressure plates | none | `P` plate and `L` barred door in scenarios 13 and 19: end a walk on it (TERR-14) | RB; placement O |
| Charged items | none | i43, i45, i51 (ITEM-13) | RB |
| Effects that negate damage come before the choice to lose cards | none | i44 Chalk Ward in the hit question (DMG-9) | RB |
| Random item from a treasure | fixed lists | scenarios 9, 13, 17 (LOOT-7) | RB |
| Casual replay without rewards | rewards again | Replay (no rewards); only the stars can improve (SCEN-10) | RB |
| Town level, reputation, retirement, personal quests, card upgrades | not said that they are from elsewhere | the rules page says they come from the bigger sister of this box | audit |

Older note, replaced by the section above: Boss HP factors went up (matron 1.35, engine .6,
abbot .75, unlit .5) because the heroes hit harder; these factors were always our own tuning.

Simulated with the helper playing (5 parties of 2, 3 and 4 heroes, all 22 scenarios): 880 games, 614 won (70 %; the same helper before: 71 % of 176),
then 660 games, 462 won (70 %). No stuck game, no illegal move. Average length 4 to 15 rounds. Hardest for the helper: scenarios 11, 18, 19 (40 to 50 %).
Three heroes in scenario 11: the helper won 0 of 12, the same as before this change.

## Special rules found on 23 Dec (public forum threads, not the book itself)
10: first platform's traps hurt neighbours, second poison, third follow. 12: striking a great pillar costs 1 + L/2 (up). 17: the gap costs 4 moves. 18: C treasure tiles, then all on a way out at once. 23: half blue, half grey fans; the bigger half adds half the difference to its side; 2 x (C - 1) damage or healing wins one. 24: sand costs 1 + L/2 (up) at the end of a round. 25: a room falls at the end of the round.
Ours, because no page is public: goals of 10, 13, 14, 16; number of fans (8); which half of 24 is sand. The sinking lift of 16 is not built: only one garbled text mentions it.
Class modifier cards: 11, 13, 12, 13. The "-2" perk of two heroes takes out a -2 and a +1.
