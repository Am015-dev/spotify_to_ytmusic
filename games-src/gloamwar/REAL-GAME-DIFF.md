# Basileia against the published game: rule by rule

Redone on 22 Dec 2026 **from the published rule book** (second edition, 48 pages, read page by page; page numbers in brackets), not from memory.
Written with our names only: Empire = the free side, Court = the shadow side, relic = the company and its burden, Watch = the hunt, lamps = the
rings, riders = the flying leaders. "same" = proven by a check with the page number in `tools/board-test.js` (B, 118 checks) or `rules-test.js`
(R, 126 checks). "ours" = different on purpose or not possible.

## Board and set-up
| Rule (page) | Ours | Same |
|---|---|---|
| 105 regions with printed borders; a thick black line is never crossed (10, 12-13) | `tools/borders.json` -> `src/map.js`; every border traced from the board picture; doubtful ones in rules-notes.md | same (B) |
| Seas are no regions; coastal regions (10) | same | same (B) |
| Nations, towns 0, cities 1, strongholds 2 points; two fortifications, one outside every nation (9-11) | same; 20 points of the Empire, 18 of the Court on the map | same (B, R) |
| Last road: 5 steps, not a region (43) | circles 0 to 4 and the Furnace, on the land behind the gates | same (R) |
| Units and leaders per region, reserves, track (16-17) | `SETUP`, `REINF`, `POL0` | same (B, R) |
| Relic starts in the monks' valley, hidden, corruption 0, seven heroes, the level 3 mage guides (14-15) | same | same (R) |
| Names of places and pieces, the drawing | Byzantine names of our own at the same places | ours |

## The turn and the dice
| Rule (page) | Ours | Same |
|---|---|---|
| Six phases: dice and cards, relic, Watch, roll, actions, victory check (18) | same order | same (R) |
| One card from each own deck every turn, the first too; six in hand, the rest is laid off at once; decks are not shuffled again (18, 22) | same | same (R) |
| Dice 4 and 7, one more for each great hero or champion from the next turn, at most 6 and 10 (18-19) | same | same (R) |
| Faces of both dice (19) | same | same (R) |
| 0 to as many Watch dice as heroes with the relic, one is always allowed; at least one if the Empire took dice back (19) | same | same (B, R) |
| Eyes rolled go into the Watch box (19) | same | same (R) |
| Empire first, then in turn; fewer dice left = may pass; a die may be set aside (19, 21) | "Wait", "Set a die aside" | same (B, R) |
| Three lamps; one a turn; a used one goes to the Court, which uses it once; never into the Any face; the Court may make an Eye, never change one (21) | same | same (R) |
| Cards by an Event die or the die of their kind; do as much of the text as possible (22) | same | same (`cards-test.js`: each of the 96 played three times) |

## Heroes, champions, riders
| Rule (page) | Ours | Same |
|---|---|---|
| Groups walk as far as their best; stop at a Court stronghold; not into or out of a besieged own one; armies do not stop them (24) | choose any group | same (B) |
| Level 0 never moves and stays behind in a retreat (24, 31) | same | same (B) |
| Riders fly anywhere, not alone into an Empire stronghold unless it is besieged; they share a region with an enemy army (8, 24) | same | same (B) |
| Champions come under the condition of their card (25) | marshal: Throne and one Empire nation at war, joins an army with Throne units, wakes all Empire nations. Hierophant: his nation at war and his tower held. Voice: relic on the last road or all Empire nations at war | same; the hierophant's line has one source (example game) |
| Levels, leadership, gifts and conditions of heroes and champions (25) | published ones, names ours | same (`heroes-test.js`) |

## Armies
| Rule (page) | Ours | Same |
|---|---|---|
| 10 in a region; the owner takes the rest back into his reserve (26) | choice of the figures | same (B) |
| Raise 2 foot, 2 leaders, one of each, or 1 elite; two places; own, free, not besieged; riders in Throne strongholds (26) | same | same (R) |
| Cards raise troops of nations not at war and inside a siege (27) | same; the siege was missing, repaired 22 Dec | same (B) |
| March: two armies, or one with a leader; any part may go; nobody twice; leaders never alone (27) | touch the figures that stay | same (B) |
| Not at war: not over another nation's border, except in retreat (27, 35) | same | same (B) |
| Attack with all or part; the rearguard is out of the battle; who is not at war must stay in it (28) | "Leave a rearguard" | same (B) |

