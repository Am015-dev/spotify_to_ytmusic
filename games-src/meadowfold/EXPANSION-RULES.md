# Meadowfold: rule changes of every extra box (read before coding)

Sources: the publisher's rule books of the base game and of each box (BOOK), publisher pictures (PHOTO), shop and event pages (LIST, FORUM).
Row by row: coverage.json. Names are ours. Build order: x1, x2, x3, x4a, x4b, x4c, x5. **Gate: the base-game "part" rows are closed first.**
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
- Added: habitats with three colours. Known faces (PHOTO), in data.js directions:
  - A: `tree3 > S mount1 > NE field (home)`, track 5/13.
  - B: `tree1 > S mount1 > NE build (home)`, track 4/10/17.
  - 8 more: not public.
- Scoring, turn, end: unchanged.

## x4a Refuge tiles (2026)
- Box: 10 double-sided tiles (in progress / complete). Each has 2 colours and one stack that is otherwise illegal, four tokens high.
  Seen: grey, grey, blue, blue (blue + grey). Probably yellow, yellow, red, red (low-resolution picture). 8 not public.
- Set-up: tile pile in progress side up, plus 2 tiles beside it = 3 visible.
- Turn (new optional action): once per turn take 1 visible tile, besides the card action. Tiles and cards share the **4 slots**.
- End of turn: refill a taken side tile from the pile, while possible.
- While you hold the tile you may build its stack, one stack only. Finished: flip it and keep it beside your board.
- In play: a card with **exactly 1 cube left**, of one of the tile's colours, may put that cube on the finished stack (no habitat needed). Any number of cubes per tile.
- End: **3 per neighbouring space whose top token is one of the 2 colours.**
- Exceptions: a tile stack is no river, mountain or field. Buildings and tiles see its top token, finished or not. Spirit and echo cubes never go there. No penalty if unfinished.
- Open: whether its top token counts for a habitat.

## x4b New valleys, sides C and D (2026)
- 4 double-sided boards; all players use the same side.
- Side C: 26 spaces, columns 3,4,4,4,4,4,3, **no centre space** (hole in the middle column). **Building 8 points, needs 4+ colours** (replaces 5 / 3+). Rest as side A.
- Side D: 25 spaces, columns 2,3,3,4,3,4,4,2 (PHOTO). Ordinary at the start: both spaces of column 1, top and bottom of column 2, the top space of column 7, both of column 8. The other 18 are **dry**.
  - A dry space next to water is ordinary.
  - **Trees 2/4/9** on ordinary, 0 on dry (replaces 1/3/7).
  - **Fields 6** per group of 2+ with at least one token on an ordinary space (replaces 5).
  - Rest as side A.
- Open: solo sun bonus for C and D.

## x4c Echo cards (2026)
- Box: 10 cards with 2 cube spaces each, 20 cubes of a new colour. Card faces: not public.
- Set-up: shuffle them into the animal deck, then 5 face up.
- Turn: take one **instead of** an animal card (under the 4-slot limit), put 2 echo cubes on it. Place them like animal cubes when the habitat is there.
- **Exception:** one echo cube and one animal or spirit cube may share a space, either order. Never two echo cubes.
- Both placed: card done, slot free.
- End: **2 per echo cube alone, 5 if it shares the space.** No penalty for unplaced.
- Open: may a token cover a lone echo cube; do echo cubes count in the tie-break.

## x5 Second picture for one card (2026, event promo)
- Other art only. Which card: not public.

## Combinations (book)
- Every box can be on or off with any other, with spirits, and with sides A to D.
- Refuges + cards: one shared limit of 4. Refuges + spirits or echoes: those cubes never go on tiles.
- Echoes + spirits: a shared space with the spirit cube scores 5. Echoes + x3: deck of 52.
- Book's suggested path: refuges on A; echoes on D; both on C; both plus spirits on B.

## What a photo from the owner's box would settle
The 8 other three-colour cards, the 10 echo cards, the 10 refuge tiles (both sides), the gift spirit card, flat photos of sides B, C and D.
