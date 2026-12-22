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
60. [RB] Donation costs rise 2, 5, 5, 7, 7, 10, 10, then 12 each.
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
91. [RB] Sting X: every zoo with more appeal gets a token on its cards in the X lowest slots; a second one on the same card is discarded.
92. [RB] Sting token: the strength stays; using the card discards the token and costs nothing.
93. [RB] Sting token: a turn that discards none while one still lies there costs 2 money.
94. [RB] Squeeze: a zoo ahead on appeal and on conservation gets a token on its cards in slots 4 and 5, ahead on one track only on slot 5.
95. [RB] Squeeze token: 2 strength less, X-tokens still help, then it is discarded.
96. [RB] Swipe and Trance hit the zoo with the highest appeal; nothing happens if that is yours or it has less than 5.
97. [RB] Trance: X-tokens may be added, and the used card goes to slot 1 of its owner.
98. [RB] The red appeal condition of a sponsor is a maximum: playable up to 25 appeal, not above.
99. [FAQ] Using a card with a Sting token for the X-token action discards the token.

## Game end and scoring

100. [RB] Score = appeal + 2 per conservation up to 10 + 3 per conservation above 10 - 114.
101. [RB] Game end at the end of your own turn when your counters meet: every other player takes one more turn.
102. [RB] After the last turns the game is scored and over.
103. [RB] Game end triggered in a break: everyone, the triggering player too, takes one more turn.
104. [RB] Tie on score: most supported conservation projects wins.
105. [RB] If nobody reached 10 conservation, each player scores only one of the two final scoring cards.
106. [RB] A final scoring card gives at most 4 conservation.

## Solo

107. [RB] Solo: start with 20 appeal (10 or 0 for the harder levels).
108. [RB] Solo: break-track moves do nothing but their money still comes.
109. [RB] Solo: the game lasts 27 turns (rounds of 7, 6, 5, 4, 3, 2) with a break after each of the first five rounds.
110. [RB] Solo: each break covers the lowest open donation space.
111. [RB] Solo: you win with a score of 0 or more.

## Universities, partner zoos, maps

112. [RB] Second partner zoo and second university each give an upgrade; the third partner zoo wakes a helper.
113. [FAQ] Lookout map: +2 appeal when an enclosure next to the tower is filled.
114. [FAQ] Open-range map: standard enclosures next to the open area count 2 spaces larger.
115. [RB] 10 zoo maps: 2 beginner maps without a power and 8 advanced maps, each with its own.
116. [RB] Every zoo map: one connected building area, all bonus spaces on it, 7 left-edge bonuses.
117. [FAQ] Tower and garden kitchen count as rock spaces, open areas as water.
118. [RB] An uncovered left-edge income space pays at once and again in every break (5 money).
119. [RB] Every zoo map has 9 columns of 6 or 7 spaces: 58 in all.
120. [RB] Beginner map: 12 placement bonuses, 7 rock, 9 water and 2 locked spaces, as printed in the rule book.
121. [RB] Left edge of every map: a card from the display, a size 2 pen and 5 money pay at once and in every break; 12 money and 3 X-tokens pay once.
122. [RB] Left edge: the size 2 pen is free, and the display card is any of the six.
123. [RB] Left edge once: 12 money, 3 X-tokens, a university (dock map), a partner zoo (patron map).
124. [RB] Sponsor bonus: play a hand sponsor for money equal to its level, the Sponsors card does not move.
125. [RB] Quick Wit bonus space: after the action is finished any action card may go to slot 1.
126. [RB] Study map left edge: two action cards may go to slot 1, at once and in every break.
127. [RB] Lake map left edge: another action after this one.
128. [RB] Bonuses on the 4th partner zoo, the 3rd university and the last helper add up to 3 conservation on every special map.
129. [RB] 4th partner zoo, 3rd university and last helper pay where the map prints it.
130. [RB] Petting yard, reptile house and aviary have the printed outlines.
131. [WIKI] Both beginner maps have a conservation space on the left edge: 1 at once and 1 in every break.
132. [RB] Lake map: the 11 spaces around the lake, and only they, pay back 2 money each, once.
133. [FAQ] Trade dock: no sale before a building stands next to the dock.
134. [FAQ] Trade dock: once per own turn 1 hand card for 3 money, before or during the action.
135. [FAQ] Trade dock: last chance after the action when a break follows, never during the break.
136. [RB] Garden kitchen: 1 money in the break per space next to it that has a building, empty pens too.
137. [FAQ] Garden kitchen map: the left edge gives a free reptile house or aviary without the Build upgrade.
138. [FAQ] Study house: once connected, an animal may miss 1 condition (also the upgraded Animals card), not 2.
139. [FAQ] Study house: sponsors get no help.
140. [FAQ] Kiosk lane: covering a kiosk space lets you place a free kiosk; the choice is yours.
141. [RB] Kiosk lane: with all three kiosk spaces covered every kiosk pays 1 more in the break.
142. [FAQ] Kiosk lane map: the left edge tucks up to 2 hand cards for 2 appeal each, at once and in every break.
143. [RB] Patron heights: a building on a patron space turns deck cards over until a sponsor shows; the others are discarded.
144. [FAQ] Patron heights: patron spaces are no placement bonus (Dig Site ignores them).
145. [FAQ] Patron heights: with all three covered every sponsor counts 1 level lower, also when you pay for it.

## Card effects: animals

