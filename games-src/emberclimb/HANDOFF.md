# Emberclimb handoff (W332, branch shelf/W332-emberclimb)

## 23 Dec 2026, evening: engine split, both extras in (read this first)
- **Engine:** `engine.js` (14 KB) holds helpers, moves and exports; the subjects are `engine-text / setup / combat / ops / round / play / rooms / modes / screen / extras.js`, put in by build.py at their `/*PART:..*/` marks. The split itself changed no line of the joined code.
- **Extras:** rules and sources `EXPANSION-RULES.md`; data `src/extras.js`; rules `src/engine-extras.js`; screens `src/ui-extras.js`, `src/extras.css`. `G.xt` = the boxes of this climb (absent = base box), `G.giver` = the Giver's climb. Every card function, face, boss and token rule is ours: when the real ones are published, change `src/extras.js`.
- **Switches:** `ec-extras1` in the browser store, on for everybody the first time. First game, lessons and story never pass extras.
- **Tests:** `extras-test.js` (one check per rule row, 130 games, 40 with random touches; X1 compares with fingerprints of the old engine in `extras-golden.json`: a wanted change of a base rule needs new ones, `--print core.js`).
- **Pictures:** 158 prompts in `next-wave/flow-2d/emberclimb/prompts-exp-*`; `media/exp-<box>-<name>.webp` is shown as soon as it is there, until then borrowed pictures.

## 23 Dec 2026: base box complete, monk repaired, eye paths (read this first)
- **Base box:** `coverage.json` 183 rows in, 6 ours, 1 not public, 0 part. Sources, every fault found and what is ours: `rules-notes.md`. The two later boxes (x1, x2) are only counted, nothing of them is built or offered.
- **Engine:** what a card sets off waits until the card is done (`cardFrame`, `after`); a copy is a card of its own with its own target; end of turn = `endAll` (orbs and powers, Poison, then Wrath and Burn). `engine.js` is cut: `engine-modes.js` and `engine-screen.js` are put in by build.py at their `/*PART:..*/` marks. `engine.js` may not pass 120 KB (guard.py): new code goes into a part file.
- **Computer player:** drafts by `src/taste.js` (made by `tools/taste.js`: run it again after changing cards) and values a stance by the hits still to come.
- **Eye paths:** slips for foe, hero and orb stand above the hand at the side of the lifted card; Shivs and Miracles beside the line; End turn beside the last card; relics and potions above the draw pile; one line with a verb on every screen.
- **Measuring:** `LAW=1 node tools/act-taps.js` (a planning player, whole acts by touch; distance from the nearest edge of the line) and the shared `scripts/measure-laws.js emberclimb` (random touches; from the middle of the line; stricter). Entry in `scripts/laws-map.json`.
- **Open:** a phone on its side (crowded, `phone-check.js` red there), four heroes on the phone (shop scrolls, small figures), order of effects at the same moment is fixed, real rules are hard for the computer player (0 to 1 % whole climbs).

## 22 Dec 2026, evening: one look, coached first game (read this first)
- The tavern table is the only look. `src/tavern.js` + `src/tavern.css` are the screens, `src/ui.js` the flow, `src/ui-screens.js` setup / shop / event / result. No `?look=`, no cards.css, head.html holds no styles.
- "First game" on the title = a real climb (warrior, Easy, `G.coach`); the lines are in `src/story.js` (coach.rules), when and where in `src/tutor.js` (tick, AT). At most two a turn, 12 words, beside the thing, a touch goes through them. The old forced walkthrough is deleted; the lessons are in the menu.
- `E.previewEnd()` = what ending the turn now really costs (Block, orbs, Weak, Wrath, Burns counted on a copy); `E.moves(e)` = the printed list of a foe's moves.
- The story still has the old map screen: next worker.

### Gates, judged by the worker, 22 Dec (pictures: proof/tavern/sheet2.jpg)
- **B, worth playing: partly.** The aim stands on the first card choice and the map; every foe shows its next move and what I really lose. Played act 2 by hand three times: lost twice at the boss (22 and 19 HP left on it), won once. Beginner bot, one hero, Easy: act 1 73 to 93 %, whole climb 3 to 35 %; real rules: act 1 10 to 54 %, whole climb 0 %. Monk and automaton + monk stay under the Easy target. Not measured: random play, always following the hint. Fun: the owner judges.
- **C, a place: yes.** Fight, elite, rest, shop, event, chest, boss, reward and result looked at at 2048x1146 and 402x724: all on the wooden table, carved figures, no black windows. Weak: four heroes against four foes on the phone (small figures, names cut); some events and cards borrow a picture.
- **D, learned by playing: yes, one weak spot.** First game = a real climb with lines beside the thing (longest coach line 11 words, token slips up to 16). Eye path on the laptop: line to card 518 px, card to foe up to 868 px from the far left card, 1100 to 1200 px with two heroes: one far jump a move (the gate allows three), but over the 700 px wish. Phone: at most 575 px.
- **E, works: yes for act 1.** By taps, see REVIEWS/publish/emberclimb.md. The story was not judged (next worker).
- **F, three rounds with the rule book: open.** That is the coordinator's. The rule comparison used a public copy of the book, the official PDF could not be read.


