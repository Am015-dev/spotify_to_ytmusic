# Onyx Atelier: expansion rules (read before coding)

Rows and states: `coverage.json`. Boxes: x1 alternate patron pictures (2022, art only; ours: Settings > Patron pictures), x2 "The Glassworks" (2026).
No other expansion or promo was found (publisher pages and web search, 22 Dec). Base rules stand unless named here. Always 2 players.
Sources: BOOK = the box's own rule book. LIST = one fan implementation of the box (card costs and card count per kind). Names are ours.

## x2 The Glassworks
Pieces: 4 glass tokens (a new token kind), 17 workshop cards, 8 patrons.

### Set-up
- After the pyramid: shuffle the 17 workshop cards, deck above the jewel decks, 3 face up.
- 25 tokens + 4 glass in the bag (29); fill 25 spaces along the spiral; 4 stay in the bag.
- Shuffle all 12 patrons; 4 face up, 8 as a patron deck.

### Glass
- Counts as a gem or pearl: in a take line, with a Favour, when a power or card takes from the rival, in the 10-token limit.
- Taking 3 glass in one take: rival gains a Favour. Gold may stand for glass. Glass is no bonus colour.

### Turn
1. Favours (may take glass), refill.
2. One of: take; keep (never a workshop card); buy a jewel; **buy a workshop card** (cost includes at least 1 glass; spent tokens to bag; refill).
3. End-of-turn workshop abilities, then the 10-token limit, then the win check.
Each workshop card works once per turn; several different ones may be used in a turn.

### The 17 workshop cards (cost: G glass, o gold, p pearl, w u g r k = our five colours)
| n | Cost | When | Function |
|--:|---|---|---|
| 1 | G1 g2 | buying | spend up to 2 glass, each takes 2 off the green cost |
| 1 | G1 r2 | buying | same, red |
| 1 | G1 u2 | buying | same, blue |
| 1 | G1 w2 | buying | same, white |
| 1 | G1 k2 | buying | same, black |
| 1 | G1 u1 k1 | buying | up to 2 glass, each takes 1 off any colour (same or different) |
| 1 | G2 p1 | buying | 2 glass take 3 off one single colour |
| 1 | G1 p1 | buying | 1 glass takes 1 off the pearl cost |
| 1 | G3 o1 | end of turn | pay 1 glass + 1 per patron owned: take a face-up patron, refill it |
| 1 | G2 k1 r1 | end of turn | 1 glass + 1 Favour: another turn |
| 1 | G2 p1 | end of turn | 1 glass + 1 Favour: take a gem, pearl or glass from the rival |
| 1 | G2 w1 p1 | limit check | your glass does not count |
| 1 | G2 g1 u1 | with a Favour | first Favour of the turn takes 2 tokens |
| 1 | G2 o1 | when taken | 2 crowns (patron and win checks apply) |
| 1 | G1 g1 p1 | always | keep limit 5; the keep action takes 1 gold and up to 2 jewels, any level or deck |
| 1 | G1 r1 w1 | on buying a "take a token" jewel | instead: 2 of its colour, or any 1 gem, pearl or glass |
| 1 | G2 | end of turn | 2 glass: top 3 of one deck, keep 1, other 2 to the bottom; no gold; not at the keep limit |

"Gold" in a cost means a gold token must be paid. Buying discounts apply to jewels and workshop cards.

### The 8 patrons (taken at 3 and 6 crowns as before, or bought with the card above)
| Points | Function |
|--:|---|
| 2 | keep a jewel from any deck or pyramid level, no gold needed or taken; skip at the keep limit |
| 1 | take 1 gold from the board if any, keep nothing |
| 1 | **you** win with 9 points on cards of one colour |
| 1 | **you** win with 9 crowns |
| 1 | a free workshop card: a face-up one (refill) or the top of the deck |
| 1 | up to 4 board tokens: all one colour, or all glass, or all pearls; never gold |
| 1 | up to 2 random tokens from the bag, gold included |
| 0 | up to 3 board tokens of your choice except gold |

A patron taken by crowns is not replaced; one taken through the workshop card is.

### Open points and how we read them (22 Dec)
- Workshop or patron deck empty (not public): the place stays empty.
- A workshop card bought this turn (not public): works at the end of the same turn.
- Jewel bonuses lower a workshop card ("bought like a jewel"); gold stands for glass in a cost and in an ability: same reading in a public summary and in a second fan implementation.
- The first patron (keep a jewel) must keep one if there is room; "up to" powers may stop early.
- Refill: only with an empty space on the board. In the base game a full board always means an empty bag; with this box 4 tokens stay in the bag, so the test is needed (`canRefill`).
- One extra turn at a time: the Night lamp is not offered when another turn is already won.
- Numbers checked again in second sources: 4 glass, 17 cards, 8 + 4 patrons, 3 cards on show, 29 tokens, 7 cards that lower gem costs, both 9-point/9-crown wins. The cost of each workshop card: one list only.

### Where it is
`src/glass.js` (cards, patrons, words), `src/engine.js` (`G.x2`; without it nothing changes, `test/golden.test.js`), `src/ai.js` (`WORK` = what a card is worth), tests `test/glass-rules.js`, `test/glass-sim.js`, `test/table-ui.js solo|two phone|wide <seed> glass`.
The journey stays a base game. If it ever comes in: The Market (stops 6 to 10) is where a glass seller fits.

## Not part of this game
The four-module expansion named in the counting order (city goals, trading posts, a second card market, strongholds) belongs to the older 2 to 4 player
game, not to the duel game we built. It uses noble tiles and a gold-on-reserve market that this game does not have, so nothing of it is in `coverage.json`
and it should not be built here. Public summaries give: 14 city goals replacing the nobles; 1 trading-post board with per-player markers; 30 extra market
cards (10 per level, 2 shown per level); 12 strongholds (3 per player). Not counted further.

## Checked by a second reader against the published rule book (23 Dec 2026)
All rows agree: set-up, glass, the fourth action, 13 kinds of workshop card, 8 patrons. **Open:** the book says "pay its cost in tokens" for a workshop card; the base book says a jewel's bonus lowers "future card purchases". Ours: bonuses lower a workshop card too. The cost of most single workshop cards is not in the book (one list only).
