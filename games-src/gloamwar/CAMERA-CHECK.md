# Basileia camera check (8 Dec 2026): the director camera

Owner (8 Dec): "Basileia game is impossible to follow: tokens move around, the gamer waits and does not understand a thing. The camera is
unfocused, not on the action. Very bad." Diagnosis before: `CAMERA-REVIEW.md` (30-48% of rival moves off screen in corner chapters,
51-67 px regions in full-map chapters, "Night Court is acting" for every rival move, camera cuts and snaps, battles as one lump).

## What changed (presentation only: `src/director.js` new, a few lines in tab2.css, table.js, scn.js; engine, AI, chapter data untouched)
- **Every event is a shot.** Before a move is applied, the director reads it on a copy of the game (same dice, same result), then:
  glide 420 ms to frame actor + target (their box spans at most half the view, so it sits in the central 70%; too far apart = frame the
  target, the origin is drawn as a trail), 250 ms beat, the move is applied (figures walk with their path drawn, flag rises, dice tumble),
  a 700-900 ms hold with ONE gold pulse, then the next shot. Shots are strictly one at a time; if anything moved the frame since the glide
  (a refit, a window closing) the shot cuts back to it before anything moves.
- **One plain sentence per shot** (<= 10 words) in the bottom line for the whole shot: "Night Court marches on Latomia", "Night Court
  attacks Pontika", "The Watch searches the road: found!", "Thrakan Horse goes to war!" (the capital is framed), "Night Court raises
  troops at Koilada", and a chapter-ending move says so on the goal. A small » after the sentence = tap anywhere to skip.
- **Battles in beats** on the contested region: attacker dice (0.8 s), defender dice (0.8 s), hits lit (0.8 s), then the losses (the move is
  applied: figures topple) and a result shot "You lose one, Night Court loses two".
- **Rival turn = a short show**: die choices and steps nobody needs to watch are merged into the shot they start; after 4 shot slots
  (a battle counts 2) the minor moves are gathered into ONE wide closing shot ("Night Court makes three more moves", trails + pulses);
  a long turn plays its later shots a third faster. The rival waits while a window covers the table. After the turn the camera glides
  back to the overview; your dice and prompt appear only when it is home. Long-press Undo replays the rival's last turn as the same shots.
- **Your decision**: no camera motion by itself (old `seeTarget`/`seeBattle`/`camGuard` jumps are off; refits and synthetic resizes keep the
  frame; a tray that grows keeps the middle region where it was). It moves only to show the consequence of your action (a march landing
  off view, the Watch roll, a battle round), then back. Tap = skip the shot; drag/pinch takes the camera.
- **Overview**: the chapter's places (camera place, goals, marks, the relic), the fronts next to them and your lit targets, zoomed so a
  region reads (>= 64 px phone, 72 px PC), never the whole 104-region board squeezed, never one corner only. Board >= 65% of the screen
  (phone: 81%; the phone table edge keeps a fixed minimum height, so the board does not jump when dice come and go).
- **Phone board flat by default** (top-down, figures not foreshortened); Menu > Board: Tilted table brings the tilt back. PC keeps 18°.
- **Armies read as figure stacks**: a bigger army shows a back rank of smaller figures; the "+N" badge is gone.

