# Basileia vs the original: rule-by-rule (fidelity pass, 11 Dec 2026)

Owner verdict: "it is not like the real game". This table checks every rule a player of the original two-player war game (second edition)
would look for, written with our names only (Empire = free side, Night Court = shadow side, Embassy = the company, relic, Watch = hunt,
Lamps = the three rings that change a die). Sources: public second-edition rulebook text and an independent open-source rules engine,
read for mechanics only; nothing copied. **core** = a regular player would notice within one game.

Status before this pass: 8 wrong/missing (6 core). After: 0 wrong, 0 missing core rules; 4 explicit simplifications (end of file).

## Setup and map
| Real (our names) | Ours | Status | Core |
|---|---|---|---|
| 104 regions, 5 Empire + 3 Night Court nations; 8/4 and 8/2 strongholds/cities, 2 fortifications; 20/18 VP on the map | same (map.js, own geography) | ok | yes |
| Starting armies per nation, e.g. the capital 3 Skutatoi 1 Cataphract 1 Strategos, Throne fortress 4/1 + 1 Lamp Wraith, reserves per nation | identical counts per region and reserves (data.js SETUP/REINF; 45/30/20 and 72/18/8) | ok | yes |
| Politics start: four Empire nations 3 steps, the capital 2; Throne and Cult 1, Corsairs 2; only the Monks and all Court nations awake | same | ok | yes |
| Embassy starts in the Monks' valley, hidden, progress 0, Corruption 0, 7 heroes, guide the level-3 lamplighter | same | ok | yes |
| One card from each of your two decks at the start of every turn (turn 1 included), hand limit 6 | same | ok | yes |

## Action dice
| Real (our names) | Ours | Status | Core |
|---|---|---|---|
| Empire die: Envoy x2, Levy, Legion (Levy/March), Decree, Any; no plain March face | same | ok | yes |
| Night Court die: Envoy, March, Levy, Legion, Decree, Watch, one each | same ([unverified] mark resolved: only the Empire die repeats a face) | ok | yes |
| Pools: Empire 4 (+1 crowned ranger, +1 kindled lamplighter, max 6); Court 7 (+1 per minion, max 10); gain/loss from next turn | same | ok | yes |
| Rolled Watch faces go to the Watch box | same | ok | yes |
| Actions alternate, Empire first; the side with fewer dice left may pass | same | ok | yes |
| Envoy: move/hide the Embassy, separate or move heroes, move all Lamp Wraiths and minions, move/attack with a led army, play a character card | same | ok | yes |
| March: move up to two armies one region, or attack with one, or play an army card | same | ok | yes |
| Levy: stir a nation (sleeping nations stop one short of war), raise 1 Cataphract / 2 Skutatoi / 2 Strategoi / 1+1 in different free settlements of nations at war, bring a minion, play a levy card | same | ok | yes |
| Decree: draw from either deck or play any card. Any: any face, or bring the crowned ranger / kindled lamplighter | same | ok | yes |
| Lamps: once per turn per side; Empire may not make Any; used Lamp passes to the Court, used again once, then discarded | same | ok | yes |
| Court Lamp may make the **Watch** face (die goes into the Watch box) | was forbidden | **wrong -> fixed** (row 69) | yes |
| Empire Lamp cannot make a plain March face (not on its dice) | was allowed | **wrong -> fixed** (row 69) | no |

## The Embassy, the Watch and Corruption
| Real (our names) | Ours | Status | Core |
|---|---|---|---|
| Embassy phase: declare within progress steps (heal 1 + wake in an Empire city/stronghold), change guide, enter the Furnace Road from either gate | same | ok | yes |
| Watch allocation: 0 up to heroes still with the Embassy; at least 1 if the Empire took dice back from the box | same | ok | yes |
| Watch roll: up to 5 dice, 6 hits, +1 per Empire die already in the box, a 1 always misses; one re-roll each for a Court stronghold, Court units, Lamp Wraiths in the region | same | ok | yes |
| 16 standard tiles: Watch x4, 3 x3, 2 x2, 2+reveal, 1 x2, 1+reveal x2, 0+reveal x2 | had 0 x2 without reveal, one plain 2, two 2+reveal | **wrong -> fixed** (row 66) | yes |
| 8 special tiles (4 each side, Court ones stop a road step) enter the cup only on the Furnace Road | same | ok | yes |
| Drawn tiles stay out; Watch tiles and specials return when entering the Furnace Road; empty cup refills | same | ok | yes |
| Damage: number; Watch tile = successes (on the road: all dice in the box; from a stronghold or card: 0); reveal mark reveals | same | ok | yes |
| A guide or a random hero may fall to cut damage by his level; rest is Corruption | same | ok | yes |
| Revealed: Embassy moves up to its progress (not into an Empire city/stronghold), must hide before moving again | same | ok | yes |
| Revealed path: one extra tile for **each** Court stronghold left, crossed or entered | start and end region only | **missing -> fixed** (row 68; engine takes the fewest-stronghold path, which a player always would) | yes |
| Furnace Road: 5 steps, every move draws a tile, stop tiles block the step, +1 Corruption if neither moved nor hid; heroes cannot leave | same | ok | yes |
| No heroes left: the hollow guide joins | same | ok | no |
| Hero separation: progress + level regions, a group moves as its best; never on the road | same | ok | yes |

## Politics
| Real (our names) | Ours | Status | Core |
|---|---|---|---|
| Woken by: enemy army entering its land, its army attacked, Embassy declared in its city/stronghold, a hero who can wake it ending there | same (the lamplighter, ranger and the two hill boys wake any nation) | ok | yes |
| +1 step per attack on its army and per captured settlement; sleeping nations stop one short of war | same | ok | yes |
| Not at war: no attack, no dice muster, cannot cross another nation's border | same | ok | yes |

