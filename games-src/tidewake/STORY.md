# Tidewake: the story on one page

**Who I am.** The youngest captain of the Lantern Shallows, on a small junk.
**What I want.** To carry one flame to the Far Light, the lighthouse at the end of the sea, and light it again. Since it went out no ship has found the way home.
**Who is against me.** Admiral Ysolde. She put the light out: it once drew her own fleet onto the rocks. In the dark, every ship must now pay for her escort.

**The five people, first voyage to last**
| Who | At the start | At the end |
|---|---|---|
| Osk, keeper of the last lantern | gives me the flame | sees the Far Light burn from her window |
| Wick, deckhand | races me for fun, then comes along | sails his own junk beside mine |
| Harrow, toll-taker | blocks the channel for the Admiral | holds her ships back for me |
| Sabel, who builds the Rift Gates | builds what he is paid for | steers me past the Admiral's line |
| Ysolde, the Admiral | a name | follows the light home, last of all |

Everyone else is a boat without a face: toll boats, patrols, a scout.

**Four waters, and what changes after each**
1. **Lantern Shallows** (1-5, base rules). I learn to sail; Harrow wants his toll. *After: I know who put the light out.*
2. **The Riftway** (6-10, Deck Cannon, then Rift Gate). Sabel's strait of gates. *After: Sabel leaves the Admiral and sails with us.*
3. **The Long Swell** (11-15, Rogue Wave, then Maelstrom). Open sea; Harrow comes back with her guns. *After: Harrow lets us pass and turns his guns round.*
4. **The Dark Reach** (16-20, the pieces combined, all four near the end). The Admiral's line, and the Far Light. *After: the light burns and the ships come home.*

**Rules for the text**
- At most two short sentences before a voyage, one after it. The new rule is a separate line.
- What is told happens in that voyage's rules: the maelstrom is told only where it is on the chart. With expansions off the voyage has its own opening line, which does not mention the missing piece.
- Nobody dies. A sunk captain is fished out.
- All of it lives in `game/src/voyages.js`; the win rates are measured by `game/tools/journey-sim.js`.

## Win rates, measured

The "normal" computer in seat 0 stands in for an average player, with Osk's charms. 200 to 300 games per cell, on other games than the ones used for tuning (`node tools/journey-sim.js`). A cell can be off by about 3 points.

| Voyage | On: Easy | Medium | Hard | Off: Easy | Medium | Hard |
|---|---|---|---|---|---|---|
| 1 First Light | 88 | 85 | 63 | – | – | – |
| 2 Something Below | 86 | 82 | 60 | – | – | – |
| 3 The Toll Boats | 82 | 73 | 50 | – | – | – |
| 4 Night Watch | 91 | 77 | 50 | – | – | – |
| 5 Harrow's Toll | 84 | 72 | 53 | – | – | – |
| 6 Powder and Shot | 86 | 77 | 58 | 83 | 71 | 39 |
| 7 The Patrol | 81 | 75 | 48 | 82 | 78 | 51 |
| 8 The Loose Gate | 78 | 64 | 46 | 76 | 48 | 32 |
| 9 Side by Side | 84 | 66 | 42 | 87 | 61 | 43 |
| 10 The Riftwright | 82 | 62 | 46 | 84 | 70 | 50 |
| 11 The Great Wave | 77 | 60 | 45 | 82 | 67 | 42 |
| 12 Running Before It | 78 | 58 | 36 | 87 | 70 | 47 |
| 13 The Maelstrom | 75 | 63 | 36 | 79 | 60 | 39 |
| 14 The Flame Alone | 83 | 55 | 32 | 84 | 74 | 48 |
| 15 Harrow's Grudge | 77 | 57 | 36 | 80 | 65 | 40 |
| 16 Five Sails | 64 | 50 | 29 | 72 | 52 | 28 |
| 17 Sabel's Way | 76 | 48 | 28 | 68 | 52 | 33 |
| 18 All the Deep | 72 | 47 | 32 | 75 | 52 | 31 |
| 19 The Last Night | 64 | 49 | 34 | 69 | 62 | 42 |
| 20 The Admiral | 64 | 47 | 20 | 73 | 49 | 26 |
