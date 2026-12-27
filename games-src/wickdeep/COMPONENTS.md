# Wickdeep: components and how they map to the original's structure

All content is original (names, card effects, monsters, maps, story). Counts and kinds follow the compact starter edition.
`rules-test.js` asserts every count below.

| Component | Count | Wickdeep version | Original structure |
|---|---|---|---|
| Heroes | 4 | Wickwarden, Bellringer, Ratcatcher, Lamplighter | 4 starting classes |
| Hand size | 10 / 10 / 9 / 11 | Wickwarden 10, Bellringer 10, Ratcatcher 9, Lamplighter 11 | same hand sizes [unverified exact pairing] |
| HP curve (L1..L9) | high / medium / medium / low | 10..26, 8..20, 8..20, 6..14 | same three curves |
| Ability cards per hero | 6 A + 2 B opening cards, level 1 and X, one or two per level 2-9 | 36 / 36 / 35 / 37 (144 total) | the published cards by function; two public lists agree: one level-5 card per hero, none missing |
| Initiative | 1..99 per card | the published numbers | same |
| Summons | 0 for heroes | friends of the story only (Wren, Hobb, Ansel) | the four heroes have none |
| Monster types | 13 | Mire Rat, Loom Spider, Saltknife, Ash Acolyte, Hush, Bell Bat, Ink Ooze, Chain Ghoul, Rat Mother, Tide Thrall, Tallow Wight, Drowned Monk, Quarry Ogre | same 13 by function, values per level (test/published.js) |
| Bosses | 4 | Wax Matron, Knell Engine, Drowned Abbot, The Unlit | 3 bosses + 1 adventure boss, by function |
| Monster ability decks | one 8-card deck per type, src/foes.js; bosses share the boss deck | | same initiatives and actions |
| Attack modifier deck | 20 per hero + 20 monster | 6x+0, 5x+1, 5x-1, +2, -2, x2, MISS | identical |
| Bless / curse cards | temporary x2 / MISS | added by cards and effects, leave after drawn | identical |
| Elements | 6 | Fire, Frost, Wind, Earth, Light, Dark | 6 elements, strong / waning / inert |
| Conditions | 10 | Poison, Wound, Stuck, Disarm, Stun, Muddle, Hidden, Strong, Curse, Bless | identical set |
| Perks | the published list per hero | modifier-deck changes | same |
| Secret goals | 32 | the 32 published conditions, 1 check each (test/goals.test.js) | the same |
| Items | 36 kinds, 52 cards | src/gear.js: head, body, legs, hand, small | same by function |
| Adventures | 25 on the road (src/pub.js) + 34 extra ones of our own | foes, things, rules, goals, rewards, links as published; floor plans as printed | 25-scenario campaign |
| Town events | 22 on the road (src/pubevents.js) | published effects, own story | the same |
| Map tiles | per scenario ASCII hex maps | rooms, doors, obstacles, traps, brine, rubble, coins, chests, exits | hex map tiles and overlays |
| Goals used | kill all, boss, loot N chests, escape, reach, survive N rounds, destroy N objectives | same kinds of goals |
| Level table | L0-7 | trap 2+L, coin 2,2,3,3,4,4,5,6, bonus XP 4+2L | identical formulas |
| XP thresholds | 8 | 45, 95, 150, 210, 275, 345, 420, 500 | identical |

## Art and code sources
- Hero and monster sprites, doors, traps, chests, pillars: Kenney "Tiny Dungeon" (CC0), recoloured in code for some monsters.
- Stone floor, brine, coins, walls, torchlight: our own code art.
- Hit, slash, heal and shield effects: Sprite Fusion pixel VFX (MIT), one-shot only.
- Font: Silkscreen (OFL) for numbers and headings; Alegreya Sans (OFL, shared shelf font) for text.

## Presentation files (table worker)
- `src/ui7.js` card-art glyph data (game-icons.net, Lorc, CC BY 3.0); `src/ui8.js` portrait cards, hand carousel + plan slots + piles, board camera fit, token badges, long-press card detail.
- `src/ui9.js` Table window (scenario card, hero mats, modifier decks, element board, items) + monster stat card; `src/story.js` story text (one entry per scenario id, defaults for the rest); `src/ui10.js` story layer.
- Check: `node table-check.js` (room inside the board at 4 sizes, all 116 cards complete and inside their frame, windows open/close).
- fix1: `src/ui11.js` table layout (phone board sized to the room, hand fills the rest; PC board above one fitted card row, plan + Go docked right);
  `src/ui12.js` painted card art from `art/cards` (61 pictures copied from the shelf's Doorkick Dungeon card set, inlined as WD_CA);
  `src/ui13.js` parchment campaign map with pins from `art/map` (Doorkick Dungeon UI set, WD_MAP). Checks: `node fix1-check.js`, sheets: `node fix1-sheets.js`.
