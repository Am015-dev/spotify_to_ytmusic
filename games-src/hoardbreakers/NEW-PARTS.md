# New parts for the screen (from the rules worker to the screen worker)
Rules, data and texts are in; what is listed here needs a place on the table. Unknown events are skipped by `play()`, so nothing breaks before it is built.
Order = most needed first. "Now" = what the player sees until then.

## 1. Choosing cards (every hero has 10, takes 5)
| id | What | When | Text |
|---|---|---|---|
| hand | `D.HEROES[id].cards` is only the usual hand. The hand in play is `E.deck(h)`. Replace every `H.cards` / `D.HEROES[..].cards` in table.js (`#hand`, hero card, `pic('power')`: owner = the hero whose `.all` holds the id) | always | - |
| choose | Ten cards of a hero lie open, five go into the pack: 2 at will, 1 once, 2 helping (Sefa: 2, 2, 1). `E.deckOk(id, deck)` says if it is allowed; hand it over as `heroes: [{id, ctl, deck}]` | title > full game, touch a hero | "Pack five cards." |
| random | `E.randomDeck(id, Math.random)` | a small button there | "Surprise me" |
| daily | `G.pend.k === 'daily'`, `opts` = card ids; answer `{t:'ans', v: id}`. Comes only if the game was made with `askDaily: 1`; pass it as soon as `ask()` can show it. Now: the first one is taken | level 2 | "Level 2: choose a new card." |
| learn | event `{h, id}`: the new card joins the hand | level 2 | "Berta learns Pick and Shovel." |
The question for level 2 still says "your best card back": it is now "a new once-only card".

## 2. Small signs on figures
| Event | What | Text |
|---|---|---|
| `stun {uid, on}`, `m.stun` | stars over a monster that misses its next move | "The Tusk Brute sees stars and misses its move." |
| `brace {h, n}`, `h.brace` | raised shield, armour number goes up until that hero's next turn | "Berta sets her feet: +3 armour." |
| `roll.low` | the second, lower die of Two Tries lies beside the counting one | "Two dice: 14 counts." |

## 3. Things on tiles, doors, chambers
| id / event | What | When | Text |
|---|---|---|---|
| `tile.marker` | now also things: `packed`, `tacks`, `door` (all in `D.E`, kind `thing`). They show with the old marker already | any time | `D.E[id].nm`, `.txt` |
| `door {at, k, r, ok}`, `tile.shut` (side 0 to 3), `tile.seen` | a shut door ON that side of the tile, not in its middle. Now: marker "Shut Door"; a touch tries it, `E.work(G, h)` says if it can be reached and if it costs the blow | adventures with doors | "It was open." / "It bites: 1 damage." / "Locked. 10 or more opens it." |
| `room {id, at}` | the chamber card turns over, large: `D.ROOM[id].nm`, `.txt`; picture slot `card-room-<id>` | a gate tile is laid | `.txt` |
| `m.room` | small shield under the figures of the chamber | until it is done | - |
| `gone {uid}` | a puff: the monster turns into the next one (Wand of Frogs) | - | "Ribbit." |
| `angry {uid}` | the Stone King cracks: picture slot `statue-cracked`, his card shows `o2` | 4 hit points left | "The Stone King cracks. Now he is faster." |
| `villain {uid, k}` | villain steps in: his card, large | - | his name and first order |
| dragon | stands on 2 x 2 spaces; `m.x, m.y` = top left. Centre the figure on x + 1, y + 1; it can be struck from every side (`E.feet(m)`) | last adventure | - |
| `info('mon')` | orders that count now: `E.orders(m)` instead of `M.o` | - | - |
Tile pictures: t16 to t40 are drawn from their data already; gates, rooms and ways out deserve their own (names in `D.TILES`).
