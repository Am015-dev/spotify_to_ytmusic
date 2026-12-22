# New parts for the screen (from the rules worker to the screen worker)
**Built 22 Dec (evening):** section 1 (choosing cards, level 2), section 4 (journey, story, choices, goal line, pieces, noise, work button, ending, rules page), from section 3 doors, smoke, dragon seen through, cracked king.
**Still open:** own pictures for gate and room tiles (`card-room-<id>`, t16 to t40 are drawn from their data), the lower die of Two Tries beside the counting one, a stone that visibly falls at a noise (it goes dark on the sign), a door drawn IN the wall (it stands at that side of the tile).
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
| dragon | stands on 2 x 2 spaces; `m.x, m.y` = top left. Centre the figure on x + 1, y + 1; it can be struck from every side (`E.feet(m)`) | last adventure | It hides who stands behind it: let that figure or its heart show through |
| `info('mon')` | orders that count now: `E.orders(m)` instead of `M.o` | - | - |
Tile pictures: t16 to t40 are drawn from their data already; gates, rooms and ways out deserve their own (names in `D.TILES`).

## 4. The thirteen adventures (rules, texts, numbers and win rates are in; every one plays to its end with today's table)
Start: `E.newGame({adv, lvl, heroes, gifts, askDaily: 1})`; `HB.start()` does not hand over `adv` and `gifts` yet, so only The Stolen Bell can be reached from the title.
| id | What | When | Text |
|---|---|---|---|
| goal line | `E.goal(V)` instead of `D.ADV[V.adv].goal` (**else `{n}` shows**), beside it `E.progress(V)` = `{t, n, of}` or null, as objects: tails, lamps, coins | always | "Miners at the stairs: 1 of 3" |
| journey | map of the mountain, 13 stops, `D.STOPS` in order; `D.ADV[k].where`, `.nm`, `.rule`; `E.stops(done)` = open ones (three from the start). Closed ones show name and what opens them: one more win | title | "One more win opens this way." |
| before | `D.ADV[k].before` (two sentences), then `.rule[0]` as a head and `E.tell(G, .rule[1])`, then the gifts that count here: `D.GIFTS[id].t` for ids in `gifts` with `.adv === k` | before the first move | - |
| after | `E.ending(G)` = three lines (story, what decided it, how close), won or lost, instead of the bell texts in `over()` | the end | - |
| choice | `D.ADV[k].ask` = `{q, a: [{id, t}, {id, t}]}` after a win; keep the id in `gifts` for the rest of the journey. Five choices; six of the ten answers are boon cards (`D.BOONS`, name `D.GIFTS[id].boon`) that lie on the table in the adventure where they count | after stops 1, 3, 5, 9, 10 | "What happens to Skrit?" |
| villain card | the `villain` event tells about the bell in every adventure: use `D.MON[k].nm` + its first order | a villain steps in | - |
| pile text | "One of them holds the bell" is only true in the first | touch the stack | `E.goal(G)` |
| `E.shut(G, m)` | reason why a figure cannot be struck now, else ''. Say it instead of "Out of your reach now" | Stone King asleep, man in the dark | - |
| `E.work(G, h)` | the button for `{t:'trap'}` fits every thing: trap "Stop it", door "Try the door", lock "Pick the lock", fire "Put it out", seal "Break it", lamp "Light it", rift "Push the gate". `need` = die, 0 = no die; `act` = costs the blow | on a tile with a thing | - |

### Pieces of the adventures (markers with a name today; each deserves its own picture on the floor)
| id | Where | Event |
|---|---|---|
| `miner`, `h.load` | sits on the tile, then walks behind the hero (1 slower each) | `take {h, id, n}`, `got {h, n, of}` at the stairs |
| `sack`, `gold`, `h.load` | lies on the tile, then on the hero's back | `take` |
| `fire`, `seal`, `lamp` to `lit`, `rift` | stand on the tile; a lit lamp lights its tile and 1 tile around it | `work {h, id, r, need, ok}`, `mark`, `unmark`, `song {n}` |
| `tile.smoke` | smoke over the whole tile, comes from the stairs | `smoke {at}` |
| Grub, Stone King, man without a lamp, dragon | arrive or wake by themselves; Grub "beaten" falls asleep for two moves | `wake {k}`, `stun {on: 2}` |
| noise | nine stones on the table edge, one falls with every encounter | `noise {n, of}` |
| `mend {why: 'fire'}` | the fire heals Mother Sallow after a round | "A fire still burns: she heals 1." |

### Rules page: what is ours
Published: 40 tiles, 50 power, 30 monster, 53 + 4 encounter, 33 treasure, 14 chamber, 6 boon cards, 7 villains, 13 adventures; `node count.js` counts ours, all equal. One honest line:
"The names, pictures, tile drawings, stories, adventures and the numbers of six villains are our own; the rules and the number of each kind are those of the real game." The old line "Not in this version yet" goes.

## 5. Push gate, 22 Dec 16:25 UTC: 44 failures, all in the screen
`bash games-src/scripts/prepush-gate.sh hoardbreakers`: distort 5 (the ledge canvas is 15 to 25 % off its shape, one fog picture 70 %), contrast 1 (the number on a heart, 3.7:1), covered 13, overlap 24 (cards in the fan, hero over
hearts and surges), button order 1. The fan overlaps on purpose; the ledge, the fog and the heart number are real faults.
