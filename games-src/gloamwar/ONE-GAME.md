# Basileia: one game, the real rules, a physical turn (7 Dec 2026)

Owner (7 Dec): "Basileia game is now even more confusing: it has 2 versions and none is reflecting the game rules." The side game with
invented rules (3 dice, 14 provinces) is gone from the build; the shipped game is the audited real-rules engine (RULES-AUDIT 65/65,
104 regions, 8 nations, the real die faces, the Embassy/relic and the Watch, 96 cards, battles, sieges, victory conditions), played on
the tabletop screen (tab2) with a physical turn mat and dice you drag.

## 1. One game
- `src/pe-*.js`, `pe.css`, the PE tests/tools and the PE docs/reviews moved to `archive/phone-edition/` (not built, not shipped;
  README there). `build.py` and `body.html` no longer read them.
- Old saves of the side game (`gwpe1`, `gwpe_ed`) and the old-screen switch (`gw-t2`) are removed at boot; the real game's saves
  (`gw-save`, campaign profile) are untouched. `?t2=0` stays a developer-only view of the old screen (never linked).
- One Start: the title shows Start (chapters) and Continue; the Quick game row is hidden; a first Start no longer opens the old
  lesson screen; Menu > Tutorial is now Menu > Chapters, and every old tutorial/lesson entry opens chapter 1 on the table. Restart
  restarts the running chapter.
- `tools/onegame-test.js` (0): no "Phone Edition"/"Classic"/save-key string in the built page (0 found); Start opens the chapters;
  the old tutorial entry lands in chapter 1 on the table (`camp c01`).

## 2. The real turn on a physical mat
`#t2mat` = a printed player aid with the six phases of rules-notes.md 'Turn', one icon + word each, and a gold disc that slides to
the current one (red/blue disc when the rival acts, seat token shows whose turn):

| Mat | Engine | What you do / see |
|---|---|---|
| Recover | turn start (`startTurn`; table beat `SIMPLE.pending='check'`, second half) | dice fly back into the tray, the new cards fly from the deck into the hand |
| Embassy | `G.phase='company'` | the relic figure: walk on in secret / rest in a city (glowing), or step onto the Furnace Road (road plaque) |
| Watch (hunt) | `G.phase='hunt'` | as the Night Court: drag dark dice into the Watch box hanging under the road plaque (tap = one die; tap the box = one back), then the cup; as the Empire: the rival's dice drop in and the box flashes |
| Roll | `SIMPLE.pending='roll'` | tap the cup: all remaining dice tumble together |
| Actions | `G.phase='act'` (battles, Watch rolls, card effects) | drag ONE die onto a glowing target (army, region, relic, deck, card, dish); while held over it a ghost of the result shows (figures where troops will stand, an arrow for a march, crossed swords for an attack, the relic pawn one step on) and the line says "Drop: ..."; drop commits; then the rival: a dark die flies from its seat to where it acts, one move at a time |
| Victory | end of turn (first 0.7 s of the turn beat) or `G.win` | the goal plaque's marker slides/flashes; nothing else |

- The mat's line = the rule of the phase in plain words plus what to do now ("Embassy: tap the relic to start this turn",
  "Watch: drag dice into the Watch box, then the cup", "Actions: pick up the Envoy die to walk the relic"), 1-12 words; results stand
  alone for 3 s ("Night Court took Chionia"). Tapping the line or a mat step opens the rulebook page of that phase.
- Taps still work everywhere (tap a die, tap a glow). The ghost hand on chapters 1-3 now carries the die to its target (a drag demo).
- `tools/onegame-test.js` (1-3): mat step + disc colour match the engine phase at every render over full turns, as the Empire
  (165 renders, steps 0-5 seen, 0 mismatches) and as the Night Court (151 renders, 0 mismatches; its Roll is automatic after its own
  Watch choice); caption 1-12 words always; a gold ring on every region change (23 + 19, 0 missed).

## 3. The real rules through smaller tables
Same engine for all 60 chapters. Chapters 1-5 veil the map outside the chapter's corner and put only the dice uses that chapter
teaches on the table; each component chapter adds one real component (campaign.json `feat`): c1 dice + the relic, c2 armies, c4 the
cards deck (it now really appears in c4: the old screen held it back to c6), c5 politics, c6 muster, c8 heroes, c9 sieges, c11 the
full Watch, c12 Lamps, c20 strategoi (minions), c28 the Furnace Road. Chapters between them practise what is already on the table.
Dice with no use on a small table go back in the box by themselves (fixed: a Legion die in the calm chapter 1 used to leave the
player with nothing lit). Chapter goals stay on the printed scenario card. 40 h target: HOURS.md (unchanged estimate).

## 4. A rulebook that matches the game
Menu > Rules, the title's ?, the Rules icon and the mat line open `src/book.js`: 11 illustrated pages in our own words mirroring
rules-notes.md (the table, a turn in six phases, action dice, the Embassy and the relic, the Watch and Corruption, armies and
marching, battles and combat cards, cities/walls/sieges, nations and politics, cards/events/lamps, winning), each with a small picture
of the table; the turn page has "Show me the next move". `tools/book-test.js`: **65/65** RULES-AUDIT rows map to a page and to the
first chapter that puts them on the table; 11/11 pages used (table: `node tools/book-test.js --table`).

## 5-6. Phone tabletop and "what happened"
TABLETOP-SPEC unchanged: 4 icons (Menu, Rules, Table view, Undo; long-press Undo = replay), the table is the interface, no
overlays/toasts, board >= 65%, numbers only on plaques/inspect cards. Rings on changed regions 2 s, result line 3 s, battle dice on
the board, rival one move at a time.

## Acceptance
| Gate | Result |
|---|---|
| Engine unchanged except presentation (no engine.js/combat.js/effects.js/ai.js edits) | rules-test 110/110, cards-test 96/96 + 96/96, camp-test OK 60 chapters, gauntlet 20 games 0 errors (Empire 8 / Court 12 = 40%), names-test OK |
| No side-game string in the build | 0 (onegame-test) |
| Mat phase = engine phase, both sides, full turns | PASS (0 mismatches) |
| Taps per step (blind tester, per turn/phase/die) | c01 max 3, c02 max 4, c05 max 4 (<= 6) |
| Non-table UI <= 4 icons + mat + tracks, 10 states x phone + PC (`tools/t2-audit.js`) | 20/20 PASS |
| Board >= 65%, <= 12 numbers, 10 states x 2 sizes (onegame-test 4-5) | PASS |
| Blind tester (taps the lit thing) | c01 won turn 3, c02 won turn 8, c05 won turn 6; 0 stuck, 0 budget/overlay breaches, 0 errors |
| Scenarios (build-all --quick, 23 incl. new gw-book, rewritten gw-gloam / gw-rules) | 23/23 PASS |
| Monkey 1000 taps x 3 seeds | see below |
| Contact sheets | see below |
| Casual reviews 8-10 | see below |
