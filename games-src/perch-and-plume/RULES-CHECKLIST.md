# Perch & Plume: rules checklist (independent of rules-test.js)

Every rule of the adapted bird-card engine-builder, numbered. `logic-test.js` has exactly one assertion per number and prints `R<n> expected / got` for each failure. This file is generated: `node logic-test.js --md > RULES-CHECKLIST.md`.

Source tags: **RB** official rulebook text (checked 8 Nov 2026), **APP** appendix / designer clarifications of power wording as remembered, **MAT** player-mat artwork as remembered (the rulebook text does not state the row yields, so these three rules are unverified), **HOUSE** this adaptation's own choice.


## Setup

1. [RB] The bird tray starts with 3 face-up bird cards.
2. [RB] The birdfeeder starts with all 5 dice rolled.
3. [RB] The die has 6 faces: 5 food types plus one face that shows two foods (grub or seed).
4. [RB] Four end-of-round goals are chosen, all different.
5. [RB] Each player is dealt 5 bird cards, 5 food (one of each type) and 2 bonus cards to choose from.
6. [RB] A player keeps up to 5 birds and must discard 1 food per bird kept: kept birds + kept food = 5 (2 birds + 3 food is legal).
7. [RB] Keeping more than 5 items in total (3 birds + 3 food) is not allowed.
8. [RB] Keeping fewer than 5 items (keeping 5 birds but also 1 food) is not allowed: each bird kept costs one food.
9. [RB] Keeping 5 birds and no food, or 0 birds and all 5 food, are both legal.
10. [RB] A player keeps exactly 1 of the 2 bonus cards and discards the other.
11. [RB] Each food type kept can only be kept once (one of each type was dealt).
12. [RB] Round 1 gives every player 8 action cubes; rounds 2-4 give 7, 6 and 5.
13. [RB] The game has 4 rounds.

## Turn structure

14. [RB] On a turn a player takes exactly one of 4 actions: play a bird, gain food, lay eggs, draw cards. It spends one cube.
15. [RB] Turn order passes clockwise to the next player.
16. [RB] The same action may be taken on consecutive turns of the same player.
17. [RB] A player with no cubes left is skipped while others still have cubes.
18. [RB] The bird tray is refilled to 3 at the end of every turn (not during it).

## Action 1: play a bird

19. [RB] A bird can only be placed in a habitat printed on its card.
20. [RB] A bird card with several habitat symbols may be placed in any one of them.
21. [RB] The bird goes into the leftmost empty space of the chosen habitat.
22. [RB] A habitat holds at most 5 birds.
23. [RB] Egg cost is 0 in the first column.
24. [RB] Playing in column 2 or 3 costs 1 egg.
25. [RB] Playing in column 4 or 5 costs 2 eggs.
26. [RB] A bird cannot be played without enough eggs on the mat.
27. [RB] Eggs paid for a play are discarded from any birds on the mat (total eggs drop by the cost).
28. [RB] The food cost is paid from the food next to the mat; the tokens return to the supply.
29. [RB] A specific food in the cost must be paid with that food (1 fish is not paid by 1 seed).
30. [RB] A slash cost (fish / rodent) can be paid with either food.
31. [RB] A wild cost can be paid with any one of the 5 foods.
32. [RB] When playing a bird, any 2 food tokens may be spent as 1 food of any type (2 seeds pay for a fish).
33. [RB] A cost of no food (empty cost) needs no payment.
34. [RB] Food cached on birds can never pay a cost.
35. [RB] Playing a bird does not activate the brown powers in the row (it is the one action that does not).
36. [RB] A when-played power fires once, when the bird is played (here: draw 2 cards, face up or from the deck).
37. [RB] Brown and pink powers do not fire when their bird is played.
38. [RB] A played bird leaves the hand.
39. [RB] Playing a bird spends one cube and ends the turn.

## Action 2: gain food (forest)

40. [MAT] Forest row yield by birds already in the row (0-5): 1, 1, 2, 2, 3, 3 food.
41. [RB] Each die taken from the feeder gives 1 food token matching the face, and the die leaves the feeder.
42. [RB] The grub/seed die gives 1 token of the player's choice, not 2.
43. [RB] Gaining food may only take dice that are in the feeder (cannot choose a face that is not there).
44. [RB] Forest bonus slot (1, 3 or 5 birds): discard up to 1 card from hand for 1 extra food, taken from the dice left in the feeder.
45. [MAT] Forest slots with 0, 2 or 4 birds have no card-for-food conversion.
46. [RB] The conversion is optional: declining it gives just the base food.
47. [RB] No card to discard means the forest conversion is not offered.
48. [RB] If the feeder is empty, all 5 dice are thrown back in before gaining food.
49. [RB] If all dice in the feeder show the same face, the player may throw all 5 dice again before gaining food.
50. [RB] The reroll is not allowed when the dice show different faces.
51. [RB] A feeder with only 1 die counts as "all the same": a reroll is allowed.
52. [RB] The grub/seed face counts as its own face: five of them are all the same, grub/seed plus grub is not.
53. [RB] When the feeder becomes empty (the last die is taken) it is refilled by throwing all 5 dice.
54. [RB] Food gained is public and unlimited: the stash may exceed 5 tokens.

