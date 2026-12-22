# Wildhaven rules checklist

Every rule of the adapted zoo-building card engine, numbered, plus one line per card effect. `logic-test.js` has exactly one assertion per number against the real engine (`src/engine.js`) and prints `R<n> expected / got` for each failure. This file is generated: `node logic-test.js --md > RULES-CHECKLIST.md`.

Source tags: RB = publisher rulebook, FAQ = publisher errata/FAQ, WIKI = online rules summary / fan card data, HOUSE = our own choice where no source has it, UNVERIFIED = most plausible reading, not confirmed.


## Setup

1. [RB] Every player starts with 25 money.
2. [RB] Starting appeal follows turn order: 0, 1, 2, 3.
3. [RB] Conservation starts at 0 and reputation on its first space (1).
4. [RB] Each player draws 8 zoo cards and keeps 4.
5. [RB] Each player keeps 2 final scoring cards.
6. [RB] The display holds 6 face-up cards once hands are chosen.
7. [RB] 3 base conservation projects are dealt (4 with 4 players).
8. [RB] 2 players: the left level of the left base project, the middle level of the middle one and the right level of the right one are blocked.
9. [RB] The Animals card starts in slot 1; the other four are shuffled into slots 2-5.
10. [RB] Each player starts with 1 active helper (association worker); 3 more are asleep.
11. [RB] The break track is 9 / 12 / 15 spaces long for 2 / 3 / 4 players.
12. [FAQ] Beginner map: a printed kiosk and an empty size-3 enclosure are already in the zoo.
13. [RB] 4 bonus tiles are in play: 2 beside conservation space 5 and 2 beside space 8.
14. [RB] The zoo deck has 212 cards (128 animals, 64 sponsors, 20 conservation projects).

## Turn and action cards

15. [RB] After an action the used card goes to slot 1 and the cards left of its old slot shift one slot right.
16. [RB] Each X-token spent adds 1 strength.
17. [RB] X-token action: take 1 X-token and move any card to slot 1.
18. [FAQ] The X-token action is not allowed while holding 5 X-tokens.
19. [RB] A player holds at most 5 X-tokens.
20. [RB] You may not do nothing: an Animals action with no playable animal is not offered.
21. [FAQ] An upgraded card works on its upgraded side only from your next action.

## Cards action

22. [RB] Cards side I by strength 1-5: draw 1,1,2,2,3 and discard 1,0,1,0,1.
23. [RB] Cards side II by strength 1-5: draw 1,2,2,3,4 and discard 0,1,0,1,1.
24. [RB] The Cards action first moves the break marker 2 spaces.
25. [RB] Side I may snap a display card only at strength 5.
26. [RB] Side II may snap from strength 3.
27. [RB] Side II may take display cards within reputation range while drawing.

## Animals action

28. [RB] Animals played per action: side I 0,1,1,1,2 and side II 1,1,2,2,2 for strength 1-5.
29. [RB] Playing an animal pays its cost, fills an empty enclosure and adds its appeal.
30. [RB] An animal needs a standard enclosure at least as big as its size.
31. [FAQ] Rock/water needs count distinct adjacent rock/water spaces of the enclosure.
32. [RB] A standard enclosure holds one animal: once occupied it is no longer a home.
33. [RB] Petting-yard animals never go into standard enclosures.
34. [RB] A reptile house holds reptile tokens up to 5.
35. [RB] Animals II requirement: the animal needs an upgraded Animals card.
36. [RB] Each partner zoo lowers an animal's cost by 3 per matching continent icon.
37. [RB] Side II may play animals from the display within reputation range for extra money equal to the folder number.
38. [RB] Side II at strength 5 may first gain 1 reputation.
39. [RB] Interactive abilities hit only zoos with at least 5 appeal.

## Build action

40. [RB] A building costs 2 money per space.
41. [RB] Side I builds exactly 1 building of size up to the strength.
42. [RB] Side II builds several different buildings with total size up to the strength.
43. [RB] A new building must share an edge with an existing building.
44. [FAQ] Your first building must cover at least one border space.
45. [RB] Buildings never cover rock or water spaces.
46. [FAQ] Spaces marked II can be covered only after upgrading Build.
47. [RB] Kiosks must be at least 3 spaces apart.
48. [RB] A pavilion gives 1 appeal when built.
49. [RB] Covering a placement-bonus space gives its bonus at once.
50. [RB] Covering every buildable space gives 7 appeal at once.
51. [RB] Only one petting yard per zoo.
52. [RB] Reptile house and big bird aviary need Build side II.
53. [RB] A size-5 building is the largest; strength above 5 does not allow bigger buildings.

## Association action

54. [RB] Task values: reputation 2, partner zoo 3, university 4, conservation project 5.
55. [RB] Reputation task: +2 reputation.
56. [RB] Side I performs exactly one task.
57. [RB] A second worker of yours on the same task needs 2 workers.
58. [RB] A 3rd and 4th partner zoo need Association side II.
59. [RB] Side II: after at least one task you may make one donation: pay, gain 1 conservation.
60. [RB] Donation costs rise 2, 2, 5, 5, 7, 7, 10, 10, then 12 each.
61. [RB] 2 players: the left donation column is blocked, so donations cost 2, 5, 7, 10, then 12.
62. [RB] Supporting a project gives its conservation and moves a left-edge token, gaining the bonus it uncovered.
63. [RB] A player supports each project at most once.
64. [RB] Played projects above the board are capped at the player count (2 for 2 players); the oldest is discarded.
65. [FAQ] Releasing an animal: lose its appeal first, then gain conservation; its enclosure empties.