## 22 Dec 2026: the full table edition (read this, everything below is older and partly outdated)
- Table numbers, 381 cards, 78 relics, 29 potions, 20 blessings, 41 events on 51 cards, 64 foes, 3 bosses per act, 1 to 4 heroes, keys and finale, ascension 0 to 13, unlock sheet. What is published and what is ours: `rules-notes.md`.
- Data: `src/cards.js`, `items.js`, `events.js`, `foes.js` (each entry has `pub`), tables in `data.js`. Card texts are written by the engine from the ops (`E.lines`), never by hand.
- Screens: `src/ui.js` + `src/ui-screens.js` (setup, options sheet, shop, events, result; put into the same closure by build.py).
- Tests: `rules-test.js`, `force-test.js`, `sim.js [games] [asc] [miss]`, `bot.js [games] [samples] [asc]` (EASY=1), `smoke.js`, `tools/lessons-test.js`.
- Pictures: 350 new slots with prompts (wave 4, `assets.json`, list in `ASSETS.md`); until then the game borrows older pictures, turned and tinted.
- Open: story chapters 4 to 10 (hidden) are not balanced for a starter deck in a later act.

Deck-building tower climb. Slug `emberclimb`, source `games-src/emberclimb/`. Not deployed.

## What plays
- 4 heroes (Ember Warrior: Strength, Venom Rogue: Poison + Shivs, Orb Automaton: Lightning/Frost/Dark orbs, Stance Monk: Wrath/Calm), solo or 2-hero hot-seat (shared map, gold, relics, potions; each hero has own deck, HP and turn; enemy HP x2 with two heroes).
- Act 1 only: branching map (9 floors + boss, floor 5 treasure, floor 9 rest), monster / elite / rest / shop / event / treasure / boss rooms. 3 Act-1 bosses (one per run).
- Turn: draw 5, 3 energy, attacks / skills / powers, X-cost cards, exhaust, unplayable status and curse cards, block, Strength / Vulnerable / Weak / Frail / Poison, d6 dice on cards, relics, events and the Fortune Die potion (1-2 low, 3-4 middle, 5-6 high).
- Enemies show intents (attack with real damage after modifiers and target hero, block, buff, debuff, sleep). Their AI = the intent patterns in `src/data.js` (cycle or random, ritual, wake-up, "skill played" rage).
- Rewards: gold, pick 1 of 3 cards (or skip), potions, elite relic, boss relic choice of 3. Rest: heal 30% or upgrade. Shop: 6 cards, 2 relics, 2 potions, card removal.
- Bot (`src/ai.js`): used by the tests only (no teammate AI needed).

## Files
- `src/data.js` all content (cards 109, enemies 14, relics 19, potions 9, events 6). `src/engine.js` rules (JSON-safe `G`, `validMoves`, `performMove`, `step`, `settle`, `checkInvariants`). `src/ui.js` DOM UI. `src/scn.js` scenarios for the shell test runner. `build.py` -> `emberclimb.html` (gitignored).
- Tests: `node rules-test.js [games]` (targeted rule checks + bot games), `sweep.js` (the build-all gate), `NODE_PATH=/opt/node-tools/node_modules node smoke.js` (real taps phone 390x763 + PC 1440x860).

## Assets
Every picture is a slot (`A(stem)` in `src/ui.js`): `games/emberclimb/media/<stem>.webp` is drawn when present, else a code placeholder. `assets.json` (220 items: wave 1 = 54, wave 2 = 153, wave 3 = 13) is generated by `node tools/gen-assets.js` (also writes `ASSETS.md` and `games-src/next-wave/flow-2d/emberclimb/prompts-wave{1,2,3}[-tall|-wide|-square].json`). Re-run it after adding any card/enemy/relic. `asset-registry.py` only supports nightrun, so it was not run.
Loader proven with 3 dummy files (hero portrait, card art, background) and the dummies removed.

