# wickdeep: what is in, what is missing (made by scripts/coverage.py)

### The base game (2020, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Heroes with mat, hit points and hand size | 4 | 4 | in | BOOK |
| Hero ability cards | 144 | 144 | in | BOOK |
| of them opening cards (6 A and 2 B per hero) | 32 | 32 | in | BOOK |
| Foe kinds with values for 8 levels, normal and elite | 13 | 13 | in | BOOK |
| Boss sheets | 3 | 3 | in | BOOK |
| Foe variants for single adventures (hard spider, archer, two rat mothers, shrinking matron) | 5 | 5 | in | LIST |
| Foe ability cards (12 decks of 8, 3 starter decks of 4) | 108 | 108 | in | BOOK |
| Foe figures: how many of each kind can stand on the board | 97 | 97 | in | BOOK |
| Modifier cards | 179 | 179 | in: Base decks, blessings, curses, and 49 class cards (11, 13, 12, 13) as counted in public lists. Two perks had been swapped: they take out a -2 and a +1 | BOOK |
| Elements on the board | 6 | 6 | in | BOOK |
| Conditions (the tokens show 7, bless, curse and invisible are cards or effects) | 10 | 10 | in | BOOK |
| Item cards | 52 | 52 | in | BOOK |
| Kinds of items | 36 | 36 | in | BOOK |
| Secret goals | 32 | 32 | in | BOOK |
| Town events | 22 | 22 | in | BOOK |
| Adventures | 25 | 25 | in | BOOK |
| Things to break, with hit points by level and party size | 49 | 49 | in | LIST |
| Foes of every room for 2, 3 and 4 heroes (84 lines) | 84 | 84 | in | LIST |
| Numbered chests | 16 | 16 | in | BOOK |
| Chart of the 12 search spots | 12 | 12 | in | BOOK |
| Shape of the 25 maps: where doors, obstacles, traps, rubble and coins lie | 25 | 25 | ours: searched the learning book, the glossary, the player wiki, two open data sets and guides: only the first map has a public picture. Rooms, their order, foes, things and chests are the published ones, the floor plan is ours | LIST |
| Story and names | 25 | 25 | ours: our own on purpose | LIST |
| City map board with stickers | 1 | 1 | ours: one drawn map with 25 stops and roads; the places are ours | BOOK |
| Reference and warning cards | 12 | 0 | ours: help sheets and "do not open yet" cards: the rules window and locked cards do their work | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Before a scenario, the party picks a scenario that is unlocked and whose requirements are met. |  | in | truth-test.js SET-1 |
| Lay out only the starting room's map tiles at first; other rooms stay hidden behind closed doors until opened. |  | in | truth-test.js SET-2 |
| Place the starting room's monsters, traps, obstacles, treasure and other overlays as the scenario map shows for the current number of heroes. |  | in | truth-test.js SET-3 |
| Each player chooses a starting hex for their hero among the marked start hexes; heroes may not share a hex. |  | in | truth-test.js SET-4 |
| Each hero chooses a hand of ability cards from their available cards; the hand size is fixed by class (see HAND). |  | in | truth-test.js SET-5 |
| Each hero starts the scenario at full hit points for their level and with 0 experience on the scenario dial. |  | in | truth-test.js SET-6 |
| Each hero shuffles their own attack modifier deck (standard 20 cards plus perk changes and any carried curses or blessings). |  | in | truth-test.js SET-7 |
| Set up the monster stat card for each monster type in the scenario, rotated to the current monster level, and its ability deck (shuffled). |  | in | truth-test.js SET-8 |
| Shuffle the shared monster attack modifier deck (standard 20 cards). |  | in | truth-test.js SET-9 |
| Set all six element markers to inert. |  | in | truth-test.js SET-10 |
| Each player is dealt two battle goal cards, keeps one secretly and returns the other. |  | in | truth-test.js SET-11 |
| Heroes may equip items they own, obeying slot limits (see ITEM). |  | in | truth-test.js SET-12 |
| Apply any scenario special rules and the scenario level (see SCEN) before round 1. |  | in | truth-test.js SET-13 |
| Any negative scenario effects or ongoing city/road event effects (for example starting damage or extra curses) are applied at setup. |  | in | truth-test.js SET-14 |
| Monster standees are numbered; place a random number of the right type, and track each one's damage and conditions by its number. |  | in | truth-test.js SET-15 |
| Component limits are hard: if no standee of a type is left to place, that monster is not placed. |  | ours: not needed on a screen: standee counts are a physical limit; scenario data never asks for more than 10 of a type |  |
| An ability card has an initiative number in the middle, a top action and a bottom action. |  | in | truth-test.js HAND-1 |
| A card can also show experience icons, element infuse/consume icons, a lost icon, or a persistent/round icon on either half. |  | in | truth-test.js HAND-2 |
| A card's level is printed on it; level-1 cards and the class's three "X"-level cards are available from the start. |  | in | truth-test.js HAND-3 |
| The X-level cards may be swapped into the hand in place of level-1 cards, but the hand size never changes. |  | in | truth-test.js HAND-4 |
| The heavy melee starter hero has a hand size of 10 and 10 HP at level 1. |  | in | truth-test.js HAND-5 |
| The gadget/healer starter hero has a hand size of 12 and 8 HP at level 1. |  | in | truth-test.js HAND-6 |
| The elemental caster starter hero has a hand size of 8 and 6 HP at level 1. |  | in | truth-test.js HAND-7 |
| The rogue starter hero has a hand size of 9 and 8 HP at level 1. |  | in | truth-test.js HAND-8 |
| The earth/obstacle starter hero has a hand size of 11 and 10 HP at level 1. |  | in | truth-test.js HAND-9 |
| The mind-control starter hero has a hand size of 10 and 6 HP at level 1. |  | in | truth-test.js HAND-10 |
| Each starter class has exactly as many level-1 cards as its hand size, plus three X-level cards. |  | in | truth-test.js HAND-11 |
| HP per level 1-9: heavy melee and earth heroes 10/12/14/16/18/20/22/24/26; gadget and rogue heroes 8/9/11/12/14/15/17/18/20; caster and mind heroes 6/7/8/9/10/11/12/13/14. |  | in | truth-test.js HAND-12 |
| Cards are in one of four places: hand, discard pile, lost pile, or active area (persistent/round effects). |  | in | truth-test.js HAND-13 |
| A played card normally goes to the discard pile; if the half used has the lost icon it goes to the lost pile instead. |  | in | truth-test.js HAND-14 |
| Lost cards cannot be recovered during the scenario except by specific card effects. |  | in | truth-test.js HAND-15 |
| The lost icon only matters for the half actually used; using the other half normally discards the card. |  | in | truth-test.js HAND-16 |
| A hand size is a maximum; a hero keeps playing as long as they can play two cards or rest. |  | in | truth-test.js HAND-17 |
| Each round has four steps: card selection, ordering by initiative, acting in order, end-of-round cleanup. |  | in | truth-test.js TURN-1 |
| In card selection, every hero secretly picks two cards from hand, or declares a long rest instead. |  | in | truth-test.js TURN-2 |
| One of the two chosen cards is the leading card; its initiative is the hero's initiative for the round. |  | in | truth-test.js TURN-3 |
| Players may talk about plans but may not reveal exact numbers or card names during selection. |  | ours: not needed on a screen: table talk between players |  |
| A hero with fewer than two cards in hand who cannot rest is exhausted (see EXH). |  | in | truth-test.js TURN-5 |
| After all heroes have chosen, the cards are revealed together. |  | in | truth-test.js TURN-6 |
| Then for each monster type with at least one monster on the board, draw the top card of its ability deck; its initiative is that whole type's initiative. |  | in | truth-test.js TURN-7 |
| Monster types with no figures on the board draw no ability card. |  | in | truth-test.js TURN-8 |
| Figures act from lowest initiative to highest. |  | in | truth-test.js TURN-9 |
| A long-resting hero has initiative 99. |  | in | truth-test.js TURN-10 |
| If a hero ties a monster type, the hero acts first. |  | in | truth-test.js TURN-11 |
| If two heroes tie, compare their second (non-leading) card initiative; if still tied, the players choose. |  | in | truth-test.js TURN-12 |
| If two monster types tie, the players choose their order. |  | in | truth-test.js TURN-13 |
| Within a monster type, elites act first in ascending standee number, then normals in ascending number. |  | in | truth-test.js TURN-14 |
| A hero's summons act on the hero's initiative, immediately before the hero, in the order they were summoned. |  | in | truth-test.js TURN-15 |
| On their turn, a hero performs the top action of one chosen card and the bottom action of the other, in either order. |  | in | truth-test.js TURN-16 |
| Any top half may instead be used as a plain "attack 2" and any bottom half as a plain "move 2"; the card is then discarded even if that half had a lost icon. |  | in | truth-test.js TURN-17 |
| A card half's sub-abilities are done in printed order; any part may be skipped, but a skipped part cannot be done later. |  | in | truth-test.js TURN-18 |
| Each action half must be finished before starting the other card's half. |  | in | truth-test.js TURN-19 |
| A hero may choose to perform neither action fully but must still put both cards to discard/lost accordingly. |  | in | truth-test.js TURN-20 |
| At end of the hero's turn, end-of-turn loot happens (see LOOT) and the two cards go to their piles. |  | in | truth-test.js TURN-21 |
| End-of-round cleanup: elements wane one step, then ability decks that drew a shuffle-icon card this round are reshuffled. |  | in | truth-test.js TURN-22 |
| In cleanup, any attack modifier deck (hero or monster) that drew a x2 or null this round is reshuffled with its discards. |  | in | truth-test.js TURN-23 |
| In cleanup, heroes may take a short rest if they have at least two cards in their discard pile (see REST). |  | in | truth-test.js TURN-24 |
| Round-duration bonuses end in cleanup; their cards go to discard (or lost, if marked). |  | in | truth-test.js TURN-25 |
| The round order is fixed once revealed; foes that appear mid-round act at their number, or right after the current turn if it has passed. |  | in | truth-test.js TURN-26 |
| A round tracker is optional; some scenarios count rounds for special rules. |  | ours: not needed on a screen: round tracker is shown in the UI; optional bookkeeping |  |
| Move X: move up to X hexes, one hex at a time, into adjacent hexes. |  | in | truth-test.js ACT-1 |
| A figure may move through allies but not end its move on an occupied hex; it may never move through enemies. |  | in | truth-test.js ACT-2 |
| Movement cannot enter obstacle hexes or cross walls unless jumping or flying (for obstacles). |  | in | truth-test.js ACT-3 |
| Entering a difficult-terrain hex costs 2 movement points. |  | in | truth-test.js ACT-4 |
| Entering a trap or hazardous hex during normal movement triggers it. |  | in | truth-test.js ACT-5 |
| Jump: the move ignores figures and terrain between start and end; only the final hex counts for terrain effects. |  | in | truth-test.js ACT-6 |
| Flying: the figure ignores figures and all terrain while moving and is unaffected by traps and hazardous or difficult terrain, but may not end its move on another figure. |  | in | truth-test.js ACT-7 |
| Attack X: deal X base damage to one enemy, modified by one attack modifier card. |  | in | truth-test.js ACT-8 |
| An attack with no range shown is melee and targets an adjacent enemy. |  | in | truth-test.js ACT-9 |
| Range X: the attack may target an enemy up to X hexes away that is in line of sight. |  | in | truth-test.js ACT-10 |
| A ranged attack made against an adjacent target has disadvantage. |  | in | truth-test.js ACT-11 |
| Target X: the attack may hit up to X different enemies, drawing a separate modifier for each. |  | in | truth-test.js ACT-12 |
| The same enemy cannot be targeted more than once by one attack ability. |  | in | truth-test.js ACT-13 |
| Area patterns: red hexes are affected; a grey hex marks the attacker's own position, which makes the pattern a melee area attack. |  | in | truth-test.js ACT-14 |
| A ranged area pattern (no grey hex) needs only one of its red hexes to be within range; every targeted enemy must be in line of sight. |  | in | truth-test.js ACT-15 |
| Area patterns may be rotated freely; empty or ally hexes in the pattern are simply not hit. |  | in | truth-test.js ACT-16 |
| Each enemy hit by an area attack is a separate attack with its own modifier draw. |  | in | truth-test.js ACT-17 |
| Heal X: restore up to X hit points, never above maximum; heals with no range target self or as written. |  | in | truth-test.js ACT-18 |
| Heal and other non-attack abilities with range still need range counted, but do not suffer disadvantage. |  | in | truth-test.js ACT-19 |
| Loot X: pick up all money tokens and treasure in hexes within X range of the figure. |  | in | truth-test.js ACT-20 |
| Push X: move the target X hexes, each step taking it farther from the attacker; blocked steps end the push. |  | in | truth-test.js ACT-21 |
| Pull X: move the target X hexes, each step bringing it closer to the attacker. |  | in | truth-test.js ACT-22 |
| Push and pull cannot move a figure through walls, obstacles or other figures; they can move it into traps, which then trigger. |  | in | truth-test.js ACT-23 |
| Push/pull happen after the attack damage, as part of that attack; a target killed by the damage is not moved. |  | in | truth-test.js ACT-24 |
| Pierce X: the attack ignores up to X points of the target's shield. |  | in | truth-test.js ACT-25 |
| Shield X: reduce damage from each incoming attack by X; shields from different sources add together. |  | in | truth-test.js ACT-26 |
| Shield does not reduce damage that does not come from an attack (traps, wound, retaliate, hazardous terrain). |  | in | truth-test.js ACT-27 |
| Retaliate X: when attacked by an enemy within the retaliate range (range 1 if none shown), the attacker suffers X damage after the attack resolves. |  | in | truth-test.js ACT-28 |
| Retaliate does not trigger if the retaliating figure is killed by the attack. |  | in | truth-test.js ACT-29 |
| Retaliate triggers once per attack, so a multi-target or area attack on several retaliators triggers each one. |  | in | truth-test.js ACT-30 |
| Summon: place the summoned figure in an empty hex adjacent to the summoner; if none is free, the summon fails. |  | in | truth-test.js ACT-31 |
| A summon has its own HP, move, attack and range; it is an ally, uses the monster focus rules, and the controlling player cannot direct it. |  | in | truth-test.js ACT-32 |
| A summon does not act in the round it was summoned. |  | in | truth-test.js ACT-33 |
| Summons are removed when killed or when their summoner becomes exhausted; they cannot loot treasure tiles. |  | in | truth-test.js ACT-34 |
| Summons have no attack modifier deck of their own; they draw from the summoner's deck. |  | in | truth-test.js ACT-35 |
| Persistent ability (infinity icon): the card stays in the active area; its effect lasts the whole scenario or until its charges are used. |  | in | truth-test.js ACT-36 |
| A persistent card with charge circles loses one charge each time it applies; when all are used it goes to the lost pile. |  | in | truth-test.js ACT-37 |
| A persistent card can be removed at any time by its owner, going to its pile. |  | in | truth-test.js ACT-38 |
| Round ability: the effect lasts until end of the current round, then the card goes to discard or lost. |  | in | truth-test.js ACT-39 |
| Experience icons on an action are gained only if that action (or the marked part) was actually performed. |  | in | truth-test.js ACT-40 |
| An "all adjacent enemies" or "self" ability needs no line-of-sight check beyond adjacency. |  | in | truth-test.js ACT-41 |
| Abilities that add effects to an attack ("+1 attack", conditions) only apply to an attack actually performed. |  | in | truth-test.js ACT-42 |
| A figure can always choose to target fewer enemies than the maximum. |  | in | truth-test.js ACT-43 |
| Allies are never hurt by a hero's attacks, including area attacks. |  | in | truth-test.js ACT-44 |
| Invisible figures cannot be targeted or focused by enemies; they can still be hit by abilities that do not target. |  | in | truth-test.js ACT-45 |
| Creating obstacles or traps: an ability can place an overlay only in an empty hex. |  | ours: not needed on a screen: no card in our game places obstacles or traps |  |
| "Move" and "attack" bonus effects tied to a specific action apply only to that action. |  | in | truth-test.js ACT-47 |
| There are six elements: fire, ice, air, earth, light and dark. |  | in | truth-test.js ELEM-1 |
| Each element is at one of three states: strong, waning or inert. |  | in | truth-test.js ELEM-2 |
| An infuse icon on a used ability makes that element strong at the end of the infusing figure's turn. |  | in | truth-test.js ELEM-3 |
| A figure cannot consume an element it infused on the same turn, because infusion happens at end of turn. |  | in | truth-test.js ELEM-4 |
| A figure may consume a strong or waning element to get the bonus printed next to the consume icon; the element becomes inert. |  | in | truth-test.js ELEM-5 |
| Consuming is optional for heroes and only possible during the action that has the consume icon. |  | in | truth-test.js ELEM-6 |
| At end of each round: strong becomes waning, waning becomes inert. |  | in | truth-test.js ELEM-7 |
| Infusing an element that is already waning or strong sets it to strong. |  | in | truth-test.js ELEM-8 |
| A wild-element consume icon lets the user consume any one available element. |  | in | truth-test.js ELEM-9 |
| Monsters always consume an element their ability card asks for if it is available; the first monster of the type to act consumes it and all monsters of that type that round get the bonus. |  | in | truth-test.js ELEM-10 |
| Monsters infuse elements shown on their ability cards at the end of their type's turn, even if no monster of that type could attack. |  | in | truth-test.js ELEM-11 |
| An element can only be consumed once; two figures cannot both consume the same infusion. |  | in | truth-test.js ELEM-12 |
| Conditions applied by an attack take effect after damage; if the target dies, the condition is not applied. |  | in | truth-test.js COND-1 |
| Conditions do not stack; applying a condition a figure already has has no extra effect. |  | in | truth-test.js COND-2 |
| Poison: all attacks against the poisoned figure get +1 attack; it stays until the figure is healed. |  | in | truth-test.js COND-3 |
| A heal on a poisoned figure removes poison and restores no HP. |  | in | truth-test.js COND-4 |
| Wound: the figure suffers 1 damage at the start of each of its turns; it stays until healed. |  | in | truth-test.js COND-5 |
| A heal on a wounded (not poisoned) figure removes wound and then heals normally. |  | in | truth-test.js COND-6 |
| A heal on a figure with both poison and wound removes both and restores no HP. |  | in | truth-test.js COND-7 |
| Immobilize: the figure cannot perform move abilities; removed at end of its next turn. |  | in | truth-test.js COND-8 |
| Disarm: the figure cannot perform attack abilities; removed at end of its next turn. |  | in | truth-test.js COND-9 |
| Stun: the figure cannot perform any abilities or use items; a stunned hero must still play two cards (or rest) and discard them; removed at end of its next turn. |  | in | truth-test.js COND-10 |
| Muddle: the figure has disadvantage on all its attacks; removed at end of its next turn. |  | in | truth-test.js COND-11 |
| Strengthen: the figure has advantage on all its attacks; removed at end of its next turn. |  | in | truth-test.js COND-12 |
| Invisible: the figure cannot be focused or targeted by enemies; removed at end of its next turn. |  | in | truth-test.js COND-13 |
| "Next turn" means the figure's next full turn: a condition gained before the figure acts this round ends at the end of this round's turn; one gained after it acted lasts through its next round's turn. |  | in | truth-test.js COND-14 |
| A positive condition a figure gives itself during its own turn lasts until the end of its next turn. |  | in | truth-test.js COND-15 |
| Curse: shuffle a curse card into the target's attack modifier deck (monsters: the monster deck); when drawn it acts as a null and is removed from the deck. |  | in | truth-test.js COND-16 |
| Bless: shuffle a bless card into the target's attack modifier deck; when drawn it acts as x2 and is removed. |  | in | truth-test.js COND-17 |
| There are 10 bless cards for all decks, 10 curse cards for the monster deck and 10 others for the heroes; if none are left, no more can be added. |  | in | truth-test.js COND-18 |
| Drawn curse and bless cards do not trigger the end-of-round reshuffle. |  | in | truth-test.js COND-19 |
| Curse/bless cards not drawn by scenario end are removed from all decks. |  | in | truth-test.js COND-20 |
| A stunned figure can still be affected by wound damage, traps and retaliate. |  | in | truth-test.js COND-21 |
| Immobilize does not stop push or pull effects from other figures. |  | in | truth-test.js COND-22 |
| Monsters immune to a condition simply ignore it; immunities are listed on stat cards. |  | in | truth-test.js COND-23 |
| Long rest does not remove conditions, but its heal does remove poison/wound per the heal rules. |  | in | truth-test.js COND-24 |
| Standard deck: 20 cards, six +0, five +1, five -1, one +2, one -2, one x2 and one null. |  | in | truth-test.js AMD-1 |
| Each hero has their own deck; all monsters share one standard deck; summons use their summoner's deck. |  | in | truth-test.js AMD-2 |
| Draw one modifier card for every target of every attack. |  | in | truth-test.js AMD-3 |
| Numeric cards add or subtract from the attack value after other bonuses. |  | in | truth-test.js AMD-4 |
| x2 doubles the attack value after all bonuses; null makes the attack deal 0 damage (conditions on the attack still apply, but card-added effects of the null do not exist). |  | in | truth-test.js AMD-5 |
| Drawing a x2 or null marks the deck to be reshuffled at end of round. |  | in | truth-test.js AMD-6 |
| If a deck runs out while drawing, reshuffle its discard immediately and continue. |  | in | truth-test.js AMD-7 |
| Rolling modifiers (rolling icon, added by perks): apply it and draw another card, repeating until a non-rolling card is drawn; all effects add up. |  | in | truth-test.js AMD-8 |
| Advantage: draw two cards, use the better. If one of them is rolling, add it to the other; if both are rolling, keep drawing until a non-rolling one appears and add all. |  | in | truth-test.js AMD-9 |
| Disadvantage: draw two cards, use the worse; rolling modifiers are ignored (they add nothing and draw nothing extra). |  | in | truth-test.js AMD-10 |
| If it is unclear which of two cards is better (for example a +1 vs a +0 with a condition), use the first one drawn. |  | in | truth-test.js AMD-11 |
| Advantage and disadvantage on the same attack cancel out; multiple sources of the same do not stack. |  | in | truth-test.js AMD-12 |
| Bless and curse cards are removed from the deck when drawn (returned to the supply), not put in the discard. |  | in | truth-test.js AMD-13 |
| A drawn -1 card added by scenario/event effects (as opposed to perks) is removed after the scenario. |  | ours: not needed on a screen: no scenario or event adds temporary -1 cards in our campaign |  |
| Perks permanently change a hero's own deck by removing, replacing or adding cards. |  | in | truth-test.js AMD-15 |
| Modifier cards may carry effects (element infuse, conditions, heal self, push, pierce, extra target); these apply only if that card is the one used. |  | in | truth-test.js AMD-16 |
| The monster deck is never changed by perks, only by curses and blesses. |  | in | truth-test.js AMD-17 |
| Attacks from non-attack damage sources (traps, wound, retaliate) never draw modifiers. |  | in | truth-test.js AMD-18 |
| Order for an attack: start from the base attack value, add attack bonuses and penalties (card text, items, +1 for poisoned target), then apply the modifier card, then subtract shield (reduced by pierce). |  | in | truth-test.js DMG-1 |
| A x2 doubles the total after the bonuses step and before shield. |  | in | truth-test.js DMG-2 |
| Damage never goes below 0. |  | in | truth-test.js DMG-3 |
| A figure at 0 HP or less dies (monster) or becomes exhausted (hero). |  | in | truth-test.js DMG-4 |
| Excess damage beyond a figure's remaining HP is wasted. |  | in | truth-test.js DMG-5 |
| After the attack: apply attack effects and conditions (if target survives), then retaliate triggers. |  | in | truth-test.js DMG-6 |
| A hero may negate all damage from one source by losing one card from hand or two cards from the discard pile. |  | in | truth-test.js DMG-7 |
| Negating with lost cards is decided after the damage amount is known and before it is applied. |  | in | truth-test.js DMG-8 |
| Items or abilities that negate damage (once per use) are applied before the card-loss option. |  | in | truth-test.js DMG-9 |
| Traps, hazardous terrain and wound damage ignore shield. |  | in | truth-test.js DMG-10 |
| Monsters drop a money token in their hex when killed, unless they were summoned or spawned. |  | in | truth-test.js DMG-11 |
| Experience for killing is not standard: heroes gain XP only from icons on abilities, not from kills. |  | in | truth-test.js DMG-12 |
| Line of sight exists if a straight line can be drawn from any corner of the attacker's hex to any corner of the target's hex without touching a wall. |  | in | truth-test.js LOS-1 |
| Figures and obstacles do not block line of sight; only walls (map edges and wall lines) do. |  | in | truth-test.js LOS-2 |
| Range is the number of hexes on the shortest path to the target, counting the target's hex but not the attacker's. |  | in | truth-test.js LOS-3 |
| Range is counted around walls but may pass through figures, obstacles and traps. |  | in | truth-test.js LOS-4 |
| Two hexes divided by a wall line are not adjacent; a melee attack cannot cross it. |  | in | truth-test.js LOS-5 |
| Hexes that are only partially shown on a map tile, or outside revealed areas, are not part of the map. |  | in | truth-test.js LOS-6 |
| A closed door blocks line of sight like a wall until it is opened. |  | in | truth-test.js LOS-7 |
| A line that only grazes a corner where two walls meet is blocked. |  | in | truth-test.js LOS-8 |
| Obstacles block movement (except flying/jumping) but not line of sight or range counting. |  | in | truth-test.js TERR-1 |
| Traps: a figure entering a trap hex by its own movement or by push/pull triggers it; then the trap is removed. |  | in | truth-test.js TERR-2 |
| Damage trap damage equals 2 plus the scenario level; some traps add a condition instead or as well. |  | in | truth-test.js TERR-3 |
| Hazardous terrain: entering it deals half trap damage (rounded down) and it stays on the board. |  | in | truth-test.js TERR-4 |
| Difficult terrain: costs 2 movement to enter. |  | in | truth-test.js TERR-5 |
| Flying figures ignore traps, hazardous and difficult terrain; jumping figures ignore them except in the final hex. |  | in | truth-test.js TERR-6 |
| Walls bound the map; nothing passes through them. |  | in | truth-test.js TERR-7 |
| A closed door counts as a wall for monsters and line of sight; heroes may move into it to open it. |  | in | truth-test.js TERR-8 |
| When a hero opens a door, reveal the next room and place its monsters and overlays for the current hero count immediately. |  | in | truth-test.js TERR-9 |
| The hero's turn continues after opening a door; the opened door becomes a normal corridor hex. |  | in | truth-test.js TERR-10 |
| Newly revealed monsters act this round if their type's initiative is later than the current figure; if their type has no ability card yet this round, draw one now. |  | in | truth-test.js TERR-11 |
| Newly revealed or spawned monsters always act this round: if their initiative has passed, or their type has acted already, right after the current turn. |  | in | truth-test.js TERR-12 |
| Corridors are normal hexes that join map tiles; they may contain overlays. |  | in | truth-test.js TERR-13 |
| Pressure plates activate when a figure stands on them, with effects set by the scenario. |  | in | truth-test.js TERR-14 |
| Monsters never open doors. |  | in | truth-test.js TERR-15 |
| Treasure tiles are looted by entering or loot actions and resolved immediately from the treasure index. |  | in | truth-test.js TERR-16 |
| Each monster type has a stat card in a sleeve showing levels 0-7; rotate it to the current monster level. |  | in | truth-test.js MON-1 |
| Each level side shows normal stats (white) and elite stats (gold): HP, move, attack, range, and special attributes. |  | in | truth-test.js MON-2 |
| A dash in move or attack means that monster cannot do that action. |  | in | truth-test.js MON-3 |
| Special attributes (shield, retaliate, flying, poison/wound on attack, target count, pierce) apply to all relevant actions. |  | in | truth-test.js MON-4 |
| Each monster type has its own ability deck of 8 cards with initiative and a list of actions. |  | in | truth-test.js MON-5 |
| Ability card numbers modify base stats: "move +1" means base move plus 1, "attack -1" base attack minus 1. |  | in | truth-test.js MON-6 |
| Monster ability values with a plus or minus sign modify the stat card; abilities without a matching stat (such as heal, shield, push) use the printed number as is. |  | in | truth-test.js MON-7 |
| Some ability cards have a shuffle icon; at end of a round where one was drawn, reshuffle that deck including the card. |  | in | truth-test.js MON-8 |
| Several monster types may share the same ability deck (for example the two human melee and ranged guard types), each drawing separately. |  | ours: not needed on a screen: each of our monster types has its own deck (allowed: sharing is optional per type) |  |
| Elites are separate figures with the gold stats; they act before normals of the same type. |  | in | truth-test.js MON-10 |
| Monster turns follow the ability card top to bottom; actions they cannot perform are skipped. |  | in | truth-test.js MON-11 |
| A monster heal with no range heals itself; a heal with range targets an ally in range as the card states (players resolve ambiguity). |  | in | truth-test.js MON-12 |
| Monster summons place the summoned monster adjacent and nearest the focus; summoned monsters do not drop loot and do not act until next round. |  | in | truth-test.js MON-13 |
| Monster level equals the scenario level. |  | in | truth-test.js MON-14 |
| A monster that cannot attack (no attack on its card) still moves as if it had a melee attack. |  | in | truth-test.js MON-15 |
| Ranged monster attack: base range plus any ability card range change; monsters with no range on stat card are melee. |  | in | truth-test.js MON-16 |
| Each monster first picks a focus: the enemy it can attack using the fewest movement points (path length to a hex from which it can attack). |  | in | truth-test.js AI-1 |
| Focus ties are broken by proximity (fewest hexes range away), then by lowest initiative. |  | in | truth-test.js AI-2 |
| Summons count with the summoner's initiative but before the summoner for focus tie-breaks. |  | in | truth-test.js AI-3 |
| Focus is chosen as though the monster had infinite movement; paths avoid traps and hazardous terrain if any other path exists. |  | in | truth-test.js AI-4 |
| A monster with no possible path to any enemy has no focus: it neither moves nor attacks. |  | in | truth-test.js AI-5 |
| A focus is chosen even if the monster's card has no attack; it moves as a melee attacker. |  | in | truth-test.js AI-6 |
| The monster moves the fewest hexes needed to reach a hex where it can attack its focus; if it is already in one, it does not move. |  | in | truth-test.js AI-7 |
| If it cannot reach such a hex this turn, it moves to get as close as possible along the shortest path. |  | in | truth-test.js AI-8 |
| A ranged monster moves to a hex within range and line of sight, and avoids being adjacent to its focus to avoid disadvantage when possible. |  | in | truth-test.js AI-9 |
| A monster with multiple targets moves to where it can attack the focus plus as many other enemies as possible, using the fewest hexes. |  | in | truth-test.js AI-10 |
| A monster ranged attacker that starts adjacent to its focus will step away to lose disadvantage if it can still attack with its movement. |  | in | truth-test.js AI-11 |
| Monsters treat traps as obstacles when pathing unless forced; they never deliberately trigger a trap if another path of any length exists. |  | in | truth-test.js AI-12 |
| Flying monsters ignore obstacles, traps and figures when choosing a path; jumping monsters ignore figures and terrain except the final hex. |  | in | truth-test.js AI-13 |
| The monster attacks its focus; extra targets (from target X or area) are chosen to hit as many enemies as possible. |  | in | truth-test.js AI-14 |
| If the focus cannot be attacked after moving, the monster attacks no one; extra targets are only attacked together with the focus. |  | in | truth-test.js AI-15 |
| Invisible heroes are ignored when choosing focus. |  | in | truth-test.js AI-16 |
| Hero summons are valid focuses for monsters, ranked like heroes. |  | in | truth-test.js AI-17 |
| When monster AI is ambiguous, the players decide. |  | ours: not needed on a screen: the engine resolves every case by fixed tie-breaks (no players to ask in a digital game) |  |
| Monsters may move through other monsters but not through heroes or summons, and may not end in an occupied hex. |  | in | truth-test.js AI-19 |
| Focus is decided at the start of the monster's own turn, separately for each monster. |  | in | truth-test.js AI-20 |
| Monsters with a muddle or disarm still pick a focus and move; disarmed monsters move but skip attacks. |  | in | truth-test.js AI-21 |
| Hero summons use the same focus rules against monsters, with the summoner's allies as allies. |  | in | truth-test.js AI-22 |
| A boss has its own stat card with HP written as a multiple of the hero count (for example "C x 8"). |  | in | truth-test.js BOSS-1 |
| Bosses use a shared boss ability deck; cards may say "special 1" or "special 2", which point to actions listed on that boss's stat card. |  | in | truth-test.js BOSS-2 |
| Bosses list condition immunities on their stat card; most are immune to many negative conditions. |  | in | truth-test.js BOSS-3 |
| Bosses are neither normal nor elite and use the monster attack modifier deck. |  | in | truth-test.js BOSS-4 |
| Boss stats also scale with monster level 0-7. |  | in | truth-test.js BOSS-5 |
| Boss summons follow normal monster summon rules unless the scenario says otherwise. |  | in | truth-test.js BOSS-6 |
| Resting needs at least two cards in the discard pile. |  | in | truth-test.js REST-1 |
| Long rest is declared during card selection; the hero acts at initiative 99 and plays no cards that round. |  | in | truth-test.js REST-2 |
| On a long rest turn: choose one discarded card to lose, return the rest of the discard to hand, heal 2 self, and refresh all spent items. |  | in | truth-test.js REST-3 |
| Short rest happens during end-of-round cleanup: shuffle the discard, lose one random card, return the rest to hand. |  | in | truth-test.js REST-4 |
| On a short rest the hero may suffer 1 damage to lose a different random card instead of the first, once. |  | in | truth-test.js REST-5 |
| A short rest does not heal or refresh items. |  | in | truth-test.js REST-6 |
| A hero who long rested in a round may not also short rest in that round's cleanup. |  | in | truth-test.js REST-7 |
| Resting is optional; heroes may keep playing cards while they have two in hand. |  | in | truth-test.js REST-8 |
| A hero is exhausted when their HP drops to 0 or lower. |  | in | truth-test.js EXH-1 |
| A hero is exhausted at card selection if they cannot play two cards and cannot rest. |  | in | truth-test.js EXH-2 |
| An exhausted hero's figure is removed; they take no further part, and their summons are removed. |  | in | truth-test.js EXH-3 |
| An exhausted hero keeps XP and gold gained so far; if the party still wins, they also receive the win rewards and may earn their battle goal. |  | in | truth-test.js EXH-4 |
| Heroes can avoid HP exhaustion by losing cards to negate the damage (see DMG-7). |  | in | truth-test.js EXH-5 |
| If all heroes are exhausted, the scenario is lost. |  | in | truth-test.js EXH-6 |
| Exhaustion has no permanent penalty; the hero plays normally in the next scenario. |  | in | truth-test.js EXH-7 |
| Heroes gain XP from icons on abilities they use, and from some item/scenario effects. |  | in | truth-test.js XP-1 |
| XP gained in a scenario is tracked on a dial, then added to the character sheet at the end (win or lose). |  | in | truth-test.js XP-2 |
| On a win, each hero also gains bonus XP of 4 + 2 x scenario level. |  | in | truth-test.js XP-3 |
| Level thresholds (total XP): level 2 at 45, 3 at 95, 4 at 150, 5 at 210, 6 at 275, 7 at 345, 8 at 420, 9 at 500. |  | in | truth-test.js XP-4 |
| Levelling up happens only in the city between scenarios. |  | in | truth-test.js XP-5 |
| On level-up: increase max HP per the class sheet, gain one perk, and add one new ability card of the new level or lower to the pool. |  | in | truth-test.js XP-6 |
| Hand size does not change with level; higher-level cards replace lower ones in the hand. |  | in | truth-test.js XP-7 |
| Maximum level is 9. |  | in | truth-test.js XP-8 |
| New characters may start at any level up to the city's prosperity level, with the XP minimum for that level. |  | in | truth-test.js XP-9 |
| At the end of each of its own turns, a hero automatically loots money and treasure in the hex it stands in. |  | in | truth-test.js LOOT-1 |
| Monsters and summons never loot. |  | in | truth-test.js LOOT-2 |
| Money tokens are kept as a count; at scenario end each token converts to gold by scenario level: 0:2, 1:2, 2:3, 3:3, 4:4, 5:4, 6:5, 7:6. |  | in | truth-test.js LOOT-3 |
| Gold from tokens is kept whether the scenario is won or lost. |  | in | truth-test.js LOOT-4 |
| Treasure tiles give the reward on their numbered entry; once taken it is gone from the campaign. |  | in | truth-test.js LOOT-5 |
| Goal treasure tiles marked with a lock may be required to win a scenario. |  | in | truth-test.js LOOT-6 |
| Random item rewards from treasure are drawn from the random item deck. |  | in | truth-test.js LOOT-7 |
| Treasure looted is kept even if the scenario is lost. |  | in | truth-test.js LOOT-8 |
| Equipment slots: one head, one body, one legs, two hands (two one-hand items or one two-hand item), and small items. |  | in | truth-test.js ITEM-1 |
| A hero may carry small items up to half their level, rounded up. |  | in | truth-test.js ITEM-2 |
| A hero cannot own two copies of the same item. |  | in | truth-test.js ITEM-3 |
| Items show one of three use types: spent (turn sideways, refresh on long rest), lost (flip face down, back next scenario) or persistent/charged. |  | in | truth-test.js ITEM-4 |
| Spent items return to ready on a long rest or by refresh abilities. |  | in | truth-test.js ITEM-5 |
| Lost items return at scenario end. |  | in | truth-test.js ITEM-6 |
| All items refresh at scenario end. |  | in | truth-test.js ITEM-7 |
| Items can be used any time their trigger fits, including outside one's turn, unless stunned. |  | in | truth-test.js ITEM-8 |
| Some items add -1 modifier cards to the hero's deck while equipped. |  | ours: not needed on a screen: none of our items adds -1 modifier cards |  |
| Items are sold back for half their price, rounded down. |  | in | truth-test.js ITEM-10 |
| The shop stock depends on prosperity level and limited copy counts. |  | in | truth-test.js ITEM-11 |
| Items cannot be traded between heroes. |  | in | truth-test.js ITEM-12 |
| Charged items have circles; mark one per use; when full they are lost (flip face down until scenario end). |  | ours: not needed on a screen: no item of this box has charges (public item list) |  |
| Each class has its own list of perks; each perk modifies that hero's attack modifier deck (or adds an effect). |  | in | truth-test.js PERK-1 |
| A hero gains a perk at each level-up and one for every 3 check marks earned. |  | in | truth-test.js PERK-2 |
| Each perk box may be taken only once; perks with multiple boxes may be taken that many times. |  | in | truth-test.js PERK-3 |
| Check marks come from battle goals; up to 18 marks count, giving at most 6 perks. |  | in | truth-test.js PERK-4 |
| Perk changes are permanent for that character. |  | in | truth-test.js PERK-5 |
| Before each scenario each player draws two battle goals, keeps one secret and discards the other. |  | in | truth-test.js BGOAL-1 |
| If the scenario is won and the goal was met, the hero gains the 1-3 check marks shown. |  | in | truth-test.js BGOAL-2 |
| Battle goals are not achieved on a lost scenario or if the goal condition failed. |  | in | truth-test.js BGOAL-3 |
| Battle goals are returned to the deck after each scenario. |  | in | truth-test.js BGOAL-4 |
| Each scenario has a goal; most are "kill all enemies" or reach/loot specific things. |  | in | truth-test.js SCEN-1 |
| The scenario is won at the end of the round in which its goal is met. |  | in | truth-test.js SCEN-2 |
| The scenario is lost immediately when all heroes are exhausted. |  | in | truth-test.js SCEN-3 |
| Recommended scenario level = average hero level divided by 2, rounded up. |  | in | truth-test.js SCEN-4 |
| Difficulty options: easy -1 level, hard +1, very hard +2 (minimum 0, maximum 7). |  | in | truth-test.js SCEN-5 |
| Scenario level sets monster level, trap damage (2 + level), gold per token and bonus XP (4 + 2 x level). |  | in | truth-test.js SCEN-6 |
| Full level table (monster level / gold per token / trap damage / bonus XP): L0 0/2/2/4, L1 1/2/3/6, L2 2/3/4/8, L3 3/3/5/10, L4 4/4/6/12, L5 5/4/7/14, L6 6/5/8/16, L7 7/6/9/18. |  | in | truth-test.js SCEN-7 |
| On a win: gain bonus XP, convert gold, apply rewards, mark battle goals, unlock new scenarios and record achievements. |  | in | truth-test.js SCEN-8 |
| On a loss: keep XP and gold gained but no bonus XP or rewards; the scenario may be replayed. |  | in | truth-test.js SCEN-9 |
| Played scenarios can be replayed in casual mode without campaign rewards. |  | in | truth-test.js SCEN-10 |
| Scenario special rules override general rules. |  | in | truth-test.js SCEN-11 |
| The party may also choose to end a scenario early (treated as a loss). |  | in | truth-test.js SCEN-12 |
| Scenario 1 goal: kill all enemies across its rooms. |  | in | truth-test.js SCEN-13 |
| Prosperity unlocks shop items and lets new characters start at a higher level. |  | in | truth-test.js CAMP-2 |
| The game supports 2-4 heroes; each scenario map marks for every monster spot whether it is absent, normal or elite for 2, 3 and 4 heroes. |  | in | truth-test.js SCALE-1 |
| Boss HP and some scenario effects scale with hero count. |  | in | truth-test.js SCALE-2 |
| Solo play: one player controls two or more heroes, using the scenario setup for that number of heroes. |  | in | truth-test.js SCALE-3 |
| Optional solo variant: single hero plays with monsters at a harder level; dedicated solo scenarios exist per class. |  | in | truth-test.js SCALE-4 |
| All player-count dependent rules use the number of heroes starting the scenario, not the number still alive. |  | in | truth-test.js SCALE-5 |
| A campaign starts with one adventure, no gold, no perks, an empty shop |  | in | test/pubcamp.test.js: a road campaign |
| The first three adventures use 6, 6 and 8 fixed cards; the full first-level hand comes with the fourth, X cards after it |  | in | test/pubcamp.test.js: starter hands |
| Adventures 1 to 3 use the small foe decks (one card, then 4 per kind) |  | in | test/pub.test.js: starter decks |
| Not taught yet, not there: losing cards for damage from the second adventure, long rest from the third, secret goals from the fourth |  | in | test/pub.test.js: teaching steps |
| Items 1 to 13 are sold after the second adventure, 15 to 20 after the ninth, 21 to 26 after the fifteenth |  | in | test/pubcamp.test.js: links, closings and rewards |
| Things are traded for free between adventures, sold for half rounded up, never two of a kind on one hero |  | in | test/pubcamp.test.js: things pass from hero to hero |
| A lost try keeps gold and XP; an opened chest stays open |  | in | test/pubcamp.test.js: a lost try |
| Two forks: winning one side closes the other; both lead on |  | in | test/pubcamp.test.js: both branches |
| Rewards of all 25: gold, XP, checks, perk, item, shop groups; no win bonus in the first two |  | in | test/pubcamp.test.js: links, closings and rewards |
| One town event after every won adventure from the third on; each comes once; two choices, all effects apply |  | in | test/pubcamp.test.js: events |
| The effects of the 22 events, among them a guess, a riddle, a trial of strength and four for one hero only |  | in | test/pubcamp.test.js: event r01a to r22b |
| Four events draw another one at once when their hero is not there or not asked |  | in | test/pubcamp.test.js: event r19b |
| Six adventures open only through events 17 to 22 |  | in | test/pubcamp.test.js: event r17a |
| A check for a secret goal or as a reward; 3 are a perk, 18 at most |  | in | test/pubcamp.test.js: checks |
| Foes that are revealed or sent in act the same round: at their number, or right after the current turn if it has passed |  | in | test/pub.test.js: newcomers act |
| More foes than figures: elites first, the rest stays away |  | in | test/pub.test.js: foes never outnumber |
| Foes sent to a full hex stand on the nearest empty one |  | in | test/pub.test.js: 16 three waves |
| Things to break: no conditions, nobody pushes them, no walking through; broken they are floor. C counts who started |  | in | test/pub.test.js: 4 stones |
| 10 blessings for all; 10 curses for the foes and 10 others for the heroes |  | in | truth-test.js COND-18 |
| Adventure 1, goal: every foe |  | in | test/pub.test.js: 1, 2, 3, 10, 14, 22 |
| Adventure 2, goal: every foe |  | in | test/pub.test.js: 1, 2, 3, 10, 14, 22 |
| Adventure 3, goal: every foe |  | in | test/pub.test.js: 1, 2, 3, 10, 14, 22 |
| Adventure 4, goal: all four stones and every foe |  | in | test/pub.test.js: 4 stones |
| Adventure 4: each stone C + 1; only from beside |  | in | test/pub.test.js: 4 stones |
| Adventure 4: two broken: the first wave; all broken: the second |  | in | test/pub.test.js: 4 stones |
| Adventure 5, goal: the boss |  | in | test/pub.test.js: 5 the Engine |
| Adventure 5: the boss starts with 4 x C damage |  | in | test/pub.test.js: 5 the Engine |
| Adventure 5: it heals what anybody else suffers; whole again is lost |  | in | test/pub.test.js: 5 the Engine |
| Adventure 6, goal: all seven growths |  | in | test/pub.test.js: 6 growths |
| Adventure 6: each (1 + L) x C |  | in | test/pub.test.js: 6 growths |
| Adventure 7, goal: the boss |  | in | test/pub.test.js: 7 the Engine |
| Adventure 7: the boss starts with 2 x C damage and drinks every wound; whole again is lost |  | in | test/pub.test.js: 7 the Engine |
| Adventure 8, goal: the boss |  | in | test/pub.test.js: 8 the Engine |
| Adventure 8: the boss starts with 2 x C damage and drinks every wound; whole again is lost |  | in | test/pub.test.js: 8 the Engine |
| Adventure 9, goal: every acolyte, then the boss |  | in | test/pub.test.js: 9 the Abbot |
| Adventure 9: nothing hurts the boss while an acolyte lives; he raises them |  | in | test/pub.test.js: 9 the Abbot |
| Adventure 10, goal: every foe |  | not public: Searched: excerpts of the adventure book, player wiki, two open data sets, forum threads of this adventure, video descriptions, a guide site, a campaign tracker, group blogs. Ours: every foe beaten. Photo wanted: adventure book, first page of adventure 10 (goal and special rules) | test/pub.test.js: 10 traps |
| Adventure 10: a sprung trap hurts everybody beside it |  | in | test/pub.test.js: 10 traps |
| Adventure 10: traps walk each round, one kind down the map and round again, one toward the nearest hero |  | in | test/pub.test.js: 10 traps |
| Adventure 10: the traps of the first platform hurt neighbours, those of the second poison, those of the third follow the heroes |  | in | test/pub.test.js: 10 the first room hurts |
| Adventure 11, goal: pull the lever, all heroes to the ledge |  | in | test/pub.test.js: 11 lever |
| Adventure 11: the lever opens the gate and sends in spiders |  | in | test/pub.test.js: 11 lever |
| Adventure 11: then everybody drifts one hex down each round |  | in | test/pub.test.js: 11 lever |
| Adventure 11: lost when any hero drops out |  | in | test/pub.test.js: 11 lever |
| Adventure 12, goal: the two last pillars |  | in | test/pub.test.js: 12 pillars |
| Adventure 12: four pillars (1 + L) x C, two (3 + L) x C; a wight comes for each of the first four; the fourth opens the second room |  | in | test/pub.test.js: 12 pillars |
| Adventure 12: who strikes a great pillar suffers 1 + half the level, rounded up |  | in | test/pub.test.js: 12 the great pillars hurt |
| Adventure 13, goal: every foe |  | not public: Searched: excerpts of the adventure book, player wiki, two open data sets, forum threads of this adventure, video descriptions, a guide site, a campaign tracker, group blogs. Ours: every foe beaten. Photo wanted: adventure book, first page of adventure 13 (goal and special rules) | test/pub.test.js: 13 a bat |
| Adventure 13: a bat comes each round while a slime of the last room lives |  | in | test/pub.test.js: 13 a bat |
| Adventure 13: lost when any hero drops out |  | in | test/pub.test.js: 13 a bat |
| Adventure 14, goal: every foe |  | not public: Searched: excerpts of the adventure book, player wiki, two open data sets, forum threads of this adventure, video descriptions, a guide site, a campaign tracker, group blogs. One video text says all enemies are beaten; no wording of the book. Ours: every foe beaten. Photo wanted: adventure book, first page of adventure 14 (goal and special rules) | test/pub.test.js: 14 spiders |
| Adventure 14: from round 2 a spider beside an acolyte turns into elite bats, two for an elite |  | in | test/pub.test.js: 14 spiders |
| Adventure 14: lost when the thrower drops out |  | in | test/pub.test.js: 14 spiders |
| Adventure 15, goal: every table and every foe |  | in | test/pub.test.js: 15 tables |
| Adventure 15: tables (2 + L) x C / 2 rounded up; which of them send foes depends on C |  | in | test/pub.test.js: 15 tables |
| Adventure 15: an acolyte swallows one of them at the end of the round, an elite bat comes, the acolyte is stunned |  | in | test/pub.test.js: 15 tables |
| Adventure 15: three tables open four doors |  | in | test/pub.test.js: 15 tables |
| Adventure 16, goal: two waves, then hold the last |  | not public: Searched: excerpts of the adventure book, player wiki, two open data sets, forum threads of this adventure, video descriptions, a guide site, a campaign tracker, group blogs. Ours: two waves beaten, then two rounds against the third; with all three to beat no floor plan of ours was ever won. Photo wanted: adventure book, first page of adventure 16 (goal and special rules) | test/pub.test.js: 16 three waves |
| Adventure 16: the waves by party size; the second leaves bats, the third elite floaters |  | in | test/pub.test.js: 16 three waves |
| Adventure 16: a lift: the middle of the map sinks one floor each round past a fixed platform |  | not public: One garbled public text only: which hexes sink and what stands there is not in it, so it is not in the game. Photo wanted: adventure book, pages of adventure 16 |  |
| Adventure 17, goal: the boss |  | in | test/pub.test.js: 17 a ghoul |
| Adventure 17: a foe comes each round, by odd and even rounds |  | in | test/pub.test.js: 17 a ghoul |
| Adventure 17: any figure may cross the gap before the boss for 4 movement |  | in: One way or both is not said; ours: toward the boss and back | test/pub.test.js: 17 the gap |
| Adventure 18, goal: loot C treasure tiles, then all heroes on a way out at the same time; one hero down is lost |  | in | test/pub.test.js: 18 each chest |
| Adventure 18: each chest wakes an elite guard, the last needed one two more |  | in | test/pub.test.js: 18 each chest |
| Adventure 19, goal: break four nests and take what they hide |  | in | test/pub.test.js: 19 nests |
| Adventure 19: nests (1 + L) x C; a chest lies where each stood |  | in | test/pub.test.js: 19 nests |
| Adventure 20, goal: five of twelve search spots |  | in | test/pub.test.js: 20 twelve crates |
| Adventure 20: what each spot hides |  | in | test/pub.test.js: 20 twelve crates |
| Adventure 20: a spot is searched from beside, once |  | in | test/pub.test.js: 20 twelve crates |
| Adventure 21, goal: four thralls |  | in | test/pub.test.js: 21 four thralls |
| Adventure 21: five tables 2 x C - 1; the last one broken shows a thrall |  | in | test/pub.test.js: 21 four thralls |
| Adventure 21: spiders with Shield L + 2 until the thrall of their room falls |  | in | test/pub.test.js: 21 four thralls |
| Adventure 21: near the last one every step hurts for half the level |  | in | test/pub.test.js: 21 four thralls |
| Adventure 22, goal: every foe |  | in | test/pub.test.js: 22 the Matron |
| Adventure 22: she loses half of C and drops two spiders each round |  | in | test/pub.test.js: 22 the Matron |
| Adventure 22: lost when her hero drops out |  | in | test/pub.test.js: 22 the Matron |
| Adventure 23, goal: three fights |  | in | test/pub.test.js: 23 three fights |
| Adventure 23: one hero fights, the others sit in the stands; the second and third fight come when the board is empty |  | in | test/pub.test.js: 23 one hero |
| Adventure 23: the bigger half of the crowd gives its side half the difference, rounded up, on every attack |  | in | test/pub.test.js: 23 fans: half for each side |
| Adventure 23: 2 x (C - 1) damage or healing wins a grey fan; a hurt hero or a friend who interferes loses the nearest blue one |  | in | test/pub.test.js: 23 fans: 2 x (heroes - 1) |
| Adventure 23: how many fans stand round the ring |  | not public: Searched as for adventure 10. Ours: 8, half and half. Photo wanted: the map of adventure 23 | test/pub.test.js: 23 fans: half for each side |
| Adventure 24, goal: every wave |  | in | test/pub.test.js: 24 wards |
| Adventure 24: three wards 2 x L + 4 that foes attack; heroes may lose cards for them |  | in | test/pub.test.js: 24 wards |
| Adventure 24: two more waves |  | in | test/pub.test.js: 24 wards |
| Adventure 24: lost when a ward breaks or its hero drops out |  | in | test/pub.test.js: 24 wards |
| Adventure 24: black sand at the end of a round costs 1 + half the level, rounded up |  | in: Which half of the map is sand is not public: ours. Photo wanted: the map of adventure 24 | test/pub.test.js: 24 the black sand |
| Adventure 25, goal: twelve pillars, then out |  | in | test/pub.test.js: 25 pillars |
| Adventure 25: pillars L + C; a room without pillars falls: 10 damage and out to the nearest hex |  | in | test/pub.test.js: 25 pillars |
| Adventure 25: the monks only die with their room |  | in | test/pub.test.js: 25 pillars |
| Adventure 25: lost when any hero drops out |  | in | test/pub.test.js: 25 pillars |
| Adventure 25: a room falls at the end of the round in which its last pillar breaks, door and all |  | in: The public text names pillars; a door that breaks on its own is not in it | test/pub.test.js: 25 pillars |
| Contents of the 16 numbered chests |  | in | test/pub.test.js: 16 chests |
| One person plays alone: leads two or more heroes |  | ours: the books have no rule for one player; the screen asks for 2 to 4 heroes | test/start.test.js |
| Heroes of the bigger box may join from the fourth adventure on with 40 gold, 10 XP and a perk |  | ours: Needs the hero cards of another box, which are not part of this one: not built on purpose |  |

### Extra adventure of 2021 (2021, not built): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| One adventure on a map of the base box, its own foes and story | 1 | 0 | not public: its existence, year and "a map already in the book" are public; searched the player wiki, two open data sets, shop pages and the forum listing: no foes, no rules | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up, goal and special rules of the extra adventure | adds: one more adventure | not public: as above; a photo of the sheet would do |  |

### Extra adventure of 2023 (2023, not built): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| One adventure on a map of the base box, its own foes and story | 1 | 0 | not public: its existence, year and "a map already in the book" are public; searched the player wiki, two open data sets, shop pages and the forum listing: no foes, no rules | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up, goal and special rules of the extra adventure | adds: one more adventure | not public: as above; a photo of the sheet would do |  |
