# Basileia casual pass: final (11 Dec 2026)
- Played 3 fresh-eyes real-tap runs of chapters 1-5: by hand on PC Chromium 1912x936 (c01) and iPhone 15 WebKit (c01, c03); lit-follower taps on iPhone 15 WebKit c01-c05 (tools/webkit-play.js, seed 11). Contact sheets: gloamwar/proof/casual-final/.
- Fixed (UI/text only, engine untouched): the rival's action dice and the Watch box now sit at the table edge on both turns (spent dice tip over); the three tracks print have/need (e.g. 3/11, 1/12, 0/8) and read RELIC ROAD / CORRUPTION / GOAL; the Watch's find says its cost ("Found! +1 Corruption: tap the track"); the relic's "+N steps" disc shows its number (it was a blank gold disc); a lifted die names its real relic use (hide vs walk); split tokens carry a soldier mark so they don't read as dice; PC turn mat prints "You · Actions 5/6"; the 2-turn demo glow never marches a garrison out of a town the chapter says to hold.
- Remaining (other owners): c02 still lost on turn 1 by a glow-follower (Night Court takes Pontika in its first attack; retune worker); camera/director waits of 20 s+ in WebKit (c01 "settling", c04 "homing" during a casualty/retreat choice, c05 the rival battle caption "both sides roll" repeats while you must tap the battle dice) and a march at the board edge left half the PC screen as empty table (camera worker).
- Evidence: diet-audit --quick 24/24 PASS; onegame-test ALL PASS (phone die state 65.8% board); rules-test 123/123; build-all --quick gloamwar 26/29 (the 3 fails are title/menu/board phone visual snapshots: no gloamwar baseline exists on ui-baselines, not recorded by rule); gw-rival scenario updated to allow the read-only rival dice row; webkit-play c01-c05: 0 dead taps, 0 page errors.
- Next: put the Politics track and the victory-point track on the table (see list), and let the director caption yield to "tap the battle dice" when the player must act.

## Moments a first-time player could not tell what to do or why (and what changed)
1. Whose turn / how many actions are left: the rival's dice were nowhere on the table (only in the Table view window). -> rival dice row at the table edge, big on its turn.
2. "Night Court sends one die to the Watch": no Watch box visible outside the Watch step. -> Watch box with its dice beside the rival dice.
3. "Found! Tap the Corruption track to take it": how much? -> "+N Corruption" in the line, and every track prints its count.
4. Track labels read "RelicROAD" / "CORRUPTion" on PC (mixed cases); cells with no numbers, Corruption's 12 cells are 4 px wide on a phone. -> uniform caps, have/need numbers.
5. A blank gold disc beside the hooded relic (the "+N steps since last seen" number was hidden by the token-text diet). -> number shows.
6. "Pick up the Envoy die to hide the relic" then "This die can: walk the relic". -> the lifted die says hide when it hides.
7. "How many march? Tap a token": the tokens are pip squares that look like more dice. -> soldier mark on each.
8. The six turn-mat icons have no words on PC. -> printed caption under the mat on wide screens (phone keeps icons; tap = rules page).
9. c02 Hold the Vale: the demo glow marched the Pontika army away and the chapter was lost on turn 1. -> glow never empties a hold town (still lost on turn 1 to the first attack: balance).
10. Not fixed here: the "?" over the relic (hidden) is never explained on the table; the Watch's dice are tapped by the Empire player to resolve the Night Court's roll; the Roll step happens by itself (the mat jumps from lantern to hand).

## Core rules of the original still missing or not visible (vs REAL-GAME-DIFF.md)
REAL-GAME-DIFF lists 0 missing core rules after the fidelity pass; rules are in the engine. What a player of the original still misses at the TABLE:
- Politics track not on the table: nations' steps to war, asleep/awake are only in the Table view window (T2.has('nations') is false). Core: a regular player watches it every turn.
- Victory-point track not on the table (only in the Table view window); the Goal track shows the chapter goal instead.
- The rival's hand size and the two draw decks per side are not on the table outside a play.
- Hunt tiles are never shown as tiles: the drawn tile's value only appears as "+N Corruption"; the tile pool (and the special tiles on the Furnace Road) is invisible.
- Chapters 1-5 use a reduced die set (Envoy/Legion uses only) and small tables: deliberate teaching ramp, but a player of the original notices fewer faces.
- Stated simplifications unchanged: casualty nation automatic, three split sizes, no rearguard, whole-army advance, combat cards chosen in turn.
