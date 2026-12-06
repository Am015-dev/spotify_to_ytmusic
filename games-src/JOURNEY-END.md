# Journey end: one stage card in every game

Owner (5 Dec 2026): "Journey of Sunglaze and other games should show the stars and next game now; it's confusing to the gamer when a journey stage is over."

## What the player sees now
- **End of a stage**: one full-screen card (the board is hidden behind it). Banner with the game's art, Win or Lose title,
  the 3 stars, each with its reason ("Won", "Score 19+", "Win by 11+"); an unearned star is dim and says how to earn it. Stars pop in
  one by one, the reward counts up (coins, XP, gold), a strip shows where the stage sits on the journey (this stage ringed, the next one
  glowing, locks on locked ones, stars under done ones). ONE big primary button: **Next level / stage / chapter / scenario** (pulsing),
  which starts the next stage directly, plus small **Replay for more stars** and **Journey map**.
  Loss: **Try again** is primary, a "Try this" tip says what to change. Next locked: the card says what opens it
  (Sunglaze boss: "collect 70 stars in Courtyard (you have 27)"). Last stage: "the journey is complete".
- **Start of a stage**: a card with the goal, the notes that matter (rivals, head starts, what is new) and the 3 stars you can earn.
- **Journey map** (Sunglaze): the level to play next is ringed and pulsing; stars per level, 14px.

## Games
| Game | Where | Next button | Start card | Scenarios (?scn=) |
|---|---|---|---|---|
| Sunglaze | `azul/game/src/quest-ui.js` (`showRes`, `showStart`) | Next level / Face the boss | after Next level | sg-jend-win1, -win3, -lose, -locked, -last, sg-jstart, sg-jmap |
| Sands of Qamar | `ft/src/journeyui.js` (`jEndCard`, `jStartCard`) | Next stage / Next region | every stage (replaces "Story so far") | sq-jend-win1, -win3, -lose, -locked (won, goal missed), -last, sq-jstart |
| Onyx Atelier | shared story kit, `GXC.init({stageCard:true})` in `onyx-atelier/src/story.js` | Next chapter | every chapter (after the intro scene) | oa-jend-win1, -win3, -lose, -last, oa-jstart |
| Wickdeep | `wickdeep/src/ui3.js` (`stageEnd`), stars in `camp.js` | Next scenario | the briefing lists the 3 stars | wd-jend-win1, -win3, -lose, -last, wd-jbrief |

Wickdeep had no stars: now **Won / No hero exhausted / All secret goals**, best kept per scenario in the save (`CAMP.stars`).
A win still shows the story outro and choice first (the choice can pick the next path), then Continue opens the star card.
Gloamwar is not touched (another worker owns it).

Fixes found on the way: Onyx gave the "within N turns" star away (turn counter cleared before scoring); Onyx data-engine paths were not
valid JS; Wickdeep crashed on the scenario panel when a story brief was a list (monkey); Wickdeep round chip read G after the game.

## Proof
- Contact sheets (phone 402x874, PC 1366x768), looked at: `azul/proof/journey-end/`, `ft/proof/journey-end/`,
  `onyx-atelier/proof/journey-end/`, `wickdeep/proof/journey-end/` (cells x0.. are the journey scenarios above).
- Node: `node shell/test/stage-end-test.js` (next-stage resolution, star rows, strip window, Sunglaze star rules and boss gate),
  `node --test wickdeep/test/stars.test.js` (Wickdeep stars, best kept, next scenario).
- Scenarios: every journey scenario above passes at phone and PC (`SCN_SLUGS=<slug> node_modules/.bin/playwright test scripts/scenarios.spec.js --project=phone --project=pc -g "<prefix>-j"`).
- Monkey 600 taps, 0 errors, 0 stuck on all four.

## Add the card to another game
1. Inline `shell/gx-stage-end.js` and `shell/gx-stage-end.css` in the game's build (next to its journey/campaign script).
2. On stage end call
   `GXSE.result({won, noun:'Level', kicker, art, theme:{acc}, stars:GXSE.rows(defs, gotFlags), score, reward:[{n, label}], extra,
   progress:{label, i, nodes:[{label, stars, state:'cur'|'next'|'done'|'open'|'lock'}]}, next:GXSE.next(ids, i, isOpen, whyLocked),
   hint, onNext, onReplay, onRetry, onMap})`.
   Star defs: `{text, want?, how}` (text = earned label, want = start-card label, how = how to earn it).
3. On stage start call `GXSE.start({kicker, title, goal, notes, stars, progress, onPlay, onBack})`; hold the AI while it is open.
4. Games on the shared story kit only need `GXC.init({..., stageCard:true, cardTheme:{acc, bg, go}})`.
5. Register `?scn=` scenarios for win-1, win-3, lose, locked-next and last (play a real stage, set the end state, let the game's own
   end code record it), make the phone and PC sheets, look at them.

## Deployed (5 Dec 2026, 15:24 UTC)
Live on all four: Sands of Qamar earlier; Sunglaze, Onyx Atelier, Wickdeep in one build-all deploy after the gate fixes (live md5 == repo).
Gate fixes: Sunglaze Lessons pill kept off the floor row (phone); Onyx campaign monograms 14/17 px, PC score bubble not cut; Wickdeep hand
no longer jumps after a pick (ringed card scrolled into view once per hero and round), phone hand = three whole cards with snap, basic
Attack/Move row above the hero bar, initiative chips hit-testable, plan slots say "no card yet"; stale Wickdeep fixtures (story map, intro art,
outro choice on scenario 3) and the Onyx story test follow the current UI.
Still failing at PC only (not in the phone gate, failing live before too): Wickdeep `menu`: the PC hand scrolls under the plan panel and
the shared check only forgives vertically scrolled-out content; the shared settings drawer's sticky tab bar counts as covering buttons.
Both need a shell change (gx-scenario.js / gx-kit) deployed to all games in one build.
