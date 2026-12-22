# Meadowfold: rule changes of every extra box (read before coding)

Sources: the publisher's rule books of the base game and of each box (BOOK), publisher pictures (PHOTO), shop and event pages (LIST, FORUM).
Row by row: coverage.json. Names are ours. **Built (22 Dec): x4b, x3, x4a, x4c, x1**, each behind its own switch (src/boxes.js, tests in boxes-test.js). x2 and x5 are other pictures only: not built.
All boxes: 1-4 players. Turn order and end triggers do not change in any box unless said here. No book says anything about solo play with a box.

## x1 Launch gift set (2024, promo)
- One more spirit card in the spirit deal: **+2 per animal cube on a space next to the spirit cube** (FORUM, one event page). Habitat and solo sun value: not public.
- 4 clear spirit pawns instead of the spirit cubes. Looks only.

## x2 Second bee picture (2025, promo)
- Base card 13 with other art. No rule change.

## x3 Three-colour habitats (2026)
- Set-up: shuffle 10 new animal cards into the 32.
- **Replaced:** a habitat may now be turned AND mirrored. Engine: `E.ways` needs the mirrored pattern (direction map `[4,3,2,1,0,5]`, as in the rules test) when the box is on.
  No effect on base animal cards. The test "every habitat matches its mirror image" must stay base-only.
- Added: habitats with three colours. All ten are read on publisher pictures (data: src/boxes.js, ids 51-60), but for the third token of card 59, which lies hidden on every one: ours is a building.
- Scoring, turn, end: unchanged.

## x4a Refuge tiles (2026)
- Box: 10 double-sided tiles (in progress / complete). Each has 2 colours and one stack that is otherwise illegal, four tokens high.
  All ten stacks are read on photos (src/boxes.js, MF.REFUGE): every pair of the 5 scoring colours once. The red and yellow one is yellow, brown, brown, red.
- Set-up: tile pile in progress side up, plus 2 tiles beside it = 3 visible.
- Turn (new optional action): once per turn take 1 visible tile, besides the card action. Tiles and cards share the **4 slots**.
- End of turn: refill a taken side tile from the pile, while possible.
- While you hold the tile you may build its stack, one stack only. Finished: flip it and keep it beside your board.
- In play: a card with **exactly 1 cube left**, of one of the tile's colours, may put that cube on the finished stack (no habitat needed). Any number of cubes per tile.
- End: **3 per neighbouring space whose top token is one of the 2 colours.**
- Exceptions: a tile stack is no river, mountain or field. Buildings and tiles see its top token, finished or not. Spirit and echo cubes never go there. No penalty if unfinished.
- Open, our reading: its top token counts for no habitat; on side B a refuge is land.

## x4b New valleys, sides C and D (2026)
- 4 double-sided boards; all players use the same side.
- Side C: 26 spaces, columns 3,4,4,4,4,4,3, **no centre space** (hole in the middle column). **Building 8 points, needs 4+ colours** (replaces 5 / 3+). Rest as side A.
- Side D: 25 spaces, columns 2,3,3,4,3,4,4,2 (PHOTO). Ordinary at the start: both spaces of column 1, top and bottom of column 2, the top space of column 7, both of column 8. The other 18 are **dry**.
  - A dry space next to water is ordinary.
  - **Trees 2/4/9** on ordinary, 0 on dry (replaces 1/3/7).
  - **Fields 6** per group of 2+ with at least one token on an ordinary space (replaces 5).
  - Rest as side A.
- Open, our reading: no solo sun bonus for C and D.

## x4c Echo cards (2026)
- Box: 10 cards with 2 cube spaces each, 20 cubes of a new colour. All ten homes are read on publisher pictures (ids 61-70): two hexes each; some want one lone brown or red token.
- Set-up: shuffle them into the animal deck, then 5 face up.
- Turn: take one **instead of** an animal card (under the 4-slot limit), put 2 echo cubes on it. Place them like animal cubes when the habitat is there.
- **Exception:** one echo cube and one animal or spirit cube may share a space, either order. Never two echo cubes.
- Both placed: card done, slot free.
- End: **2 per echo cube alone, 5 if it shares the space.** No penalty for unplaced.
- Open, our reading: no token covers an echo cube; echo cubes do not count in the tie-break.

## x5 Second picture for one card (2026, event promo)
- Other art only, for base spirit 39.

## Combinations (book)
- Every box can be on or off with any other, with spirits, and with sides A to D.
- Refuges + cards: one shared limit of 4. Refuges + spirits or echoes: those cubes never go on tiles.
- Echoes + spirits: a shared space with the spirit cube scores 5. Echoes + x3: deck of 52.
- Book's suggested path: refuges on A; echoes on D; both on C; both plus spirits on B.

## What a photo from the owner's box would settle
The gift spirit card (habitat and sun value) and the three-colour card with water and a single leaf (its third token). Also welcome: a flat photo of side B and all 32 animal cards.