## Action 3: lay eggs (grassland)

55. [MAT] Grassland row yield by birds already in the row (0-5): 2, 2, 3, 3, 4, 4 eggs.
56. [RB] Each egg is laid on a bird that has room, according to its egg limit.
57. [RB] Eggs may be laid on any combination of birds, including all on one bird.
58. [RB] A bird can never hold more eggs than its egg limit.
59. [RB] Eggs beyond all egg limits are lost, and the turn still ends.
60. [RB] Grassland bonus slot (1, 3 or 5 birds): pay up to 1 food to lay 1 extra egg.
61. [RB] The egg conversion is not offered without a food token to pay.
62. [RB] An egg stays on its bird for the rest of the game unless discarded (eggs persist after a turn).

## Action 4: draw cards (wetland)

63. [MAT] Wetland row yield by birds already in the row (0-5): 1, 1, 2, 2, 3, 3 cards.
64. [RB] Cards are drawn from the 3 face-up cards in the tray or from the top of the deck, player's choice each time.
65. [RB] Tray spaces emptied by drawing are not refilled until the end of the turn.
66. [RB] Wetland bonus slot (1, 3 or 5 birds): discard up to 1 egg from a bird to draw 1 extra card; the egg goes back to the supply.
67. [RB] The egg conversion is not offered when the player has no eggs.
68. [RB] There is no hand limit.
69. [RB] When the deck is empty the discard pile is reshuffled into a new deck.
70. [RB] At the end of the turn the emptied tray spaces are restocked from the deck.

## Brown powers (when activated)

71. [RB] After the row action, brown powers in that row activate from the rightmost bird to the leftmost.
72. [RB] Only the birds of the habitat that was used activate (a wetland action does not trigger grassland birds).
73. [RB] White and pink powers never activate with a row action.
74. [RB] Every power is optional: a tuck power can be declined (card kept, nothing tucked).
75. [RB] Gain-from-feeder power: takes a die of the matching face from the feeder and gains that food.
76. [RB] Gain-from-feeder power: when the feeder holds no matching die and all dice show one face, the dice are thrown again first (the power is "about to gain food").
77. [APP] Gain-from-supply power: gain 1 food from the supply (no die involved).
78. [RB] Cached food sits on the bird: it is not added to the player's stash and cannot be spent, but is worth 1 point.
79. [APP] Feeder-and-store power: take the die from the feeder, then choose: store the food on this bird, or keep it to spend.
80. [APP] Tuck-and-draw power: tucking a card from hand behind the bird then draws a card, face up or from the deck; the tucked card is worth 1 point.
81. [APP] A tuck power with no card in hand does nothing.
82. [APP] Tuck-and-lay power: tucking a card lays 1 egg on that bird.
83. [APP] Tuck-and-gain power: tucking a card gains 1 food from the supply; with two printed foods you choose.
84. [APP] Feeder power with two printed foods: with both in the feeder you choose, with one you get that one, with none nothing.
85. [APP] Predator (look-at-top) power: tuck the top deck card if its wing size is under the limit, otherwise discard it.
86. [APP] Predator (dice) power: rolls the dice outside the feeder; if any shows the food, cache 1 on this bird.
87. [APP] Lay-on-self power: lay 1 egg on this bird, within its egg limit.
88. [APP] Repeat-a-hunt power: only the hunting power of another bird in the row can be used again, on that bird.
89. [APP] Draw power: draw 1 card, face up or from the deck.
90. [APP] Everyone-gains power: all players gain 1 of the food from the supply.
91. [APP] Everyone-draws power: all players draw 1 card.
92. [APP] Brown powers are optional: skipping an everyone-draws power gives nobody a card.
93. [APP] Trade power: discard 1 egg from any of your birds (this one too) to draw 2 cards, face up or from the deck.

## When-played powers (white)

