# Basileia theme check (6 Dec 2026)

Owner: "Gloamwar should have a Byzantine theme also; the name maybe we change to a Byzantine name."
Done: the game is **Basileia, The war for the purple throne**. Slug, save keys and URLs stay `gloamwar` (README note).
Rules, engine, counts, dice, card effects and the region graph did not change (rules-test, cards-test, RULES-AUDIT unchanged).

## Before / after
| | Before | After |
|---|---|---|
| Sheets | `proof/basileia0/gloamwar-{phone,pc}-sheet.jpg` | `proof/basileia1/gloamwar-{phone,pc}-sheet.jpg` (0 flags, 0 tiny, 0 low contrast, 0 clipped) |
| Title | Gloamwar, parchment woodcut | BASILEIA gold-on-purple logo, eagle-in-laurel crest, domed city at dusk |
| Sides | Dawn vs the Gloam | Empire (lapis/purple) vs Night Court (deep red/black) |
| Quest | Company carries the Lantern and Hollow Crown to the Kiln | Embassy carries the Imperial Relic up the Furnace Road to the Great Furnace |
| Tracks | Danger, Kiln Road, the Hunt | Corruption, Furnace Road, the Watch |
| Dice | Hero, March, Rally, Troops, Card, Any, Hunt | Envoy, March, Levy, Legion, Decree, Any, Watch (ivory dice, Greek-cross pips) |
| Units | Footmen, Knights, Captain, Shade Riders | Skutatoi, Cataphracts, Strategos, Lamp Wraiths |
| Look | parchment, wood table | purple mosaic floor, gold-leaf buttons, Greek-key band, ivory arched panels with gold halo, porphyry banners, Cinzel display face (shell font, no new requests) |

## Old -> new coverage
- Names table `src/names.js` (one source): 8 nations, 104 regions, units, dice, tracks, 15 cast names; 214 old -> new pairs, shown in NAMES.md.
- `tools/rename.py` applied the pairs to every player-facing string literal in src, tests, campaign.json, story_data.py and the art docs (ids, classes and attributes untouched).
- Story (`tools/story_data.py` -> campaign.json, STORY-BIBLE.md): all 60 chapters, 12 choices, opening, act breaks, journal, echoes and ending rewritten to the stolen-secret-fire story; motif Lukas's forty candles; story-lint OK.
- Cards: 68 of 96 events retitled, all flavour rewritten; 8 tile names; effects unchanged.
- Help, tutorial, lessons, rules sheet, coach and pacing text rethemed. ASSET-SLOTS.md and ART-MAP.md describe Byzantine art (icon saints, mosaics, domes, cataphracts, dromons); slot file names unchanged.
- Shelf entry (games/index.html) name Basileia, new blurb and ribbon; page title Basileia.

## Tests (`node tools/names-test.js`)
No old name in any string literal of src/*.js|html, campaign.json or story_data.py, nor in html text; first two letters of the 8 nations differ; nations + regions at edit distance >= 3; cast names at edit distance >= 3 from each other and from every place; title and shelf entry say Basileia.

## Regression results
RULES-AUDIT 65/65 rows PASS/FIXED; rules-test 110/110; cards-test 96/96 + 96/96; camp-test 60; chapters-test 60; lessons-test PASS;
gauntlet 20 games: Empire 7, Night Court 11, 2 timeouts, Empire wins 35% (inside 35-85), 0 errors; monkey 3 seeds x 1000 taps: 0 errors, 0 stuck.
Scenarios, pace/dice real-speed and blind tests: see the push report.

## Known leftovers
- Top-bar track chip letters (D/G/T) come from shared code; the T badge now sits next to "Corruption".
- Painted terrain stays green/teal (a warm filter costs too much on phones); token bases change colour only, no emblem banners yet.
- "Ashwife" is kept as an in-world word for Nyssa's calling in story lines.