## Armies and battles
| Real (our names) | Ours | Status | Core |
|---|---|---|---|
| Stack 10, behind walls 5; Empire losses gone, Court losses back to reserve | same | ok | yes |
| An army may split when it moves (any part) | only "all" reachable on the table | **missing -> fixed** (row 71: all / all but one / half tokens) | yes |
| Round: combat cards (attacker then defender, revealed together, lower initiative first, defender first on a tie), roll (1 die per unit, max 5, 5+ hits), leader re-rolls (max 5) | same (cards chosen in turn; the computer never reads the other card) | ok | yes |
| City / fortification: attacker hits only on 6 in round 1 | same | ok | yes |
| Each side **chooses** its casualties (attacker first): 1 hit = Skutatos or Cataphract steps down, 2 hits = a Cataphract | automatic, regulars first | **missing -> fixed** (row 70: loss tokens) | yes |
| Strategoi and heroes fall with their last unit | same | ok | yes |
| After each round attacker may stop, else defender may retreat to a free neighbour (or behind its walls) | same | ok | yes |
| Stronghold: fall back behind walls; storm on 6, one round unless a Cataphract steps down; sortie is a field battle | same | ok | yes |
| Winner may advance; entering an enemy settlement captures it | same (whole army advances) | simplification | no |
| Rearguard: attacker may leave part of the army out of the battle | attacks with all units at war | simplification | no |

## Cards, characters, victory
| Real (our names) | Ours | Status | Core |
|---|---|---|---|
| 4 decks x 24 (character / strategy per side; strategy split levy / march), every card with an event and a combat half | same functions, conditions, numbers, types, initiative (CARDS.md, cards-test.js); names and sentences ours | ok since 22 Dec | yes |
| 7 heroes with levels 3,3,2,2,2,1,1; two hero upgrades; three minions each adding a die | same levels, leadership, gifts and entry conditions (heroes-test.js) | ok since 22 Dec | yes |
| Military victory at the end of a turn: Court 10 VP, Empire 4 VP; relic: Corruption 12 loses at once, the Furnace reached wins at once | same | ok | yes |

## The 10 things a player of the original would complain about first (before this pass)
1. "I never choose my casualties": every loss was taken for me, regulars first. -> fixed, loss tokens.
2. "I can't split my army": the table always marched the whole stack. -> fixed, split tokens.
3. "The Court can't use a ring to make an Eye": it can in the original and it is a key Watch-box trick. -> fixed.
4. "The Watch tiles are off": two harmless 0s with no reveal and too many 2+reveal changed the hunt odds. -> fixed.
5. "Walking a revealed Embassy past a dark fortress costs nothing": only start/end counted. -> fixed, every stronghold on the path.
6. "Rearguards are gone": attacking with part of an army. -> kept as a stated simplification (march part away first).
7. "I can't pick which nation takes the hit": nation is automatic. -> stated simplification.
8. "Advance is all or nothing." -> stated simplification.
9. "Combat cards aren't revealed together": they are picked in turn, but neither side sees the other's choice before its own (the computer never reads it). -> ok.
10. "The cards and heroes are different": they were our inventions. -> fixed 22 Dec: every card and hero has the published function; names, sentences and pictures stay ours.

## Explicit simplifications (not core, kept on purpose)
- Casualty nation chosen automatically (the one with most of that kind); the kind is chosen by the player.
- Splits are three sizes, not any split: keeps the table to one row of up to three tokens (TABLETOP-SPEC: no overlays, one line).
- No rearguard at the moment of attack and no partial advance: both would need a second split step inside the battle; march part away first.
- No online or hot-seat play.
- Play starts the full war: the published set-up and victory conditions, no turn limit (our round-10 limit was removed on 22 Dec). "Short war" is a named extra from our own positions in the middle of the war (`WARS` in data.js), with the full rules. "First game" is staged and says so (stage 1 of 4).

## UI impact
- New tray tokens: loss tokens beside the battle (up to 3, only when the army has both Skutatoi and Cataphracts) and split tokens (pips = figures that march, up to 3) after a march target is tapped. One prompt line each ("Hits! Choose which of your troops fall", "How many march? Tap a token").

## Chapters to re-tune (for the retune worker)
No limit in campaign.json was changed in this pass. Both gates stay green after the rule changes: camp-test OK 60 chapters, chapters-test OK 60.
One chapters-test sample each (same seeds), before -> after: 27 -> 33 chapters won of 60. The Watch is a little weaker for the Court on average
(two 0 tiles now reveal, one 2+reveal became a plain 2) and a revealed Embassy now pays for every stronghold on its path, so:
- Hunting chapters (Court hunts the relic): **c13** won 8 -> 7 turns, 2 stars both; **c25** won both (turn 2); **c31** lost both (0 stars,
  turn 7); **c41** lost (turn 5) -> won (turn 3, 3 stars). Check c41's Corruption goal / turn limit first (it got easier), then c31 (still 0 stars).
- Chapters that flipped lose -> win in the sample: c03 c05 c06 c24 c27 c30 c35 c36 c37 c38 c39 c49 c57 c59 c60 (check for too easy).
- Chapters that flipped win -> lose: c08 c16 c19 c32 c33 c43 c44 c50 c54 (check for too hard; c19 now ends on turn 1).
- One sample is noisy: re-run camp-sim per chapter before changing a band.