## Battle and siege
| Rule (page) | Ours | Same |
|---|---|---|
| Round: cards, roll, leader roll, losses, stop or retreat (29) | same | same (R) |
| Attacker lays his card first, unseen; its back shows the deck; both turned together; lower number first, defender first on equal (29) | same; the back says hero card or war card | same (R) |
| Up to 5 dice, 5 or 6 hits, 1 never, 6 always; up to 5 leader rolls (28-30) | same | same (R) |
| One hit = one foot or an elite steps down in its own nation; two hits may take an elite; no foot left = the elite is lost (30) | touch the figure, by nation and kind | same (B) |
| Leaders and heroes fall with their last unit; Empire losses are gone, Court losses go back (30) | same | same (R) |
| City and fortification: first round only a 6 hits (31) | same for whoever defends it | same (B) |
| Before every round the defender may shut himself in; five units at most (31) | choice of who stays | same (B, R) |
| Storm: 6 hits; one round, one more for each elite stepped down (32) | same | same (B) |
| Sortie, with a guard left inside; broken off = back inside; no advance (32) | same | same (B) |
| Relief from outside; the garrison does not fight; it comes out after (32) | same | same (B) |
| The winner moves in with all or part (31) | "Send only some" | same (B) |
| Retreat with the whole army to any free neighbour; not from a siege (31) | same | same (B) |
| Taking a place: enter it, or the last defender falls; no troops from a taken place (32) | same | same (B) |

## Nations
| Rule (page) | Ours | Same |
|---|---|---|
| Woken by an enemy army in the land, an attack, the relic declared in a city or stronghold, a fitting hero there (34) | same | same (B, R) |
| One step for each attack and each place taken; asleep stops before war (34) | same | same (R) |
| Champions, heroes and riders count as at war (35) | same | same (R) |

## The relic and the Watch
| Rule (page) | Ours | Same |
|---|---|---|
| The highest level guides; among equals the player names him, also when the group changes (37) | question on the table | same (B) |
| A step: roll, then the die goes into the Watch box; by card it does not (37) | same | same (R) |
| Declare: move up to the steps walked, stay hidden; own city or stronghold heals 1 and wakes, every turn (38-39) | same | same (B) |
| Found: move the steps, not into an own city or stronghold; hide before the next step (38) | same | same (B) |
| One more tile for each Court stronghold left, passed or entered when found (38-39) | same; the path with the fewest is taken | same (B, R) |
| Watch roll: up to 5 dice, 6 or more, +1 for each Empire die in the box, 1 never; one roll again each for stronghold, army, riders (40-41) | same | same (R) |
| Eye tile = number of hits; from a stronghold or a card 0; on the last road all dice in the box (41, 43) | same | same (R) |
| Damage: guide's ability, then a hero falls (guide or by lot), the rest is corruption (41-42) | same | same (R) |
| Empty cup: standard tiles back; Eyes and special tiles at the gate (40, 43) | same | same (R) |
| Last road: a tile for every step, a stop mark holds it, one corruption for a turn without step or hiding, nobody leaves (43) | same | same (B, R) |
| 16 standard tiles | 4 Eyes; 3 three times; 2 twice; 2 found; 1 twice; 1 found twice; 0 found twice | the mix of numbers is not printed in the book and could not be confirmed; Eyes and "found" marks agree with the example game and the FAQ |

## Winning (44)
| Rule | Ours | Same |
|---|---|---|
| 12 corruption, or the Furnace: at once | same | same (R) |
| Court 10 points, Empire 4 points: at the end of the turn; order of the four when two happen together | same | same (B, R) |

## What is still ours
- All names, pictures and sentences. The 96 cards have the published function, condition, number, kind and initiative (CARDS.md); single words may differ from the second edition, no public list of it was found.
- No three or four players (45-47), no two people at one screen or online: you play against the computer.
- The rival says in one line where he wants to go. A person at the table would not.
- When the relic is found, the program takes the path with the fewest Court strongholds. A person would do the same.
- "Short war" (three starts in the middle of the war) and the chapters are extras with their own positions. "First game" and "The full war" are the published game.