94. [APP] Draw-on-play power draws the printed number of cards.
95. [APP] Food-on-play power gains the printed 3 food from the supply.
96. [APP] Second-bird power "in this habitat": the second bird must go into the row the first one was played in.
97. [APP] Lay-on-nest-on-play power lays 1 egg on each of your birds with that nest (including itself).
98. [APP] Bonus-on-play power: draw 2 bonus cards, keep 1, discard the other.
99. [APP] Feeder-on-play power: gain every die of that food in the feeder.
100. [APP] Play-a-second-bird power: may immediately play another bird in the named habitat, paying its normal food and egg cost.
101. [APP] The second bird of a play-a-second-bird power may also trigger its own when-played power.

## Between-turns powers (pink)

102. [RB] Pink "another player lays eggs": when an opponent takes the lay-eggs action, lay 1 egg on another of your birds with the printed nest; its owner chooses.
103. [RB] Pink "another player gathers food": store 1 rodent only if that action itself gave them a rodent.
104. [RB] Pink "another player plays a bird in a habitat": gain the printed food, or tuck a card from your hand, when they play in that habitat and not in another.
105. [RB] A pink power never fires on its owner's own action.
106. [RB] A pink power can be used only once between its owner's turns: a second trigger by another opponent in the same interval does nothing.
107. [RB] Each pink bird has its own once-between-turns use: two pink birds on one mat both fire for the same opponent action.
108. [RB] The pink allowance renews at the start of its owner's next turn.

## End of round

109. [RB] The round ends when every player has used all cubes; the next round starts with 7 cubes each (then 6, then 5).
110. [RB] At round end all face-up tray cards are discarded and the tray is restocked with 3 new cards.
111. [RB] The first-player token passes to the next player clockwise.
112. [RB] The end-of-round goal is scored for the round just finished.
113. [RB] The game ends after round 4: the phase is "over" and a final score exists.

## End-of-round goals

114. [RB] Round 1 goal (green side): 1st 4, 2nd 1, 3rd 0.
115. [RB] Round 2 goal: 1st 5, 2nd 2, 3rd 1.
116. [RB] Round 3 goal: 1st 6, 2nd 3, 3rd 2.
117. [RB] Round 4 goal: 1st 7, 2nd 4, 3rd 3.
118. [RB] Tie for 1st: add the points of the tied places, divide by the tied players, round down; the next place is not awarded (5+2)/2 = 3 in round 2.
119. [RB] Tie for 1st in round 1: (4+1)/2 = 2 each; the third player gets nothing.
120. [RB] Three-way tie in round 1: (4+1+0)/3 = 1 each.
121. [RB] Tie for 2nd: the tied players share places 2 and 3, (2+1)/2 = 1 in round 2.
122. [RB] A player with none of the targeted item scores nothing, even if that would be a place (only one player has a bird: 2nd place is empty).
123. [RB] Players with 0 of the item score 0 and do not take a place; a lone scorer in round 2 gets 5.
124. [RB] Blue side: 1 point per targeted item, maximum 5, in every round.
125. [RB] Goal "birds in a habitat" counts the birds in that row.
126. [RB] Goal "eggs in a habitat" counts eggs on that row's birds only.
127. [RB] Goal "nests with an egg": counts birds of that nest type holding at least 1 egg; star nests count as every type; birds with no egg do not count.
128. [RB] Goal "sets of eggs": the number of complete sets, one egg in each of the three habitats = the smallest egg count over the rows.
129. [RB] Goal "total birds" counts all birds across the three habitats.

## Bonus cards

130. [APP] A tiered bonus card scores its tier points only when the count reaches the tier (4 small birds = 3, 6 = 6, 3 = 0).
131. [APP] A per-bird bonus card scores a fixed amount for each qualifying bird (birds that eat rodents, 2 each).
132. [APP] Eating-based bonus cards count birds whose food cost includes that food, wild and either-or slots counted per printed symbol.
133. [APP] Habitat-only bonus cards count birds that live in only that habitat (a two-habitat bird does not count).
134. [APP] Egg-count bonus cards (birds holding 4 or more eggs) count birds with at least that many eggs, 1 point each.
135. [APP] A bonus card is scored only at game end and is included in the final total.

## Final scoring and ties

136. [RB] Final score = bird points + bonus cards + round goals + 1 per egg + 1 per cached food + 1 per tucked card.
137. [RB] Unused food tokens next to the mat are worth nothing.
138. [RB] The player with the most points wins.
139. [RB] Tie on points: the player with the most unused food tokens wins.
140. [RB] Tie on points and food: the players share the victory.

## Solo: the Rival Flock (original solo rules)

141. [SOLO] You always go first, every round.
142. [SOLO] The Flock takes one turn per action, like you (8/7/6/5), and one of its cards leaves after each of rounds 1-3.
143. [SOLO] Its bonus card is drawn before yours and never judges eggs.
144. [SOLO] Hidden birds score 3, 4 or 5 points by level; eggs 1 point each; its bonus card scores nothing.
145. [SOLO] Its goal count = base value + cubes; birds-in-a-row goal never above 5.