## Sponsors action

66. [RB] Side I plays one sponsor with level up to the strength.
67. [RB] Side II plays sponsors with total level up to strength + 1.
68. [RB] Break option side I: move the break marker X spaces and take X money.
69. [RB] Break option side II: take 2X money.
70. [RB] Sponsors II requirement needs the upgraded Sponsors card.

## Tracks

71. [WIKI] Appeal income table: appeal 0 -> 5, 5 -> 10, 7 -> 11, 15 -> 15, 50 -> 25, 113 -> 37.
72. [RB] Conservation space 2: upgrade an action card or wake a helper.
73. [RB] Conservation spaces 5 and 8: 5 money or one of the bonus tiles there.
74. [RB] The first player to reach 10 conservation makes everyone drop one final scoring card.
75. [RB] Reputation stops at 9 until the Cards card is upgraded.
76. [WIKI] Reputation above 15 turns into appeal.
77. [WIKI] Reputation 5 gives an upgrade, reputation 8 wakes a helper.
78. [FAQ] Appeal stops at 113 and conservation at 41.
79. [WIKI] Reputation range: reputation 1 reaches folder 1, 4 reaches folder 3, 10 reaches folder 5 (other steps HOUSE), 13 reaches folder 6.

## Break

80. [RB] The break happens after the turn of the player who filled the track; that player gains 1 X-token.
81. [RB] Break step 1: discard down to 3 cards (5 with the hand-limit university).
82. [RB] Break: all helpers come back.
83. [RB] Break: display folders 1 and 2 are discarded and the rest slide down.
84. [RB] Kiosk income: 1 money per adjacent building except empty standard enclosures and kiosks.
85. [RB] Break: Double, Sting and Squeeze tokens return to the supply.
86. [RB] Kiosk income: an empty special enclosure next to a kiosk still pays 1 money (only empty standard enclosures do not).
87. [RB] 2 players: the left level of the first base project, the middle of the second and the right of the third are blocked.
88. [RB] Side I Association: one task and no donation (the donation is on the upgraded side).
89. [RB] Break income: appeal income plus kiosk income.

## Tokens

90. [FAQ] Double token: the next time you use that card you may do the action twice.
91. [UNVERIFIED] Sting token: -1 strength the next time that card is used, then it is discarded.
92. [UNVERIFIED] Squeeze token: -1 strength and no X-tokens on that card.
93. [FAQ] Using a card with a Sting token for the X-token action discards the token.

## Game end and scoring

94. [RB] Score = appeal + 2 per conservation up to 10 + 3 per conservation above 10 - 114.
95. [RB] Game end at the end of your own turn when your counters meet: every other player takes one more turn.
96. [RB] After the last turns the game is scored and over.
97. [RB] Game end triggered in a break: everyone, the triggering player too, takes one more turn.
98. [RB] Tie on score: most supported conservation projects wins.
99. [RB] If nobody reached 10 conservation, each player scores only one of the two final scoring cards.
100. [RB] A final scoring card gives at most 4 conservation.

## Solo

101. [RB] Solo: start with 20 appeal (10 or 0 for the harder levels).
102. [RB] Solo: break-track moves do nothing but their money still comes.
103. [RB] Solo: the game lasts 27 turns (rounds of 7, 6, 5, 4, 3, 2) with a break after each of the first five rounds.
104. [RB] Solo: each break covers the lowest open donation space.
105. [RB] Solo: you win with a score of 0 or more.

## Universities, partner zoos, maps

106. [RB] Second partner zoo and second university each give an upgrade; the third partner zoo wakes a helper.
107. [FAQ] Lookout map: +2 appeal when an enclosure next to the tower is filled.
108. [FAQ] Open-range map: standard enclosures next to an outdoor area count 2 spaces larger.
109. [RB] 10 zoo maps: 2 beginner maps without a power and 8 advanced maps, each with its own.
110. [RB] Every zoo map: one connected building area, all bonus spaces on it, 7 left-edge bonuses.
111. [FAQ] Tower and garden kitchen count as rock spaces, open areas as water.
112. [RB] An uncovered left-edge income space pays at once and again in every break (3 money).
113. [WIKI] Both beginner maps have a conservation space on the left edge: 1 at once and 1 in every break.
114. [WIKI] Lake map: the spaces around the lake pay back 2 money each, once.
115. [FAQ] Trade dock: no sale before a building stands next to the dock.
116. [FAQ] Trade dock: once per own turn 1 hand card for 3 money, before or during the action.
117. [FAQ] Trade dock: last chance after the action when a break follows, never during the break.
118. [RB] Garden kitchen: 1 money in the break per space next to it that has a building, empty pens too.
119. [FAQ] Garden kitchen map: the left edge gives a free reptile house or aviary without the Build upgrade.
120. [FAQ] Study house: once connected, an animal may miss 1 condition (also the upgraded Animals card), not 2.
121. [FAQ] Study house: sponsors get no help.
122. [FAQ] Kiosk lane: covering a kiosk space lets you place a free kiosk; the choice is yours.
123. [RB] Kiosk lane: with all three kiosk spaces covered every kiosk pays 1 more in the break.
124. [FAQ] Kiosk lane map: the left edge tucks up to 2 hand cards for 2 appeal each, at once and in every break.
125. [RB] Patron heights: a building on a patron space turns deck cards over until a sponsor shows; the others are discarded.
126. [FAQ] Patron heights: patron spaces are no placement bonus (Dig Site ignores them).
127. [FAQ] Patron heights: with all three covered every sponsor counts 1 level lower, also when you pay for it.

