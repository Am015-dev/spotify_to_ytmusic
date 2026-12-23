# Vale of Banners: rules checklist (W437)

Every rule of the published rulebook, numbered. `logic-test.js` holds one headless assertion per number, run against the real engine
(`src/engine.js` + `src/data.js`); this list is generated from that file (`node logic-test.js --md`), so list and tests cannot drift.
Run: `node logic-test.js` prints one line per failing rule (number, expected, got) and the total.

Checked against: the published rulebook text (setup, storage, goods, barge/ship, selling, season end, colour and region bonus, final scoring, tie-break),
cross-checked on 8 Nov 2026 against a rulebook summary page, plus our own `rules-notes.md`. The existing `rules-test.js` was written by the builders and is not used as evidence.

Ours so far: how many animals each pasture tile shows.
Not original rules and not tested here: the solo and 2 v 2 team modes.

Not decidable from the published text: whether one meadow may hold two animal kinds. Our engine allows it (kinds are scored separately); no rule is asserted.

W505 gameplay gate (8 Nov 2026), checked against the rulebook text and two rules pages: goods crates left on the stalls now stay into the next season (only
hexagon tiles are cleared), and a tie now goes to the player with MORE empty estate spaces (the English rulebook says fewest; the rules pages call that a
translation error). 22 Dec 2026: stall colours, nine estates and the 26 Lore effects follow the published game (rules-notes.md).


## A. Setup
_Published counts, estates and stall colours._

1. The estate is a hexagon of 37 spaces
2. Every one of the 10 estates has 4 keep, 3 mine, 6 lore, 12 building, 6 pasture and 6 barge spaces
3. No two estates are alike
4. Estate 1 has four building outlines: one of 1, two of 3, one of 5
5. Every estate has 2 to 6 building outlines, of 1 to 8 spaces
6. The middle space of estate 1 is a keep space with a 6
7. First game: everybody plays estate 1 from the middle
8. Another estate: I get it with the start keep I chose, the others get different ones
9. Stall colours with 2 players (the "2" spaces)
10. Stall colours with 3 players, season 1
11. Stall colours with 3 players: stall 6 gets a mine instead of the keep in seasons 2 and 4
12. Stall colours with 4 players, every season: 8 buildings, 4 barges, 4 lore, 4 pastures, 2 keeps, 2 mines
13. Every space carries a die number 1 to 6
14. Each player starts with a keep placed on the centre space
15. The centre space is itself a keep-coloured space, and the keep scores nothing at the start
16. Each player starts with exactly 1 silver (2, 3, 4 players)
17. Each player starts with 3 goods tiles
18. Starting workers: 1, 2, 3, 4 in starting order, first player gets 1
19. Two players start with 1 and 2 workers
20. Every player rolls two dice (1-6) and a white die (1-6) is rolled
21. Six numbered stalls hold 2 tiles each with 2 players
22. Stalls hold 3 tiles each with 3 players
23. Stalls hold 4 tiles each with 4 players
24. Back lane holds 4 / 6 / 8 tiles with 2 / 3 / 4 players
25. Five goods tiles are laid out for the season, one per round
26. The tile pool is big enough for 4 players for 5 seasons (stalls + back lane x 5)
27. Goods tiles: 6 kinds, 7 of each

## B. Rounds, phases and turn order