146. [WIKI] Dune Sprinter (a401): plays for 17 and gives 6 appeal; Dash: Draw 3 deck cards.
147. [WIKI] Pride Mane (a402): plays for 16 and gives 9 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
148. [WIKI] Rosette Stalker (a403): plays for 20 and gives 7 appeal, 1 conservation; Prowl: Reveal the top 4 deck cards; keep 1 animal among them, discard the rest.
149. [WIKI] Tuft-eared Desert Cat (a404): plays for 9 and gives 4 appeal; Prowl: Reveal the top 2 deck cards; keep 1 animal among them, discard the rest.
150. [WIKI] Sand Ear Fox (a405): plays for 8 and gives 3 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
151. [WIKI] Snowstripe Tiger (a406): plays for 30 and gives 10 appeal, 2 conservation, 1 reputation.
152. [WIKI] Rainforest Tiger (a407): plays for 26 and gives 8 appeal, 2 conservation, 1 reputation.
153. [WIKI] Shaggy Termite Bear (a408): plays for 14 and gives 6 appeal; Rally: After this action, you may move your Association card to slot 1 or slot 5.
154. [WIKI] Honey Moon Bear (a409): plays for 16 and gives 5 appeal; Extra Errand: After this action, take a bonus Association action at its current strength (X-tokens may help); that card then goes to slot 1.
155. [WIKI] Goldthroat Marten (a410): plays for 7 and gives 3 appeal; Prowl: Reveal the top 1 deck cards; keep 1 animal among them, discard the rest.
156. [WIKI] Silvertip Bear (a411): plays for 22 and gives 9 appeal; Den Tinker: Gain 1 X-token per bear icon in all zoos (max 3). Rally Call: Wake 1 more helper (association worker).
157. [WIKI] River Jaguar (a412): plays for 16 and gives 8 appeal; Prowl: Reveal the top 4 deck cards; keep 1 animal among them, discard the rest.
158. [WIKI] Canyon Cat (a413): plays for 10 and gives 5 appeal; Leap: Move the break marker 3 spaces and gain 3 money.
159. [WIKI] Ringtail Coati (a414): plays for 11 and gives 4 appeal; Tinker: Gain 1 X-token.
160. [WIKI] Masked Forager (a415): plays for 11 and gives 4 appeal; Rally: After this action, you may move your Association card to slot 1 or slot 5.
161. [WIKI] Forest Brown Bear (a416): plays for 20 and gives 8 appeal; Echo: Put a Double token on your Association card. Rally Call: Wake 1 more helper (association worker).
162. [WIKI] Timber Wolf (a417): plays for 12 and gives 4 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
163. [WIKI] Pine Lynx (a418): plays for 11 and gives 2 appeal; Icon: Gain 1 appeal per Europe icon in all zoos (max 8).
164. [WIKI] Stripeface Badger (a419): plays for 5 and gives 3 appeal; Rally: After this action, you may move your Animals card to slot 1 or slot 5.
165. [WIKI] Ermine Dart (a420): plays for 4 and gives 3 appeal; Prowl: Reveal the top 1 deck cards; keep 1 animal among them, discard the rest.
166. [WIKI] Southern Fur Seal (a421): plays for 17 and gives 8 appeal; Rally Call: Wake 1 more helper (association worker).
167. [WIKI] Reef Sea Lion (a422): plays for 18 and gives 7 appeal, 1 conservation; Bask: Sell up to 3 hand cards for 4 money each.
168. [WIKI] Kelp Sea Lion (a423): plays for 17 and gives 6 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
169. [WIKI] Outback Dog (a424): plays for 13 and gives 3 appeal; Pack: Gain 1 appeal per predator icon in your zoo.
170. [WIKI] Night Leafnose (a425): plays for 11 and gives 4 appeal, 1 reputation; Pouch: Tuck up to 1 hand cards under this card; 2 appeal each.
171. [WIKI] Savanna Elephant (a426): plays for 36 and gives 10 appeal, 1 reputation; Grit: Draw 2 final scoring cards, keep 1.
172. [WIKI] Broadlip Rhino (a427): plays for 24 and gives 9 appeal; Claim: Take any 1 base conservation project that is not in play into your hand.
173. [WIKI] Treetop Giraffe (a428): plays for 16 and gives 7 appeal; Rally: After this action, you may move your Sponsors card to slot 1 or slot 5.
174. [WIKI] Pinstripe Zebra (a429): plays for 12 and gives 6 appeal, 1 reputation; Rally: After this action, you may move your Sponsors card to slot 1 or slot 5. Herd: May join a grazer already living in a standard enclosure of size 2 or more, needing no new enclosure.
175. [WIKI] Little River Hippo (a430): plays for 15 and gives 6 appeal; Extra Errand: After this action, take a bonus Sponsors action at its current strength (X-tokens may help); that card then goes to slot 1.
176. [WIKI] Temple Elephant (a431): plays for 33 and gives 8 appeal, 1 conservation; Grit: Draw 2 final scoring cards, keep 1.
177. [WIKI] Armored Rhino (a432): plays for 25 and gives 9 appeal; Claim: Take any 1 base conservation project that is not in play into your hand.
178. [WIKI] Bamboo Bear (a433): plays for 27 and gives 10 appeal, 2 conservation, 1 reputation.
179. [WIKI] Ember Panda (a434): plays for 16 and gives 6 appeal; Echo: Put a Double token on your Sponsors card.
180. [WIKI] Saddleback Tapir (a435): plays for 17 and gives 5 appeal, 1 reputation; Rummage: Up to 3 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
181. [WIKI] Prairie Bison (a436): plays for 18 and gives 4 appeal; Icon: Gain 1 appeal per Americas icon in all zoos (max 8).
182. [WIKI] Tundra Ox (a437): plays for 13 and gives 5 appeal; Draw Crowds: Take every sponsor card in the display into your hand.
183. [WIKI] Snow Deer (a438): plays for 12 and gives 5 appeal; Herd: May join a grazer already living in a standard enclosure of size 3 or more, needing no new enclosure.
184. [WIKI] Highland Llama (a439): plays for 10 and gives 4 appeal; Herd: May join a grazer already living in a standard enclosure of size 2 or more, needing no new enclosure.
185. [WIKI] Cloud Tapir (a440): plays for 15 and gives 4 appeal, 1 conservation; Rummage: Up to 2 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
186. [WIKI] Woodland Bison (a441): plays for 19 and gives 6 appeal; Draw Crowds: Take every sponsor card in the display into your hand.
187. [WIKI] Marsh Moose (a442): plays for 19 and gives 7 appeal; Echo: Put a Double token on your Sponsors card. Herd: May join a grazer already living in a standard enclosure of size 4 or more, needing no new enclosure.
188. [WIKI] Royal Stag (a443): plays for 12 and gives 5 appeal; Herd: May join a grazer already living in a standard enclosure of size 3 or more, needing no new enclosure.
189. [WIKI] Cliff Ibex (a444): plays for 10 and gives 5 appeal; Leap: Move the break marker 2 spaces and gain 2 money.
190. [WIKI] Quill Porcupine (a445): plays for 8 and gives 3 appeal; Rummage: Up to 2 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
191. [WIKI] Sea Grazer (a446): plays for 25 and gives 9 appeal, 1 conservation; Rummage: Up to 4 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card.
192. [WIKI] Bounding Kangaroo (a447): plays for 23 and gives 7 appeal; Pouch: Tuck up to 2 hand cards under this card; 2 appeal each. Herd: May join a grazer already living in a standard enclosure of size 4 or more, needing no new enclosure.
193. [WIKI] Gum Leaf Koala (a448): plays for 21 and gives 8 appeal, 1 reputation; Pouch: Tuck up to 2 hand cards under this card; 2 appeal each.
194. [RB] Duckbill (a449): plays for 10 and gives 4 appeal; Sting: Every zoo ahead of you on appeal gets a Sting token on its lowest card. A turn that removes none costs it 2 money. Solo or friendly game: gain 1 X-token.
195. [WIKI] Burrow Wombat (a450): plays for 9 and gives 4 appeal; Pouch: Tuck up to 1 hand cards under this card; 2 appeal each.
196. [WIKI] Longnose Monkey (a451): plays for 32 and gives 10 appeal, 2 conservation; Troop Call: Take the base primate project into your hand if it is not in play.
197. [WIKI] Night Bushbaby (a452): plays for 10 and gives 1 appeal; Icon: Gain 1 appeal per Africa icon in all zoos (max 8).
198. [WIKI] Whitecap Mangabey (a453): plays for 20 and gives 8 appeal; Extra Errand: After this action, take a bonus Cards action at its current strength (X-tokens may help); that card then goes to slot 1.
199. [WIKI] Banded Tail Lemur (a454): plays for 12 and gives 6 appeal; Bask: Sell up to 3 hand cards for 4 money each.
200. [WIKI] Cape Colobus (a455): plays for 13 and gives 6 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
201. [WIKI] Rock Macaque (a456): plays for 13 and gives 6 appeal; Swipe: The zoo with the most appeal gives you 1 hand card or 5 money (they choose). Solo or friendly game: draw 1 deck card.
202. [WIKI] Painted Mandrill (a457): plays for 28 and gives 9 appeal, 2 conservation; Echo: Put a Double token on your Cards card.
203. [WIKI] Hot Spring Macaque (a458): plays for 18 and gives 7 appeal; Double Swipe: Swipe from the rival with most appeal and from the rival with most conservation. Solo or friendly game: draw 2 deck cards.
204. [WIKI] Whitehand Gibbon (a459): plays for 17 and gives 7 appeal, 1 reputation; Troop Tinker: Gain 1/2/3 X-tokens for 1/3/5 primate icons in your zoo.
205. [WIKI] Crested Leaf Langur (a460): plays for 12 and gives 5 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
206. [WIKI] Slim Night Loris (a461): plays for 14 and gives 3 appeal, 2 reputation; Leap: Move the break marker 4 spaces and gain 4 money.
207. [WIKI] Plains Langur (a462): plays for 13 and gives 6 appeal; Leap: Move the break marker 3 spaces and gain 3 money.
208. [WIKI] Whiteface Capuchin (a463): plays for 11 and gives 5 appeal; Swipe: The zoo with the most appeal gives you 1 hand card or 5 money (they choose). Solo or friendly game: draw 1 deck card.
209. [WIKI] Long-limb Spider Monkey (a464): plays for 17 and gives 6 appeal, 1 conservation; Troop Tinker: Gain 1/2/3 X-tokens for 1/3/5 primate icons in your zoo.
210. [WIKI] Golden Mane Tamarin (a465): plays for 10 and gives 4 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
211. [WIKI] Red Howler (a466): plays for 12 and gives 6 appeal; Rally: After this action, you may move your Cards card to slot 1 or slot 5.
212. [WIKI] Canopy Squirrel Monkey (a467): plays for 12 and gives 5 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
213. [WIKI] Crested Tamarin (a468): plays for 15 and gives 4 appeal, 1 conservation, 1 reputation.
214. [WIKI] Great River Crocodile (a469): plays for 13 and gives 9 appeal; Double Snap: Twice: take any 1 card from the display (refill in between).
215. [RB] Emerald Tree Snake (a470): plays for 13 and gives 6 appeal; Sting: Every zoo ahead of you on appeal gets Sting tokens on its 2 lowest cards. A turn that removes none costs it 2 money. Solo or friendly game: gain 2 X-tokens.
216. [WIKI] Desert Tortoise (a471): plays for 22 and gives 6 appeal, 1 conservation; Bask: Sell up to 3 hand cards for 4 money each.
217. [WIKI] Boulder Monitor (a472): plays for 12 and gives 5 appeal; Bask: Sell up to 3 hand cards for 4 money each.
218. [WIKI] Sunrise Agama (a473): plays for 9 and gives 3 appeal; Bask: Sell up to 2 hand cards for 4 money each.
219. [RB] Jungle Python (a474): plays for 14 and gives 7 appeal; Squeeze: Every zoo ahead of you on appeal or conservation gets a token on its highest card (on two if ahead on both): 2 strength less, once. Solo or friendly game: after this action you may move any action card to slot 1.
220. [WIKI] Hooded Cobra (a475): plays for 13 and gives 6 appeal; Trance: After this action, use the card in slot 1, 2 or 3 of the zoo with the most appeal (X-tokens may help); it then goes to slot 1. Solo or friendly game: after this action, take 1 other action.
221. [WIKI] Island Dragon (a476): plays for 14 and gives 2 appeal; Icon: Gain 1 appeal per Asia icon in all zoos (max 8).
222. [WIKI] Crowned Chameleon (a477): plays for 14 and gives 4 appeal; Snap: Take any 1 card from the display.
223. [WIKI] Jade Water Dragon (a478): plays for 8 and gives 3 appeal; Bask: Sell up to 2 hand cards for 4 money each.
224. [WIKI] Swamp Alligator (a479): plays for 18 and gives 7 appeal; Snap: Take any 1 card from the display.
225. [WIKI] Broadnose Caiman (a480): plays for 16 and gives 6 appeal; Snap: Take any 1 card from the display.
226. [WIKI] Ancient Giant Tortoise (a481): plays for 30 and gives 8 appeal, 2 conservation, 1 reputation; Bask: Sell up to 4 hand cards for 4 money each.
227. [RB] Green Anaconda (a482): plays for 13 and gives 6 appeal; Squeeze: Every zoo ahead of you on appeal or conservation gets a token on its highest card (on two if ahead on both): 2 strength less, once. Solo or friendly game: after this action you may move any action card to slot 1.
228. [RB] Forest Boa (a483): plays for 16 and gives 7 appeal; Squeeze: Every zoo ahead of you on appeal or conservation gets a token on its highest card (on two if ahead on both): 2 strength less, once. Solo or friendly game: after this action you may move any action card to slot 1.
229. [WIKI] Pond Turtle (a484): plays for 9 and gives 4 appeal.
230. [WIKI] Heath Adder (a485): plays for 10 and gives 2 appeal; Trance: After this action, use the card in slot 1, 2 or 3 of the zoo with the most appeal (X-tokens may help); it then goes to slot 1. Solo or friendly game: after this action, take 1 other action.
231. [WIKI] Wall Lizard (a486): plays for 4 and gives 2 appeal.
232. [WIKI] Ribbon Snake (a487): plays for 8 and gives 3 appeal; Quick Wit: After this action, you may move any 1 of your action cards to slot 1.
233. [WIKI] Glass Lizard (a488): plays for 4 and gives 2 appeal.
234. [WIKI] Estuary Crocodile (a489): plays for 23 and gives 9 appeal; Double Snap: Twice: take any 1 card from the display (refill in between).
235. [WIKI] Sand Goanna (a490): plays for 15 and gives 6 appeal; Scavenge: Shuffle the discards, draw 2, keep 1, discard the rest.
236. [WIKI] Frillneck (a491): plays for 12 and gives 5 appeal; Dash: Draw 1 deck cards.
237. [RB] Desert Death Adder (a492): plays for 10 and gives 5 appeal; Sting: Every zoo ahead of you on appeal gets Sting tokens on its 2 lowest cards. A turn that removes none costs it 2 money. Solo or friendly game: gain 2 X-tokens.
238. [WIKI] Spike Devil (a493): plays for 6 and gives 3 appeal.
239. [WIKI] Plains Ostrich (a494): plays for 20 and gives 8 appeal; Dash: Draw 2 deck cards.
240. [WIKI] Quill Hunter (a495): plays for 14 and gives 4 appeal, 1 conservation.
241. [WIKI] Undertaker Stork (a496): plays for 10 and gives 4 appeal; Scavenge: Shuffle the discards, draw 2, keep 1, discard the rest.
242. [WIKI] Rose Flamingo (a497): plays for 15 and gives 6 appeal; Strut: Up to 1 times: place a free kiosk or pavilion.
243. [WIKI] Clog Bill (a498): plays for 9 and gives 3 appeal, 1 conservation.
244. [WIKI] Monk Vulture (a499): plays for 16 and gives 6 appeal; Scavenge: Shuffle the discards, draw 3, keep 1, discard the rest.
245. [WIKI] Cliff Vulture (a500): plays for 20 and gives 5 appeal, 1 conservation, 1 reputation; Scavenge: Shuffle the discards, draw 3, keep 1, discard the rest.
246. [WIKI] Jewel Peacock (a501): plays for 18 and gives 7 appeal; Strut: Up to 2 times: place a free kiosk or pavilion.
247. [WIKI] Casque Hornbill (a502): plays for 13 and gives 6 appeal; Rally: After this action, you may move your Build card to slot 1 or slot 5.
248. [WIKI] Arctic Owl (a503): plays for 11 and gives 4 appeal, 1 reputation; Keen Eye: Draw 4 deck cards; keep 2, discard 2.
249. [WIKI] Mountain Condor (a504): plays for 17 and gives 7 appeal, 1 reputation; Scavenge: Shuffle the discards, draw 4, keep 1, discard the rest.
250. [WIKI] Whitehead Eagle (a505): plays for 23 and gives 8 appeal; Drive: After this action, take 1 other action of your choice.
251. [WIKI] Crowned Vulture (a506): plays for 12 and gives 9 appeal; Scavenge: Shuffle the discards, draw 5, keep 1, discard the rest.
252. [WIKI] Pampas Runner (a507): plays for 12 and gives 5 appeal; Dash: Draw 1 deck cards.
253. [WIKI] Flame Macaw (a508): plays for 16 and gives 4 appeal; Strut: Up to 3 times: place a free kiosk or pavilion.
254. [WIKI] Crag Eagle (a509): plays for 20 and gives 7 appeal; Drive: After this action, take 1 other action of your choice.
255. [WIKI] Chimney Stork (a510): plays for 9 and gives 4 appeal; Echo: Put a Double token on your Build card.
256. [WIKI] Sunset Flamingo (a511): plays for 16 and gives 7 appeal; Strut: Up to 1 times: place a free kiosk or pavilion.
257. [WIKI] Horned Owl (a512): plays for 10 and gives 4 appeal; Keen Eye: Draw 4 deck cards; keep 2, discard 2.
258. [WIKI] Ghost Owl (a513): plays for 12 and gives 3 appeal; Keen Eye: Draw 4 deck cards; keep 2, discard 2.
259. [WIKI] Scrub Emu (a514): plays for 22 and gives 7 appeal; Display: Place a big bird aviary for free if there is room.
260. [WIKI] Pouch Pelican (a515): plays for 13 and gives 5 appeal; Extra Errand: After this action, take a bonus Build action at its current strength (X-tokens may help); that card then goes to slot 1.
261. [WIKI] Helmet Cassowary (a516): plays for 12 and gives 6 appeal; Echo: Put a Double token on your Build card.
262. [WIKI] Chuckle Kingfisher (a517): plays for 9 and gives 0 appeal; Icon: Gain 1 appeal per Oceania icon in all zoos (max 8).
263. [WIKI] Plume Dancer (a518): plays for 15 and gives 5 appeal; Strut: Up to 1 times: place a free kiosk or pavilion.
264. [WIKI] Billy Goat (a519): plays for 7 and gives 0 appeal; Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
265. [WIKI] Blackface Ewe (a520): plays for 7 and gives 0 appeal; Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
266. [WIKI] Pony (a521): plays for 7 and gives 0 appeal, 1 reputation; Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
267. [WIKI] Little Donkey (a522): plays for 7 and gives 0 appeal; Tinker: Gain 1 X-token. Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
268. [WIKI] Burrow Rabbit (a523): plays for 7 and gives 0 appeal; Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
269. [WIKI] Curly Pig (a524): plays for 7 and gives 0 appeal; Rummage: Up to 1 times: discard 1 display card and refill it, or swap 1 hand card for the top deck card. Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
270. [WIKI] Cavy (a525): plays for 7 and gives 0 appeal; Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
271. [WIKI] Fleece Alpaca (a526): plays for 7 and gives 0 appeal; Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
272. [WIKI] Rainbow Lorikeet (a527): plays for 7 and gives 0 appeal; Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.
273. [WIKI] Scrub Wallaby (a528): plays for 7 and gives 0 appeal; Pouch: Tuck up to 1 hand cards under this card; 2 appeal each. Cuddle: Gain 3 appeal per farm friend in your zoo, this one too.