## Card effects: animals

128. [WIKI] Dune Sprinter (a401): plays for 17 and gives 6 appeal; Dash: Draw 3 deck cards.
129. [WIKI] Pride Mane (a402): plays for 16 and gives 9 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
130. [WIKI] Rosette Stalker (a403): plays for 20 and gives 7 appeal, 1 conservation; Prowl: Reveal the top 4 deck cards; keep 1 animal among them, discard the rest.
131. [WIKI] Tuft-eared Desert Cat (a404): plays for 9 and gives 4 appeal; Prowl: Reveal the top 2 deck cards; keep 1 animal among them, discard the rest.
132. [WIKI] Sand Ear Fox (a405): plays for 8 and gives 3 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
133. [WIKI] Snowstripe Tiger (a406): plays for 30 and gives 10 appeal, 2 conservation, 1 reputation.
134. [WIKI] Rainforest Tiger (a407): plays for 26 and gives 8 appeal, 2 conservation, 1 reputation.
135. [WIKI] Shaggy Termite Bear (a408): plays for 14 and gives 6 appeal; Rally: After this action, you may move your Association card to slot 1 or slot 5.
136. [WIKI] Honey Moon Bear (a409): plays for 16 and gives 5 appeal; Extra Errand: After this action, take a bonus Association action at its current strength (the card does not move).
137. [WIKI] Goldthroat Marten (a410): plays for 7 and gives 3 appeal; Prowl: Reveal the top 1 deck cards; keep 1 animal among them, discard the rest.
138. [WIKI] Silvertip Bear (a411): plays for 22 and gives 9 appeal; Den Tinker: Gain 1 X-token per bear icon in all zoos (max 3). Rally Call: Wake 1 more helper (association worker).
139. [WIKI] River Jaguar (a412): plays for 16 and gives 8 appeal; Prowl: Reveal the top 4 deck cards; keep 1 animal among them, discard the rest.
140. [WIKI] Canyon Cat (a413): plays for 10 and gives 5 appeal; Leap: Move the break marker 3 spaces and gain 3 money.
141. [WIKI] Ringtail Coati (a414): plays for 11 and gives 4 appeal; Tinker: Gain 1 X-token.
142. [WIKI] Masked Forager (a415): plays for 11 and gives 4 appeal; Rally: After this action, you may move your Association card to slot 1 or slot 5.
143. [WIKI] Forest Brown Bear (a416): plays for 20 and gives 8 appeal; Echo: Put a Double token on your Association card. Rally Call: Wake 1 more helper (association worker).
144. [WIKI] Timber Wolf (a417): plays for 12 and gives 4 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
145. [WIKI] Pine Lynx (a418): plays for 11 and gives 2 appeal; Icon: Gain 1 appeal per Europe icon in all zoos (max 8).
146. [WIKI] Stripeface Badger (a419): plays for 5 and gives 3 appeal; Rally: After this action, you may move your Animals card to slot 1 or slot 5.
147. [WIKI] Ermine Dart (a420): plays for 4 and gives 3 appeal; Prowl: Reveal the top 1 deck cards; keep 1 animal among them, discard the rest.
148. [WIKI] Southern Fur Seal (a421): plays for 17 and gives 8 appeal; Rally Call: Wake 1 more helper (association worker).
149. [WIKI] Reef Sea Lion (a422): plays for 18 and gives 7 appeal, 1 conservation; Bask: Sell up to 3 hand cards for 4 money each.
150. [WIKI] Kelp Sea Lion (a423): plays for 17 and gives 6 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
151. [WIKI] Outback Dog (a424): plays for 13 and gives 3 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
152. [WIKI] Night Leafnose (a425): plays for 11 and gives 4 appeal, 1 reputation; Pouch: Tuck up to 1 hand cards under this card; 2 appeal each.
153. [WIKI] Savanna Elephant (a426): plays for 36 and gives 10 appeal, 1 reputation; Grit: Draw 2 final scoring cards, keep 1.
154. [WIKI] Broadlip Rhino (a427): plays for 24 and gives 9 appeal; Claim: Take any 1 base conservation project that is not in play into your hand.
155. [WIKI] Treetop Giraffe (a428): plays for 16 and gives 7 appeal; Rally: After this action, you may move your Sponsors card to slot 1 or slot 5.
156. [WIKI] Pinstripe Zebra (a429): plays for 12 and gives 6 appeal, 1 reputation; Rally: After this action, you may move your Sponsors card to slot 1 or slot 5. Herd: May join a grazer already living in a standard enclosure of size 2 or more, needing no new enclosure.
157. [WIKI] Little River Hippo (a430): plays for 15 and gives 6 appeal; Extra Errand: After this action, take a bonus Sponsors action at its current strength (the card does not move).
158. [WIKI] Temple Elephant (a431): plays for 33 and gives 8 appeal, 1 conservation; Grit: Draw 2 final scoring cards, keep 1.
159. [WIKI] Armored Rhino (a432): plays for 25 and gives 9 appeal; Claim: Take any 1 base conservation project that is not in play into your hand.
160. [WIKI] Bamboo Bear (a433): plays for 27 and gives 10 appeal, 2 conservation, 1 reputation.
161. [WIKI] Ember Panda (a434): plays for 16 and gives 6 appeal; Echo: Put a Double token on your Sponsors card.
162. [WIKI] Saddleback Tapir (a435): plays for 17 and gives 5 appeal, 1 reputation; Rummage: Up to 3 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
163. [WIKI] Prairie Bison (a436): plays for 18 and gives 4 appeal; Icon: Gain 1 appeal per Americas icon in all zoos (max 8).
164. [WIKI] Tundra Ox (a437): plays for 13 and gives 5 appeal; Draw Crowds: Take every sponsor card in the display into your hand.
165. [WIKI] Snow Deer (a438): plays for 12 and gives 5 appeal; Herd: May join a grazer already living in a standard enclosure of size 3 or more, needing no new enclosure.
166. [WIKI] Highland Llama (a439): plays for 10 and gives 4 appeal; Herd: May join a grazer already living in a standard enclosure of size 2 or more, needing no new enclosure.
167. [WIKI] Cloud Tapir (a440): plays for 15 and gives 4 appeal, 1 conservation; Rummage: Up to 2 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
168. [WIKI] Woodland Bison (a441): plays for 19 and gives 6 appeal; Draw Crowds: Take every sponsor card in the display into your hand.
169. [WIKI] Marsh Moose (a442): plays for 19 and gives 7 appeal; Echo: Put a Double token on your Sponsors card. Herd: May join a grazer already living in a standard enclosure of size 4 or more, needing no new enclosure.
170. [WIKI] Royal Stag (a443): plays for 12 and gives 5 appeal; Herd: May join a grazer already living in a standard enclosure of size 3 or more, needing no new enclosure.
171. [WIKI] Cliff Ibex (a444): plays for 10 and gives 5 appeal; Leap: Move the break marker 2 spaces and gain 2 money.
172. [WIKI] Quill Porcupine (a445): plays for 8 and gives 3 appeal; Rummage: Up to 2 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
173. [WIKI] Sea Grazer (a446): plays for 25 and gives 9 appeal, 1 conservation; Rummage: Up to 4 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
174. [WIKI] Bounding Kangaroo (a447): plays for 23 and gives 7 appeal; Pouch: Tuck up to 2 hand cards under this card; 2 appeal each. Herd: May join a grazer already living in a standard enclosure of size 4 or more, needing no new enclosure.
175. [WIKI] Gum Leaf Koala (a448): plays for 21 and gives 8 appeal, 1 reputation; Pouch: Tuck up to 2 hand cards under this card; 2 appeal each.
176. [UNVERIFIED] Duckbill (a449): plays for 10 and gives 4 appeal; Sting: Every rival ahead of you on appeal takes 1 Sting token(s).
177. [WIKI] Burrow Wombat (a450): plays for 9 and gives 4 appeal; Pouch: Tuck up to 1 hand cards under this card; 2 appeal each.
178. [WIKI] Longnose Monkey (a451): plays for 32 and gives 10 appeal, 2 conservation; Troop Call: Take the base primate project into your hand if it is not in play.
179. [WIKI] Night Bushbaby (a452): plays for 10 and gives 1 appeal; Icon: Gain 1 appeal per Africa icon in all zoos (max 8).
180. [WIKI] Whitecap Mangabey (a453): plays for 20 and gives 8 appeal; Extra Errand: After this action, take a bonus Cards action at its current strength (the card does not move).
181. [WIKI] Banded Tail Lemur (a454): plays for 12 and gives 6 appeal; Bask: Sell up to 3 hand cards for 4 money each.
182. [WIKI] Cape Colobus (a455): plays for 13 and gives 6 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
183. [WIKI] Rock Macaque (a456): plays for 13 and gives 6 appeal; Swipe: The rival with the most appeal gives you 1 hand card or 5 money (they choose).
184. [WIKI] Painted Mandrill (a457): plays for 28 and gives 9 appeal, 2 conservation; Echo: Put a Double token on your Cards card.
185. [WIKI] Hot Spring Macaque (a458): plays for 18 and gives 7 appeal; Double Swipe: Swipe from the rival with most appeal and from the rival with most conservation.
186. [WIKI] Whitehand Gibbon (a459): plays for 17 and gives 7 appeal, 1 reputation; Troop Tinker: Gain 1/2/3 X-tokens for 1/3/5 primate icons in your zoo.
187. [WIKI] Crested Leaf Langur (a460): plays for 12 and gives 5 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
188. [WIKI] Slim Night Loris (a461): plays for 14 and gives 3 appeal, 2 reputation; Leap: Move the break marker 4 spaces and gain 4 money.
189. [WIKI] Plains Langur (a462): plays for 13 and gives 6 appeal; Leap: Move the break marker 3 spaces and gain 3 money.
190. [WIKI] Whiteface Capuchin (a463): plays for 11 and gives 5 appeal; Swipe: The rival with the most appeal gives you 1 hand card or 5 money (they choose).
191. [WIKI] Long-limb Spider Monkey (a464): plays for 17 and gives 6 appeal, 1 conservation; Troop Tinker: Gain 1/2/3 X-tokens for 1/3/5 primate icons in your zoo.
192. [WIKI] Golden Mane Tamarin (a465): plays for 10 and gives 4 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
193. [WIKI] Red Howler (a466): plays for 12 and gives 6 appeal; Rally: After this action, you may move your Cards card to slot 1 or slot 5.
194. [WIKI] Canopy Squirrel Monkey (a467): plays for 12 and gives 5 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
195. [WIKI] Crested Tamarin (a468): plays for 15 and gives 4 appeal, 1 conservation, 1 reputation.
196. [WIKI] Great River Crocodile (a469): plays for 13 and gives 9 appeal; Double Snap: Twice: take any 1 card from the display (refill in between).
197. [UNVERIFIED] Emerald Tree Snake (a470): plays for 13 and gives 6 appeal; Sting: Every rival ahead of you on appeal takes 2 Sting token(s).
198. [WIKI] Desert Tortoise (a471): plays for 22 and gives 6 appeal, 1 conservation; Bask: Sell up to 3 hand cards for 4 money each.
199. [WIKI] Boulder Monitor (a472): plays for 12 and gives 5 appeal; Bask: Sell up to 3 hand cards for 4 money each.
200. [WIKI] Sunrise Agama (a473): plays for 9 and gives 3 appeal; Bask: Sell up to 2 hand cards for 4 money each.
201. [UNVERIFIED] Jungle Python (a474): plays for 14 and gives 7 appeal; Squeeze: Every rival ahead of you on appeal, and every rival ahead of you on conservation, takes 1 Squeeze token per track.
202. [WIKI] Hooded Cobra (a475): plays for 13 and gives 6 appeal; Trance: After this action, use an action card in slot 1-3 of the rival with the most appeal, at that slot strength.
203. [WIKI] Island Dragon (a476): plays for 14 and gives 2 appeal; Icon: Gain 1 appeal per Asia icon in all zoos (max 8).
204. [WIKI] Crowned Chameleon (a477): plays for 14 and gives 4 appeal; Snap: Take any 1 card from the display.
205. [WIKI] Jade Water Dragon (a478): plays for 8 and gives 3 appeal; Bask: Sell up to 2 hand cards for 4 money each.
206. [WIKI] Swamp Alligator (a479): plays for 18 and gives 7 appeal; Snap: Take any 1 card from the display.
207. [WIKI] Broadnose Caiman (a480): plays for 16 and gives 6 appeal; Snap: Take any 1 card from the display.
208. [WIKI] Ancient Giant Tortoise (a481): plays for 30 and gives 8 appeal, 2 conservation, 1 reputation; Bask: Sell up to 4 hand cards for 4 money each.
209. [UNVERIFIED] Green Anaconda (a482): plays for 13 and gives 6 appeal; Squeeze: Every rival ahead of you on appeal, and every rival ahead of you on conservation, takes 1 Squeeze token per track.
210. [UNVERIFIED] Forest Boa (a483): plays for 16 and gives 7 appeal; Squeeze: Every rival ahead of you on appeal, and every rival ahead of you on conservation, takes 1 Squeeze token per track.
211. [WIKI] Pond Turtle (a484): plays for 9 and gives 4 appeal.
212. [WIKI] Heath Adder (a485): plays for 10 and gives 2 appeal; Trance: After this action, use an action card in slot 1-3 of the rival with the most appeal, at that slot strength.
213. [WIKI] Wall Lizard (a486): plays for 4 and gives 2 appeal.
214. [WIKI] Ribbon Snake (a487): plays for 8 and gives 3 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
215. [WIKI] Glass Lizard (a488): plays for 4 and gives 2 appeal.
216. [WIKI] Estuary Crocodile (a489): plays for 23 and gives 9 appeal; Double Snap: Twice: take any 1 card from the display (refill in between).
217. [WIKI] Sand Goanna (a490): plays for 15 and gives 6 appeal; Scavenge: Shuffle the discards, draw 2, keep 1, discard the rest.
218. [WIKI] Frillneck (a491): plays for 12 and gives 5 appeal; Dash: Draw 1 deck cards.
219. [UNVERIFIED] Desert Death Adder (a492): plays for 10 and gives 5 appeal; Sting: Every rival ahead of you on appeal takes 2 Sting token(s).
220. [WIKI] Spike Devil (a493): plays for 6 and gives 3 appeal.
221. [WIKI] Plains Ostrich (a494): plays for 20 and gives 8 appeal; Dash: Draw 2 deck cards.
222. [WIKI] Quill Hunter (a495): plays for 14 and gives 4 appeal, 1 conservation.
223. [WIKI] Undertaker Stork (a496): plays for 10 and gives 4 appeal; Scavenge: Shuffle the discards, draw 2, keep 1, discard the rest.
224. [WIKI] Rose Flamingo (a497): plays for 15 and gives 6 appeal; Strut: Up to 1 times: place a free kiosk or pavilion.
225. [WIKI] Clog Bill (a498): plays for 9 and gives 3 appeal, 1 conservation.
226. [WIKI] Monk Vulture (a499): plays for 16 and gives 6 appeal; Scavenge: Shuffle the discards, draw 3, keep 1, discard the rest.
227. [WIKI] Cliff Vulture (a500): plays for 20 and gives 5 appeal, 1 conservation, 1 reputation; Scavenge: Shuffle the discards, draw 3, keep 1, discard the rest.
228. [WIKI] Jewel Peacock (a501): plays for 18 and gives 7 appeal; Strut: Up to 2 times: place a free kiosk or pavilion.
229. [WIKI] Casque Hornbill (a502): plays for 13 and gives 6 appeal; Rally: After this action, you may move your Build card to slot 1 or slot 5.
230. [WIKI] Arctic Owl (a503): plays for 11 and gives 4 appeal, 1 reputation; Keen Eye: Draw 4 deck cards; keep 2, discard 2.
231. [WIKI] Mountain Condor (a504): plays for 17 and gives 7 appeal, 1 reputation; Scavenge: Shuffle the discards, draw 4, keep 1, discard the rest.
232. [WIKI] Whitehead Eagle (a505): plays for 23 and gives 8 appeal; Drive: After this action, take 1 other action of your choice.
233. [WIKI] Crowned Vulture (a506): plays for 12 and gives 9 appeal; Scavenge: Shuffle the discards, draw 5, keep 1, discard the rest.
234. [WIKI] Pampas Runner (a507): plays for 12 and gives 5 appeal; Dash: Draw 1 deck cards.
235. [WIKI] Flame Macaw (a508): plays for 16 and gives 4 appeal; Strut: Up to 3 times: place a free kiosk or pavilion.
236. [WIKI] Crag Eagle (a509): plays for 20 and gives 7 appeal; Drive: After this action, take 1 other action of your choice.
237. [WIKI] Chimney Stork (a510): plays for 9 and gives 4 appeal; Echo: Put a Double token on your Build card.
238. [WIKI] Sunset Flamingo (a511): plays for 16 and gives 7 appeal; Strut: Up to 1 times: place a free kiosk or pavilion.
239. [WIKI] Horned Owl (a512): plays for 10 and gives 4 appeal; Keen Eye: Draw 4 deck cards; keep 2, discard 2.
240. [WIKI] Ghost Owl (a513): plays for 12 and gives 3 appeal; Keen Eye: Draw 4 deck cards; keep 2, discard 2.
241. [WIKI] Scrub Emu (a514): plays for 22 and gives 7 appeal; Display: Place a big bird aviary for free if there is room.
242. [WIKI] Pouch Pelican (a515): plays for 13 and gives 5 appeal; Extra Errand: After this action, take a bonus Build action at its current strength (the card does not move).
243. [WIKI] Helmet Cassowary (a516): plays for 12 and gives 6 appeal; Echo: Put a Double token on your Build card.
244. [WIKI] Chuckle Kingfisher (a517): plays for 9 and gives 0 appeal; Icon: Gain 1 appeal per Oceania icon in all zoos (max 8).
245. [WIKI] Plume Dancer (a518): plays for 15 and gives 5 appeal; Strut: Up to 1 times: place a free kiosk or pavilion.
246. [WIKI] Billy Goat (a519): plays for 7 and gives 3 appeal.
247. [WIKI] Blackface Ewe (a520): plays for 7 and gives 3 appeal.
248. [WIKI] Pony (a521): plays for 7 and gives 3 appeal, 1 reputation.
249. [WIKI] Little Donkey (a522): plays for 7 and gives 3 appeal; Tinker: Gain 1 X-token.
250. [WIKI] Burrow Rabbit (a523): plays for 7 and gives 3 appeal.
251. [WIKI] Curly Pig (a524): plays for 7 and gives 3 appeal; Rummage: Up to 1 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
252. [WIKI] Cavy (a525): plays for 7 and gives 3 appeal.
253. [WIKI] Fleece Alpaca (a526): plays for 7 and gives 3 appeal.
254. [WIKI] Rainbow Lorikeet (a527): plays for 7 and gives 3 appeal.
255. [WIKI] Scrub Wallaby (a528): plays for 7 and gives 3 appeal; Pouch: Tuck up to 1 hand cards under this card; 2 appeal each.

