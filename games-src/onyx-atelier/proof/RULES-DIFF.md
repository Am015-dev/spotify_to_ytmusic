# Onyx Atelier: published rules vs ours (W645)

Source: the publisher's English rulebook (read only, nothing copied) and a rules summary site. Our names only.
Verdict: the engine already matched every published rule. Nothing needed fixing in the engine. Six rules had no direct test, so tests
were added for them (marked TEST+). The owner's "rules are wrong" came from the old guide teaching rules out of order and with gaps;
the guide is rebuilt (see tutorial-proof.js).
Brief note: the brief said the decks show "4/3/2 face up". The rulebook says 5 Rings, 4 Brooches and 3 Tiaras, and ours matches the rulebook.

| Rule | Published | Ours | Status |
|---|---|---|---|
| Board | 25 spaces, filled from the bag starting at the centre along the printed spiral | 5x5, `SPIRAL` from cell 12 outward | MATCH |
| Bag | 4 of each of 5 gems, 2 pearls, 3 gold; all go on the board at setup | same | MATCH |
| Pyramid | 3 Tiaras, 4 Brooches, 5 Rings face up; 3 shuffled decks | same, 13/24/30 jewels | MATCH |
| Patrons | 4 on show | 4: 3 pts; 2 pts + Encore / Favour / Pinch | MATCH |
| Favours | 3 in the supply; the second player starts with 1 | same | MATCH |
| Turn order | optional actions in this order (Favours, then refill), then exactly 1 mandatory action | same; no Favour after a refill | MATCH |
| Use a Favour | any number; each takes 1 gem or pearl from the board, never gold; it goes back to the supply | same | MATCH |
| Refill | not with an empty bag; tokens go to empty spaces from the centre along the spiral until the bag is empty; rival gains a Favour | same | MATCH |
| Short bag | refill stops when the bag runs out | same | MATCH, TEST+ |
| Take | 1-3 gems/pearls, touching, one straight line (row, column, diagonal), no gaps, no gold | same | MATCH |
| Greedy take | 3 of one colour, or 2 pearls: rival gains a Favour | same | MATCH |
| Gaining a Favour | from the supply; if empty, from the rival; if you hold all 3, nothing | same | MATCH |
| Keep | take 1 gold from the board + 1 jewel from the pyramid or blind from a deck top | same | MATCH |
| Keep limits | not possible with no gold on the board, or with 3 kept already | same | MATCH, TEST+ |
| Keep refill | the pyramid slot refills from its deck; empty deck: no refill | same | MATCH, TEST+ |
| Buy | from the pyramid or your kept jewels; cost minus your bonus per colour, never below 0; no pearl bonus | same | MATCH |
| Gold | wild for any gem or pearl; only gained by keeping | same | MATCH |
| Paid tokens | go back into the bag; the slot refills from its deck | same | MATCH |
| Encore | another turn right after this one | same | MATCH |
| Polish | take 1 gem of the jewel's colour from the board; none there: no effect | same | MATCH |
| Favour power | gain a Favour (from the rival if the supply is empty) | same | MATCH |
| Matching jewel | joins one of your coloured jewels and counts as its colour; cannot be bought without one | same | MATCH |
| Pinch | take 1 gem or pearl from the rival, never gold; none: no effect | same | MATCH |
| Crowns | at the 3rd crown take a patron and resolve its power; again at the 6th; not an action | same | MATCH |
| No move possible | you must refill first | same | MATCH |
| 10-token limit | at the end of your turn, return the extra to the bag (you choose) | same | MATCH |
| Order at end of turn | powers, patrons, return tokens, then the win check | same | MATCH, TEST+ |
| Wins | 20 points, or 10 crowns, or 10 points on jewels of one colour, at the end of your own turn | same; patron points count to 20, not to a colour | MATCH |
| Ending / tiebreak | the game ends at once when a goal is reached; there is no tiebreak and no last round | same | MATCH |
| Bag empty and no move | not covered by the rulebook | we let the player pass (reached in 23 of 14,700 random-play sim games, never in AI games; test/sim.js) | NOT IN RULEBOOK (ours) |