## Missing / next steps (decided, not asked)
- Act 2 and 3 not built (brief: stretch only). No online play, no audio, no guided tutorial (rules drawer only), no campaign.json / GXC (needs an owner call on chapters).
- Balance not tuned (bot win rate: Warrior ~40%, Rogue ~60%, Automaton ~55%, Monk ~16%, pairs ~85-90%; the Monk looks weak mostly because the bot walks into Wrath damage).
- Placeholder cards show tiny text on phone (readable after a tap-lift); real art + a bigger lifted card is the next UI polish.
- Frame / gem overlays assume the card art window at y 14%-53%.
- Wire card-back, orb/stance/fx art are already slots; nothing else needs code when files arrive.

## Test results (7 Nov 2026)
- `rules-test.js 300`: targeted checks PASS, 300 bot games, 0 stuck, 0 invariant errors, 0 crashes.
- `smoke.js`: real taps from the title, 3 turns, forced result screen: PASS at 390x763 touch and 1440x860 mouse, no console errors.
- `build-all.py --quick emberclimb`: guard ok, build ok, 10 of 12 Playwright tests pass (9 scenarios + menu + ui-audit). The 2 failing are `visual.spec.js` title/board: "A snapshot doesn't exist" (baselines are recorded only by `--approve-visual` after the owner approves the screens, so not run). The orchestrator decides.
- Container note: `games-src/node_modules` had no matching browser build; I ran `npm install --no-save @playwright/test@1.63.0 playwright@1.63.0` in games-src (not committed, package.json untouched) so build-all's Playwright matches /opt/pw-browsers.
- `phone-check` is skipped by --quick (plays the game); not run.

## W420 (8 Nov 2026, branch shelf/W420-ember): all rules + campaign, owner art, juice, score visibility
- Rules: act 2/3/4 encounter decks, one guardian per act, optional final act (Ember Tyrant), Frail foes, boss Last Stand (2 heroes), negative-block fix. List: RULES-COVERAGE.md; tests R24-R27 + 12 full 4-act bot climbs in rules-test.js.
- Story: 10 chapters, every guardian once, chapters 3-10 start in their act (opt.startAct); hpPct tuned by bot (camp-cfg.js). Quick game: 1 act / 3 acts / 3 acts + finale.
- Owner art: `python3 owner-art/install.py` (after free-art/install.py) copies doorkick-dungeon title, tables, card back, 5 portraits, 6 boss videos and video stills (empty rooms = backgrounds, monsters = boss/elite portraits) into games/emberclimb/media. build.py injects window.MEDIA_VIDEO. assets.json items carry `owner`. Re-running tools/gen-assets.js drops the extra items (re-add from owner-art/map.json).
- Juice + addendum 5 (ui.js W420 parts, head.html W420 blocks, sound.js): hit-stop + shake, flying numbers, draw/play animations, pulsing intents, boss intro video (UI.bossIntro, ?scn=bossintro), victory fanfare, rarity glow, damage preview per foe (E.previewPlay), Incoming chip, reason pops, reward/path value hints, one-line fight rating.
- Not done: KayKit renders and game-icons badges (no local packs; normal foes stay pixel art next to illustrated bosses), owner UI plates (ui-panel/buttons) not wired, 1-4 players, tutor-test.js still expects 7 guide steps (fails the same on the previous commit), visual baselines need owner approval.
- W420 urgent (8 Nov 02:00): enemy tap restored (`tools/tap-enemy.js`, touch + mouse, wins a fight). ALL pictures are now owner Doorkick art: `owner-art/install.py` maps every slot (heroes, foes, cards, relics, potions, events, rooms, backgrounds) to doorkick-dungeon media/cards and removes anything else; contact sheet `playable-shots/v4-contact-sheet.webp`.

## R21 fixes (12 Nov 2026)
- Difficulty: foes now use the same tabletop conversion as heroes (data.js KE = [8, 5, 8, 5]: HP /8, damage and Block /5, x SCALE 8).
  Before, foes were converted at /3.5 (harsher than the hero cards). First fight draws from a gentle 1st-encounter pool (ENC.first), like the
  tabletop's separate 1st Encounter deck. Bench: `node bench-newcomer.js 300 w` (no AI moves, reads intents, blocks when hit, attacks the weakest).
  Before: floor 1 survived 99%, boss reached 37%, boss beaten 11%. After: 100% / 84% / 47% (Rogue 61%).