## Card effects: sponsors

274. [WIKI] Field Laboratory (s201, level 5): Now takes 1 card; each break takes 1 card; end: 1/2 conservation for 3/6 research icons.
275. [WIKI] Public Speaker (s202, level 5): Each research icon added to your zoo gives 1 reputation (its own icon included).
276. [WIKI] Wildlife Vet (s203, level 4): Supporting a conservation project needs Association strength 4.
277. [WIKI] Natural History Hall (s204, level 4): Each research icon added to your zoo gives 1 conservation.
278. [WIKI] Great Ape Station (s205, level 3): Brings 1 conservation and 2 reputation.
279. [WIKI] Cure Discovery (s206, level 5): Each break: +1 conservation.
280. [WIKI] Pure Science Grant (s207, level 4): Now: 1 conservation per 2 different continent/category icon types; rivals gain 2 money per point.
281. [WIKI] Research Archive (s208, level 4): Each research icon added to any zoo: +2 money to the owner.
282. [WIKI] Tech Academy (s209, level 5): Each break: +1 X-token.
283. [WIKI] Americas Scout (s210, level 4): Each Americas icon added: you may place a free kiosk.
284. [WIKI] Europe Scout (s211, level 5): Each Europe icon added: you may place a free size-1 enclosure.
285. [WIKI] Oceania Scout (s212, level 5): Each Oceania icon added: tuck 1 hand card for 2 appeal.
286. [WIKI] Asia Scout (s213, level 5): Each Asia icon added: you may place a free pavilion.
287. [WIKI] Africa Scout (s214, level 4): Each Africa icon added: move any action card to slot 1.
288. [WIKI] Twin Zoo Pact (s215, level 4): Holds 2 tokens usable as a wild icon on base projects; end: 1 conservation for 5 supports.
289. [WIKI] Gifted Speaker (s216, level 5): Now: wake 1 more helper.
290. [WIKI] Site Engineer (s217, level 4): After building with the Build action, build 1 more of the same kind at normal cost.
291. [WIKI] Lab Breeding Plan (s218, level 4): Holds 2 tokens usable as a wild icon on base projects.
292. [WIKI] Terrain Survey (s219, level 5): Build over rock/water; now 2 money per rock/water need in your zoo.
293. [WIKI] State Funding (s220, level 4): Each break: +3 money.
294. [WIKI] Dig Site (s221, level 4): A border-space placement bonus gives 1 more bonus of your choice.
295. [WIKI] Open Patents (s222, level 5): Now: 1 conservation per research icon; rivals gain 2 money per point.
296. [WIKI] Study Center (s223, level 3): Brings 2 research icons.
297. [WIKI] Flight Path Study (s224, level 4): Return project supports give +1 conservation and may repeat.
298. [WIKI] Clean Room (s225, level 3): Sting and other interactive effects cannot hit you; end: 1 conservation for 5 continent types.
299. [WIKI] Overseas Institute (s226, level 6): End: 1 conservation for 5 different continent icons.
300. [WIKI] Global Pledge (s227, level 6): Choose small or large, find one from the deck; the other kind is barred.
301. [WIKI] Small Wonders Pledge (s228, level 5): An Animals action of only small animals may play 1 more small animal.
302. [WIKI] Small Creature Keeper (s229, level 5): Small animals cost 3 less.
303. [WIKI] Big Beast Keeper (s230, level 4): Large animals cost 4 less.
304. [WIKI] Ape Patronage (s231, level 3): Income 3/6/9 money for 1/3/5 prim icons; now 1 appeal per icon.
305. [WIKI] Scale Patronage (s232, level 3): Income 3/6/9 money for 1/3/5 rept icons; now 1 appeal per icon.
306. [WIKI] Wing Patronage (s233, level 3): Income 3/6/9 money for 1/3/5 bird icons; now 1 appeal per icon.
307. [WIKI] Claw Patronage (s234, level 3): Income 3/6/9 money for 1/3/5 pred icons; now 1 appeal per icon.
308. [WIKI] Hoof Patronage (s235, level 3): Income 3/6/9 money for 1/3/5 herb icons; now 1 appeal per icon.
309. [WIKI] Ape Scholar (s236, level 4): Each prim icon added to any zoo: +3 money.
310. [WIKI] Reptile Scholar (s237, level 4): Each rept icon added to any zoo: +3 money.
311. [WIKI] Bird Scholar (s238, level 4): Each bird icon added to any zoo: +3 money.
312. [WIKI] Predator Scholar (s239, level 4): Each pred icon added to any zoo: +3 money.
313. [WIKI] Grazer Scholar (s240, level 4): Each herb icon added to any zoo: +3 money.
314. [WIKI] Water Engineer (s241, level 5): +1 money per covered space next to water; end: 1 conservation if all water touches your buildings.
315. [WIKI] Stone Surveyor (s242, level 5): +1 money per covered space next to rock.
316. [WIKI] Burrow Mound (s243, level 5): Unique building; each herb icon you add: +2 appeal.
317. [WIKI] Ice Pool (s244, level 5): Unique building; each bird icon you add: +2 appeal.
318. [WIKI] Glass Tank Hall (s245, level 5): Unique building; each water icon you add: +2 appeal.
319. [WIKI] Sky Gondola (s246, level 6): Unique building; each rock icon you add: +2 appeal.
320. [WIKI] Ape Crag (s247, level 6): Unique building; each prim icon you add: +2 appeal.
321. [WIKI] Monkey Grove (s248, level 5): Unique building; each primate icon you add: +1 X-token.
322. [WIKI] Owl Lodge (s249, level 6): Unique building; each bird icon you add: draw 2 keep 1.
323. [WIKI] Turtle Lagoon (s250, level 5): Unique building; each reptile icon you add: sell up to 2 cards for 4 money.
324. [WIKI] Frost Den (s251, level 5): Unique building; each bear icon added to any zoo: +2 appeal.
325. [WIKI] Hyena Yard (s252, level 5): Unique building; each predator icon you add: reveal cards = your predator icons, keep 1 animal.
326. [WIKI] Forest Stable (s253, level 6): Unique building with 3 tokens; each grazer icon you add: play a hand sponsor paying its level in money.
327. [WIKI] Nature School (s254, level 5): Unique building on 2 border spaces; now take 1 card.
328. [WIKI] Rope Playground (s255, level 3): Unique building next to rock; brings 4 appeal.
329. [WIKI] Splash Playground (s256, level 3): Unique building next to water.
330. [WIKI] Back Gate (s257, level 3): Back gate on 2 border spaces; break: 2 money per neighbouring building (not empty enclosures); end: +5 appeal if full.
331. [WIKI] Shore Birds (s258, level 5): Now +1 appeal per water space touching your buildings.
332. [WIKI] Sun Lizards (s259, level 5): Now +1 appeal per rock space touching your buildings.
333. [WIKI] Heritage Farm (s260, level 5): End: 1 conservation per 6 empty building spaces.
334. [WIKI] School Trips (s261, level 3): End: 1 conservation for 5 different category icons.
335. [WIKI] Pathfinder (s262, level 5): Now 2 money per different continent/category type; each new type later: +1 appeal and 2 money.
336. [WIKI] Grand Beasts Pledge (s263, level 5): A large animal may ignore 1 condition; now a free size-5 enclosure.
337. [WIKI] Wild Roaming Area (s264, level 5): Now +1 appeal per uncovered bonus space touching your buildings.