## Card effects: sponsors

256. [WIKI] Field Laboratory (s201, level 5): Now takes 1 card; each break takes 1 card; end: 1/2 conservation for 3/6 research icons.
257. [WIKI] Public Speaker (s202, level 5): Each research icon added to your zoo gives 1 reputation (its own icon included).
258. [WIKI] Wildlife Vet (s203, level 4): Supporting a conservation project needs Association strength 4.
259. [WIKI] Natural History Hall (s204, level 4): Each research icon added to your zoo gives 1 conservation.
260. [WIKI] Great Ape Station (s205, level 3): Brings 1 conservation and 2 reputation.
261. [WIKI] Cure Discovery (s206, level 5): Each break: +1 conservation.
262. [WIKI] Pure Science Grant (s207, level 4): Now: 1 conservation per 2 different continent/category icon types; rivals gain 2 money per point.
263. [HOUSE] Research Archive (s208, level 4): Each research icon added to any zoo: +2 money to the owner.
264. [WIKI] Tech Academy (s209, level 5): Each break: +1 X-token.
265. [WIKI] Americas Scout (s210, level 4): Each Americas icon added: you may place a free kiosk.
266. [WIKI] Europe Scout (s211, level 5): Each Europe icon added: you may place a free size-1 enclosure.
267. [WIKI] Oceania Scout (s212, level 5): Each Oceania icon added: tuck 1 hand card for 2 appeal.
268. [WIKI] Asia Scout (s213, level 5): Each Asia icon added: you may place a free pavilion.
269. [WIKI] Africa Scout (s214, level 4): Each Africa icon added: move any action card to slot 1.
270. [WIKI] Twin Zoo Pact (s215, level 4): Holds 2 tokens usable as a wild icon on base projects; end: 1 conservation for 5 supports.
271. [WIKI] Gifted Speaker (s216, level 5): Now: wake 1 more helper.
272. [WIKI] Site Engineer (s217, level 4): After building with the Build action, build 1 more of the same kind at normal cost.
273. [WIKI] Lab Breeding Plan (s218, level 4): Holds 2 tokens usable as a wild icon on base projects.
274. [WIKI] Terrain Survey (s219, level 5): Build over rock/water; now 2 money per rock/water need in your zoo.
275. [WIKI] State Funding (s220, level 4): Each break: +3 money.
276. [WIKI] Dig Site (s221, level 4): A border-space placement bonus gives 1 more bonus of your choice.
277. [WIKI] Open Patents (s222, level 5): Now: 1 conservation per research icon; rivals gain 2 money per point.
278. [WIKI] Study Center (s223, level 3): Brings 2 research icons.
279. [WIKI] Flight Path Study (s224, level 4): Return project supports give +1 conservation and may repeat.
280. [WIKI] Clean Room (s225, level 3): Sting and other interactive effects cannot hit you; end: 1 conservation for 5 continent types.
281. [WIKI] Overseas Institute (s226, level 6): End: 1 conservation for 5 different continent icons.
282. [WIKI] Global Pledge (s227, level 6): Choose small or large, find one from the deck; the other kind is barred.
283. [WIKI] Small Wonders Pledge (s228, level 5): An Animals action of only small animals may play 1 more small animal.
284. [WIKI] Small Creature Keeper (s229, level 5): Small animals cost 3 less.
285. [WIKI] Big Beast Keeper (s230, level 4): Large animals cost 4 less.
286. [HOUSE] Ape Patronage (s231, level 3): Income 3/6/9 money for 1/3/5 prim icons; pays it once when played (house).
287. [HOUSE] Scale Patronage (s232, level 3): Income 3/6/9 money for 1/3/5 rept icons; pays it once when played (house).
288. [HOUSE] Wing Patronage (s233, level 3): Income 3/6/9 money for 1/3/5 bird icons; pays it once when played (house).
289. [HOUSE] Claw Patronage (s234, level 3): Income 3/6/9 money for 1/3/5 pred icons; pays it once when played (house).
290. [HOUSE] Hoof Patronage (s235, level 3): Income 3/6/9 money for 1/3/5 herb icons; pays it once when played (house).
291. [WIKI] Ape Scholar (s236, level 4): Each prim icon added to any zoo: +3 money.
292. [WIKI] Reptile Scholar (s237, level 4): Each rept icon added to any zoo: +3 money.
293. [WIKI] Bird Scholar (s238, level 4): Each bird icon added to any zoo: +3 money.
294. [WIKI] Predator Scholar (s239, level 4): Each pred icon added to any zoo: +3 money.
295. [WIKI] Grazer Scholar (s240, level 4): Each herb icon added to any zoo: +3 money.
296. [HOUSE] Water Engineer (s241, level 5): +1 money per covered space next to water; end: 1 conservation if all water touches your buildings.
297. [HOUSE] Stone Surveyor (s242, level 5): +1 money per covered space next to rock.
298. [HOUSE] Burrow Mound (s243, level 5): Unique building; each herb icon you add: +2 appeal.
299. [HOUSE] Ice Pool (s244, level 5): Unique building; each bird icon you add: +2 appeal.
300. [HOUSE] Glass Tank Hall (s245, level 5): Unique building; each water icon you add: +2 appeal.
301. [HOUSE] Sky Gondola (s246, level 6): Unique building; each rock icon you add: +2 appeal.
302. [HOUSE] Ape Crag (s247, level 6): Unique building; each prim icon you add: +2 appeal.
303. [HOUSE] Monkey Grove (s248, level 5): Unique building; each primate icon you add: +1 X-token.
304. [HOUSE] Owl Lodge (s249, level 6): Unique building; each bird icon you add: draw 2 keep 1.
305. [HOUSE] Turtle Lagoon (s250, level 5): Unique building; each reptile icon you add: sell up to 2 cards for 4 money.
306. [HOUSE] Frost Den (s251, level 5): Unique building; each bear icon added to any zoo: +2 appeal.
307. [HOUSE] Hyena Yard (s252, level 5): Unique building; each predator icon you add: reveal cards = your predator icons, keep 1 animal.
308. [HOUSE] Forest Stable (s253, level 6): Unique building with 3 tokens; each grazer icon you add: play a hand sponsor paying its level in money.
309. [WIKI] Nature School (s254, level 5): Unique building on 2 border spaces; now take 1 card.
310. [WIKI] Rope Playground (s255, level 3): Unique building next to rock; brings 4 appeal.
311. [WIKI] Splash Playground (s256, level 3): Unique building next to water.
312. [WIKI] Back Gate (s257, level 3): Back gate on 2 border spaces; break: 2 money per neighbouring building (not empty enclosures); end: +5 appeal if full.
313. [WIKI] Shore Birds (s258, level 5): Now +1 appeal per water space touching your buildings.
314. [WIKI] Sun Lizards (s259, level 5): Now +1 appeal per rock space touching your buildings.
315. [WIKI] Heritage Farm (s260, level 5): End: 1 conservation per 6 empty building spaces.
316. [WIKI] School Trips (s261, level 3): End: 1 conservation for 5 different category icons.
317. [WIKI] Pathfinder (s262, level 5): Now 2 money per different continent/category type; each new type later: +1 appeal and 2 money.
318. [WIKI] Grand Beasts Pledge (s263, level 5): A large animal may ignore 1 condition; now a free size-5 enclosure.
319. [WIKI] Wild Roaming Area (s264, level 5): Now +1 appeal per uncovered bonus space touching your buildings.

