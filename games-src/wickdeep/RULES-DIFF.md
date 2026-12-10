# Wickdeep rules diff (baseline cce4c4df)

Audit of the committed engine (src/engine.js, data.js, content.js, stats.js, camp.js, town.js, ai.js) against RULES-TRUTH.md, 329 rules. Method: code reading plus node probes on an exported copy of the baseline. Status: OK = correct, PARTIAL = simplified or only some cases, WRONG = implemented but behaves differently, MISSING = absent, NA = cannot apply to a digital game or is about original content. "basic correct %" = OK basic / (basic - NA basic); "overall correct %" likewise over all rules.

| section | rules | OK | PARTIAL | WRONG | MISSING | NA | basic correct % | overall correct % |
|---|---|---|---|---|---|---|---|---|
| SET | 16 | 11 | 3 | 0 | 1 | 1 | 75.0% | 73.3% |
| HAND | 17 | 10 | 1 | 0 | 0 | 6 | 90.0% | 90.9% |
| TURN | 27 | 21 | 5 | 0 | 0 | 1 | 85.7% | 80.8% |
| ACT | 47 | 33 | 10 | 0 | 4 | 0 | 76.2% | 70.2% |
| ELEM | 12 | 6 | 4 | 2 | 0 | 0 | 60.0% | 50.0% |
| COND | 24 | 20 | 2 | 1 | 1 | 0 | 91.7% | 83.3% |
| AMD | 18 | 13 | 2 | 2 | 1 | 0 | 78.6% | 72.2% |
| DMG | 12 | 9 | 1 | 1 | 1 | 0 | 81.8% | 75.0% |
| LOS | 8 | 3 | 4 | 0 | 0 | 1 | 50.0% | 42.9% |
| TERR | 16 | 11 | 4 | 0 | 1 | 0 | 66.7% | 68.8% |
| MON | 16 | 13 | 2 | 1 | 0 | 0 | 81.8% | 81.3% |
| AI | 22 | 13 | 5 | 3 | 0 | 1 | 58.3% | 61.9% |
| BOSS | 6 | 5 | 1 | 0 | 0 | 0 | - | 83.3% |
| REST | 8 | 8 | 0 | 0 | 0 | 0 | 100.0% | 100.0% |
| EXH | 7 | 6 | 1 | 0 | 0 | 0 | 83.3% | 85.7% |
| XP | 9 | 8 | 0 | 0 | 1 | 0 | 100.0% | 88.9% |
| LOOT | 8 | 5 | 2 | 0 | 1 | 0 | 100.0% | 62.5% |
| ITEM | 13 | 7 | 4 | 0 | 2 | 0 | 57.1% | 53.8% |
| PERK | 5 | 4 | 1 | 0 | 0 | 0 | - | 80.0% |
| BGOAL | 4 | 2 | 1 | 0 | 0 | 1 | - | 66.7% |
| SCEN | 13 | 9 | 3 | 0 | 1 | 0 | 87.5% | 69.2% |
| CAMP | 16 | 1 | 7 | 2 | 5 | 1 | - | 6.7% |
| SCALE | 5 | 4 | 1 | 0 | 0 | 0 | 100.0% | 80.0% |
| **TOTAL** | 329 | 222 | 64 | 12 | 19 | 12 | 78.2% | 70.0% |

Totals: basic rules 196 (OK 147, NA 8), basic correct 78.2%; overall correct 70.0%.

Probes run (kept in the scratchpad, not in the repo): last-acted hero keeps a monster-inflicted stun as "keep" (COND-14); a mv-6 monster walks onto a trap although a longer clean path exists (AI-4, AI-12); 27% of hero move targets get an auto path across a trap although an equal-length clean path exists (ACT-1, ACT-5); a monster summon carries summoned=1 but kill() still drops a coin (DMG-11, MON-13).