## More bird powers (December): one state, one use, one exact result each

146. [APP] Move: the last bird of a row may move to another habitat it lives in; a bird that is not last stays.
147. [APP] Repeat: another brown power in the row is used once more, on that bird.
148. [APP] Eats-cards count the printed food only: an any-food space is no fish, and the grub card wants birds that eat nothing but grubs.
149. [APP] Repeating birds never repeat each other.
150. [APP] Everyone takes 1 die, starting with the player you choose.
151. [APP] Fewest birds in a habitat: every player tied for fewest gains, 1 die from the feeder (you say who starts) or 1 card.
152. [APP] Swap: 1 food out, 1 different food in.
153. [APP] Egg for food: 1 egg from another bird gives any 2 food (or 1, as printed).
154. [APP] Pay 1 food: tuck 2 cards from the deck. Without that food nothing is asked.
155. [APP] When played: turn up one more card than players; all pick 1 in turn order, you also get the last.
156. [APP] Draw 1 or 2 now, discard 1 when the turn ends; the discard is asked before the next player starts.
157. [APP] Everyone lays 1 egg on the named nest type; you may lay 1 more, on a different bird of that nest.
158. [APP] A player with no free nest of the named type is passed over, and with one such bird you lay only 1; never stuck.
159. [APP] Lay 1 egg on any bird of yours.
160. [APP] Fishing and hunting birds count for the hunter card, birds that tuck for a flock count for the flock card, 2 points each.
161. [APP] The first-egg card counts birds with at least 1 egg: 7 birds 3 points, 9 birds 6.
162. [APP] Between turns: when a rival's hunt succeeds, take 1 die; once.
163. [APP] Every power has the published colour: 125 brown, 37 when played, 12 between turns, 6 birds without a power; a paid power asks first.

## Content counts and the added scoring cards

164. [RB] 180 bird cards (170 and the 10 learner birds of newer printings), 26 bonus cards, 8 double-sided goal tiles.
165. [RB] The 4 round goals come from 4 different tiles, so never both sides of one tile; both sides are used.
166. [RB] Nest bonus cards count birds with that nest (star nests too), with or without eggs: 4 birds 4 points, 6 birds 7.
167. [RB] Eggs-in-nest goals count every egg in that nest type.
168. [RB] Friendlier goal board: 1 point per item, at most 5.
169. [RB] The shortest row, cards in hand, any-food costs and name cards count what they say.

## The order of a turn, and powers that are offered

170. [RB] The trade of a row comes after what the row gives, in all three rows.
171. [RB] A gain may be declined: "no more" ends it.
172. [RB] Every brown power is offered first; saying no changes nothing.
173. [HOUSE] "Use all" accepts the helpful powers for the rest of the turn; the next turn asks again.
174. [RB] A between-turns power that was not used can still answer a later rival in the same span.
175. [APP] A bird that moves into a row was not played there: no between-turns power answers.
176. [RB] Two birds that wait for a hunt take their dice in turn order, from the hunter's left.
177. [RB] A power that names a nest also takes the star nest: lay on every, lay for all, between turns.
178. [RB] Solo: the rival counts exactly 2 leftover food in a tie.
179. [RB] Solo, play: of all tray birds that fit its bonus card the rival keeps the one with most points and the others go away; none fits: a hidden bird from the deck.
180. [RB] Solo, draw: all 3 tray birds go away and the rival keeps a hidden bird.
181. [RB] Solo, food: the first food of its key that lies in the feeder goes, every die of it; the rival gains none. All dice alike are thrown again first.
182. [RB] Solo, eggs, goal cube, pink powers: as many eggs as shown; a cube on the goal; every pink bird of mine is woken.
183. [RB] Solo: its bonus card is one about the bird cards themselves: never eggs, cheap birds, rows or the hand.
184. [RB] Solo: the rival takes no part in my brown powers: it gains nothing, and where we are compared it loses.

## Not testable here (known size differences, see rules-notes.md)

- The mix of the 180 birds, 26 bonus cards and 16 goals is counted against the published deck in tests/deck-mix.js; names, words and pictures are our own.
- The solo rival's action cards are our own; its goal counts follow the published table.

## The add-on boxes (tests/box-rules.js)