## Card effects: conservation projects

320. [WIKI] Many Kinds Fund (p101, base): level 3 needs 3 kinds and gives 2 conservation.
321. [WIKI] Many Lands Fund (p102, base): level 3 needs 3 lands and gives 2 conservation.
322. [WIKI] Savanna Trust (p103, base): level 3 needs 2 afr and gives 2 conservation.
323. [WIKI] Two Americas Trust (p104, base): level 3 needs 2 ame and gives 2 conservation.
324. [WIKI] Outback Trust (p105, base): level 3 needs 2 aus and gives 2 conservation.
325. [WIKI] Monsoon Trust (p106, base): level 3 needs 2 asi and gives 2 conservation.
326. [WIKI] Old Woods Trust (p107, base): level 3 needs 2 eur and gives 2 conservation.
327. [WIKI] Ape Refuge (p108, base): level 3 needs 2 prim and gives 2 conservation.
328. [WIKI] Scale Refuge (p109, base): level 3 needs 2 rept and gives 2 conservation.
329. [WIKI] Hunter Refuge (p110, base): level 3 needs 2 pred and gives 2 conservation.
330. [WIKI] Grazer Refuge (p111, base): level 3 needs 2 herb and gives 2 conservation.
331. [WIKI] Wing Refuge (p112, base): level 3 needs 2 bird and gives 2 conservation.
332. [RB] Alpine Woods Return (p113, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
333. [RB] Big Valley Return (p114, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
334. [RB] Island Bay Return (p115, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
335. [RB] Great Plains Return (p116, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
336. [RB] Blue Ridge Return (p117, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
337. [RB] Grassland Return (p118, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
338. [RB] Highland Return (p119, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
339. [RB] Green Thicket Return (p120, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
340. [RB] Coastal Cave Return (p121, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
341. [RB] Rainforest Return (p122, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
342. [HOUSE] Wing Breeding Circle (p123, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
343. [HOUSE] Hunter Breeding Circle (p124, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
344. [HOUSE] Scale Breeding Circle (p125, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
345. [HOUSE] Grazer Breeding Circle (p126, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
346. [HOUSE] Ape Breeding Circle (p127, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
347. [WIKI] Wetland Study (p128, normal): level 3 needs 2 water and gives 2 conservation.
348. [WIKI] Stone Study (p129, normal): level 3 needs 2 rock and gives 2 conservation.
349. [WIKI] Little Lives Study (p130, normal): level 3 needs 2 small and gives 2 conservation.
350. [WIKI] Giants Study (p131, normal): level 3 needs 2 large and gives 2 conservation.
351. [WIKI] Science Push (p132, normal): level 3 needs 2 sci and gives 2 conservation.

## Card effects: final scoring

352. [RB] Giant Keepers (f001): Large animals (size 4-5) in your zoo (thresholds 1/2/4/5 for 1-4 conservation).
353. [RB] Little Lives Haven (f002): Small animals (size 1-2) in your zoo (thresholds 3/6/8/10 for 1-4 conservation).
354. [RB] Lab Zoo (f003): Research icons in your zoo (thresholds 3/4/5/6 for 1-4 conservation).
355. [WIKI] Builder's Pride (f004): 1 each: all water touched, all rock touched, all border spaces covered, map fully covered.
356. [RB] Rescue Champion (f005): Conservation projects you supported (thresholds 3/4/5/6 for 1-4 conservation).
357. [RB] Open Meadows (f006): Empty building spaces on your map (thresholds 6/12/18/24 for 1-4 conservation).
358. [RB] Crowd Favorite (f007): Your reputation (thresholds 6/9/12/15 for 1-4 conservation).
359. [RB] Patron Circle (f008): Sponsor cards in your zoo (thresholds 3/6/8/10 for 1-4 conservation).
360. [WIKI] All Kinds Zoo (f009): 1 per animal category where you have more icons than the player on your right (max 4).
361. [RB] Rock Garden (f010): Rock icons in your zoo (thresholds 1/3/5/7 for 1-4 conservation).
362. [RB] Water Garden (f011): Water icons in your zoo (thresholds 2/4/6/8 for 1-4 conservation).

## Card effects: universities and partner zoos

363. [RB] Keeper College: hand limit 5, +1 reputation.
364. [RB] Twin Lab University: 2 research icon(s), .
365. [RB] Field Studies Institute: 1 research icon(s), +2 reputation.
366. [RB] Savanna Partner Zoo: a afr icon and -3 cost per afr icon on animals.
367. [RB] Americas Partner Zoo: a ame icon and -3 cost per ame icon on animals.
368. [RB] Asia Partner Zoo: a asi icon and -3 cost per asi icon on animals.
369. [RB] Oceania Partner Zoo: a aus icon and -3 cost per aus icon on animals.
370. [RB] Europe Partner Zoo: a eur icon and -3 cost per eur icon on animals.

## Counts

RB 123, FAQ 23, WIKI 192, UNVERIFIED 8, HOUSE 24 (total 370).