## Card effects: conservation projects

338. [WIKI] Many Kinds Fund (p101, base): level 3 needs 3 kinds and gives 2 conservation.
339. [WIKI] Many Lands Fund (p102, base): level 3 needs 3 lands and gives 2 conservation.
340. [WIKI] Savanna Trust (p103, base): level 3 needs 2 afr and gives 2 conservation.
341. [WIKI] Two Americas Trust (p104, base): level 3 needs 2 ame and gives 2 conservation.
342. [WIKI] Outback Trust (p105, base): level 3 needs 2 aus and gives 2 conservation.
343. [WIKI] Monsoon Trust (p106, base): level 3 needs 2 asi and gives 2 conservation.
344. [WIKI] Old Woods Trust (p107, base): level 3 needs 2 eur and gives 2 conservation.
345. [WIKI] Ape Refuge (p108, base): level 3 needs 2 prim and gives 2 conservation.
346. [WIKI] Scale Refuge (p109, base): level 3 needs 2 rept and gives 2 conservation.
347. [WIKI] Hunter Refuge (p110, base): level 3 needs 2 pred and gives 2 conservation.
348. [WIKI] Grazer Refuge (p111, base): level 3 needs 2 herb and gives 2 conservation.
349. [WIKI] Wing Refuge (p112, base): level 3 needs 2 bird and gives 2 conservation.
350. [RB] Alpine Woods Return (p113, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
351. [RB] Big Valley Return (p114, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
352. [RB] Island Bay Return (p115, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
353. [RB] Great Plains Return (p116, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
354. [RB] Blue Ridge Return (p117, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
355. [RB] Grassland Return (p118, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
356. [RB] Highland Return (p119, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
357. [RB] Green Thicket Return (p120, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
358. [RB] Coastal Cave Return (p121, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
359. [RB] Rainforest Return (p122, release): level 3 needs 2 (enclosure size 2 or less) and gives 3 conservation.
360. [HOUSE] Wing Breeding Circle (p123, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
361. [HOUSE] Hunter Breeding Circle (p124, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
362. [HOUSE] Scale Breeding Circle (p125, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
363. [HOUSE] Grazer Breeding Circle (p126, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
364. [HOUSE] Ape Breeding Circle (p127, breed): level 3 needs 1 matching animal(s) with a partner zoo of their continent and gives 2 conservation.
365. [WIKI] Wetland Study (p128, normal): level 3 needs 2 water and gives 2 conservation.
366. [WIKI] Stone Study (p129, normal): level 3 needs 2 rock and gives 2 conservation.
367. [WIKI] Little Lives Study (p130, normal): level 3 needs 2 small and gives 2 conservation.
368. [WIKI] Giants Study (p131, normal): level 3 needs 2 large and gives 2 conservation.
369. [WIKI] Science Push (p132, normal): level 3 needs 2 sci and gives 2 conservation.

## Card effects: final scoring

370. [RB] Giant Keepers (f001): Large animals (size 4-5) in your zoo (thresholds 1/2/4/5 for 1-4 conservation).
371. [RB] Little Lives Haven (f002): Small animals (size 1-2) in your zoo (thresholds 3/6/8/10 for 1-4 conservation).
372. [RB] Lab Zoo (f003): Research icons in your zoo (thresholds 3/4/5/6 for 1-4 conservation).
373. [WIKI] Builder's Pride (f004): 1 each: all water touched, all rock touched, all border spaces covered, map fully covered.
374. [RB] Rescue Champion (f005): Conservation projects you supported (thresholds 3/4/5/6 for 1-4 conservation).
375. [RB] Open Meadows (f006): Empty building spaces on your map (thresholds 6/12/18/24 for 1-4 conservation).
376. [RB] Crowd Favorite (f007): Your reputation (thresholds 6/9/12/15 for 1-4 conservation).
377. [RB] Patron Circle (f008): Sponsor cards in your zoo (thresholds 3/6/8/10 for 1-4 conservation).
378. [WIKI] All Kinds Zoo (f009): 1 per animal category where you have more icons than the player on your right (max 4).
379. [RB] Rock Garden (f010): Rock icons in your zoo (thresholds 1/3/5/7 for 1-4 conservation).
380. [RB] Water Garden (f011): Water icons in your zoo (thresholds 2/4/6/8 for 1-4 conservation).

## Card effects: universities and partner zoos

381. [RB] Keeper College: hand limit 5, +1 reputation.
382. [RB] Twin Lab University: 2 research icon(s), .
383. [RB] Field Studies Institute: 1 research icon(s), +2 reputation.
384. [RB] Savanna Partner Zoo: a afr icon and -3 cost per afr icon on animals.
385. [RB] Americas Partner Zoo: a ame icon and -3 cost per ame icon on animals.
386. [RB] Asia Partner Zoo: a asi icon and -3 cost per asi icon on animals.
387. [RB] Oceania Partner Zoo: a aus icon and -3 cost per aus icon on animals.
388. [RB] Europe Partner Zoo: a eur icon and -3 cost per eur icon on animals.

## Published cards (tests/published.js)

389. [WIKI] Published values of animal 401: size, cost, needs, rock and water, icons, gains and ability numbers.
390. [WIKI] Published values of animal 402: size, cost, needs, rock and water, icons, gains and ability numbers.
391. [WIKI] Published values of animal 403: size, cost, needs, rock and water, icons, gains and ability numbers.
392. [WIKI] Published values of animal 404: size, cost, needs, rock and water, icons, gains and ability numbers.
393. [WIKI] Published values of animal 405: size, cost, needs, rock and water, icons, gains and ability numbers.
394. [WIKI] Published values of animal 406: size, cost, needs, rock and water, icons, gains and ability numbers.
395. [WIKI] Published values of animal 407: size, cost, needs, rock and water, icons, gains and ability numbers.
396. [WIKI] Published values of animal 408: size, cost, needs, rock and water, icons, gains and ability numbers.
397. [WIKI] Published values of animal 409: size, cost, needs, rock and water, icons, gains and ability numbers.
398. [WIKI] Published values of animal 410: size, cost, needs, rock and water, icons, gains and ability numbers.
399. [WIKI] Published values of animal 411: size, cost, needs, rock and water, icons, gains and ability numbers.
400. [WIKI] Published values of animal 412: size, cost, needs, rock and water, icons, gains and ability numbers.
401. [WIKI] Published values of animal 413: size, cost, needs, rock and water, icons, gains and ability numbers.
402. [WIKI] Published values of animal 414: size, cost, needs, rock and water, icons, gains and ability numbers.
403. [WIKI] Published values of animal 415: size, cost, needs, rock and water, icons, gains and ability numbers.
404. [WIKI] Published values of animal 416: size, cost, needs, rock and water, icons, gains and ability numbers.
405. [WIKI] Published values of animal 417: size, cost, needs, rock and water, icons, gains and ability numbers.
406. [WIKI] Published values of animal 418: size, cost, needs, rock and water, icons, gains and ability numbers.
407. [WIKI] Published values of animal 419: size, cost, needs, rock and water, icons, gains and ability numbers.
408. [WIKI] Published values of animal 420: size, cost, needs, rock and water, icons, gains and ability numbers.
409. [WIKI] Published values of animal 421: size, cost, needs, rock and water, icons, gains and ability numbers.
410. [WIKI] Published values of animal 422: size, cost, needs, rock and water, icons, gains and ability numbers.
411. [WIKI] Published values of animal 423: size, cost, needs, rock and water, icons, gains and ability numbers.
412. [WIKI] Published values of animal 424: size, cost, needs, rock and water, icons, gains and ability numbers.
413. [WIKI] Published values of animal 425: size, cost, needs, rock and water, icons, gains and ability numbers.
414. [WIKI] Published values of animal 426: size, cost, needs, rock and water, icons, gains and ability numbers.
415. [WIKI] Published values of animal 427: size, cost, needs, rock and water, icons, gains and ability numbers.
416. [WIKI] Published values of animal 428: size, cost, needs, rock and water, icons, gains and ability numbers.
417. [WIKI] Published values of animal 429: size, cost, needs, rock and water, icons, gains and ability numbers.
418. [WIKI] Published values of animal 430: size, cost, needs, rock and water, icons, gains and ability numbers.
419. [WIKI] Published values of animal 431: size, cost, needs, rock and water, icons, gains and ability numbers.
420. [WIKI] Published values of animal 432: size, cost, needs, rock and water, icons, gains and ability numbers.
421. [WIKI] Published values of animal 433: size, cost, needs, rock and water, icons, gains and ability numbers.
422. [WIKI] Published values of animal 434: size, cost, needs, rock and water, icons, gains and ability numbers.
423. [WIKI] Published values of animal 435: size, cost, needs, rock and water, icons, gains and ability numbers.
424. [WIKI] Published values of animal 436: size, cost, needs, rock and water, icons, gains and ability numbers.
425. [WIKI] Published values of animal 437: size, cost, needs, rock and water, icons, gains and ability numbers.
426. [WIKI] Published values of animal 438: size, cost, needs, rock and water, icons, gains and ability numbers.
427. [WIKI] Published values of animal 439: size, cost, needs, rock and water, icons, gains and ability numbers.
428. [WIKI] Published values of animal 440: size, cost, needs, rock and water, icons, gains and ability numbers.
429. [WIKI] Published values of animal 441: size, cost, needs, rock and water, icons, gains and ability numbers.
430. [WIKI] Published values of animal 442: size, cost, needs, rock and water, icons, gains and ability numbers.
431. [WIKI] Published values of animal 443: size, cost, needs, rock and water, icons, gains and ability numbers.
432. [WIKI] Published values of animal 444: size, cost, needs, rock and water, icons, gains and ability numbers.
433. [WIKI] Published values of animal 445: size, cost, needs, rock and water, icons, gains and ability numbers.
434. [WIKI] Published values of animal 446: size, cost, needs, rock and water, icons, gains and ability numbers.
435. [WIKI] Published values of animal 447: size, cost, needs, rock and water, icons, gains and ability numbers.
436. [WIKI] Published values of animal 448: size, cost, needs, rock and water, icons, gains and ability numbers.
437. [WIKI] Published values of animal 449: size, cost, needs, rock and water, icons, gains and ability numbers.
438. [WIKI] Published values of animal 450: size, cost, needs, rock and water, icons, gains and ability numbers.
439. [WIKI] Published values of animal 451: size, cost, needs, rock and water, icons, gains and ability numbers.
440. [WIKI] Published values of animal 452: size, cost, needs, rock and water, icons, gains and ability numbers.
441. [WIKI] Published values of animal 453: size, cost, needs, rock and water, icons, gains and ability numbers.
442. [WIKI] Published values of animal 454: size, cost, needs, rock and water, icons, gains and ability numbers.
443. [WIKI] Published values of animal 455: size, cost, needs, rock and water, icons, gains and ability numbers.
444. [WIKI] Published values of animal 456: size, cost, needs, rock and water, icons, gains and ability numbers.
445. [WIKI] Published values of animal 457: size, cost, needs, rock and water, icons, gains and ability numbers.
446. [WIKI] Published values of animal 458: size, cost, needs, rock and water, icons, gains and ability numbers.
447. [WIKI] Published values of animal 459: size, cost, needs, rock and water, icons, gains and ability numbers.
448. [WIKI] Published values of animal 460: size, cost, needs, rock and water, icons, gains and ability numbers.
449. [WIKI] Published values of animal 461: size, cost, needs, rock and water, icons, gains and ability numbers.
450. [WIKI] Published values of animal 462: size, cost, needs, rock and water, icons, gains and ability numbers.
451. [WIKI] Published values of animal 463: size, cost, needs, rock and water, icons, gains and ability numbers.
452. [WIKI] Published values of animal 464: size, cost, needs, rock and water, icons, gains and ability numbers.
453. [WIKI] Published values of animal 465: size, cost, needs, rock and water, icons, gains and ability numbers.
454. [WIKI] Published values of animal 466: size, cost, needs, rock and water, icons, gains and ability numbers.
455. [WIKI] Published values of animal 467: size, cost, needs, rock and water, icons, gains and ability numbers.
456. [WIKI] Published values of animal 468: size, cost, needs, rock and water, icons, gains and ability numbers.
457. [WIKI] Published values of animal 469: size, cost, needs, rock and water, icons, gains and ability numbers.
458. [WIKI] Published values of animal 470: size, cost, needs, rock and water, icons, gains and ability numbers.
459. [WIKI] Published values of animal 471: size, cost, needs, rock and water, icons, gains and ability numbers.
460. [WIKI] Published values of animal 472: size, cost, needs, rock and water, icons, gains and ability numbers.
461. [WIKI] Published values of animal 473: size, cost, needs, rock and water, icons, gains and ability numbers.
462. [WIKI] Published values of animal 474: size, cost, needs, rock and water, icons, gains and ability numbers.
463. [WIKI] Published values of animal 475: size, cost, needs, rock and water, icons, gains and ability numbers.
464. [WIKI] Published values of animal 476: size, cost, needs, rock and water, icons, gains and ability numbers.
465. [WIKI] Published values of animal 477: size, cost, needs, rock and water, icons, gains and ability numbers.
466. [WIKI] Published values of animal 478: size, cost, needs, rock and water, icons, gains and ability numbers.
467. [WIKI] Published values of animal 479: size, cost, needs, rock and water, icons, gains and ability numbers.
468. [WIKI] Published values of animal 480: size, cost, needs, rock and water, icons, gains and ability numbers.
469. [WIKI] Published values of animal 481: size, cost, needs, rock and water, icons, gains and ability numbers.
470. [WIKI] Published values of animal 482: size, cost, needs, rock and water, icons, gains and ability numbers.
471. [WIKI] Published values of animal 483: size, cost, needs, rock and water, icons, gains and ability numbers.
472. [WIKI] Published values of animal 484: size, cost, needs, rock and water, icons, gains and ability numbers.
473. [WIKI] Published values of animal 485: size, cost, needs, rock and water, icons, gains and ability numbers.
474. [WIKI] Published values of animal 486: size, cost, needs, rock and water, icons, gains and ability numbers.
475. [WIKI] Published values of animal 487: size, cost, needs, rock and water, icons, gains and ability numbers.
476. [WIKI] Published values of animal 488: size, cost, needs, rock and water, icons, gains and ability numbers.
477. [WIKI] Published values of animal 489: size, cost, needs, rock and water, icons, gains and ability numbers.
478. [WIKI] Published values of animal 490: size, cost, needs, rock and water, icons, gains and ability numbers.
479. [WIKI] Published values of animal 491: size, cost, needs, rock and water, icons, gains and ability numbers.
480. [WIKI] Published values of animal 492: size, cost, needs, rock and water, icons, gains and ability numbers.
481. [WIKI] Published values of animal 493: size, cost, needs, rock and water, icons, gains and ability numbers.
482. [WIKI] Published values of animal 494: size, cost, needs, rock and water, icons, gains and ability numbers.
483. [WIKI] Published values of animal 495: size, cost, needs, rock and water, icons, gains and ability numbers.
484. [WIKI] Published values of animal 496: size, cost, needs, rock and water, icons, gains and ability numbers.
485. [WIKI] Published values of animal 497: size, cost, needs, rock and water, icons, gains and ability numbers.
486. [WIKI] Published values of animal 498: size, cost, needs, rock and water, icons, gains and ability numbers.
487. [WIKI] Published values of animal 499: size, cost, needs, rock and water, icons, gains and ability numbers.
488. [WIKI] Published values of animal 500: size, cost, needs, rock and water, icons, gains and ability numbers.
489. [WIKI] Published values of animal 501: size, cost, needs, rock and water, icons, gains and ability numbers.
490. [WIKI] Published values of animal 502: size, cost, needs, rock and water, icons, gains and ability numbers.
491. [WIKI] Published values of animal 503: size, cost, needs, rock and water, icons, gains and ability numbers.
492. [WIKI] Published values of animal 504: size, cost, needs, rock and water, icons, gains and ability numbers.
493. [WIKI] Published values of animal 505: size, cost, needs, rock and water, icons, gains and ability numbers.
494. [WIKI] Published values of animal 506: size, cost, needs, rock and water, icons, gains and ability numbers.
495. [WIKI] Published values of animal 507: size, cost, needs, rock and water, icons, gains and ability numbers.
496. [WIKI] Published values of animal 508: size, cost, needs, rock and water, icons, gains and ability numbers.
497. [WIKI] Published values of animal 509: size, cost, needs, rock and water, icons, gains and ability numbers.
498. [WIKI] Published values of animal 510: size, cost, needs, rock and water, icons, gains and ability numbers.
499. [WIKI] Published values of animal 511: size, cost, needs, rock and water, icons, gains and ability numbers.
500. [WIKI] Published values of animal 512: size, cost, needs, rock and water, icons, gains and ability numbers.
501. [WIKI] Published values of animal 513: size, cost, needs, rock and water, icons, gains and ability numbers.
502. [WIKI] Published values of animal 514: size, cost, needs, rock and water, icons, gains and ability numbers.
503. [WIKI] Published values of animal 515: size, cost, needs, rock and water, icons, gains and ability numbers.
504. [WIKI] Published values of animal 516: size, cost, needs, rock and water, icons, gains and ability numbers.
505. [WIKI] Published values of animal 517: size, cost, needs, rock and water, icons, gains and ability numbers.
506. [WIKI] Published values of animal 518: size, cost, needs, rock and water, icons, gains and ability numbers.
507. [WIKI] Published values of animal 519: size, cost, needs, rock and water, icons, gains and ability numbers.
508. [WIKI] Published values of animal 520: size, cost, needs, rock and water, icons, gains and ability numbers.
509. [WIKI] Published values of animal 521: size, cost, needs, rock and water, icons, gains and ability numbers.
510. [WIKI] Published values of animal 522: size, cost, needs, rock and water, icons, gains and ability numbers.
511. [WIKI] Published values of animal 523: size, cost, needs, rock and water, icons, gains and ability numbers.
512. [WIKI] Published values of animal 524: size, cost, needs, rock and water, icons, gains and ability numbers.
513. [WIKI] Published values of animal 525: size, cost, needs, rock and water, icons, gains and ability numbers.
514. [WIKI] Published values of animal 526: size, cost, needs, rock and water, icons, gains and ability numbers.
515. [WIKI] Published values of animal 527: size, cost, needs, rock and water, icons, gains and ability numbers.
516. [WIKI] Published values of animal 528: size, cost, needs, rock and water, icons, gains and ability numbers.
517. [WIKI] Published values of sponsor 201: level, needs, icons, printed gains.
518. [WIKI] Published values of sponsor 202: level, needs, icons, printed gains.
519. [WIKI] Published values of sponsor 203: level, needs, icons, printed gains.
520. [WIKI] Published values of sponsor 204: level, needs, icons, printed gains.
521. [WIKI] Published values of sponsor 205: level, needs, icons, printed gains.
522. [WIKI] Published values of sponsor 206: level, needs, icons, printed gains.
523. [WIKI] Published values of sponsor 207: level, needs, icons, printed gains.
524. [WIKI] Published values of sponsor 208: level, needs, icons, printed gains.
525. [WIKI] Published values of sponsor 209: level, needs, icons, printed gains.
526. [WIKI] Published values of sponsor 210: level, needs, icons, printed gains.
527. [WIKI] Published values of sponsor 211: level, needs, icons, printed gains.
528. [WIKI] Published values of sponsor 212: level, needs, icons, printed gains.
529. [WIKI] Published values of sponsor 213: level, needs, icons, printed gains.
530. [WIKI] Published values of sponsor 214: level, needs, icons, printed gains.
531. [WIKI] Published values of sponsor 215: level, needs, icons, printed gains.
532. [WIKI] Published values of sponsor 216: level, needs, icons, printed gains.
533. [WIKI] Published values of sponsor 217: level, needs, icons, printed gains.
534. [WIKI] Published values of sponsor 218: level, needs, icons, printed gains.
535. [WIKI] Published values of sponsor 219: level, needs, icons, printed gains.
536. [WIKI] Published values of sponsor 220: level, needs, icons, printed gains.
537. [WIKI] Published values of sponsor 221: level, needs, icons, printed gains.
538. [WIKI] Published values of sponsor 222: level, needs, icons, printed gains.
539. [WIKI] Published values of sponsor 223: level, needs, icons, printed gains.
540. [WIKI] Published values of sponsor 224: level, needs, icons, printed gains.
541. [WIKI] Published values of sponsor 225: level, needs, icons, printed gains.
542. [WIKI] Published values of sponsor 226: level, needs, icons, printed gains.
543. [WIKI] Published values of sponsor 227: level, needs, icons, printed gains.
544. [WIKI] Published values of sponsor 228: level, needs, icons, printed gains.
545. [WIKI] Published values of sponsor 229: level, needs, icons, printed gains.
546. [WIKI] Published values of sponsor 230: level, needs, icons, printed gains.
547. [WIKI] Published values of sponsor 231: level, needs, icons, printed gains.
548. [WIKI] Published values of sponsor 232: level, needs, icons, printed gains.
549. [WIKI] Published values of sponsor 233: level, needs, icons, printed gains.
550. [WIKI] Published values of sponsor 234: level, needs, icons, printed gains.
551. [WIKI] Published values of sponsor 235: level, needs, icons, printed gains.
552. [WIKI] Published values of sponsor 236: level, needs, icons, printed gains.
553. [WIKI] Published values of sponsor 237: level, needs, icons, printed gains.
554. [WIKI] Published values of sponsor 238: level, needs, icons, printed gains.
555. [WIKI] Published values of sponsor 239: level, needs, icons, printed gains.
556. [WIKI] Published values of sponsor 240: level, needs, icons, printed gains.
557. [WIKI] Published values of sponsor 241: level, needs, icons, printed gains.
558. [WIKI] Published values of sponsor 242: level, needs, icons, printed gains.
559. [WIKI] Published values of sponsor 243: level, needs, icons, printed gains and the outline of its building.
560. [WIKI] Published values of sponsor 244: level, needs, icons, printed gains and the outline of its building.
561. [WIKI] Published values of sponsor 245: level, needs, icons, printed gains and the outline of its building.
562. [WIKI] Published values of sponsor 246: level, needs, icons, printed gains and the outline of its building.
563. [WIKI] Published values of sponsor 247: level, needs, icons, printed gains and the outline of its building.
564. [WIKI] Published values of sponsor 248: level, needs, icons, printed gains and the outline of its building.
565. [WIKI] Published values of sponsor 249: level, needs, icons, printed gains and the outline of its building.
566. [WIKI] Published values of sponsor 250: level, needs, icons, printed gains and the outline of its building.
567. [WIKI] Published values of sponsor 251: level, needs, icons, printed gains and the outline of its building.
568. [WIKI] Published values of sponsor 252: level, needs, icons, printed gains and the outline of its building.
569. [WIKI] Published values of sponsor 253: level, needs, icons, printed gains and the outline of its building.
570. [WIKI] Published values of sponsor 254: level, needs, icons, printed gains and the outline of its building.
571. [WIKI] Published values of sponsor 255: level, needs, icons, printed gains and the outline of its building.
572. [WIKI] Published values of sponsor 256: level, needs, icons, printed gains and the outline of its building.
573. [WIKI] Published values of sponsor 257: level, needs, icons, printed gains and the outline of its building.
574. [WIKI] Published values of sponsor 258: level, needs, icons, printed gains.
575. [WIKI] Published values of sponsor 259: level, needs, icons, printed gains.
576. [WIKI] Published values of sponsor 260: level, needs, icons, printed gains.
577. [WIKI] Published values of sponsor 261: level, needs, icons, printed gains.
578. [WIKI] Published values of sponsor 262: level, needs, icons, printed gains.
579. [WIKI] Published values of sponsor 263: level, needs, icons, printed gains.
580. [WIKI] Published values of sponsor 264: level, needs, icons, printed gains.
581. [WIKI] Published levels and rewards of project 101.
582. [WIKI] Published levels and rewards of project 102.
583. [WIKI] Published levels and rewards of project 103.
584. [WIKI] Published levels and rewards of project 104.
585. [WIKI] Published levels and rewards of project 105.
586. [WIKI] Published levels and rewards of project 106.
587. [WIKI] Published levels and rewards of project 107.
588. [WIKI] Published levels and rewards of project 108.
589. [WIKI] Published levels and rewards of project 109.
590. [WIKI] Published levels and rewards of project 110.
591. [WIKI] Published levels and rewards of project 111.
592. [WIKI] Published levels and rewards of project 112.
593. [WIKI] Published levels and rewards of project 113.
594. [WIKI] Published levels and rewards of project 114.
595. [WIKI] Published levels and rewards of project 115.
596. [WIKI] Published levels and rewards of project 116.
597. [WIKI] Published levels and rewards of project 117.
598. [WIKI] Published levels and rewards of project 118.
599. [WIKI] Published levels and rewards of project 119.
600. [WIKI] Published levels and rewards of project 120.
601. [WIKI] Published levels and rewards of project 121.
602. [WIKI] Published levels and rewards of project 122.
603. [WIKI] Published levels and rewards of project 123.
604. [WIKI] Published levels and rewards of project 124.
605. [WIKI] Published levels and rewards of project 125.
606. [WIKI] Published levels and rewards of project 126.
607. [WIKI] Published levels and rewards of project 127.
608. [WIKI] Published levels and rewards of project 128.
609. [WIKI] Published levels and rewards of project 129.
610. [WIKI] Published levels and rewards of project 130.
611. [WIKI] Published levels and rewards of project 131.
612. [WIKI] Published levels and rewards of project 132.
613. [WIKI] The published card counts: 128 animals, 64 sponsors, 32 projects.
614. [WIKI] Published thresholds of final card 001.
615. [WIKI] Published thresholds of final card 002.
616. [WIKI] Published thresholds of final card 003.
617. [WIKI] Published thresholds of final card 005.
618. [WIKI] Published thresholds of final card 006.
619. [WIKI] Published thresholds of final card 007.
620. [WIKI] Published thresholds of final card 008.
621. [WIKI] Published thresholds of final card 010.
622. [WIKI] Published thresholds of final card 011.
623. [WIKI] The 9 bonus tiles do what the published ones do (one lets you pay a hand sponsor with money; none upgrades a card).
624. [WIKI] First-game board A: every space, every bonus and all three edges as printed.
625. [WIKI] First-game board B: every space, every bonus and all three edges as printed.
626. [WIKI] First-game board: waking the last helper gives 2 conservation.
627. [RB] Donation prices with 1 player: 2, 5, 5, 7, 7, 10, 10, 12 and 12 for ever.
628. [RB] Donation prices with 2 players: 2, 5, 7, 10, 12 and 12 for ever.
629. [RB] Donation prices with 3 players: 2, 5, 5, 7, 7, 10, 10, 12 and 12 for ever.
630. [RB] Donation prices with 4 players: 2, 5, 5, 7, 7, 10, 10, 12 and 12 for ever.
631. [WIKI] Sponsor 203 pays 2 money for 1 universities when played.
632. [WIKI] Sponsor 203 pays 5 money for 2 universities when played.
633. [WIKI] Sponsor 203 pays 10 money for 3 universities when played.
634. [WIKI] Sponsor 204 pays 2 money per research icon, its own too.
635. [WIKI] Sponsor 206 gives 2 appeal per project supported so far.
636. [WIKI] Sponsor 208 gives 1 appeal per own sci icon when played, its own too.
637. [WIKI] Sponsor 210 gives 1 appeal per own ame icon when played, its own too.
638. [WIKI] Sponsor 211 gives 1 appeal per own eur icon when played, its own too.
639. [WIKI] Sponsor 212 gives 1 appeal per own aus icon when played, its own too.
640. [WIKI] Sponsor 213 gives 1 appeal per own asi icon when played, its own too.
641. [WIKI] Sponsor 214 gives 1 appeal per own afr icon when played, its own too.
642. [WIKI] Sponsor 241 gives 1 appeal per own water icon when played, its own too.
643. [WIKI] Sponsor 231 gives 1 appeal per own prim icon when played (no money yet).
644. [WIKI] Sponsor 231 pays 3 / 6 / 9 money in a break for 1 / 3 / 5 icons.
645. [WIKI] Sponsor 232 gives 1 appeal per own rept icon when played (no money yet).
646. [WIKI] Sponsor 232 pays 3 / 6 / 9 money in a break for 1 / 3 / 5 icons.
647. [WIKI] Sponsor 233 gives 1 appeal per own bird icon when played (no money yet).
648. [WIKI] Sponsor 233 pays 3 / 6 / 9 money in a break for 1 / 3 / 5 icons.
649. [WIKI] Sponsor 234 gives 1 appeal per own pred icon when played (no money yet).
650. [WIKI] Sponsor 234 pays 3 / 6 / 9 money in a break for 1 / 3 / 5 icons.
651. [WIKI] Sponsor 235 gives 1 appeal per own herb icon when played (no money yet).
652. [WIKI] Sponsor 235 pays 3 / 6 / 9 money in a break for 1 / 3 / 5 icons.
653. [WIKI] Sponsor 209 gives 1 X-token when played.
654. [WIKI] Sponsor 224 gives 1 X-token when played.
655. [WIKI] Sponsor 225 gives 1 X-token when played.
656. [WIKI] Sponsor 220 pays 3 money when played.
657. [WIKI] Sponsor 219 pays 2 money per rock or water icon.
658. [WIKI] Sponsor 222 gives 1 conservation for 1 research icons (3 at most), 2 money per point to each rival.
659. [WIKI] Sponsor 222 gives 3 conservation for 3 research icons (3 at most), 2 money per point to each rival.
660. [WIKI] Sponsor 222 gives 3 conservation for 5 research icons (3 at most), 2 money per point to each rival.
661. [WIKI] Sponsor 207 gives 1 conservation per 2 different kinds and continents, 2 money per point to each rival.
662. [WIKI] Sponsor 228 pays for the small (size 1-2) or large (4-5) animals already there: 2 money, 1 appeal or 2 appeal each.
663. [WIKI] Sponsor 229 pays for the small (size 1-2) or large (4-5) animals already there: 2 money, 1 appeal or 2 appeal each.
664. [WIKI] Sponsor 230 pays for the small (size 1-2) or large (4-5) animals already there: 2 money, 1 appeal or 2 appeal each.
665. [WIKI] Sponsor 242 gives 3 appeal per 2 rock icons: 2 with its own give 3.
666. [WIKI] Sponsor 242 gives 3 appeal per 2 rock icons: 4 with its own give 6.
667. [WIKI] Sponsor 242 gives 3 appeal per 2 rock icons: 6 with its own give 9.
668. [WIKI] Sponsor 262 pays 2 money per different kind or continent.
669. [WIKI] Sponsor 255 brings 4 appeal, 0 conservation, 0 reputation.
670. [WIKI] Sponsor 256 brings 4 appeal, 0 conservation, 0 reputation.
671. [WIKI] Sponsor 261 brings 1 appeal, 1 conservation, 0 reputation.
672. [WIKI] Sponsor 205 brings 0 appeal, 1 conservation, 2 reputation.
673. [WIKI] Sponsor 254 brings 0 appeal, 1 conservation, 1 reputation.
674. [WIKI] Sponsor 226 brings 0 appeal, 0 conservation, 2 reputation.
675. [WIKI] Sponsors 241 and 242 need no rock or water to be played, their own icon counts once.
676. [WIKI] End: sponsor 203, 1 conservation for 3 universities.
677. [WIKI] End: sponsor 203 gives nothing just below that.
678. [WIKI] End: sponsor 209, 1 conservation for 3 universities.
679. [WIKI] End: sponsor 209 gives nothing just below that.
680. [WIKI] End: sponsor 216, 1 conservation from 9 reputation on.
681. [WIKI] End: sponsor 216 gives nothing just below that.
682. [WIKI] End: sponsor 220, 1 conservation from 9 reputation on.
683. [WIKI] End: sponsor 220 gives nothing just below that.
684. [WIKI] End: sponsor 215, 1 conservation for 5 project supports.
685. [WIKI] End: sponsor 215 gives nothing just below that.
686. [WIKI] End: sponsor 218, 1 conservation for 5 project supports.
687. [WIKI] End: sponsor 218 gives nothing just below that.
688. [WIKI] End: sponsor 210, 1 conservation for 5 kiosks.
689. [WIKI] End: sponsor 210 gives nothing just below that.
690. [WIKI] End: sponsor 211, 1 conservation for 5 size-1 enclosures with an animal.
691. [WIKI] End: sponsor 211 gives nothing just below that.
692. [WIKI] End: sponsor 214, 1 appeal per X-token held.
693. [WIKI] End: sponsor 217, 5 appeal for a fully covered map.
694. [WIKI] End: sponsor 217 gives nothing just below that.
695. [WIKI] End: sponsor 257, 5 appeal for a fully covered map.
696. [WIKI] End: sponsor 257 gives nothing just below that.
697. [WIKI] End: sponsor 219 gives 2 appeal per pair of water and rock, at most 3 pairs: 2 and 1 give 2.
698. [WIKI] End: sponsor 219 gives 2 appeal per pair of water and rock, at most 3 pairs: 3 and 3 give 6.
699. [WIKI] End: sponsor 219 gives 2 appeal per pair of water and rock, at most 3 pairs: 5 and 4 give 6.
700. [WIKI] End: sponsor 219 gives 2 appeal per pair of water and rock, at most 3 pairs: 4 and 0 give 0.
701. [WIKI] End: sponsor 221, 1 conservation when every border space is built on.
702. [WIKI] End: sponsor 221 gives nothing just below that.
703. [WIKI] End: sponsor 243, 1 conservation for 6 herb icons, its own too.
704. [WIKI] End: sponsor 243 gives nothing just below that.
705. [WIKI] End: sponsor 244, 1 conservation for 6 bird icons, its own too.
706. [WIKI] End: sponsor 244 gives nothing just below that.
707. [WIKI] End: sponsor 245, 1 conservation for 6 water icons, its own too.
708. [WIKI] End: sponsor 245 gives nothing just below that.
709. [WIKI] End: sponsor 246, 1 conservation for 6 rock icons, its own too.
710. [WIKI] End: sponsor 246 gives nothing just below that.
711. [WIKI] End: sponsor 247, 1 conservation for 6 prim icons, its own too.
712. [WIKI] End: sponsor 247 gives nothing just below that.
713. [WIKI] End: sponsor 251 gives 1 / 2 conservation for 3 / 6 bears: 2 give 0.
714. [WIKI] End: sponsor 251 gives 1 / 2 conservation for 3 / 6 bears: 3 give 1.
715. [WIKI] End: sponsor 251 gives 1 / 2 conservation for 3 / 6 bears: 5 give 1.
716. [WIKI] End: sponsor 251 gives 1 / 2 conservation for 3 / 6 bears: 6 give 2.
717. [WIKI] End: sponsor 201 gives 1 / 2 conservation for 3 / 6 research icons: 2 give 0.
718. [WIKI] End: sponsor 201 gives 1 / 2 conservation for 3 / 6 research icons: 3 give 1.
719. [WIKI] End: sponsor 201 gives 1 / 2 conservation for 3 / 6 research icons: 6 give 2.
720. [WIKI] End: sponsor 208, 1 conservation for 5 different animal kinds (bears and farm friends count).
721. [WIKI] End: sponsor 208 gives nothing just below that.
722. [WIKI] End: sponsor 261, 1 conservation for 5 different animal kinds (bears and farm friends count).
723. [WIKI] End: sponsor 261 gives nothing just below that.
724. [WIKI] End: sponsor 225, 1 conservation for all 5 continents.
725. [WIKI] End: sponsor 225 gives nothing just below that.
726. [WIKI] End: sponsor 226, 1 conservation for all 5 continents.
727. [WIKI] End: sponsor 226 gives nothing just below that.
728. [WIKI] End: sponsor 241, 1 conservation when every water space touches a building; built-over ones do not count.
729. [WIKI] End: sponsor 241 gives nothing just below that.
730. [WIKI] End: sponsor 242, 1 conservation when every rock space touches a building; built-over ones do not count.
731. [WIKI] End: sponsor 242 gives nothing just below that.
732. [WIKI] End: sponsor 260 counts every group of empty spaces for itself: 11 and 5 give 1 + 0, not 2.
733. [WIKI] Sponsor 221: a border bonus also gives any one bonus still open on the map, inside or outside, and that one stays open.
734. [WIKI] Sponsor 221 does nothing for a bonus inside the map.
735. [WIKI] Sponsor 214: the free move of an action card comes after the action is finished.
736. [WIKI] Sponsor 227 marked small: playing a size-1 animal gives 2 extra appeal.
737. [WIKI] Sponsor 227 marked small: playing a size-3 animal gives 0 extra appeal.
738. [WIKI] Sponsor 227 marked large: playing a size-5 animal gives 4 extra appeal.
739. [FAQ] Sponsor 228: the extra small animal comes from the hand; the display animal may be taken without it.
740. [WIKI] Farm friends: the first gives 3 appeal, the second 6, the third 9.
741. [WIKI] An animal that asks for a partner zoo asks for one of its own continent.
742. [WIKI] A sponsor that asks for partner zoos takes any continent.
743. [WIKI] Animal 482 needs 1 water space beside it.
744. [WIKI] A bonus action uses its card like a turn does: X-tokens count, a Double token too, then the card goes to slot 1.
745. [FAQ] A Double token on a card gives 2 X-tokens when that card is used for the X-token action.
746. [WIKI] Putting out a release project gives 1 reputation; supporting one that lies there does not.
747. [WIKI] Breeding projects: one animal of the kind with a partner zoo of its continent opens all three levels.
748. [RB] A base project played from the hand lies above the board: it can be pushed off, and the any-icon tokens of 215 and 218 do not work on it.
749. [RB] An extra final card kept after somebody reached 10 conservation scores as well.
750. [RB] Nobody reached 10 conservation: only the weakest final card goes, all others score.
751. [RB] Solo, or a group that plays without attacks: animal 449 has its solo effect (x 1).
752. [RB] Solo, or a group that plays without attacks: animal 456 has its solo effect (draw 1).
753. [RB] Solo, or a group that plays without attacks: animal 458 has its solo effect (draw 2).
754. [RB] Solo, or a group that plays without attacks: animal 463 has its solo effect (draw 1).
755. [RB] Solo, or a group that plays without attacks: animal 470 has its solo effect (x 2).
756. [RB] Solo, or a group that plays without attacks: animal 474 has its solo effect (wit).
757. [RB] Solo, or a group that plays without attacks: animal 475 has its solo effect (drive).
758. [RB] Solo, or a group that plays without attacks: animal 482 has its solo effect (wit).
759. [RB] Solo, or a group that plays without attacks: animal 483 has its solo effect (wit).
760. [RB] Solo, or a group that plays without attacks: animal 485 has its solo effect (drive).
761. [RB] Solo, or a group that plays without attacks: animal 492 has its solo effect (x 2).
762. [RB] A friendly game leaves the rival alone: no token, no lost card or money.
763. [RB] Solo: the final card that compares you with your neighbour is never dealt; another one is drawn.
764. [RB] Solo challenge: cards, final cards, base projects and tiles of a finished game stay out of the next one; the third game takes 3 used tiles back.
765. [RB] A new reptile house takes in each fitting animal by choice; the smallest enclosure that fits the animal is emptied.
766. [RB] Releasing an animal out of the reptile house frees its spaces there.
767. [RB] The display is refilled only after the whole turn.
768. [RB] Reputation 1, 2-3, 4-6, 7-9, 10-12 and 13-15 reach display places 1 to 6.

## Choices at the table

769. [RB] Double token: the second action may be declined; the token is spent.
770. [RB] Swipe: several rivals tie for the highest appeal, the attacker chooses one.
771. [RB] Swipe on both tracks never hits the same rival twice, ties included.
772. [RB] Trance: several rivals tie for the highest appeal, the attacker may use a card of any of them.
773. [RB] Players + 1 maps on the table: picked in reverse turn order.

## Counts

RB 180, FAQ 25, WIKI 563, HOUSE 5 (total 773).

