# onyx-atelier: what is in, what is missing (made by scripts/coverage.py)

### The base game (2022, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Goal tile showing the three ways to win | 1 | 1 | in: test: rules-test.js 'win text: 20 points, 10 crowns, 10 points in one colour' | BOOK |
| Jewel cards | 67 | 67 | in: test: rules-test.js '67 jewels: 30 / 24 / 13' | BOOK |
| Cost, bonus, points, crowns and power of each single jewel | 67 | 67 | in: test: rules-test.js 'every single jewel matches the public list' (test/jewels-list.txt, 67 cards one by one) | LIST |
| Level 1 jewels (Rings) | 30 | 30 | in: test: rules-test.js '67 jewels: 30 / 24 / 13' | LIST |
| Level 2 jewels (Brooches) | 24 | 24 | in: test: rules-test.js '67 jewels: 30 / 24 / 13' | LIST |
| Level 3 jewels (Tiaras) | 13 | 13 | in: test: rules-test.js '67 jewels: 30 / 24 / 13' | LIST |
| Jewels with a one-colour bonus (11 in each of 5 colours, the double ones included) | 55 | 55 | in: test: rules-test.js '11 jewels of each colour' | LIST |
| Jewels whose bonus copies a colour | 9 | 9 | in: test: rules-test.js '9 matching jewels, 3 with no colour' | LIST |
| Jewels with no bonus | 3 | 3 | in: test: rules-test.js '9 matching jewels, 3 with no colour' | LIST |
| Jewels with a double bonus | 5 | 5 | in: test: rules-test.js '5 jewels give a double bonus' | LIST |
| Power: another turn | 6 | 6 | in: test: rules-test.js 'powers: 6 encore, 5 polish, 5 favour, 5 pinch' | LIST |
| Power: take a token of the card colour | 5 | 5 | in: test: rules-test.js 'powers: 6 encore, 5 polish, 5 favour, 5 pinch' | LIST |
| Power: take a Favour | 5 | 5 | in: test: rules-test.js 'powers: 6 encore, 5 polish, 5 favour, 5 pinch' | LIST |
| Power: take a token from the rival | 5 | 5 | in: test: rules-test.js 'powers: 6 encore, 5 polish, 5 favour, 5 pinch' | LIST |
| Points printed on all jewels | 92 | 92 | in: test: rules-test.js 'all jewels: 92 points, 28 crowns' | LIST |
| Crowns printed on all jewels | 28 | 28 | in: test: rules-test.js 'all jewels: 92 points, 28 crowns' | LIST |
| Patron cards | 4 | 4 | in: test: rules-test.js '4 patrons on show' | BOOK |
| Token bag | 1 | 1 | in: test: rules-test.js 'setup: all 25 tokens on the board' | BOOK |
| Favour scrolls | 3 | 3 | in: 3 in all; checkInvariants in engine.js after every move of the test games | BOOK |
| Gem tokens (4 of each of 5 colours) | 20 | 20 | in: test: rules-test.js 'tokens: 4 of each gem, 2 pearls, 3 gold' | BOOK |
| Pearl tokens | 2 | 2 | in: test: rules-test.js 'tokens: 4 of each gem, 2 pearls, 3 gold' | BOOK |
| Gold tokens | 3 | 3 | in: test: rules-test.js 'tokens: 4 of each gem, 2 pearls, 3 gold' | BOOK |
| Token board (5 x 5 with a printed spiral) | 1 | 1 | in: test: rules-test.js 'refill spiral covers 25 spaces from the centre'; the book's board picture shows the same spiral as ours turned a quarter, which does not change play | BOOK |
| Player aid sheet (our rules panel) | 1 | 1 | in: test: rules-test.js 'Rules panel uses every shared rule sentence' | BOOK |
| Players | 2 | 2 | in: 1 person against the computer, or 2 people on one device (title: 2 people); test: test/table-ui.js two | BOOK |
| Patron: 3 points, no power | 1 | 1 | in: test: rules-test.js '4 patrons: 3 pts; 2 pts + encore / favour / pinch' | LIST |
| Patron: 2 points and another turn | 1 | 1 | in: test: rules-test.js '4 patrons: 3 pts; 2 pts + encore / favour / pinch' | LIST |
| Patron: 2 points and a Favour | 1 | 1 | in: test: rules-test.js '4 patrons: 3 pts; 2 pts + encore / favour / pinch' | LIST |
| Patron: 2 points and take a token from the rival | 1 | 1 | in: test: rules-test.js '4 patrons: 3 pts; 2 pts + encore / favour / pinch' | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: three jewel decks shuffled separately |  | in | rules-test.js: 'decks hold the rest' |
| Set-up: face up 3 of level 3, 4 of level 2, 5 of level 1 |  | in | rules-test.js: 'pyramid 5 / 4 / 3' |
| Set-up: all 25 tokens placed at random from the centre along the spiral |  | in | rules-test.js: 'setup: all 25 tokens on the board' |
| Set-up: 3 Favours above the board, 4 patrons below |  | in | rules-test.js: '4 patrons on show' |
| Set-up: first player at random |  | in | test/table-ui.js facts: 'the first player is picked at random' |
| Set-up: the second player takes 1 Favour |  | in | rules-test.js: 'the second player starts with 1 Favour' |
| Turn: optional actions first (Favour, then refill), then exactly one mandatory action |  | in | rules-test.js: 'no Favour after a refill' |
| Favour: return one or more, take 1 gem or pearl each, never gold |  | in | rules-test.js: 'a Favour takes any one gem, never gold' |
| Tokens a player holds are visible to the rival |  | in | test/table-ui.js facts: 'the rival's tokens are on show' |
| Refill: not with an empty bag |  | in | rules-test.js: 'empty bag: no refill' |
| Refill: bag mixed, empty spaces filled along the spiral until the bag is empty, rival takes a Favour |  | in | rules-test.js: 'refill: bag onto board, rival gains a Favour', 'refill: the bag is mixed first, so the same bag never comes back in a known order' |
| Favour to take with none above the board: from the rival |  | in | rules-test.js: 'none in the supply: Favour taken from the player' |
| Already holding all 3 Favours: nothing happens |  | in | rules-test.js: 'rival already holds all 3: nothing happens' |
| If no mandatory action is possible you must refill first |  | in | rules-test.js: 'no action possible: you must refill' |
| Take 1 to 3 gems or pearls touching in one straight row, column or diagonal, no gaps |  | in | rules-test.js: 'take 3 on a diagonal' |
| Gold is never taken by the take action |  | in | rules-test.js: 'gold never taken with the take action' |
| Taking 3 of one colour: rival takes a Favour |  | in | rules-test.js: '3 of one colour: rival gains a Favour' |
| Taking 2 pearls: rival takes a Favour |  | in | rules-test.js: '2 pearls in a take: rival gains a Favour' |
| Keep: not without gold on the board |  | in | rules-test.js: 'keep: impossible with no gold on the board' |
| Keep: never more than 3 kept jewels |  | in | rules-test.js: 'at most 3 kept jewels' |
| Keep: take a gold of your choice, then a jewel from the pyramid or the top of any deck |  | in | rules-test.js: 'reserve blind from the deck, take a gold' |
| Kept jewels are secret from the rival; the owner may look at any time |  | in | test/table-ui.js facts: 'kept jewels are secret: only their number is shown' |
| Keeping is the only way to get gold |  | in | rules-test.js: 'gold never taken with the take action' |
| Kept jewels have no effect until bought and no penalty at the end |  | in | rules-test.js: 'a kept jewel has no effect until it is bought' |
| Taken or bought pyramid card is replaced from its deck |  | in | rules-test.js: 'keep from the pyramid: the slot refills from its deck' |
| Empty deck: the space stays empty |  | in | rules-test.js: 'empty deck: the slot stays empty' |
| Buy from the pyramid or your kept jewels |  | in | rules-test.js: 'buy a jewel you kept' |
| Gold stands for any gem or pearl (also when you hold the gem) |  | in | rules-test.js: 'the gem stays, a gold goes' |
| Spent tokens go back into the bag |  | in | rules-test.js: 'paid tokens go back into the bag' |
| Each bonus lowers the cost in its colour by 1; a double bonus by 2 |  | in | rules-test.js: 'bonus lowers cost only of its colour' |
| A cost cannot go below 0: no tokens gained |  | in | rules-test.js: 'more bonuses than the cost: the rest is lost, no tokens gained' |
| There are no pearl bonuses |  | in | rules-test.js: 'no jewel gives a pearl bonus' |
| Bought cards are sorted by colour with points, crowns and bonus visible |  | in | test/table-ui.js facts: 'bought jewels lie under their colour with points and bonus' |
| A card power is resolved at once when bought |  | in | rules-test.js: 'matching jewel asks for a colour' |
| Power: another turn right after this one |  | in | rules-test.js: 'Encore: the same player goes again' |
| Copy bonus: the card joins a card that has a bonus and counts as its colour |  | in | rules-test.js: 'it joins that colour (bonus and points)' |
| Copy bonus: cannot be bought without a card with a bonus |  | in | rules-test.js: 'a matching jewel needs a coloured jewel first' |
| Power: take 1 board token of the card colour |  | in | rules-test.js: 'Polish: the token moves from the board to the hand' |
| That power does nothing when no such token is on the board |  | in | rules-test.js: 'Polish with no gem of its colour on the board: nothing happens' |
| Power: take a Favour (from the rival if none are left) |  | in | rules-test.js: 'power Favour: from the rival when none are left' |
| Power: take 1 gem or pearl from the rival, never gold |  | in | rules-test.js: 'Pinch: take a gem from the rival (not gold)' |
| That power does nothing when the rival has no gem or pearl |  | in | rules-test.js: 'Pinch: nothing when the rival holds only gold' |
| 3rd crown: take one patron and resolve it |  | in | rules-test.js: '3 crowns: choose a patron' |
| 6th crown: take a second patron |  | in | rules-test.js: '6 crowns: a second patron' |
| A patron power is resolved at once |  | in | rules-test.js: 'patron Encore works at once', 'patron Favour works at once', 'patron Pinch works at once' |
| Taking a patron is not an action |  | in | rules-test.js: 'the 3rd crown brings a patron on top of the action: buying was the action' |
| End of turn: down to 10 tokens (gems, pearls, gold), extras into the bag |  | in | rules-test.js: 'more than 10 tokens: return the extra' |
| The token limit is settled before the win check |  | in | rules-test.js: 'the 10-token limit is settled before the win check' |
| Win: 20 points |  | in | rules-test.js: '20 points win' |
| Win: 10 crowns |  | in | rules-test.js: '10 crowns win' |
| Win: 10 points on cards of one colour (copy cards count in their colour) |  | in | rules-test.js: '10 points in one colour wins' |
| Game ends at once when a condition is met at the end of your turn |  | in | rules-test.js: 'the win is checked at the end of your own turn' |
| Bag empty and no action possible: the book does not say |  | ours: we let the player pass; base book searched, no rule |  |