- Touch proof: `VW=375 VH=667 RUNS=3 node tools/newcomer-taps.js` (Quick, real taps), `TUT=1 ...` (coached climb).
- Fidelity: Strength / Poison chips show the x8 value; Quick game is Act 1 only (setup no longer offers 3 acts; acts 2-3 used shelf-made foes),
  boss drawn at random from the 3 act-1 bosses; rules drawer says so. Campfire no longer names the tabletop. Story chapters in later acts keep
  shelf-made foes (said in the rules drawer).
- Coach "Fully blocked" only after a real attack was fully blocked (stale hp0 cleared).
- Elite reward at 375x667: compact potion/relic rows, Skip + Continue in one sticky row: everything fits.
- Not confirmed online: the boss split timing (rulebook PDF host was down); kept as is.

## R24 fixes (12 Nov 2026, shelf/W485-emberclimb-bench)
- Foe row: dead/split corpses leave the stage; 4+ foes wrap to two rows (`w24many`, `w24six`). `?scn=ec-split` / `ec-split-two` (gate) prove
  3 and 6 slimes fully on screen and tappable at 390x844 and 375x667 (playable-shots/r24/).
- Act 1 foes = printed tabletop cards x8 (`tab:1` in data.js, table in rules-notes.md "Act 1 foes"): first-encounter sides, Hunker,
  2-row die, elite Skill tax, one-time idle step, wyrm guard switch + Thorn Hide, death spores, elite/boss HP per hero, sentries per hero.
  Tests: rules-test R10/R20/R29, logic rules 30/35 updated.
- Setup says "Act 1 only"; rules card too. Short landscape gets its own stage layout (`w24ls`) and a compact setup screen.
  Intent/relic popup is modal (scrim + close button, tap passes through). Shorter intent lines (<= 8 words).
- Gate `build-all.py --full emberclimb`: PASS (phone-check 6/6, scenarios incl. the 2 new ones). Needs
  `npm install --no-save @playwright/test@1.63.0 playwright@1.63.0` in games-src in a fresh container.
- OPEN: difficulty. With the tabletop cards a newcomer by touch won 0/3 (floors 7, 3, 3); bench-newcomer 200 runs: beat boss 1%.
  Normal fights cost a newcomer 22-41 HP of 80. Elites never kill a passive full-HP hero in under 3 turns (min 3, wardens).
  Next: decide a faithful lever (the tabletop's own easier setup / starting bonus, potions, or rest frequency) or accept the hard curve.

## R25 Gentle difficulty (12 Nov 2026, shelf/W485-emberclimb-bench)
- Research: the rulebook has no easier mode or first-game setup. It only recommends the Warrior/Rogue as easier heroes; the solo
  die relic's exact text was not confirmed (rulebook PDF host down), so it is not built. So: setup screen difficulty choice.
- Gentle (first climb), default until the first full win (`ec-won1`) or a pick (`ec-diff`): x6 max HP, start with 3 Healing Draughts,
  Rest heals 8 x SCALE (64) instead of 3 (24). Only player numbers (D.GENTLE in data.js, G.gentle in engine.js); foes untouched.
  Rules drawer card "Gentle or Tabletop" says it is an easier mode, NOT the rulebook; result screen says "Played on Gentle".
- Why x6: the boss is the wall. Tabletop Gate Wyrm gains 40 Block every turn (5 x 8) and only shifts after 48 HP damage, so a starter
  deck (about 24 damage a turn) almost never hurts it: beaten 10-12% even with x5-x6 HP. HP x1.5/x2/x3/x4/x6: beat boss 3/7/16/22/39%.
  OPEN for the orchestrator: check the printed Gate Wyrm card (rules-notes "one source"); if its Block is lower, Gentle can drop to ~x2.
- Bench (300 runs, `GENTLE=1 node bench-newcomer.js 300 w`, DIED=1 adds a per-boss table): Gentle w 39% / s 66%; Tabletop w 0% / s 7%.
- Also: top-bar potion and relic buttons 44 px (were 36); win-screen relics open the same explain popup as the top bar (+ title).
  Short landscape hides the hero mech line and tap hint on setup so Start climb fits (`node tools/probe-setup.js` PASS at 4 sizes).
- Touch proof (Gentle default, Warrior, 390x844, `RUNS=3 node tools/newcomer-taps.js`): LOST at boss / WON / LOST at boss, all reached floor 10, 0 page errors.
  An earlier run (before the script fix) also WON; its other run hit a script-only softlock (event card picker inside #app), now fixed.