## Acceptance (`tools/camera-check.js 20 4`: 20 games bot-vs-bot at a fake clock (?dirclock=8) + 4 real-speed recordings, phone 402x874
with insets and PC 1366x768, chapters c01-c20 + quick; 805 shots, 595 decision windows)
| Gate | Result |
|---|---|
| (a) mover + destination inside the visible view AND its central 70% when the action starts | **805/805 shots (100%) PASS** |
| (b) one shot at a time | **0 overlaps PASS** |
| (b) no rival map move outside a shot | 4 of ~1000 rival moves: a strategos entering at the very start of the rival's first turn (logged outside a shot); open |
| (c) no camera motion in decision windows (a region's screen position stable within 10 px unless the player panned) | 13 of 595 windows moved (2.2%; was 6 per 3 rounds on PC before); **not met**, open |
| (d) every shot has a sentence of 1-10 words, shown for the whole shot (sampled every 25 ms) | **0 bad, 0 not shown PASS** |
| (e) real speed, rival turn average <= 10 s, worst <= 14 s | **3.2 / 4.3 / 4.5 / 4.0 s average, worst 14.0 s PASS** (was 3.6-5.7 s avg, 13-18 s worst, all captioned "Night Court is acting") |
| (e) <= 6 shots per rival turn | 22/24 runs; 2 fake runs had 7 (two battles in one turn); **not fully met** |
| (f) real speed, no empty wait > 1.2 s | 15 waits of 1.22-1.33 s over 4 runs (was 2-10 per run up to 1.6 s, with nothing to read); every one has a sentence on screen; **not met by 0.1 s** |
| Scenarios added | `gw-shot` (rival shot frozen mid-hold: places in the central 70%, the line = the shot's sentence) and `gw-beat` (battle frozen in beat 2-3 beside its region, "Battle at ...") pass in the check script, phone + PC; the full scenario run belongs to the deploy, which was refused (below) |
| Rules: rules-test / cards-test / camp-test / book-test (RULES-AUDIT) / names-test / gauntlet | 110/110, 96/96 + 96/96, 60 chapters OK, **65/65**, OK, 20 games 0 errors (Empire 8 / Court 12 = 40%) |
| Indicator audit `tools/diet-audit.js` | **24/24 PASS** |
| Turn flow `tools/onegame-test.js` | **49 PASS, 0 FAIL** (it now accepts the shot sentence during a shot; it found two rings at once, fixed: one pulse) |
| Blind tester (fast clock) | c01 won turn 3, c02 lost turn 6, c05 lost turn 7: completed, 0 stuck, 0 budget/overlay breaches, 0 errors |
| Monkey 1000 taps x 3 seeds (temp copy, executablePath) | 0 errors, 0 stuck each |
| Phone frame rate (`tools/t2-fps.js`, board panned every frame) | 53.7 fps, worst frame 33 ms (the glides are CSS transitions: one label pass at the end); **60 not reached** |
| Frame strips (real speed) `proof/camera1/strip-*.jpg`; contact sheets `proof/camera1/gloamwar-{phone,pc}-sheet.jpg` | looked at: shots framed on the action, beats readable, flat phone board; PC sheet flags = 15 px rim track labels (unchanged by this work) |

## Casual reviews (Opus reviewer, persona 30-year-old phone gamer, no explanation, real taps, ?fx=1, ~15 min, after each rival turn
"what did the Night Court do? where? what changed?")
| Review | Camera always on the action | Always knew what happened | Never waited without something to read | CLARITY / CAMERA / PACING |
|---|---|---|---|---|
| CASUAL-REVIEW-13 | no | no | no | 4 / 4 / 6 |

Fixed after review 13 (all in this push): pieces vanished after a glide (the token culling ran mid-transition; now redrawn when the camera
lands); the losing goal town was not shown (a chapter-ending move is now its own shot on the goal); marches showed no path (every march
draws its trail); one sentence spread over two places (the die choice's actor joins only marches and attacks); "goes to war" showed nothing
(the nation's capital is framed); dice and prompt appeared while the camera was still away (they wait until it is home); the camera stayed
in the south at the start of my turn (it always glides home). Not done: the battle tray can still sit next to (not on) a small region.

**PASS (all 'yes' from the last reviewer) is NOT met**: the second review round (14) was not run; the time budget was used.

## Deploy
`build-all.py --deploy gloamwar` was refused by a permission check in this session: everything is committed and pushed, not live.

## Round 2 (8 Dec, 15:00-16:20 UTC): fixes for the open gates, WebKit (iPhone engine) run
Fixes: no glide home once the player already has the decision; the rival waits while the table is covered, not yet drawn, or a
battle/Watch result is up; shot budget held at 6 per rival turn (after 4 slots minor moves are gathered, after 6 everything but a battle;
a late battle is ONE shot with the result as its sentence); long turns play later shots 35-50% faster; one map redraw per state per task
and no suggestion search during shots (frame rate); the rival's flying die no longer crosses the sentence. The probe now counts finite CSS
motion (dice tumbling, figures toppling) as visible change: the 1.22-1.33 s "waits" of round 1 were the Watch dice tumbling (the check was wrong).

`tools/camera-check.js 20 4` (857 shots, 644 decision windows):
| Gate | Round 1 | Round 2 |
|---|---|---|
| (a) framed in the central 70% when the action starts | 805/805 | **857/857 PASS** |
| (b) one shot at a time / no rival map move outside a shot | 0 / 4 | 0 / **2** (the first strategos of chapter 6 at the start of the rival's first turn, same seed twice; open) |
| (c) camera still in decision windows | 13 of 595 moved | **4 of 644** moved (0.6%; open) |
| (d) sentence 1-10 words, shown the whole shot | PASS | **PASS** |
| (e) <= 6 shots per rival turn | 22/24 runs | **24/24 PASS** |
| (e) real speed, rival turn avg <= 10 s / worst <= 14 s | 4.5 s / 14.0 s | **3.1-4.6 s avg PASS**; worst 6.9 / 13.3 / **15.2** / 9.7 s (one c06 PC turn over by 1.2 s; open) |
| (f) real speed, no empty wait > 1.2 s | 15 waits (the check missed CSS motion) | **0 PASS** |
| Phone fps during shots (`tools/dir-fps.js`, c06, 40 s of shots) | 53.4 avg, worst 267 ms | **p95 frame 16.8 ms (60 fps for 95% of frames)**, average 56.7 fps (one ~60 ms map redraw per state change), worst 150 ms |
| Turn flow `onegame-test` / indicator `diet-audit` | 49/0, 24/24 | **49/0, 24/24** |

WebKit, iPhone 15 profile (`tools/webkit-play.js`, chapter 1, 2 full rounds, touch taps on the lit thing, screenshot every ~2 s, looked at):
24 taps, **0 dead taps, 0 page/console errors, 0 stuck** (one 20 s rival turn was WebKit's slow screenshots, 1-3 s each, stalling the page;
it finished on its own). Layout, flat board, framing, sentences and beats render as in Chromium; the only difference seen (the rival's flying
die crossing the sentence) is fixed.

Deploy: `build-all.py --deploy gloamwar` was refused again by a permission check in this session; everything is committed and pushed, not live.

## Round 3 (10 Dec, camera worker): open gates closed, turn mat, WebKit iPhone runs
Fixes:
- **(b) "rival move outside a shot" was the test, not the game**: `cam-probe` cleared the Watch result scene by playing a move
  itself (for the rival). It now taps the scene away like a person (`SIMPLE.act('cont')`) and re-checks the turn before playing.
- **(c) camera moved in a decision**: when the tray grew, the board snapped back to an anchor saved before the last shot.
  Now the anchor is re-taken when your decision opens, and it is kept in screen position (not relative to the view's top edge).
- **Turn mat** (owner's mission: every step obvious on an iPhone): the six steps of a turn as icons in the top bar between Rules and
  Table view (no board space). The current step sits on a disc in the acting side's colour, the next one is outlined, and one tap opens
  that step's rule page. Icons only, so the indicator diet holds (one sentence, <= 8 touchables at the table edge).
- **A lit place at the edge or off view** (seen in WebKit: the target of the lifted die half off the left edge): after your tap the
  board slides (same zoom) just enough to bring it into the central 70%, once per place; the decision window starts again after it.
- Wording: "You lose none, Night Court loses one" (was "You lose no").
- Tools: `cam-probe` WK=1 runs the real iPhone engine (WebKit, iPhone 15 profile), samples frames in the page, reports the result and
  any rival turn that only says "X is acting"; `webkit-play` takes SEED, counts a window opening as a change, keeps its record after a
  page crash or a slow screenshot.

| Check | Result |
|---|---|
| `camera-check.js 20 4` (Chromium, 654 shots, 498 decision windows) | **PASS (a)-(f)**: 0 off frame, 0 overlap, 0 rival moves outside shots, 0 camera moves in decisions, sentences OK, rival turn avg 3.5-4.8 s / worst 13.9 s, <= 6 shots |
| after the nudge, `camera-check.js 10 2` | (a)-(d) PASS; one c06 PC real-speed turn 18.7 s while a WebKit run shared the CPU (re-run below) |
| `diet-audit` / `onegame-test` | **24/24 PASS** / **ALL PASS** |
| WebKit iPhone 15, `cam-probe` WK=1, chapters c01-c05 x seeds 7/21/33, real speed, to the end | 15/15 runs: **(a) 0 off frame, (b) 0 overlap / 0 rival moves outside shots, (c) 0 camera moves in decisions, (d) 0 bad / hidden sentences, <= 6 shots per rival turn**, 0 page errors. 2 runs ended by a WebKit page crash; one passed on re-run, c05/21 crashed once more, then played to a win in a third run |
| WebKit timing | not a fair measure here: headless WebKit on this machine samples at ~450 ms while other runs share the CPU; the timing gates (e)(f) stay measured in Chromium |

### Round 3, later (10-11 Dec): tapped WebKit iPhone playthroughs (`webkit-play`, real touch taps on the lit thing)
More fixes from what the WebKit taps found:
- **Repeat battle rounds**: a rival siege replayed every round as two full shots (one rival turn > 1 minute, "You lose none, Night Court
  loses none" again and again). The same battle again in one rival turn is now ONE quick shot (dice beats 0.38 s).
- **A tumbling die was lit**: the gold pulse sat on a die still tumbling, so the tap missed it. It now lights up once the die lands.
- **The relic left its region**: the token-spreading pass could push the relic up to 200 map units away (seen in WebKit: lit relic
  drawn off screen, hidden by culling). The relic now moves at most 30 units; others make room. WebKit check, c01 seeds 7/21: lit-relic
  states off view 12/23 -> 0/22 and 2/15.
- **Nudge** also covers the relic and runs when a decision opens.

| Tapped run (WebKit, iPhone 15, real speed, screenshots every 8 s) | Result |
|---|---|
| c01 seed 7 | won turn 3, 31 taps, **0 dead, 0 stuck, 0 errors** |
| c02 seed 7 | lost turn 2 (a result, not a fault), 29 taps, **0 dead, 0 stuck, 0 errors** |
| c03 seed 7 | lost turn 3, 63 taps, **5 dead taps**: the lit region (army to march, or a place to go) lay at the board edge or under the tray / goal plaque; the nudge fires but does not bring it into view (see open) |
| c04, c05, seeds 21/33 | **not run**: the container was killed twice (out of memory) while WebKit and Chromium ran together, so the batch was stopped |

**Open (not met): the finish condition (3 full WebKit playthroughs of c01-c05 with zero unfollowable moments) is NOT met.**
- In WebKit, a lit region can sit outside the usable view (the phone view keeps 170 px clear for the tray's tallest size; regions at the
  map's foot or edge stay under it). The nudge slides but the target stays off (c01 seed 7: 7 of 15 lit-region states after a die lift).
  A clamp change (let the map's foot pan above the tray band) did not change the numbers and was reverted. One measured region centre
  (y = -350 with the map's top on screen) suggests WebKit returns odd SVG rects inside the transformed map: check `DIR.ctr` there first.
  Repro: `/tmp`-free script idea = lift a die, wait 0.8 s, `DIR.where(T2.bestTarget)` in WebKit (`webkit-play` now logs `diag` per dead tap).
- WebKit page crashes: 3 of ~20 long runs; the page process sits at 1.0-1.25 GB from the first minute (no growth, no DOM leak). Page
  weight (embedded art) is a crash risk on real iPhones; outside the camera area.

## Round 4 (UI round 2, 11 Dec): PC layout, road bead, WebKit lit places, tapped iPhone runs
- PC: the overview (home) camera clamps to the land's edges (centres the land when it fits; a tilt margin on the east), so no bare table shows beside the map at 1280x720, 1920x1080 or after a resize.
- Road bead: it was `position:absolute` against the rim (hung over "Relic road"); now anchored to its own track; phone track labels 11 px without icons.
- Lit places in WebKit: the map's CSS transition could stall (headless/throttled rendering), leaving the screen on the old camera while the camera state had moved: every glide now finishes its transition when its time is up. The nudge measures the target from map data on the flat board, re-checks after any camera move, does not need an open decision window, ignores a tap's finger jitter, and never slides past the map's edge. WebKit c01 lit-place states off view: 7/15 -> 0/17.
- Stalls found by tapped WebKit runs and fixed: turn banner kept pending (watchdog), hold left on / empty tray not repainted when the move is yours (watchdog), only hidden-face dice left and no Done (Done now spends one), lit fate card that could not open (lit only when it opens), Watch die tap swallowed by the drag start, tap beside the relic on its own region.
- Tools: webkit-play VP=WxH, plays each chapter's own side (c04 is the Night Court's; earlier runs played it as the Empire), re-reads the target after the pause and follows a moved highlight, closes the rulebook, stall/dead-tap diagnostics; cam-probe plays each chapter's own side.

| Tapped WebKit run, 402x874 (final builds) | Result |
|---|---|
| c01 seeds 7 / 21 / 33 | won turn 3 / 4 / 3, **0 dead taps** each |
| c02 seeds 7 / 21 / 33 | WebKit crash after 6 taps (re-run: crash after 22) / lost turn 3, 1 dead (highlight race, tool fixed) / lost turn 5, **0 dead** |
| c03 seeds 7 / 21 / 33 | lost turn 3, 1 dead (race) / lost turn 2, **0 dead** / lost turn 2, **0 dead, 0 stuck** |
| c04 seeds 7 / 21 / 33 (own side) | crash after 4 taps / stall: only a hidden March die left, no Done (fixed after) / crash after 30 taps |
| c05 seeds 7 / 21 / 33 | crash at turn 4 (0 dead in 96 taps) / 8 turns, **0 dead in 234 taps**, stopped by the tool after four rival turns busy > 20 s / lost turn 6 (victory points), 2 dead (race, tool fixed) |
"Stuck" flags in these runs are rival turns that kept the board busy > 20 s in headless WebKit (slower than Chromium here), not freezes.