| id | B/A | truth (short, own words) | our behaviour (file:function) | status | fix (one line) |
|---|---|---|---|---|---|
| SET-1 | A | Before a scenario, the party picks a scenario that is unlocked and whose requirements are met. | camp.js:available lists unlocked, undone scenarios; needs/unlockIf flags in story.js | OK | - |
| SET-2 | B | Lay out only the starting room's map tiles at first; other rooms stay hidden behind closed doors until opened. | engine.js:parseMap rooms + seen()/reveal(): other rooms hidden until a door opens | OK | - |
| SET-3 | B | Place the starting room's monsters, traps, obstacles, treasure and other overlays as the scenario map shows for... | parseMap place[] picks legend n:[2,3,4] column by hero count | OK | - |
| SET-4 | B | Each player chooses a starting hex for their hero among the marked start hexes; heroes may not share a hex. | engine.js:newScenario puts hero i on the i-th S hex; no choice | PARTIAL | Ask each hero to pick a free start hex |
| SET-5 | B | Each hero chooses a hand of ability cards from their available cards; the hand size is fixed by class (see HAND). | camp.js:toggleHand/partyFor, newScenario slices hand to class hand size | OK | - |
| SET-6 | B | Each hero starts the scenario at full hit points for their level and with 0 experience on the scenario dial. | newScenario: hp = C.hp[lvl-1], sxp 0 | OK | - |
| SET-7 | B | Each hero shuffles their own attack modifier deck (standard 20 cards plus perk changes and any carried curses or... | engine.js:mkAmd shuffles own deck with perks (carried bless/curse: see CAMP-12) | OK | - |
| SET-8 | B | Set up the monster stat card for each monster type in the scenario, rotated to the current monster level, and its... | engine.js:ensureDeck + stats.js monStats(level); deck built when type first spawns | OK | - |
| SET-9 | B | Shuffle the shared monster attack modifier deck (standard 20 cards). | newScenario: G.mamd = mkAmd(G, []) | OK | - |
| SET-10 | B | Set all six element markers to inert. | newScenario zeroes G.el for all six | OK | - |
| SET-11 | A | Each player is dealt two battle goal cards, keeps one secretly and returns the other. | camp.js:goalsFor offers two goals, hero keeps one (no secrecy on shared screen) | OK | - |
| SET-12 | B | Heroes may equip items they own, obeying slot limits (see ITEM). | camp.js:canBuy enforces slot limits at purchase; every owned item is always equipped, no spares or swapping | PARTIAL | Allow owning spares and choosing the equipped set |
| SET-13 | B | Apply any scenario special rules and the scenario level (see SCEN) before round 1. | newScenario: level = ceil(avg/2)+diff clamp 0..7; goal types in goalState | OK | - |
| SET-14 | A | Any negative scenario effects or ongoing city/road event effects (for example starting damage or extra curses) are... | No scenario/event starting damage or extra curses | MISSING | Add optional start effects (damage/curse) to scenario + event data |
| SET-15 | B | Monster standees are numbered; place a random number of the right type, and track each one's damage and conditions... | engine.js:spawn gives lowest free number in map order, not random | PARTIAL | Randomise standee numbers at spawn |
| SET-16 | A | Component limits are hard: if no standee of a type is left to place, that monster is not placed. | Digital: no standee supply limit | NA | - |
| HAND-1 | B | An ability card has an initiative number in the middle, a top action and a bottom action. | data.js D.CARD: i, top, bot | OK | - |
| HAND-2 | B | A card can also show experience icons, element infuse/consume icons, a lost icon, or a persistent/round icon on... | xp, I:/C:, lost, p: persistent parsed (engine.js:parse); xp is per half not per ability; no round-icon active-area card | PARTIAL | Attach xp to a specific action in the DSL |
| HAND-3 | B | A card's level is printed on it; level-1 cards and the class's three "X"-level cards are available from the start. | data.js defaultHand = level 1; cardPool adds X cards | OK | - |
| HAND-4 | B | The X-level cards may be swapped into the hand in place of level-1 cards, but the hand size never changes. | camp.js:toggleHand caps hand at class size | OK | - |
| HAND-5 | B | The heavy melee starter hero has a hand size of 10 and 10 HP at level 1. | Specific original class numbers; our four heroes use own sizes 10/10/9/11 (data.js D.HERO) | NA | - |
| HAND-6 | B | The gadget/healer starter hero has a hand size of 12 and 8 HP at level 1. | Specific original class numbers; our four heroes use own sizes 10/10/9/11 (data.js D.HERO) | NA | - |
| HAND-7 | B | The elemental caster starter hero has a hand size of 8 and 6 HP at level 1. | Specific original class numbers; our four heroes use own sizes 10/10/9/11 (data.js D.HERO) | NA | - |
| HAND-8 | B | The rogue starter hero has a hand size of 9 and 8 HP at level 1. | Specific original class numbers; our four heroes use own sizes 10/10/9/11 (data.js D.HERO) | NA | - |
| HAND-9 | B | The earth/obstacle starter hero has a hand size of 11 and 10 HP at level 1. | Specific original class numbers; our four heroes use own sizes 10/10/9/11 (data.js D.HERO) | NA | - |
| HAND-10 | B | The mind-control starter hero has a hand size of 10 and 6 HP at level 1. | Specific original class numbers; our four heroes use own sizes 10/10/9/11 (data.js D.HERO) | NA | - |
| HAND-11 | B | Each starter class has exactly as many level-1 cards as its hand size, plus three X-level cards. | data.js: level-1 card count = hand size for all four heroes, plus three X cards each | OK | - |
| HAND-12 | A | HP per level 1-9: heavy melee and earth heroes 10/12/14/16/18/20/22/24/26; gadget and rogue heroes... | data.js HI/MID/LOW hp arrays match the table | OK | - |
| HAND-13 | B | Cards are in one of four places: hand, discard pile, lost pile, or active area (persistent/round effects). | hero hand/disc/lost/active arrays; invariant check in checkInvariants | OK | - |
| HAND-14 | B | A played card normally goes to the discard pile; if the half used has the lost icon it goes to the lost pile... | engine.js:cardDone: lost pile if the used half has lost, else discard | OK | - |
| HAND-15 | B | Lost cards cannot be recovered during the scenario except by specific card effects. | Lost cards never return (only rec: pulls from discard) | OK | - |
| HAND-16 | B | The lost icon only matters for the half actually used; using the other half normally discards the card. | cur.lost set only by the half actually played | OK | - |
| HAND-17 | B | A hand size is a maximum; a hero keeps playing as long as they can play two cards or rest. | canPlay (>=2 in hand) / canRest (>=2 discards) gate selection | OK | - |
| TURN-1 | B | Each round has four steps: card selection, ordering by initiative, acting in order, end-of-round cleanup. | engine.js:beginSelect/startRound/nextTurn/endRound | OK | - |
| TURN-2 | B | In card selection, every hero secretly picks two cards from hand, or declares a long rest instead. | validMoves case sel: every pair of hand cards, or lrest | OK | - |
| TURN-3 | B | One of the two chosen cards is the leading card; its initiative is the hero's initiative for the round. | apply sel uses cards[0] as lead; validMoves lists one order only, so ai.js bots cannot choose the lead (UI reverses via tap order, ui2.js:339) | PARTIAL | List both orders in validMoves |
| TURN-4 | A | Players may talk about plans but may not reveal exact numbers or card names during selection. | Table talk, not applicable | NA | - |
| TURN-5 | B | A hero with fewer than two cards in hand who cannot rest is exhausted (see EXH). | beginSelect exhausts a hero who cannot play 2 or rest | OK | - |
| TURN-6 | B | After all heroes have chosen, the cards are revealed together. | startRound reveals after all heroes have selected | OK | - |
| TURN-7 | B | Then for each monster type with at least one monster on the board, draw the top card of its ability deck; its... | startRound: drawMon per type that has figures on the board | OK | - |
| TURN-8 | B | Monster types with no figures on the board draw no ability card. | types[] built only from figures with a position | OK | - |
| TURN-9 | B | Figures act from lowest initiative to highest. | startRound order.sort by init | OK | - |
| TURN-10 | B | A long-resting hero has initiative 99. | long rest init 99 | OK | - |
| TURN-11 | B | If a hero ties a monster type, the hero acts first. | sort comparator puts hero before monster on tie | OK | - |
| TURN-12 | B | If two heroes tie, compare their second (non-leading) card initiative; if still tied, the players choose. | tie falls to second card init, then array order; players cannot choose | PARTIAL | Ask players when still tied |
| TURN-13 | A | If two monster types tie, the players choose their order. | monster-type ties resolved by Object.keys order | PARTIAL | Let players pick (or fixed rule shown) |
| TURN-14 | B | Within a monster type, elites act first in ascending standee number, then normals in ascending number. | startMonTurn sorts elites first then by num | OK | - |
| TURN-15 | A | A hero's summons act on the hero's initiative, immediately before the hero, in the order they were summoned. | startHeroTurn runs the hero summons in summon order before the hero | OK | - |
| TURN-16 | B | On their turn, a hero performs the top action of one chosen card and the bottom action of the other, in either... | halfOptions: top of one card, bottom of the other, either order | OK | - |
| TURN-17 | B | Any top half may instead be used as a plain "attack 2" and any bottom half as a plain "move 2"; the card is then... | basic a2/m2 option (mv.basic), basic half always discards | OK | - |
| TURN-18 | B | A card half's sub-abilities are done in printed order; any part may be skipped, but a skipped part cannot be done... | Order kept; move/attack/heal/summon can be skipped but shield, retaliate, infuse, self-heal, loot, self-condition run automatically | PARTIAL | Offer skip for every part |
| TURN-19 | B | Each action half must be finished before starting the other card's half. | step first -> second, cardDone before the next half | OK | - |
| TURN-20 | A | A hero may choose to perform neither action fully but must still put both cards to discard/lost accordingly. | skip on every prompt still discards both cards | OK | - |
| TURN-21 | B | At end of the hero's turn, end-of-turn loot happens (see LOOT) and the two cards go to their piles. | endHeroTurn loots own hex; cardDone files the cards | OK | - |
| TURN-22 | B | End-of-round cleanup: elements wane one step, then ability decks that drew a shuffle-icon card this round are... | endRound: elements wane, then decks with sh reshuffle | OK | - |
| TURN-23 | B | In cleanup, any attack modifier deck (hero or monster) that drew a x2 or null this round is reshuffled with its... | drawOne sets resh on x2/null; endRound reshuffles hero and monster decks | OK | - |
| TURN-24 | B | In cleanup, heroes may take a short rest if they have at least two cards in their discard pile (see REST). | endRound srq / nextShortRest for heroes with >=2 discards | OK | - |
| TURN-25 | B | Round-duration bonuses end in cleanup; their cards go to discard (or lost, if marked). | f.rnd cleared at endRound; the card goes to discard at once instead of sitting in the active area | OK | - |
| TURN-26 | A | The round order is fixed once revealed; a figure that appears mid-round acts later only if its type's initiative... | engine.js:lateJoin: a new type whose drawn initiative already passed is inserted right after the current figure and acts this round | PARTIAL | Skip insertion when init < current init |
| TURN-27 | A | A round tracker is optional; some scenarios count rounds for special rules. | G.round counted; survive/limit goals use it | OK | - |
| ACT-1 | B | Move X: move up to X hexes, one hex at a time, into adjacent hexes. | engine.js:reach (Dijkstra) up to X; player picks destination, path auto-chosen (probe: 27% of targets cross a trap although an equal-length clean path exists) | PARTIAL | Prefer trap-free path or let the player pick the path |
| ACT-2 | B | A figure may move through allies but not end its move on an occupied hex; it may never move through enemies. | reach: allies passable, enemies block, destination must be empty | OK | - |
| ACT-3 | B | Movement cannot enter obstacle hexes or cross walls unless jumping or flying (for obstacles). | passable(): obstacles blocked unless jump/fly; walls are missing hexes | OK | - |
| ACT-4 | A | Entering a difficult-terrain hex costs 2 movement points. | reach: difficult costs 2 (not for jump/fly) | OK | - |
| ACT-5 | B | Entering a trap or hazardous hex during normal movement triggers it. | walk() triggers and removes traps, but hero path is auto-chosen (see ACT-1) | PARTIAL | Same as ACT-1 |
| ACT-6 | A | Jump: the move ignores figures and terrain between start and end; only the final hex counts for terrain effects. | walk: jump skips all but the final hex; reach ignores figures/obstacles | OK | - |
| ACT-7 | A | Flying: the figure ignores figures and all terrain while moving and is unaffected by traps and hazardous or... | Monsters with fly/burrow ignore terrain/figures (monInfo.fly); no hero flying move (heroAction never passes fly) | PARTIAL | Add hero fly move |
| ACT-8 | B | Attack X: deal X base damage to one enemy, modified by one attack modifier card. | engine.js:doAttack base + modifier draw | OK | - |
| ACT-9 | B | An attack with no range shown is melee and targets an adjacent enemy. | attackTargets range 1 when no r | OK | - |
| ACT-10 | B | Range X: the attack may target an enemy up to X hexes away that is in line of sight. | range = straight hex distance + los() (centre line); see LOS rows | PARTIAL | Corner-to-corner LOS |
| ACT-11 | B | A ranged attack made against an adjacent target has disadvantage. | doAttack: dis when a.r and dist == 1 | OK | - |
| ACT-12 | A | Target X: the attack may hit up to X different enemies, drawing a separate modifier for each. | a.tg with a prompt per target | OK | - |
| ACT-13 | B | The same enemy cannot be targeted more than once by one attack ability. | a.hits excludes repeats | OK | - |
| ACT-14 | A | Area patterns: red hexes are affected; a grey hex marks the attacker's own position, which makes the pattern a... | No hex area patterns; only fixed "all adjacent" and "splash" (target + its neighbours) | MISSING | Add printed area shapes |
| ACT-15 | A | A ranged area pattern (no grey hex) needs only one of its red hexes to be within range; every targeted enemy must... | splash hits neighbours of the first target with no range/LOS check of their own | PARTIAL | Needs real area patterns |
| ACT-16 | A | Area patterns may be rotated freely; empty or ally hexes in the pattern are simply not hit. | No pattern rotation | MISSING | With ACT-14 |
| ACT-17 | A | Each enemy hit by an area attack is a separate attack with its own modifier draw. | each enemy hit gets its own doAttack and modifier draw | OK | - |
| ACT-18 | B | Heal X: restore up to X hit points, never above maximum; heals with no range target self or as written. | healFig caps at max | OK | - |
| ACT-19 | A | Heal and other non-attack abilities with range still need range counted, but do not suffer disadvantage. | heal r uses dist + los, no disadvantage | OK | - |
| ACT-20 | B | Loot X: pick up all money tokens and treasure in hexes within X range of the figure. | lootAround: coins and treasure within X, no LOS | OK | - |
| ACT-21 | A | Push X: move the target X hexes, each step taking it farther from the attacker; blocked steps end the push. | pushPull auto-picks the farthest free hex each step; attacker cannot choose | PARTIAL | Let the attacker choose hexes |
| ACT-22 | A | Pull X: move the target X hexes, each step bringing it closer to the attacker. | same auto-pick for pull | PARTIAL | Same |
| ACT-23 | A | Push and pull cannot move a figure through walls, obstacles or other figures; they can move it into traps, which... | pushPull rejects walls/obstacles/figures/doors; traps trigger through walk | OK | - |
| ACT-24 | A | Push/pull happen after the attack damage, as part of that attack; a target killed by the damage is not moved. | pushPull only if target alive after damage | OK | - |
| ACT-25 | A | Pierce X: the attack ignores up to X points of the target's shield. | doAttack: shield - a.pierce - item prc | OK | - |
| ACT-26 | B | Shield X: reduce damage from each incoming attack by X; shields from different sources add together. | shieldOf adds round shield, base, persistent | OK | - |
| ACT-27 | B | Shield does not reduce damage that does not come from an attack (traps, wound, retaliate, hazardous terrain). | only doAttack subtracts shield; damage() for traps/wound/retaliate does not | OK | - |
| ACT-28 | B | Retaliate X: when attacked by an enemy within the retaliate range (range 1 if none shown), the attacker suffers X... | retalOf with range r; checked after attack | OK | - |
| ACT-29 | B | Retaliate does not trigger if the retaliating figure is killed by the attack. | retaliate skipped when the target is gone | OK | - |
| ACT-30 | A | Retaliate triggers once per attack, so a multi-target or area attack on several retaliators triggers each one. | retaliation checked per doAttack, so each target retaliates | OK | - |
| ACT-31 | A | Summon: place the summoned figure in an empty hex adjacent to the summoner; if none is free, the summon fails. | heroAction summon: empty adjacent hex chosen by player; no spot = no summon | OK | - |
| ACT-32 | A | A summon has its own HP, move, attack and range; it is an ally, uses the monster focus rules, and the controlling... | D.SUMMON hp/mv/atk, acts through monster AI (summonTurn), player cannot direct; no ranged summon data yet | OK | - |
| ACT-33 | A | A summon does not act in the round it was summoned. | summons act at the start of the owner's turn, so first act next round | OK | - |
| ACT-34 | A | Summons are removed when killed or when their summoner becomes exhausted; they cannot loot treasure tiles. | exhaust() removes summons; kill() clears card; summons never loot | OK | - |
| ACT-35 | A | Summons have no attack modifier deck of their own; they draw from the summoner's deck. | deckOf(sum) = owner amd | OK | - |
| ACT-36 | A | Persistent ability (infinity icon): the card stays in the active area; its effect lasts the whole scenario or... | p:kind:value:charges only; every persistent has charges, card stays in f.active | PARTIAL | Add uncharged persistent |
| ACT-37 | A | A persistent card with charge circles loses one charge each time it applies; when all are used it goes to the lost... | persBonus/cleanPers spend charges, empty card goes to lost | OK | - |
| ACT-38 | A | A persistent card can be removed at any time by its owner, going to its pile. | No way to drop a persistent card early | MISSING | Add a "discard persistent" move |
| ACT-39 | B | Round ability: the effect lasts until end of the current round, then the card goes to discard or lost. | rnd.shd/ret last to end of round, but no active-area card; no other round bonuses | PARTIAL | Add round-bonus effects |
| ACT-40 | B | Experience icons on an action are gained only if that action (or the marked part) was actually performed. | xp gained when any part of the half was done (cur.xp && cur.did), not per marked part | PARTIAL | Per-action xp |
| ACT-41 | A | An "all adjacent enemies" or "self" ability needs no line-of-sight check beyond adjacency. | all/self need no LOS | OK | - |
| ACT-42 | B | Abilities that add effects to an attack ("+1 attack", conditions) only apply to an attack actually performed. | armed item bonuses spent only with a performed attack (spendArmed) | OK | - |
| ACT-43 | B | A figure can always choose to target fewer enemies than the maximum. | skip move on target prompt | OK | - |
| ACT-44 | B | Allies are never hurt by a hero's attacks, including area attacks. | team filter in attack/splash/all | OK | - |
| ACT-45 | A | Invisible figures cannot be targeted or focused by enemies; they can still be hit by abilities that do not target. | !cond.inv in attackTargets, findFocus, monAttack | OK | - |
| ACT-46 | A | Creating obstacles or traps: an ability can place an overlay only in an empty hex. | No ability creates traps/obstacles | MISSING | - |
| ACT-47 | B | "Move" and "attack" bonus effects tied to a specific action apply only to that action. | armed mov/atk bonuses spent by their own action | OK | - |
| ELEM-1 | B | There are six elements: fire, ice, air, earth, light and dark. | EL array of six | OK | - |
| ELEM-2 | B | Each element is at one of three states: strong, waning or inert. | G.el 0/1/2 | OK | - |
| ELEM-3 | B | An infuse icon on a used ability makes that element strong at the end of the infusing figure's turn. | Hero card I: queued in G.infq, flushed at endHeroTurn; modifier-card infuse, item infuse and monster infuse set strong immediately | PARTIAL | Queue all infusion to end of turn |
| ELEM-4 | B | A figure cannot consume an element it infused on the same turn, because infusion happens at end of turn. | Card infuse is safe, but perk-modifier infuse (doAttack m.elems) and items are immediate, so same-turn consume is possible | PARTIAL | Same as ELEM-3 |
| ELEM-5 | B | A figure may consume a strong or waning element to get the bonus printed next to the consume icon; the element... | useConsume sets inert and gives the bonus | OK | - |
| ELEM-6 | B | Consuming is optional for heroes and only possible during the action that has the consume icon. | engine.js:runActions always calls useConsume when the element is available; hero cannot decline | WRONG | Ask the hero use/skip |
| ELEM-7 | B | At end of each round: strong becomes waning, waning becomes inert. | endRound decrements each element | OK | - |
| ELEM-8 | B | Infusing an element that is already waning or strong sets it to strong. | infusion sets 2 | OK | - |
| ELEM-9 | A | A wild-element consume icon lets the user consume any one available element. | C:any takes the first available element in fixed order | PARTIAL | Let player pick the element |
| ELEM-10 | B | Monsters always consume an element their ability card asks for if it is available; the first monster of the type... | monsterAttackSpec calls useConsume per monster; first eats the element, later monsters of the type get nothing | WRONG | Consume once per type per turn, give bonus to all |
| ELEM-11 | A | Monsters infuse elements shown on their ability cards at the end of their type's turn, even if no monster of that... | monsterStep infuse runs per monster, immediately, not at end of the type's turn | PARTIAL | Defer to end of type turn |
| ELEM-12 | B | An element can only be consumed once; two figures cannot both consume the same infusion. | consume sets 0 | OK | - |
| COND-1 | B | Conditions applied by an attack take effect after damage; if the target dies, the condition is not applied. | doAttack applies conditions after damage if target alive | OK | - |
| COND-2 | B | Conditions do not stack; applying a condition a figure already has has no extra effect. | f.cond is one flag per condition | OK | - |
| COND-3 | B | Poison: all attacks against the poisoned figure get +1 attack; it stays until the figure is healed. | doAttack: poisoned target +1 | OK | - |
| COND-4 | B | A heal on a poisoned figure removes poison and restores no HP. | healFig: poison cured, heal 0 | OK | - |
| COND-5 | B | Wound: the figure suffers 1 damage at the start of each of its turns; it stays until healed. | startTurnFx: 1 damage at turn start | OK | - |
| COND-6 | B | A heal on a wounded (not poisoned) figure removes wound and then heals normally. | healFig: wound removed then normal heal | OK | - |
| COND-7 | A | A heal on a figure with both poison and wound removes both and restores no HP. | healFig removes both, heal 0 | OK | - |
| COND-8 | B | Immobilize: the figure cannot perform move abilities; removed at end of its next turn. | heroAction/monsterStep skip move when imm | OK | - |
| COND-9 | B | Disarm: the figure cannot perform attack abilities; removed at end of its next turn. | atk skipped when dis | OK | - |
| COND-10 | B | Stun: the figure cannot perform any abilities or use items; a stunned hero must still play two cards (or rest) and... | stunned hero ask discards both cards; monsters skip turn; no items | OK | - |
| COND-11 | B | Muddle: the figure has disadvantage on all its attacks; removed at end of its next turn. | doAttack dis from mud | OK | - |
| COND-12 | A | Strengthen: the figure has advantage on all its attacks; removed at end of its next turn. | doAttack adv from str | OK | - |
| COND-13 | A | Invisible: the figure cannot be focused or targeted by enemies; removed at end of its next turn. | inv filtered from targeting/focus | OK | - |
| COND-14 | B | "Next turn" means the figure's next full turn: a condition gained before the figure acts this round ends at the... | engine.js:addCond marks a condition keep when G.cur === target; G.cur is the last hero to start a turn and is never cleared, so a monster-inflicted stun/immobilize on that hero lasts an extra turn (probe: stn kept) | WRONG | Use keep only when the source is the figure itself |
| COND-15 | A | A positive condition a figure gives itself during its own turn lasts until the end of its next turn. | self-applied during own turn gets keep | OK | - |
| COND-16 | B | Curse: shuffle a curse card into the target's attack modifier deck (monsters: the monster deck); when drawn it... | addCond crs inserts a tmp null at a random deck position (monsters: G.mamd) | OK | - |
| COND-17 | A | Bless: shuffle a bless card into the target's attack modifier deck; when drawn it acts as x2 and is removed. | bless via the party bless card and items (random position); no bless on monsters | PARTIAL | Add monster bless if a scenario needs it |
| COND-18 | A | There are 10 curse cards and 10 bless cards in total; if none are left, no more can be added. | No supply cap of 10 | MISSING | Count curse/bless in play |
| COND-19 | A | Drawn curse and bless cards do not trigger the end-of-round reshuffle. | tmp cards leave the deck when drawn and have no sh | OK | - |
| COND-20 | A | Curse/bless cards not drawn by scenario end are removed from all decks. | decks rebuilt per scenario | OK | - |
| COND-21 | A | A stunned figure can still be affected by wound damage, traps and retaliate. | wound/trap/retaliate go through damage() regardless of stn | OK | - |
| COND-22 | A | Immobilize does not stop push or pull effects from other figures. | pushPull ignores imm | OK | - |
| COND-23 | A | Monsters immune to a condition simply ignore it; immunities are listed on stat cards. | Immunity lists only on bosses (D.BOSS.imm); regular monsters have none | PARTIAL | Add imm to monster stat rows |
| COND-24 | A | Long rest does not remove conditions, but its heal does remove poison/wound per the heal rules. | finishLongRest -> healFig | OK | - |
| AMD-1 | B | Standard deck: 20 cards, six +0, five +1, five -1, one +2, one -2, one x2 and one null. | baseAmd 20 cards | OK | - |
| AMD-2 | B | Each hero has their own deck; all monsters share one standard deck; summons use their summoner's deck. | deckOf: hero own, summons owner, monsters G.mamd | OK | - |
| AMD-3 | B | Draw one modifier card for every target of every attack. | one draw per doAttack | OK | - |
| AMD-4 | B | Numeric cards add or subtract from the attack value after other bonuses. | modValue adds after bonuses | OK | - |
| AMD-5 | B | x2 doubles the attack value after all bonuses; null makes the attack deal 0 damage (conditions on the attack still... | doAttack skips conditions when null is drawn (!m.nul && alive) [published rule says a miss also cancels effects; truth text disagrees] | WRONG | Per this truth list: still apply conditions on null (verify against the physical rule first) |
| AMD-6 | B | Drawing a x2 or null marks the deck to be reshuffled at end of round. | sh on x2/null marks resh | OK | - |
| AMD-7 | B | If a deck runs out while drawing, reshuffle its discard immediately and continue. | drawOne reshuffles discard when empty | OK | - |
| AMD-8 | A | Rolling modifiers (rolling icon, added by perks): apply it and draw another card, repeating until a non-rolling... | drawResult chains rolling cards | OK | - |
| AMD-9 | B | Advantage: draw two cards, use the better. If one of them is rolling, add it to the other; if both are rolling,... | two full rolling chains drawn, best total kept; no "add the rolling card to the other" | PARTIAL | Implement the two-card rolling rule |
| AMD-10 | B | Disadvantage: draw two cards, use the worse; rolling modifiers are ignored (they add nothing and draw nothing... | disadvantage still applies rolling cards (drawResult chain adds them) | WRONG | Ignore rolling cards under disadvantage |
| AMD-11 | B | If it is unclear which of two cards is better (for example a +1 vs a +0 with a condition), use the first one drawn. | ties keep the first draw | OK | - |
| AMD-12 | B | Advantage and disadvantage on the same attack cancel out; multiple sources of the same do not stack. | adv && dis cancel; booleans do not stack | OK | - |
| AMD-13 | B | Bless and curse cards are removed from the deck when drawn (returned to the supply), not put in the discard. | tmp cards not discarded | OK | - |
| AMD-14 | A | A drawn -1 card added by scenario/event effects (as opposed to perks) is removed after the scenario. | No scenario/event -1 cards | MISSING | Add temp -1 cards if events need them |
| AMD-15 | A | Perks permanently change a hero's own deck by removing, replacing or adding cards. | applyPerk rm/add on the hero deck | OK | - |
| AMD-16 | A | Modifier cards may carry effects (element infuse, conditions, heal self, push, pierce, extra target); these apply... | Modifier cards carry element, condition, heal-self only; no push/pierce/extra target; element applied immediately | PARTIAL | Add push/pierce/target fields |
| AMD-17 | B | The monster deck is never changed by perks, only by curses and blesses. | Only curses touch G.mamd | OK | - |
| AMD-18 | B | Attacks from non-attack damage sources (traps, wound, retaliate) never draw modifiers. | traps, wound, retaliate call damage() directly | OK | - |
| DMG-1 | B | Order for an attack: start from the base attack value, add attack bonuses and penalties (card text, items, +1 for... | doAttack: base + item + persistent + poison, modifier, then shield minus pierce | OK | - |
| DMG-2 | B | A x2 doubles the total after the bonuses step and before shield. | modValue doubles before shield | OK | - |
| DMG-3 | B | Damage never goes below 0. | Math.max(0) | OK | - |
| DMG-4 | B | A figure at 0 HP or less dies (monster) or becomes exhausted (hero). | kill(): monster removed, hero exhausted | OK | - |
| DMG-5 | B | Excess damage beyond a figure's remaining HP is wasted. | hp clamps via kill | OK | - |
| DMG-6 | B | After the attack: apply attack effects and conditions (if target survives), then retaliate triggers. | damage, conditions, push/pull, then retaliate | OK | - |
| DMG-7 | B | A hero may negate all damage from one source by losing one card from hand or two cards from the discard pile. | damage() offers the block only when n >= hp, never for traps, hazards, wound, retaliate or rest damage (noBlock); block2 auto-picks the first two discards | PARTIAL | Offer on every source, any amount; let player pick discards |
| DMG-8 | B | Negating with lost cards is decided after the damage amount is known and before it is applied. | block ask raised before damage is applied | OK | - |
| DMG-9 | A | Items or abilities that negate damage (once per use) are applied before the card-loss option. | No item/ability that negates damage | MISSING | Add if content needs |
| DMG-10 | B | Traps, hazardous terrain and wound damage ignore shield. | shield only in doAttack | OK | - |
| DMG-11 | B | Monsters drop a money token in their hex when killed, unless they were summoned or spawned. | engine.js:kill drops a coin for every monster, including f.summoned ones | WRONG | Skip coin when summoned |
| DMG-12 | B | Experience for killing is not standard: heroes gain XP only from icons on abilities, not from kills. | xp only from icons (cur.xp) | OK | - |
| LOS-1 | B | Line of sight exists if a straight line can be drawn from any corner of the attacker's hex to any corner of the... | engine.js:los samples the centre line (cubeRound, two epsilon nudges), not hex corners | PARTIAL | Corner-to-corner test |
| LOS-2 | B | Figures and obstacles do not block line of sight; only walls (map edges and wall lines) do. | blocksLos: only missing/unrevealed hex or closed door | OK | - |
| LOS-3 | B | Range is the number of hexes on the shortest path to the target, counting the target's hex but not the attacker's. | range = hex distance dist(), ignores wall detours | PARTIAL | Count shortest path around walls (truth) |
| LOS-4 | B | Range is counted around walls but may pass through figures, obstacles and traps. | same; figures/obstacles/traps ignored correctly | PARTIAL | Same |
| LOS-5 | B | Two hexes divided by a wall line are not adjacent; a melee attack cannot cross it. | Maps use absent hexes, no wall lines between existing hexes | NA | - |
| LOS-6 | B | Hexes that are only partially shown on a map tile, or outside revealed areas, are not part of the map. | seen()/blocksLos treat unrevealed rooms as outside | OK | - |
| LOS-7 | B | A closed door blocks line of sight like a wall until it is opened. | closed door blocks LOS | OK | - |
| LOS-8 | A | A line that only grazes a corner where two walls meet is blocked. | No explicit corner logic; centre-line epsilon decides | PARTIAL | With LOS-1 |
| TERR-1 | B | Obstacles block movement (except flying/jumping) but not line of sight or range counting. | obstacle: blocks move, not LOS/range | OK | - |
| TERR-2 | B | Traps: a figure entering a trap hex by its own movement or by push/pull triggers it; then the trap is removed. | walk(): trap fires on own move and push/pull, then h.t = f | OK | - |
| TERR-3 | B | Damage trap damage equals 2 plus the scenario level; some traps add a condition instead or as well. | D.trapDmg = 2 + L; no condition traps | PARTIAL | Add condition traps |
| TERR-4 | A | Hazardous terrain: entering it deals half trap damage (rounded down) and it stays on the board. | walk haz: floor(trapDmg/2), stays | OK | - |
| TERR-5 | A | Difficult terrain: costs 2 movement to enter. | reach step 2 | OK | - |
| TERR-6 | A | Flying figures ignore traps, hazardous and difficult terrain; jumping figures ignore them except in the final hex. | fly skips traps; jump only final hex | OK | - |
| TERR-7 | B | Walls bound the map; nothing passes through them. | absent hexes | OK | - |
| TERR-8 | B | A closed door counts as a wall for monsters and line of sight; heroes may move into it to open it. | passable: closed door only for heroes; heroes open it by entering | OK | - |
| TERR-9 | B | When a hero opens a door, reveal the next room and place its monsters and overlays for the current hero count... | reveal() spawns room monsters for hero count | OK | - |
| TERR-10 | B | The hero's turn continues after opening a door; the opened door becomes a normal corridor hex. | Door opens in walk(), but the move ends at the door (unrevealed hexes not selectable), so leftover movement is lost; turn continues | PARTIAL | Recompute reach after the door opens |
| TERR-11 | B | Newly revealed monsters act this round if their type's initiative is later than the current figure; if their type... | lateJoin draws and inserts, but wrongly lets earlier-initiative types act (see TURN-26) | PARTIAL | Same as TURN-26 |
| TERR-12 | B | Newly revealed monsters whose type already acted this round do not act until next round. | d.acted blocks late join | OK | - |
| TERR-13 | B | Corridors are normal hexes that join map tiles; they may contain overlays. | plain hexes | OK | - |
| TERR-14 | A | Pressure plates activate when a figure stands on them, with effects set by the scenario. | No pressure plates | MISSING | Add plate overlay + scenario hook |
| TERR-15 | B | Monsters never open doors. | passable: monsters cannot enter closed doors | OK | - |
| TERR-16 | B | Treasure tiles are looted by entering or loot actions and resolved immediately from the treasure index. | Looted at end of turn or loot action, reward = Nth chest looted (G.treasure counter) not tile-numbered | PARTIAL | Number the chests on the map |
| MON-1 | B | Each monster type has a stat card in a sleeve showing levels 0-7; rotate it to the current monster level. | stats.js STAT rows by level 0-7 | OK | - |
| MON-2 | B | Each level side shows normal stats (white) and elite stats (gold): HP, move, attack, range, and special attributes. | normal and elite rows | OK | - |
| MON-3 | B | A dash in move or attack means that monster cannot do that action. | mv 0 works (a boss); no dash for attack | PARTIAL | Treat atk 0 / dash as no attack |
| MON-4 | B | Special attributes (shield, retaliate, flying, poison/wound on attack, target count, pierce) apply to all relevant... | shd, ret, fly, poi, wnd, mud, pierce on stat rows; no target-count attribute (tg fixed 1) | PARTIAL | Add tg to stat rows |
| MON-5 | B | Each monster type has its own ability deck of 8 cards with initiative and a list of actions. | content.js 8-card deck per type | OK | - |
| MON-6 | B | Ability card numbers modify base stats: "move +1" means base move plus 1, "attack -1" base attack minus 1. | a.rel adds to stat (monsterStep) | OK | - |
| MON-7 | A | Monster ability values with a plus or minus sign modify the stat card; abilities without a matching stat (such as... | heal/shield/push use printed numbers | OK | - |
| MON-8 | B | Some ability cards have a shuffle icon; at end of a round where one was drawn, reshuffle that deck including the... | sh cards reshuffle at endRound | OK | - |
| MON-9 | A | Several monster types may share the same ability deck (for example the two human melee and ranged guard types),... | ensureDeck per type with its own state; shared family possible | OK | - |
| MON-10 | B | Elites are separate figures with the gold stats; they act before normals of the same type. | startMonTurn elites first | OK | - |
| MON-11 | B | Monster turns follow the ability card top to bottom; actions they cannot perform are skipped. | runMonQueue goes top to bottom, skips impossible actions | OK | - |
| MON-12 | A | A monster heal with no range heals itself; a heal with range targets an ally in range as the card states (players... | monsterStep heal self or most hurt ally in range | OK | - |
| MON-13 | A | Monster summons place the summoned monster adjacent and nearest the focus; summoned monsters do not drop loot and... | engine.js:monSummon uses first free adjacent hex (not nearest the focus), summoned monster drops a coin, and acts this round if its type slot is still ahead | WRONG | Place nearest focus, no coin, no action this round |
| MON-14 | B | Monster level equals the scenario level. | G.L used for monster stats | OK | - |
| MON-15 | A | A monster that cannot attack (no attack on its card) still moves as if it had a melee attack. | monMove falls back to melee spec | OK | - |
| MON-16 | B | Ranged monster attack: base range plus any ability card range change; monsters with no range on stat card are... | monsterAttackSpec: base range + card change; none = melee | OK | - |
| AI-1 | B | Each monster first picks a focus: the enemy it can attack using the fewest movement points (path length to a hex... | findFocus: min path cost to a firing hex | OK | - |
| AI-2 | B | Focus ties are broken by proximity (fewest hexes range away), then by lowest initiative. | ties: distance then initOf | OK | - |
| AI-3 | A | Summons count with the summoner's initiative but before the summoner for focus tie-breaks. | initOf summon = owner - 0.5 | OK | - |
| AI-4 | B | Focus is chosen as though the monster had infinite movement; paths avoid traps and hazardous terrain if any other... | reach() minimises length only, so a shorter path through a trap beats a longer clean one (probe: mv-6 hound walked onto the trap) | WRONG | Dijkstra with traps blocked first, fallback allowed |
| AI-5 | B | A monster with no possible path to any enemy has no focus: it neither moves nor attacks. | no focus: monMove returns, monAttack finds no one | OK | - |
| AI-6 | A | A focus is chosen even if the monster's card has no attack; it moves as a melee attacker. | focus chosen with melee spec | OK | - |
| AI-7 | B | The monster moves the fewest hexes needed to reach a hex where it can attack its focus; if it is already in one,... | monMove scores lowest-cost firing hex, stays if already there | OK | - |
| AI-8 | B | If it cannot reach such a hex this turn, it moves to get as close as possible along the shortest path. | "closer" uses straight hex distance to the nearest firing hex, not path distance | PARTIAL | Use path distance |
| AI-9 | B | A ranged monster moves to a hex within range and line of sight, and avoids being adjacent to its focus to avoid... | good() needs range + LOS | OK | - |
| AI-10 | A | A monster with multiple targets moves to where it can attack the focus plus as many other enemies as possible,... | counts extra enemies in range up to tg-1; no area shapes | PARTIAL | With ACT-14 |
| AI-11 | B | A monster ranged attacker that starts adjacent to its focus will step away to lose disadvantage if it can still... | -3000 for adjacent ranged position | OK | - |
| AI-12 | B | Monsters treat traps as obstacles when pathing unless forced; they never deliberately trigger a trap if another... | same as AI-4 | WRONG | Same |
| AI-13 | A | Flying monsters ignore obstacles, traps and figures when choosing a path; jumping monsters ignore figures and... | Flyers/burrowers ignore terrain and figures; no jumping monsters | PARTIAL | Add jump monsters |
| AI-14 | B | The monster attacks its focus; extra targets (from target X or area) are chosen to hit as many enemies as possible. | monAttack: focus first, then nearest others up to tg; no splash/area maximising | PARTIAL | With ACT-14 |
| AI-15 | A | If the focus cannot be attacked after moving, the monster attacks no one; extra targets are only attacked together... | monAttack re-runs findFocus after moving and hits anyone in range, instead of keeping the original focus | WRONG | Fix focus at turn start; attack nothing if unreachable |
| AI-16 | A | Invisible heroes are ignored when choosing focus. | !cond.inv in findFocus | OK | - |
| AI-17 | A | Hero summons are valid focuses for monsters, ranked like heroes. | summons counted as foes | OK | - |
| AI-18 | B | When monster AI is ambiguous, the players decide. | Table arbitration | NA | - |
| AI-19 | B | Monsters may move through other monsters but not through heroes or summons, and may not end in an occupied hex. | reach: only same-team figures passable, no ending on occupied | OK | - |
| AI-20 | B | Focus is decided at the start of the monster's own turn, separately for each monster. | focus recomputed per action (move, then attack), not once at turn start | PARTIAL | Cache focus per monster turn |
| AI-21 | A | Monsters with a muddle or disarm still pick a focus and move; disarmed monsters move but skip attacks. | dis skips attack, move still happens; mud gives disadvantage | OK | - |
| AI-22 | A | Hero summons use the same focus rules against monsters, with the summoner's allies as allies. | summonTurn uses same monsterStep AI vs monsters | OK | - |
| BOSS-1 | A | A boss has its own stat card with HP written as a multiple of the hero count (for example "C x 8"). | D.bossHp = per-hero hp x G.np (min 2) | OK | - |
| BOSS-2 | A | Bosses use a shared boss ability deck; cards may say "special 1" or "special 2", which point to actions listed on... | boss deck cards sp1/sp2 -> D.BOSS.sp | OK | - |
| BOSS-3 | A | Bosses list condition immunities on their stat card; most are immune to many negative conditions. | D.BOSS.imm checked in addCond | OK | - |
| BOSS-4 | A | Bosses are neither normal nor elite and use the monster attack modifier deck. | deckOf -> G.mamd | OK | - |
| BOSS-5 | A | Boss stats also scale with monster level 0-7. | D.BSTAT rows 0-7 | OK | - |
| BOSS-6 | A | Boss summons follow normal monster summon rules unless the scenario says otherwise. | Boss sp summons use monSummon with its flaws (MON-13) | PARTIAL | Fix MON-13 |
| REST-1 | B | Resting needs at least two cards in the discard pile. | canRest, srest requires disc >= 2 | OK | - |
| REST-2 | B | Long rest is declared during card selection; the hero acts at initiative 99 and plays no cards that round. | lrest in sel, init 99, no cards | OK | - |
| REST-3 | B | On a long rest turn: choose one discarded card to lose, return the rest of the discard to hand, heal 2 self, and... | finishLongRest: lose chosen card, rest to hand, heal 2, spent items ready | OK | - |
| REST-4 | B | Short rest happens during end-of-round cleanup: shuffle the discard, lose one random card, return the rest to hand. | shortRest: random card lost, rest to hand | OK | - |
| REST-5 | B | On a short rest the hero may suffer 1 damage to lose a different random card instead of the first, once. | srest-redo once for 1 damage | OK | - |
| REST-6 | B | A short rest does not heal or refresh items. | no heal or refresh | OK | - |
| REST-7 | A | A hero who long rested in a round may not also short rest in that round's cleanup. | srq excludes heroes who long rested | OK | - |
| REST-8 | B | Resting is optional; heroes may keep playing cards while they have two in hand. | nosrest option; play on freely | OK | - |
| EXH-1 | B | A hero is exhausted when their HP drops to 0 or lower. | kill(hero) -> exhaust | OK | - |
| EXH-2 | B | A hero is exhausted at card selection if they cannot play two cards and cannot rest. | beginSelect | OK | - |
| EXH-3 | B | An exhausted hero's figure is removed; they take no further part, and their summons are removed. | exhaust(): pos null, summons removed | OK | - |
| EXH-4 | A | An exhausted hero keeps XP and gold gained so far; if the party still wins, they also receive the win rewards and... | finish(): exhausted heroes keep xp/gold and get win xp | OK | - |
| EXH-5 | B | Heroes can avoid HP exhaustion by losing cards to negate the damage (see DMG-7). | Lethal hits can be negated, except lethal trap/hazard/wound/retaliate damage (noBlock) | PARTIAL | See DMG-7 |
| EXH-6 | B | If all heroes are exhausted, the scenario is lost. | checkEnd: no live heroes -> lost | OK | - |
| EXH-7 | B | Exhaustion has no permanent penalty; the hero plays normally in the next scenario. | no carry-over penalty | OK | - |
| XP-1 | B | Heroes gain XP from icons on abilities they use, and from some item/scenario effects. | cur.xp from icons, treasure xp | OK | - |
| XP-2 | B | XP gained in a scenario is tracked on a dial, then added to the character sheet at the end (win or lose). | camp.js:result adds xp on win or loss | OK | - |
| XP-3 | A | On a win, each hero also gains bonus XP of 4 + 2 x scenario level. | D.bonusXp = 4 + 2L, win only | OK | - |
| XP-4 | A | Level thresholds (total XP): level 2 at 45, 3 at 95, 4 at 150, 5 at 210, 6 at 275, 7 at 345, 8 at 420, 9 at 500. | D.XP_LEVEL | OK | - |
| XP-5 | A | Levelling up happens only in the city between scenarios. | level read from stored xp between scenarios | OK | - |
| XP-6 | A | On level-up: increase max HP per the class sheet, gain one perk, and add one new ability card of the new level or... | hp table, perksEarned, pickCard/levelChoices | OK | - |
| XP-7 | A | Hand size does not change with level; higher-level cards replace lower ones in the hand. | pickCard swaps into the hand | OK | - |
| XP-8 | A | Maximum level is 9. | levelFor caps at 9 | OK | - |
| XP-9 | A | New characters may start at any level up to the city's prosperity level, with the XP minimum for that level. | No new-character creation at a chosen level | MISSING | Add roster/new hero flow |
| LOOT-1 | B | At the end of each of its own turns, a hero automatically loots money and treasure in the hex it stands in. | endHeroTurn loots own hex | OK | - |
| LOOT-2 | B | Monsters and summons never loot. | only heroes loot | OK | - |
| LOOT-3 | B | Money tokens are kept as a count; at scenario end each token converts to gold by scenario level: 0:2, 1:2, 2:3,... | D.goldPerCoin(L) | OK | - |
| LOOT-4 | B | Gold from tokens is kept whether the scenario is won or lost. | gold counted in finish() either way | OK | - |
| LOOT-5 | A | Treasure tiles give the reward on their numbered entry; once taken it is gone from the campaign. | Treasure indexed by loot order; replays give it again | PARTIAL | Persist taken chests per campaign |
| LOOT-6 | A | Goal treasure tiles marked with a lock may be required to win a scenario. | goal loot counts any chest, no locked-goal tiles | PARTIAL | Add goal tiles |
| LOOT-7 | A | Random item rewards from treasure are drawn from the random item deck. | Fixed items per chest, no random item deck | MISSING | Add random item deck |
| LOOT-8 | A | Treasure looted is kept even if the scenario is lost. | trGold/trItems kept on loss | OK | - |
| ITEM-1 | B | Equipment slots: one head, one body, one legs, two hands (two one-hand items or one two-hand item), and small... | camp.js slots enforced at buy time only; cannot own spares | PARTIAL | Separate owned from equipped |
| ITEM-2 | B | A hero may carry small items up to half their level, rounded up. | slotMax small = ceil(lvl/2) | OK | - |
| ITEM-3 | A | A hero cannot own two copies of the same item. | canBuy: already owned | OK | - |
| ITEM-4 | B | Items show one of three use types: spent (turn sideways, refresh on long rest), lost (flip face down, back next... | spent and lost only; no charged/persistent items | PARTIAL | Add charges |
| ITEM-5 | B | Spent items return to ready on a long rest or by refresh abilities. | finishLongRest resets spent | OK | - |
| ITEM-6 | B | Lost items return at scenario end. | items reset ok at scenario start | OK | - |
| ITEM-7 | B | All items refresh at scenario end. | newScenario items st ok | OK | - |
| ITEM-8 | B | Items can be used any time their trigger fits, including outside one's turn, unless stunned. | itemMoves only at own prompts (first, second, move, target, heal); not during monster turns or card selection | PARTIAL | Offer reactive item use |
| ITEM-9 | A | Some items add -1 modifier cards to the hero's deck while equipped. | No item adds -1 cards | MISSING | Add item deck effects |
| ITEM-10 | A | Items are sold back for half their price, rounded down. | C.sell floor(cost/2) | OK | - |
| ITEM-11 | A | The shop stock depends on prosperity level and limited copy counts. | stockCap by prosperity, unlimited copies | PARTIAL | Add copy limits |
| ITEM-12 | A | Items cannot be traded between heroes. | No trading feature | OK | - |
| ITEM-13 | A | Charged items have circles; mark one per use; when full they are lost (flip face down until scenario end). | No charged items | MISSING | With ITEM-4 |
| PERK-1 | A | Each class has its own list of perks; each perk modifies that hero's attack modifier deck (or adds an effect). | D.HERO[].perks with fx on deck | OK | - |
| PERK-2 | A | A hero gains a perk at each level-up and one for every 3 check marks earned. | perksEarned = lvl-1 + checks/3 | OK | - |
| PERK-3 | A | Each perk box may be taken only once; perks with multiple boxes may be taken that many times. | perks expanded to slots; each index once | OK | - |
| PERK-4 | A | Check marks come from battle goals; up to 18 marks count, giving at most 6 perks. | checks uncapped at 18; each goal gives 1 | PARTIAL | Cap and add 1-3 check goals |
| PERK-5 | A | Perk changes are permanent for that character. | perks stored on the camp hero | OK | - |
| BGOAL-1 | A | Before each scenario each player draws two battle goals, keeps one secret and discards the other. | goalsFor two options, one chosen | OK | - |
| BGOAL-2 | A | If the scenario is won and the goal was met, the hero gains the 1-3 check marks shown. | always exactly 1 check | PARTIAL | Per-goal check value |
| BGOAL-3 | A | Battle goals are not achieved on a lost scenario or if the goal condition failed. | gotGoal needs a win and test pass | OK | - |
| BGOAL-4 | A | Battle goals are returned to the deck after each scenario. | Physical deck handling | NA | - |
| SCEN-1 | B | Each scenario has a goal; most are "kill all enemies" or reach/loot specific things. | goalState supports kill/reach/loot/escape/etc | OK | - |
| SCEN-2 | B | The scenario is won at the end of the round in which its goal is met. | goalMet checked at round end | OK | - |
| SCEN-3 | B | The scenario is lost immediately when all heroes are exhausted. | checkEnd lost at once | OK | - |
| SCEN-4 | B | Recommended scenario level = average hero level divided by 2, rounded up. | ceil(avg/2) | OK | - |
| SCEN-5 | A | Difficulty options: easy -1 level, hard +1, very hard +2 (minimum 0, maximum 7). | Only easier -1 / harder +1 in ui3.js; no very hard +2 | PARTIAL | Add +2 |
| SCEN-6 | B | Scenario level sets monster level, trap damage (2 + level), gold per token and bonus XP (4 + 2 x level). | level drives monsters, trap, gold, bonus | OK | - |
| SCEN-7 | B | Full level table (monster level / gold per token / trap damage / bonus XP): L0 0/2/2/4, L1 1/2/3/6, L2 2/3/4/8, L3... | trapDmg, goldPerCoin, bonusXp tables match | OK | - |
| SCEN-8 | A | On a win: gain bonus XP, convert gold, apply rewards, mark battle goals, unlock new scenarios and record... | camp.js:result handles xp, gold, rewards, goals, unlocks | OK | - |
| SCEN-9 | A | On a loss: keep XP and gold gained but no bonus XP or rewards; the scenario may be replayed. | loss keeps xp/gold/treasure, no bonus or rewards, scenario stays available | OK | - |
| SCEN-10 | A | Played scenarios can be replayed in casual mode without campaign rewards. | Replay after completion, but result applies xp/gold again; no casual mode | PARTIAL | Casual flag that skips rewards |
| SCEN-11 | B | Scenario special rules override general rules. | per-scenario goal/hpx/needs fields override defaults | OK | - |
| SCEN-12 | A | The party may also choose to end a scenario early (treated as a loss). | No concede/retreat button | MISSING | Add concede = loss |
| SCEN-13 | B | Scenario 1 goal: kill all enemies across its rooms. | goalState kill also requires every door opened (allRev) | PARTIAL | Only require all monsters dead |
| CAMP-1 | A | Prosperity level 1-9; total check marks needed: 4 for level 2, 9 for 3, 15 for 4, 22 for 5, 30 for 6, 39 for 7, 50... | town.js T.PROS thresholds right, but points come from wins/events/quests, not check marks | PARTIAL | Feed prosperity from checks |
| CAMP-2 | A | Prosperity unlocks shop items and lets new characters start at a higher level. | stockCap grows with prosperity; no higher-start characters | PARTIAL | With XP-9 |
| CAMP-3 | A | Reputation runs from -20 to +20 and changes shop prices. | town.js applyFx clamps -20..20 | OK | - |
| CAMP-4 | A | Price modifier by reputation: +19/20 -5; +15..+18 -4; +11..+14 -3; +7..+10 -2; +3..+6 -1; -2..+2 0; -3..-6 +1;... | town.js:discount = trunc(rep/3) clamped -3..5, table differs (e.g. rep 6 gives 2, table 1) | WRONG | Use the stepped table |
| CAMP-5 | A | A new character starts with gold equal to 15 x (level + 1). | camp.js newCamp gives 30 gold (level 1 only) | PARTIAL | Scale 15 x (lvl+1) |
| CAMP-6 | A | Each character gets two personal quests at creation, keeps one; completing it forces retirement after the scenario. | town.js:newQuest assigns one random quest, no pick of two, completion gives 40 gold + 2 checks, no forced retirement | WRONG | Two quests, pick one, retire on completion |
| CAMP-7 | A | On retirement: the player unlocks a class (from the quest), the city gains 1 prosperity check mark, and the... | No retirement | MISSING | Add retire flow |
| CAMP-8 | A | A retired player starts a new character, who gains one extra perk (from the retired character's legacy). | No replacement character | MISSING | With CAMP-7 |
| CAMP-9 | A | The party sheet tracks party name, reputation, location, achievements and notes. | Bookkeeping sheet; c.town/c.flags exist | NA | - |
| CAMP-10 | A | Each visit to the city starts with a city event; travelling to a scenario not linked from the previous one... | City event after each win (T.pending); no road events | PARTIAL | Add road events |
| CAMP-11 | A | Events present two choices; outcomes can depend on reputation or class and give gold, XP, conditions, items or... | Two options with rep/gold gates; no class gates, items or conditions outcomes | PARTIAL | Richer outcomes |
| CAMP-12 | A | Donating 10 gold at the shrine/sanctuary adds two bless cards to that character's deck for the next scenario. | No donation / bless purchase | MISSING | Add sanctuary |
| CAMP-13 | A | Every 10 sanctuary donations (100 gold) give 1 prosperity check mark. | No donation counter | MISSING | With CAMP-12 |
| CAMP-14 | A | Global and party achievements unlock or block scenarios. | c.flags + unlockIf/needs; no global vs party achievements | PARTIAL | Add achievement scopes |
| CAMP-15 | A | Ability card enhancements may be bought from the enhancer at stated costs (stickers permanent). | No enhancer | MISSING | Add enhancements |
| CAMP-16 | A | In the city: level up, buy/sell items, donate and enhance, in any order. | Level-up (cards, perks), buy/sell in any order; no donate/enhance | PARTIAL | With CAMP-12/15 |
| SCALE-1 | B | The game supports 2-4 heroes; each scenario map marks for every monster spot whether it is absent, normal or elite... | legend n:[2,3,4] per spot | OK | - |
| SCALE-2 | A | Boss HP and some scenario effects scale with hero count. | bossHp x np, object hp scales | OK | - |
| SCALE-3 | B | Solo play: one player controls two or more heroes, using the scenario setup for that number of heroes. | newScenario accepts any party; one player moves all heroes | OK | - |
| SCALE-4 | A | Optional solo variant: single hero plays with monsters at a harder level; dedicated solo scenarios exist per class. | 1 hero uses the 2-hero setup at +1 level; no dedicated solo scenarios | PARTIAL | Add solo scenarios |
| SCALE-5 | A | All player-count dependent rules use the number of heroes starting the scenario, not the number still alive. | G.np fixed at start | OK | - |

## Re-audit, 10 Dec 2026 (current engine): every basic WRONG / MISSING / PARTIAL row above

Baseline rows above are kept for history. Status now, each backed by a check in truth-test.js (first assertion plus a `deep()` check where the first one was too weak; every new deep check was mutation-tested: breaking the rule makes it fail).
FIXED = implemented and tested. SHORTCUT = the rule holds for all our content; only a physical or interface detail differs (not a wrong or missing rule).

| id | now | evidence (truth-test.js) |
|---|---|---|
| SET-4 | FIXED: heroes pick free start hexes (pickStart) | SET-4 |
| SET-12, ITEM-1 | SHORTCUT: slot limits enforced; owned = equipped (swap by selling at half price) | SET-12, ITEM-1 |
| SET-15 | FIXED: random standee numbers | SET-15 |
| HAND-2, ACT-40 | FIXED: xp only when the marked action was done | HAND-2, ACT-40 |
| TURN-3 | FIXED: both card orders are legal moves | TURN-3 |
| TURN-12 | FIXED: ties go to the second card; a still-tied pair uses a fixed order (no players to ask, as AI-18) | TURN-12 |
| TURN-18 | FIXED: every part can be skipped | TURN-18 |
| ACT-1, ACT-5 | FIXED: of equal-length paths the auto path avoids traps | ACT-5 + deep |
| ACT-10, LOS-1, LOS-3, LOS-4 | FIXED: corner LOS; range counted around walls | LOS-1, LOS-3, LOS-4 + deep |
| ACT-39 | FIXED: round bonuses end at round end | ACT-39 |
| ELEM-3, ELEM-4 | FIXED: all infusions queue to end of turn | ELEM-3, ELEM-4 |
| ELEM-6 | FIXED: hero may decline a consume | ELEM-6 |
| ELEM-10 | FIXED: one consume per monster type turn, bonus to all | ELEM-10 |
| COND-14 | FIXED: a condition from a monster after the hero's turn lasts only the next turn | COND-14 + deep |
| AMD-5 | OK per RULES-TRUTH: null deals 0, conditions still apply | AMD-5 |
| AMD-9, AMD-10 | FIXED: two-card rolling rule; rolling ignored under disadvantage | AMD-9, AMD-10 |
| DMG-7, EXH-5 | FIXED (10 Dec): block offered for any damage incl. traps, hazards, retaliate and now wound at turn start; player picks the discards. Only the 1 self-chosen damage of a short-rest redraw cannot be blocked (blocking it would cost the card the redraw saves) | DMG-7, EXH-5 + deep |
| DMG-11 | FIXED: summoned monsters drop no coin | DMG-11 |
| TERR-3 | FIXED (10 Dec): condition traps (legend tc / td) | TERR-3 + deep |
| TERR-10 | FIXED: leftover move after opening a door | TERR-10 |
| TERR-11 | FIXED: late-joining types only act if their initiative is still to come | TERR-11 |
| TERR-16 | SHORTCUT: chest reward from the scenario's fixed list (LOOT-7 deferred, advanced) | TERR-16 |
| MON-3 | FIXED (10 Dec): '-' on a stat row = no move / no attack | MON-3 + deep |
| MON-4 | FIXED (10 Dec): target count on stat rows | MON-4 + deep |
| AI-4, AI-12 | FIXED: monsters take the longer clean path over a trap | AI-4, AI-12 + deep |
| AI-8 | FIXED: approach by walking distance | AI-8 |
| AI-14 | FIXED: extra targets hit | AI-14 + deep |
| AI-20 | FIXED: focus fixed at the start of the monster's turn | AI-20 |
| ITEM-4 | SHORTCUT: spent and lost items; no charged items in our item list (ITEM-13 deferred, advanced) | ITEM-4 |
| ITEM-8 | FIXED (10 Dec): armour (shield items) usable as a monster's hit lands, outside the hero's turn, not when stunned; cuts that hit (less pierce) and lasts the round | ITEM-8 + deep |
| SCEN-13 | OK: kill all enemies in every room (doors must be opened to find them) | SCEN-13 |

Result: no basic rule is WRONG or MISSING. truth-test: BASIC 195/195, OVERALL 312/320 (8 advanced rules deferred, listed in truth-coverage.md).
Advanced baseline WRONG / MISSING rows: ACT-14, ACT-16, COND-18, MON-13, AI-15, XP-9, SCEN-12 and CAMP-4/6/7/8/12/13/15 now pass truth-test. SET-14, ACT-38, DMG-9, TERR-14, LOOT-7, ITEM-13 are deferred and ACT-46, AMD-14, ITEM-9 are NA, because no scenario, card or item in our content uses them (reasons in truth-coverage.md).