- B1 Powers for the end of a round work after the last turn and before the goal is counted, in turn order from the first player.
- B2 Two such birds: the owner says which comes first.
- B3 Powers at the end of a round never wake between-turns birds.
- B4 The cubes stay in their rows until the round is scored: a power counts them.
- B5 Set-up: the new birds, bonus cards and goal tiles are shuffled in, 4 goals are drawn; all boxes mix.
- B6 The new birds alone are enough for a game.
- B7 A marked price may be paid with hand cards: they are tucked under the bird and it counts as a tuck and as a hunt.
- B8 A hunter may be laid on one of your birds for nothing: that bird is a tucked card, its eggs are gone, its own tucked cards stay.
- B9 A wide bird lies over 2 spaces for the lower price; the next bird lies to its right.
- B10 In the fifth space it is played like any bird.
- B11 The wide bird is 1 bird for goals that count birds, and fills 2 spaces for full columns.
- B12 Some birds count twice for a goal about birds, never for one about eggs, bonus cards or points.
- B13 Pay 1 food, a card or an egg to play one more bird in the named row.
- B14 All 4 actions used: play one more bird when the round ends; its own round-end power works at once.
- B15 Draw a bonus card, then a die, an egg or a card.
- B16 Draw a bonus card, then draw 3 cards and keep 1.
- B17 Take 1 food from another player and store it; that player takes 1 die.
- B18 Take any die out and gain a seed.
- B19 Throw all 5 dice again, then take the named food if it shows.
- B20 Take every grub in the feeder.
- B21 Gain 1 more food of a kind gained this turn.
- B22 When a rival gathers food, take the named food from the feeder at the end of that turn.
- B23 Stored seed that may be spent pays for a bird and is no food in the supply for goals.
- B24 Store seed of yours on several birds of the forest.
- B25 End of the round: store food for each cube another player has at the grassland; a rodent for each hunter of a player.
- B26 Lay on each bird of a column; on each bird of a row without eggs; here for each other hole nest.
- B27 Pay a seed for 2 eggs here; a hunt with the dice may bring an egg.
- B28 A nest of two named kinds: the bird that lays elsewhere finds either, and a star nest.
- B29 Clear the birds for sale, lay out 3 new ones and take 1.
- B30 Take a bird for sale that lives in the named habitat.
- B31 Draw 2, all others draw 1 from the deck.
- B32 One card for each free space of the row, put aside until the turn ends, then keep 1.
- B33 Tuck a hand card behind each of several birds of the row; with the swan 1 card is drawn.
- B34 Draw 2 from the deck, tuck 1, keep 1; pay up to 5 food to tuck as many.
- B35 Tuck a hand card here for each cube another player has at the wetland, draw as many.
- B36 When a rival tucks: tuck from the deck; or tuck a hand card and draw at the end of that turn.
- B37 Throw the dice outside the feeder: store as many fish as show.
- B38 Solo: the rival looks for birds worth 3 or 4 (keeps 2) or 5 to 7 (keeps 1) instead of a bonus card.
- B39 Solo: the published counts of round 1 for the ten new goals.
- B40 Solo: food is taken from the rival only when it has a goal cube; "another player" counts its goal cubes.
- B41 The name cards find birds of the new boxes, with one or two of the words.
- B42 Bonus cards of the box: 3-food birds, birds with tucked cards, birds of several habitats, colours in a row, columns of 3 colours.
- B43 Goals of the box count what they say.
- B51 Nectar is the sixth food and the new dice show it: grub, fish, rodent, grub or seed, nectar or seed, nectar or berry.
- B52 Set-up: after the choice of 5 things everyone also gets 1 nectar.
- B53 Nectar pays for any food of a bird, for a trade of a row, and for "any food" in a power.
- B54 Nectar is not wild where a power names a food.
- B55 Some birds cost nectar; 2 other foods may stand in, but nectar is never traded 2 for 1.
- B56 Spent nectar lies in the row where it was used; nectar paid with 2 foods does not.
- B57 Unused nectar is thrown away when a round ends; stored and spent nectar stay.
- B58 Final score: in each row the most spent nectar 5, the second 2; ties share rounded down; at least 1.
- B59 The new mats: gains, trades and the renewal in the second and fourth space.
- B60 The grassland trade takes a card or a food, the fourth space trades twice; the wetland takes an egg or a nectar.
- B61 The new mats may be used without the rest of the box.
- B62 Powers for the end of the game work once, after round 4 is fully scored.
- B63 A flightless bird fits any wing limit and any place in a line of wings.
- B64 Next door means left, right, above or below.
- B65 No goal: nothing is scored and every later round has one turn more.
- B66 Both gain, everyone gains, a gift for eggs: the shared powers.
- B67 Every player may give an egg from the wetland for 1 food of any kind.
- B68 If the neighbour has it, gain 1 from the supply; the neighbour loses nothing.
- B69 Take every seed, keep half rounded up, share the rest.
- B70 New dice first, then take or store.
- B71 When played: new dice, 1 of each food they show.
- B72 Draw 2 and give 1 away; pay food for cards; take a bird for sale by its nest after new ones are laid out.
- B73 The other lays an egg, you draw 2; both lay 1.
- B74 When a rival lays eggs: lay on a small bird, or here; when a rival gains nectar, gain 1.
- B75 Tuck for food, tuck the smallest bird for sale, eggs into double tucks, a card behind each bird of a row.
- B76 Draw 2 from the discarded birds: tuck or keep 1. Look at 3: keep or tuck a wetland bird.
- B77 Hunts by food, by habitat, by wings under or over a limit; 5 cards turned up for fish.
- B78 Bonus cards: swap 1 for 4 keep 2; draw 3 and put away any 2; one per grassland bird; from the discarded ones.
- B79 Copy a brown power from the forest of the neighbour: it works on the copying bird.
- B91 A copied power that also helps others works after "yes" and ends after "no": it never asks to copy again.
- B80 Give a nectar away for 2 eggs here or 2 dice.
- B81 It may take the place of a forest bird without eggs: 4 eggs and 2 berries; in a free space it is played normally.
- B82 One more bird for 1 egg less; at the end of the game one more bird.
- B83 End of the game: store food of yours; take the eggs of the row and column for 2 seed each.
- B84 Solo: 3, 4 or 5 nectar lie in each row of the rival by its level; one more action card; "no goal" adds 1 to each.
- B85 Both boxes: round-end powers, then nectar goes away, then the goal; at the end of round 4 the powers for the end of the game.
- B86 Goals of the box: foods on the cards, small birds, beaks, cubes on Play a bird.
- B87 Bonus cards of the box: sets of nests, columns with matching nests.
- B90 With every box off a game is the game without boxes, move for move.
- B101 The Eastern birds alone are enough for a game of 1 or 2, and they mix with every other box.
- B102 Pair map: 36 spaces, 12 in each habitat, 9 with a bonus: 3 dice, 3 cards, 3 eggs.
- B103 Pair map: only for exactly 2; 4 of the 6 pair tiles take the place of the goals.
- B104 Playing a bird puts a token on a free space of the row's habitat that fits its nest, a food that was paid, its wings or its beak.
- B105 Pair map: a star nest fits any nest space; 2 food for 1 counts as the food that was needed.
- B106 Pair map: one token on a space; a token that finds none, or that I keep back, waits beside the map and later buys new dice or new birds.
- B107 Pair map: a kept token cannot be used in the turn it was kept, and may be used in the middle of taking food.
- B108 Pair map: a space with a bonus gives a die, an egg or a card.
- B109 Pair goals pay 2, 3, 4 and 5 to the leader only; the other one gets nothing and begins the next round.
- B110 A tie at a pair goal pays both, and the one who did not begin this round begins the next.
- B111 At the end 1 point for each token of the largest group; spaces touch along the six lines of the map.
- B112 The twelve pair goals count what they say; 20 spaces lie on the edge, 16 inside.
- B113 A bird that counts double puts 2 tokens on different spaces; a wide bird only 1.
- B114 Nectar that stood for a food counts as that food on the pair map.
- B115 Pair goals belong to the pair map: without it no game draws one.
- B121 Big table: 6 play in two groups of 3, 7 in 3 and 4; each group has its own half of the deck, 3 birds for sale and 5 dice.
- B122 Big table: the two players across from each other take their turns together, then the dial moves on.
- B123 Seven players: in a round with 7 turns the one to the right of the first player takes the last turn alone.
- B124 Big table: a between-turns power never works for a player who is at work, and works for all others of both groups.
- B125 Big table: what a power gives to the other player at work comes when that turn is done.
- B126 Big table: everyone draws from the cards of their own group; dice and birds for sale of the other group stay as they are.
- B127 Big table goals: 5 2 1, 6 3 2 1, 7 4 3 2 1, 8 5 4 3 2; ties are friendly, the next place is still paid.
- B128 Big table with box x2: 2 new dice and 3 old ones in each feeder; nectar is scored with friendly ties.
- B129 With these birds the card for names from the sky stays in the box.
- B131 Others may join a power by paying: a card for a fish, an egg for a card, a seed for an egg.
- B132 Pushing luck: up to 3 throws, 1 stored for each lucky one, a miss loses all of this turn; the wings together must stay under 110 cm.
- B133 A card given away: 2 cards for me, or 2 eggs here.
- B134 All others draw too, and keep the card only if it can live in the wetland.
- B135 At the end of the game a bonus card of a neighbour counts for me, on my own birds.
- B136 A bonus card scored now: 1 food stored here for each point, and it counts again at the end.
- B137 A "when played" power of a neighbour's bird can be copied.
- B138 Over the limit: an egg laid by the cuckoo may go 2 over, the one of the koel 3 over.
- B139 A bird that is last in its row may move to a neighbour, only the card: I draw 3.
- B140 All 4 actions used in the round: any 1 food, 1 egg and 1 card.
- B141 Bonus cards: full nests, birds with bonus powers, nest types and points in a row, stored fish and rodents, small nests, food left.
- B142 Solo: the rival looks for birds by level, 3 or 4 (keeps 2) or 5 to 7 (keeps the lowest one).
- B143 Solo: a power of mine that gives something to others gives the rival 2 tokens each (1 if it would pay); at the end 1 egg for 5, 4 or 3 tokens by level.
- B144 Solo on the pair map: the rival puts a token down after a bird and after cards, at most 15, and gets no bonus.
- B145 With nectar: stored on a bird it is not thrown away at the end of a round.
- B146 An egg on a whole group of neighbours with the same nest; an egg on both sides; one for each bird to the left.
- B151 Set-up: 5 hummingbirds lie open in the garden, one waits in the grassland of every player without its gift, five tokens stand at the start.
- B152 After the row and its birds I must attract a hummingbird to the empty place at the end of that row, or return the one that is there.
- B153 The gifts: a card, a nectar, an egg, a step on any track, or what the row gives: a die, an egg or a card.
- B154 Attract from the garden or blind from the pile; the garden is filled at the end of the turn and new at the end of a round.
- B155 A returned hummingbird lies on top of another one; I step up the track of the one I returned or of the one it covers.
- B156 A step with a hummingbird gives one more action, in any row; the bird I returned in this turn cannot come back.
- B157 A track that is full passes the step on to another token of my choice.
- B158 Final score: every token counts where it stands, from -3 at the start over 0, 1, 2, 3, 4, 6, 8 to 10.
- B159 A hummingbird on my mat is a bird: it counts for rows, all birds, birds worth 3 or less, beaks, birds without an egg and names; it has no nest.
- B160 Three hummingbirds make one more full column; an empty place counts as an empty space for a power, not for the next bird.
- B161 Nectar stands for any food here too; without box x2 it is not lost at the end of a round and spent nectar brings no points.
- B162 With box x2 its own nectar rules stay: what is left is thrown away when a round ends.
- B163 The shorter game: one turn less in every round.
- B164 Without the hummingbirds the birds, bonus cards and goals that need them stay in the box; the big table always plays like that.
- B165 On the pair map a hummingbird brings no token.
- B166 Powers attract or return in any row they name: another row, any row, the forest, this row, two groups only.
- B167 Every player may take a hummingbird; I say who starts.
- B168 A token down 1 for 2 tucked cards.
- B169 Another bird in the same column: only where the next free space of a row lies in that column.
- B170 A bird that is last in its row moves on with the cube: the powers and the hummingbird of the new row follow.
- B171 Three eggs wait on the first empty space of each row: each pays 1 egg of the bird played there and counts for nothing else.
- B172 When a rival has thrown new dice: a grub there gives me a grub, a rodent is stored, an egg is laid.
- B173 After a rival has played a bird without a brown power I draw a card, at the end of that turn; not after one with a brown power.
- B174 Goals and bonus cards of the tracks: steps of one token, points of all, tokens at 4 or more, steps with a bird, tokens close together.
- B175 Goals: all the room for eggs on my birds, and how many different points stand on them (a hummingbird is a 0).
- B176 Solo: after each of its cards the rival moves a bird in the garden and its token goes up, or it rains; it may look for hummingbird friends.
- B177 All boxes together: 707 birds, no card twice, a game to its end.
- B178 A food of yours stored here brings a card, an egg here, or an egg in the forest.
- B179 Seed or berry from the feeder is stored and later pays any food of a bird, but no power.
- B180 Food on some birds pays for powers, on others for anything while an egg lies there, on others at any time.
- B181 Store a food and gain one of a kind that lies there.
- B182 Everyone lays an egg or everyone draws a card, as I say.
- B183 Everyone draws a card; I may swap a hand card for a bird for sale.
- B184 Everyone may tuck a card in their wetland; if I do, one more goes under this bird.
- B185 Tuck a card behind up to 3 birds of this column, then draw 1.
- B186 A hand card away: 2 eggs on a bird with the same nest.
- B187 Use the brown power of a bird for sale, of a turned-up card, of a tucked card, or of a neighbour; the card goes away or under the bird.
- B188 Pay a grub or fish to tuck up to 2 birds for sale.
- B189 Pay a food, turn up a card: 2 eggs if it looks left, else 1.
- B190 Pay a food, an egg or a card for 2 dice, one of them stored.
- B191 All my food for 3 tucked cards; or up to 3 food for a card each and then 1 die.
- B192 Draw 1, then tuck 1 hand card.
- B193 Tuck a card: take the last discarded bird, or a die, or everyone takes a die, or draw one that may be swapped twice.
- B194 A turned-up bird that eats the food: keep it or an egg; gain that food, stored once more; else it goes away.
- B195 Draw 2 or 3: keep 1, the others go back on top in the order I say, or one of them goes away.
- B196 Hunts: wings under a length out of 3 cards; birds for sale under a length in all; a bird for sale or a rodent from the feeder; cards until one does not live in the forest.
- B197 Hunts with dice: each rodent of 5 cards; a grub and a rodent out of new dice; gain 1 and store 1; every fish of three throws.
- B198 I gain a grub, the others may pay an egg for one.
- B199 Give a fish for a tucked card and an egg; give any food for 2 eggs.
- B200 If ..: two dice alike, no rodent in the feeder, the last discarded bird eats seed, fewer than 4 food, most food, 2 or 3 eggs here, an egg next door.
- B201 2 eggs here, the others 1 on a ground nest; an egg passed next door draws a card.
- B202 New dice: an egg if no rodent shows; everyone takes one, me first; both sides of a die; a grub and a berry, and the others gain one.
- B203 Up to 3 cards worth less than 6 points in all are tucked; more and all are lost.
- B204 Between turns, a rival stores: I store a seed; or one of mine and take a die after that turn.
- B205 Between turns, a rival trades for one more: the card is tucked here, the food stored, the egg laid.
- B206 Between turns, a rival draws bonus cards: I draw one and put one away after that turn.
- B207 Between turns, a rival gains a grub or a seed: I gain one too.
- B208 Between turns, a rival plays a bird: in the grassland, with a white power, with an any-type nest, for 3 food.
- B209 After a turn with new dice: store one of them, or take one. After a turn in the wetland: draw a deck card or take a bird for sale.
- B210 A rival tucks behind a flocking bird: I tuck a deck card; behind another bird nothing happens.
- B211 Round end: up to 3 food of mine stored, a die for each; cards for each cube of a rival; an egg for each food paid; a card for each other bird here; a card for each kind of action.
- B212 Round end: 3 eggs if each row has a bird with 2; 2 eggs beside a hunter; an egg for each full column; up to 4 eggs moved; an egg for each die of one face; a card for each seed shown.
- B213 Tuck a card and store a fish (a rodent) for each it eats.
- B214 New bonus cards without a choice: everyone 1 and I 2; any number swapped, and 1 more; 2, and 1 away if the bird is not alone.
- B215 A bonus card away: 1 of 4 new ones and a card; 3 fish stored for each; swapped up to 3 times.
- B216 Of 2 bonus cards I keep 1; the other goes to a rival, lies open for everyone, becomes eggs, or stays for 2 food.
- B217 Everyone gives a bonus card to the left; a card for each player, everyone keeps 1; give one away for 2 new ones and an egg.
- B218 Rodents paid give 2 more bonus cards each to choose from; one of 3 is scored at once as seed; 3 old ones, keep 1; a card for each tucked hand card.
- B219 Everyone: any food, an egg, a card, and once more if I like; an egg on each bowl nest; a food for 2 eggs, and 2 tucked cards if fewer than 3 give.
- B220 The goal of the round is stored as 1 point: nobody scores it and everyone has 1 turn more in the rounds that follow.
- B221 Hand cards away for as many and 1 more; a card for each any-type nest; one of each food a neighbour has; up to 5 hand cards tucked.
- B222 The cube moves to the row and the whole row is used, its brown powers too.
- B223 Another bird: from the birds for sale; in this row with an egg on both; in the forest and its brown power used, or its food stored; in this row and a bonus card.
- B224 New dice: every seed is mine, a tucked card for each other die; the discarded birds shuffled, everyone picks one and I also get the last.
- B225 Game end: all my hunters go out, a seed for each success; a bonus card for each bonus-card bird of a rival.
- B226 Game end: 5 cards, one is played for nothing, 2 fish stored if it eats fish; or a card for each yellow bird of a player.
- B227 Game end: use a yellow power of mine or of a neighbour.
- B228 Game end: a store for each bird of the forest that eats grub or berry; a card for each flocking bird; a card for each bird in the row and column, or an egg on each.
- B229 A bird that fits a bonus card counts twice for it.
- B230 Game end: exactly 5 kinds of food store 4; 2 eggs on each platform next door; every grub of two throws.
- B231 Either goal side works with the new goals: on the friendly side 1 point for each hit, at most 5.