### Alternate patron pictures (early-order extra) (2022, art only, no switch): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Alternate picture versions of the 4 patron cards (same points and powers) | 4 | 4 | in: our own second picture of each patron: Settings > Patron pictures; art only | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Patron points and powers | replaces: unchanged | in: pictures only, nothing to code | rules-test.js '4 patrons: 3 pts; 2 pts + encore / favour / pinch' (same data, other picture) |

### The Glassworks (2026, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Glass tokens (new purple token kind) | 4 | 4 | in: test: test/glass-rules.js '4 glass, 17 workshop cards, 8 patrons' | BOOK |
| Workshop cards (new card deck) | 17 | 17 | in: test: test/glass-rules.js '4 glass, 17 workshop cards, 8 patrons' | BOOK |
| Workshop: each glass takes 2 off one fixed colour, up to 2 glass (one card per colour) | 5 | 5 | in: cost each: 1 glass + 2 of that same colour (LIST); test: test/glass-rules.js 'dye: each glass takes 2 of its colour off, up to 2 glass'; cost from one public list only | BOOK |
| Workshop: up to 2 glass, each takes 1 off any colour | 1 | 1 | in: cost: 1 glass + 1 blue + 1 black (LIST); test: test/glass-rules.js 'mixed dye: 1 off any colour for each glass, same or different'; cost from one public list only | BOOK |
| Workshop: 2 glass take 3 off one single colour | 1 | 1 | in: cost: 2 glass + 1 pearl (LIST); test: test/glass-rules.js 'deep dye: 2 glass take 3 off one colour'; cost from one public list only | BOOK |
| Workshop: 1 glass takes 1 off the pearl cost | 1 | 1 | in: cost: 1 glass + 1 pearl (LIST); test: test/glass-rules.js 'milk glass: 1 glass takes 1 pearl off'; cost from one public list only | BOOK |
| Workshop: a Favour takes 2 tokens instead of 1 | 1 | 1 | in: cost: 2 glass + 1 green + 1 blue (LIST); test: test/glass-rules.js 'double seal: the first Favour takes a second token, never gold'; cost from one public list only | BOOK |
| Workshop: glass + Favour at end of turn gives another turn | 1 | 1 | in: cost: 2 glass + 1 black + 1 red (LIST); test: test/glass-rules.js 'night lamp: 1 glass and 1 Favour for another turn'; cost from one public list only | BOOK |
| Workshop: glass + Favour at end of turn takes a token from the rival | 1 | 1 | in: cost: 2 glass + 1 pearl (LIST); test: test/glass-rules.js 'glass hook: a gem, pearl or glass from the rival'; cost from one public list only | BOOK |
| Workshop: glass at end of turn buys a patron | 1 | 1 | in: cost: 3 glass + 1 gold (LIST); test: test/glass-rules.js 'court mirror: 1 glass for a patron, his place is refilled'; cost from one public list only | BOOK |
| Workshop: your glass does not count for the token limit | 1 | 1 | in: cost: 2 glass + 1 white + 1 pearl (LIST); test: test/glass-rules.js 'straw crate: my glass does not count for the limit'; cost from one public list only | BOOK |
| Workshop: 2 crowns when taken | 1 | 1 | in: cost: 2 glass + 1 gold (LIST); test: test/glass-rules.js 'glass crown: 2 crowns at once, a patron can follow'; cost from one public list only | BOOK |
| Workshop: hold 5 kept jewels and keep 2 at once | 1 | 1 | in: cost: 1 glass + 1 green + 1 pearl (LIST); test: test/glass-rules.js 'show case: one gold keeps up to 2, from any rank or deck'; cost from one public list only | BOOK |
| Workshop: the "take a token" jewel power gives 2 of that colour or any 1 token | 1 | 1 | in: cost: 1 glass + 1 red + 1 white (LIST); test: test/glass-rules.js 'big lens: any 1 token but gold'; cost from one public list only | BOOK |
| Workshop: 2 glass, look at 3 cards of a deck and keep 1 | 1 | 1 | in: cost: 2 glass (LIST); test: test/glass-rules.js 'spyglass: the top 3 of one deck'; cost from one public list only | BOOK |
| New patron cards | 8 | 8 | in: test: test/glass-rules.js 'points and power of the 8 patrons' | BOOK |
| Patron: 2 points, keep a jewel without gold | 1 | 1 | in: test: test/glass-rules.js 'Collector: keep from any deck or rank' | BOOK |
| Patron: 1 point, win at 9 points in one colour | 1 | 1 | in: test: test/glass-rules.js 'Painter: his owner wins with 9 points in one colour' | BOOK |
| Patron: 1 point, win at 9 crowns | 1 | 1 | in: test: test/glass-rules.js 'Regent: his owner wins with 9 crowns' | BOOK |
| Patron: 1 point, a free workshop card | 1 | 1 | in: test: test/glass-rules.js 'Glazier: a free workshop card' | BOOK |
| Patron: 1 point, up to 4 tokens of one kind | 1 | 1 | in: test: test/glass-rules.js 'Merchant: up to 4 of one kind' | BOOK |
| Patron: 1 point, 2 random tokens from the bag | 1 | 1 | in: test: test/glass-rules.js 'Conjurer: up to 2 random tokens' | BOOK |
| Patron: 1 point, take a gold | 1 | 1 | in: test: test/glass-rules.js 'Miser: 1 gold from the board' | BOOK |
| Patron: 0 points, any 3 tokens except gold | 1 | 1 | in: test: test/glass-rules.js 'any 3 tokens, anywhere' | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up step 2: jewel cards revealed | adds: also shuffle the 17 workshop cards into a deck above the others and reveal 3 in a row | in | test/glass-rules.js 'set-up: 3 workshop cards face up, 14 in the deck' |
| Set-up step 3: 25 tokens all on the board | replaces: 29 tokens (with 4 glass) in the bag; fill the 25 spaces along the spiral; 4 random tokens stay in the bag | in | test/glass-rules.js 'set-up: 25 spaces filled, 4 random tokens stay in the bag' |
| Set-up step 5: 4 patrons on show | replaces: shuffle all 12, show 4, the other 8 form a patron deck | in | test/glass-rules.js 'set-up: 4 of 12 patrons on show, 8 in the deck' |
| Favour takes 1 gem or pearl | adds: may also take 1 glass | in | test/glass-rules.js 'a Favour may take a glass' |
| Take up to 3 gems or pearls in a line | adds: glass counts as a gem or pearl in the line | in | test/glass-rules.js 'glass counts as a gem in a line' |
| 3 of one colour gives the rival a Favour | adds: 3 glass tokens taken together also give the rival a Favour | in | test/glass-rules.js '3 glass in one take: the rival gains a Favour' |
| Keep a jewel | exception: workshop cards are not jewels and can never be kept | in | test/glass-rules.js 'a workshop card can never be kept' |
| Three mandatory actions | adds: a fourth: buy 1 of the 3 face-up workshop cards; pay its cost (always at least 1 glass), tokens to the bag, refill from the workshop deck | in | test/glass-rules.js 'fourth action: buy a workshop card' |
| Gold stands for a gem or pearl | adds: gold also stands for glass | in | test/glass-rules.js 'gold stands for glass' |
| Rival power takes a gem or pearl | replaces: may take a glass instead | in | test/glass-rules.js 'Pinch may take a glass' |
| 10-token limit | adds: glass counts, unless a workshop card says otherwise | in | test/glass-rules.js 'glass counts for the 10 tokens' |
| No card can be used again after buying | adds: each workshop card ability once per turn; several different cards in one turn are allowed | in | test/glass-rules.js 'each card works once a turn' |
| Price of a jewel or workshop card | adds: while buying, spend glass through your workshop cards for the discounts (1 glass = 2 off one fixed colour, up to 2 glass; 1 off any colour per glass, up to 2; 2 glass = 3 off one colour; 1 glass = 1 pearl off) | in | test/glass-rules.js 'several discount cards in one purchase' |
| A Favour takes 1 token | exception: with that workshop card the first Favour of the turn takes 2 tokens; later ones 1 | in | test/glass-rules.js 'double seal: the first Favour takes a second token, never gold' |
| End of turn: token limit, then win check | adds: end-of-turn workshop abilities come first, then the limit, then the win check | in | test/glass-rules.js 'workshop first, then the limit' |
| Another turn only from a jewel or patron | adds: at end of turn: 1 glass + return 1 Favour = another turn | in | test/glass-rules.js 'night lamp: 1 glass and 1 Favour for another turn' |
| Token from the rival only from a power | adds: at end of turn: 1 glass + return 1 Favour = take 1 gem, pearl or glass from the rival | in | test/glass-rules.js 'glass hook: a gem, pearl or glass from the rival' |
| Patrons only at 3 and 6 crowns | adds: at end of turn pay 1 glass + 1 per patron you own, take a face-up patron and refill its place from the deck | in | test/glass-rules.js 'one glass more for each patron I have' |
| Patrons taken by crowns are not replaced | exception: stays so; only patrons bought through the workshop card are replaced | in | test/glass-rules.js 'a patron won with crowns is not replaced' |
| Token limit counts everything | exception: owner of the card ignores their own glass | in | test/glass-rules.js 'straw crate: my glass does not count for the limit' |
| Crowns come only from jewels | adds: one workshop card gives 2 crowns at once; can trigger a patron or a win | in | test/glass-rules.js 'glass crown: 2 crowns at once, a patron can follow' |
| At most 3 kept jewels; keep 1 per action | exception: owner: up to 5 kept; the keep action may take 2 (1 gold), each from any level or deck | in | test/glass-rules.js '5 is the most' |
| Keep only as an action and with gold | adds: at end of turn 2 glass: look at the top 3 of one deck, keep 1, other 2 to the bottom in any order; no gold taken; works with no gold on the board; not when already at the limit | in | test/glass-rules.js 'keep 1 without gold, the other two under the deck' |
| "Take a token" power: 1 token of the card colour | replaces: owner takes 2 of that colour, or any 1 gem, pearl or glass | in | test/glass-rules.js 'or 2 of the jewel colour' |
| New patron: keep a card | adds: keep a card from any deck or level with no gold needed or taken; skip if at the limit | in | test/glass-rules.js 'no gold needed or taken' |
| New patron: gold | adds: take 1 gold from the board if any; keep no card | in | test/glass-rules.js 'Miser: 1 gold from the board' |
| Win: 10 points in one colour | exception: owner of that patron wins at 9 | in | test/glass-rules.js 'Painter: his owner wins with 9 points in one colour' |
| Win: 10 crowns | exception: owner of that patron wins at 9 | in | test/glass-rules.js 'Regent: his owner wins with 9 crowns' |
| New patron: workshop card | adds: take 1 face-up workshop card free (refill), or the top card of the deck free | in | test/glass-rules.js 'from the row, the place is refilled' |
| New patron: 4 alike | adds: up to 4 board tokens all of one colour, or all glass, or all pearls; never gold | in | test/glass-rules.js 'Merchant: up to 4 of one kind' |
| New patron: bag | adds: take up to 2 random tokens from the bag, gold included | in | test/glass-rules.js 'Conjurer: up to 2 random tokens' |
| New patron: any 3 | adds: take up to 3 board tokens of your choice except gold | in | test/glass-rules.js 'any 3 tokens, anywhere' |
| Game end | adds: unchanged apart from the two patron win numbers | in | test/glass-rules.js 'nobody else does' |
| Workshop deck or patron deck runs out | adds: not stated | not public: book of this box and publisher page searched: no rule; a second public summary and one other fan implementation: no rule either. Our choice: the place stays empty | test/glass-rules.js 'empty workshop deck: the place stays empty (our choice)' |
| A workshop card bought this turn: usable at the end of the same turn? | adds: not stated | not public: book searched: not stated; a second public summary and one other fan implementation: no rule either. Our choice: yes, it is yours | test/glass-rules.js 'a card bought this turn works at the end of it (our choice)' |
| Combination with the alternate patron art | combination: no rule change | in: art only, no rule; our patrons have their own art | rules-test.js '4 patrons: 3 pts; 2 pts + encore / favour / pinch' |
| Bonuses of bought jewels lower the cost of a jewel | adds: they lower a workshop card too ("bought like a jewel") | in: two reviews say bought like jewels; another fan implementation reads it the same way | test/glass-rules.js 'the bonus of my jewels lowers a workshop card too' |
| Gold stands for glass in a cost | adds: also for the glass an ability asks for | in: public summary: gold can stand in for glass; another fan implementation reads it the same way | test/glass-rules.js 'gold may pay the glass of a discount' |