28. A season (phase) has exactly 5 rounds
29. The game has exactly 5 phases and ends after round 5 of phase 5
30. The game is not over after round 5 of phase 4
31. Turn order follows the track: further up the track plays first next round
32. Same track step: the player who arrived last (on top) plays first
33. Every player takes one turn per round, in order
34. Turn order for the round is fixed when the round starts (a barge mid-round does not reorder it)
35. At the start of each round every player rolls two fresh dice, both unused
36. At the start of each round the white die is rolled and that round's goods tile goes to the stall it shows
37. The goods tile laid in a round is the next one of the season's five (round 2 uses tile 2)
38. A turn has exactly two dice actions: a player cannot end the turn before using both dice
39. A player can end the turn once both dice are used
40. A used die cannot be used again
41. Two identical dice give two separate actions
42. Only the acting player can move (the other player's dice are not offered)

## C. Actions with a die


43. Take: a tile from the stall with the die's number goes into storage and leaves the stall
44. Take: the die number must match the stall (no workers = other stalls not offered)
45. Workers: a stall 2 numbers away costs 2 workers, which are paid
46. Workers: 1 worker changes a die by exactly 1; two workers are not charged for a 1 step change
47. Workers: 6 and 1 are neighbours (die 6 reaches stall 1 for 1 worker)
48. Workers: 1 and 6 are neighbours the other way round
49. Workers: the distance between 2 and 5 is 3 (the short way round)
50. Workers: you cannot spend workers you do not have
51. Storage holds 3 tiles; taking a 4th forces a discard
52. The discard removes one tile of your choice, leaving 3 in storage
53. Room is made first: the discard is one of the 3 older tiles, the new tile stays
54. A discard cannot be skipped: while storage is over capacity no dice action is offered
55. Place: the tile goes on a free space of its own colour
56. Place: a tile cannot go on a space of another colour
57. Place: the die number must equal the number on the space
58. Place: the space must touch a space you already filled (not touching = illegal)
59. Place: touching the start keep counts (adjacency to any filled space)
60. Place: touching a tile placed earlier counts
61. Place: an occupied space cannot be built on
62. Place: workers adjust the die to the space number and are paid (die 1, space number 3 = 2 workers)
63. Place with workers: a die 2 steps from the space number needs 2 workers
64. Place: the tile moves from storage to the estate (storage shrinks)
65. Sell: all goods of the die's number are sold at once and leave your storage
66. Sell: you get exactly 1 silver, however many tiles you sell
67. Sell: 2 points per tile with 2 players
68. Sell: 3 points per tile with 3 players
69. Sell: 4 points per tile with 4 players
70. Sell: only a kind you hold can be sold (die 3, no kind-3 goods = no sale offered)
71. Sell: workers let a die reach a neighbouring kind (die 3 sells kind 4 for 1 worker)
72. Sell: sold tiles are not scored again at the end (they leave the goods store)
73. Workers: a die used for "take workers" gives 2 workers, any die number
74. Back lane: pay 2 silver, take any tile into storage, no die needed
75. Back lane: only once per turn
76. Back lane: needs 2 silver (1 silver = not offered)
77. Back lane: can be bought again on the next turn
78. Back lane: with a full storage the new tile forces a discard

## D. Tile effects


79. Keep: placing it gives one extra action at once
80. Keep: the extra action works with any number, free, and uses no die (take from stall 5)
81. Keep: the extra action can also be "take workers" or a sale
82. Keep: the extra action can place a stored tile on any number space
83. Keep: the extra action may be declined
84. Mine: pays nothing when placed
85. Mine: pays 1 silver per mine at the end of a season
86. Mine: pays also at the end of the last season
87. Mine: does not pay at the end of a normal round
88. Barge: you move up the turn track by one step
89. Barge: you may take ALL goods from any ONE stall, not only the one matching the die
90. Barge: you take only from one stall (the other stalls' goods stay)
91. Barge: goods of a kind you already hold stack on that pile
92. Goods: at most 3 different kinds can be held
93. Goods: a tile that does not fit stays on the stall (it is not lost)
94. Goods: a mixed stall gives what fits and leaves the rest (kinds 1,2 held; stall [3,4] -> take 3, 4 stays)
95. Barge: with no goods on any stall there is nothing to take (no pending question)
96. Barge: arriving on a step where another player stands puts you on top (you play first)
97. Pasture: score the animals on the placed tile
98. Pasture: also score same animals already in that meadow
99. Pasture: other animal kinds in the meadow do not count
100. Pasture: same animals in a different meadow do not count
101. Pasture: three placements add up (2, then 2+3, then 2+3+4 = 2 + 5 + 9)
102. Building: Moot Hall lets you place another stored tile at once on any number
103. Building: Moot Hall can chain into another Moot Hall
104. Building: Joiner's Yard takes a Building tile from a stall into storage (not other kinds)
105. Building: Bell Chapel takes a Keep, Mine or Lore tile (not Barge/Building/Pasture)
106. Building: Fair Green takes a Barge or Pasture tile (not other kinds)
107. Building: the "take a tile" buildings cannot take from the back lane
108. Building: Drovers' Inn gives 4 workers
109. Building: Counting House gives 2 silver
110. Building: Beacon Tower gives 4 points
111. Building: Granary sells one kind of goods at once, whatever the dice
112. Building: Granary pays the normal sale (1 silver + 2 per tile with 2 players)
113. Building: Granary with no goods asks nothing
114. Building: a region may not hold two of the same Building
115. Building: a different Building may join the same region
116. Building: the same Building may be built again in another region

## E. Scoring during play


117. Region of 1 space completed in season 1: 1 + 10 bonus
118. Region of 2 spaces completed in season 1: 3 + 10 bonus
119. Region of 3 spaces completed in season 1: 6 + 10 bonus
120. Region of 4 spaces completed in season 1: 10 + 10 bonus
121. Region of 5 spaces completed in season 1: 15 + 10 bonus
122. Region of 6 spaces completed in season 1: 21 + 10 bonus
123. Region of 7 spaces completed in season 1: 28 + 10 bonus
124. Region of 8 spaces completed in season 1: 36 + 10 bonus
125. Region table: 1, 3, 6, 10, 15, 21, 28, 36
126. Season 1 region bonus is 10
127. Season 2 region bonus is 8
128. Season 3 region bonus is 6
129. Season 4 region bonus is 4
130. Season 5 region bonus is 2
131. A region scores only when its last space is filled (not the second to last)
132. A region scores once only
133. The start keep space counts as filled for its region (estate 7: a keep outline of 2 needs only 1 more)
134. Colour bonus with 2 players: first to complete a colour gets 5, second 2, later players nothing
135. Colour bonus with 3 players: first to complete a colour gets 6, second 3, later players nothing
136. Colour bonus with 4 players: first to complete a colour gets 7, second 4, later players nothing
137. Colour bonus: published values are 5/6/7 for the first player and 2/3/4 for the second (2/3/4 players)
138. Colour bonus is only for a whole colour, not a single region
139. A chained placement still scores its region

## F. End of a season


140. At season end the stalls are emptied and refilled (full stalls again)
141. At season end the back lane is refilled
142. At season end goods left on the stalls stay there (only the hexagon tiles are cleared)
143. At season end five new goods tiles are laid out for the new season
144. At season end players keep their silver, workers, goods, storage and track position
145. A new season starts with round 1 and a new roll
146. The turn order carries over into the new season

## G. End of game and final scoring


147. Final: 1 point per silver
148. Final: 1 point per unsold goods tile
149. Final: 1 point per 2 workers (5 workers = 2)
150. Final: a single worker is worth nothing
151. Final: tiles still in storage score nothing
152. Final: points from play are kept and the end bonus is added on top
153. The player with most points wins
154. Tie: the player with more empty estate spaces wins (corrected rule)
155. Tie on points and spaces: the player further back on the turn track wins
156. Tie on points, spaces and step: the player lower in the stack wins
157. Tie-break does not override a points difference (more points wins even with more empty spaces)
158. The game is over after the last round: no moves are offered

## H. Lore tiles (the 26 published effects and numbers, our own names)


159. Lore: placing a Lore tile gives its rule at once
160. Lore Charter of Guilds: You may build the same kind of Building more than once in one outline.
161. Lore Delver's Lamp: At the end of each season, each of your Mines also gives 1 worker.
162. Lore Merchant's Ledger: Each time you sell goods, take 2 silver instead of 1.
163. Lore Dockhand's Pact: Each time you sell goods, also take 1 worker.
164. Lore Twin Moorings: When you build a Barge, load the goods of two neighbouring stalls. Stalls 6 and 1 are neighbours.
165. Lore Market Pass: Your silver buys at all six stalls too, not only in the back lane. Still one tile a turn for 2 silver.
166. Without that Lore tile silver buys only in the back lane
167. Lore Shepherd's Psalter: When you build a Pasture, every animal tile that scores gives 1 more point.
168. Lore Steady Hands: Each worker changes a die by up to 2.
169. Lore Mason's Rule: Building a Building: change the die by 1 for free.
170. Lore Ferryman's Rule: Building a Barge or Pasture: change the die by 1 for free.
171. Lore Warden's Rule: Building a Keep, Mine or Lore tile: change the die by 1 for free.
172. Lore Carter's Rule: Taking a tile from a stall: change the die by 1 for free.
173. The free step really builds: a 4 builds a Building on a 3 without a worker, but not a Mine on a 5
174. Lore Purse Strings: When you hire workers with a die, also take 1 silver.
175. Lore Drover's Almanac: When you hire workers with a die, take 4 instead of 2.
176. Lore Sample Chest: Game end: 3 points per kind of goods you sold.
177. Lore Roll of the Granaries: Game end: 4 points per Granary on your estate.
178. Lore Roll of the Beacons: Game end: 4 points per Beacon on your estate.
179. Lore Roll of the Joiners: Game end: 4 points per Joiner on your estate.
180. Lore Roll of the Bells: Game end: 4 points per Chapel on your estate.
181. Lore Roll of the Fair: Game end: 4 points per Fair on your estate.
182. Lore Roll of the Drovers: Game end: 4 points per Inn on your estate.
183. Lore Roll of the Counters: Game end: 4 points per Mint on your estate.
184. Lore Roll of the Moot: Game end: 4 points per Moot Hall on your estate.
185. Lore Bestiary: Game end: 4 points per kind of animal on your estate.
186. Lore Tradebook: Game end: 1 point per crate you sold.
187. Lore Roll of Colours: Game end: 2 points per colour bonus you won, first or second.
188. Every Lore tile is named by one effect key, all different

## I. Components of the original (every tile type, bonus tile, goods, silver, workers)
_Added after the owner reported missing items: tile mix, black-backed tiles and the bonus tile of every colour._

189. Component: 164 hexagon tiles in all
190. Component: 26 barge tiles
191. Component: 12 mine tiles
192. Component: 16 keep tiles
193. Component: 26 different Lore tiles, no two alike
194. Component: 28 pasture tiles, 7 of each of the 4 animal kinds, each tile showing 2 to 4 animals
195. Component: 56 building tiles, 7 of each of the 8 kinds
196. Component: 40 tiles have a black back (6 barges, 2 mines, 2 keeps, 6 Lore, 8 pastures, 16 buildings)
197. Component: every tile has a unique id
198. Component: the black-backed lore tiles are k7 k12 k14 k15 k24 k25, the other 20 light
199. Component: the back lane holds only black-backed tiles
200. Component: the numbered stalls never hold a black-backed tile
201. Component: 4 players can play all 5 seasons without a stall or back-lane space left empty
202. Component: 42 goods tiles (6 kinds x 7) cover the start, five seasons of five and 4 players
203. Component: silver and workers are unlimited supplies (a big pile is never capped)
204. Bonus tiles of the keep colour: first to fill every keep space gets the large bonus (5), the second the small one (2), with 2 players
205. Bonus tiles of the mine colour: first to fill every mine space gets the large bonus (5), the second the small one (2), with 2 players
206. Bonus tiles of the lore colour: first to fill every lore space gets the large bonus (5), the second the small one (2), with 2 players
207. Bonus tiles of the building colour: first to fill every building space gets the large bonus (5), the second the small one (2), with 2 players
208. Bonus tiles of the pasture colour: first to fill every pasture space gets the large bonus (5), the second the small one (2), with 2 players
209. Bonus tiles of the barge colour: first to fill every barge space gets the large bonus (5), the second the small one (2), with 2 players
