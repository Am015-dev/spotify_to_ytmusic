# Basileia camera review (8 Dec 2026): the diagnosis before the director camera

Owner (8 Dec): "Basileia game is impossible to follow: tokens move around, the gamer waits and does not understand a thing. The camera is
unfocused, not on the action. Very bad."

How measured: `tools/cam-probe.js <chapter> W H 3 proof/camera0` plays 3 full rounds at REAL speed (`?fx=1`) through the live page code
(build of 8 Dec, before any change). Our side is played by the hard AI after a 1.2 s reading pause (as a person would), the rival by the game;
a frame every ~150 ms (jpg strips `proof/camera0/strip-*.jpg`, looked at); every engine move logged with the camera at that instant:
were the moving token's origin and destination inside the visible board (board minus top strip, tray and sentence line), inside its central
70%, how big a region is on screen; empty waits (rival acting, no move, no camera or sentence change, > 1.2 s); rival-turn length (a stretch
where the rival acts, between two decisions of ours). c02 = a small "corner" chapter (zoomed board), c06 = a full-map chapter. Phone 402x874
with iPhone insets 59/34, PC 1366x768. (4 probes ran in parallel, so times are a little long; the patterns are what matter.)

## Numbers
| | c02 phone | c02 PC | c06 phone | c06 PC |
|---|---|---|---|---|
| rival engine events in 3 rounds | 30 | 31 | 55 | 51 |
| rival events with origin or destination OFF screen | **9 (30%)** | **15 (48%)** | 0 | 0 |
| rival events inside the central 70% | 18 | 15 | 52 | 49 |
| median size of the region the rival acts on | 109 px | 295 px | **51 px** | **67 px** |
| rival stretches (rival "turns" between our decisions) | 13 | 13 | 23 | 27 |
| rival stretch average / worst | 4.6 s / 13.1 s | 5.7 s / 14.4 s | 4.4 s / 12.9 s | 3.6 s / 18.5 s |
| empty waits > 1.2 s (rival acting, nothing changes) | 2 | 5 | 10 | 7 |
| camera moves by itself while we decide | 0 | **6** | 0 | 0 |
| things moving at once (engine moves < 500 ms apart) | 1 | 1 | 2 | 1 |
| shots with a caption that says what happens | **0** (always "Night Court is acting") | 0 | 0 | 0 |

## Every animated event: what the strips show
| Event | Where the camera was | Moving token + destination visible? central 70%? | Things at once | What the player reads |
|---|---|---|---|---|
| Rival die choice (attack / march / muster / stir picked) | wherever we left it | nothing moves; a small dark die flies from the sentence line to the actor, ~0.8 s | 1 | "Night Court is acting" |
| Rival march (`mv`) | unchanged | c02: often off screen (the corner zoom shows only our side); c06: on screen but 51 px regions, the walking figures are ~6 px | 1-2 (two marches 1.3 s apart) | "Night Court is acting" |
| Rival attack (`atk`) | c02: **cut** (no glide) to the battle when it was off view (`seeBattle`), then the board jumps back to the corner on our decision | destination yes after the cut, origin often not | 1 | "Night Court is acting", then "Battle! Play a glowing card, or roll" |
| Battle round | battle tray beside the region; all dice, hits and losses appear together after a 1.2 s tumble | yes | 4 things at once (both rows, hits, losses) | "You lost the round: they lost none, you one" (3.6 s, then clears itself) |
| Relic step + Watch roll (our move) | unchanged | relic yes (c70) | 2-3 (relic, Watch dice, corruption) | "The Watch found the relic: tap its dice" |
| Nation goes to war (rival Levy) | unchanged | nothing on the board moves; no region marked | 0 | "Night Court is acting" |
| Rival muster / hero enters (`rec`, `minion`) | unchanged | figures pop in; c02 ~1/3 off screen | 1 | "Night Court is acting" |
| Turn end (Barracks, new dice) | unchanged | several regions change in one frame | 3+ | "Victory check: nobody has won yet" |
| Our card fan / tray appearing | board **resizes** (the map rescales by ~15% when the tray grows or shrinks) | n/a | whole board | — |

## What is wrong (in plain words)
1. **No shot, no subject.** The rival's actions run every ~0.8 s as engine steps; the camera never goes to them. In the corner chapters a third
   to a half of them happen off screen; in the full-map chapters they are on screen but tiny (51-67 px regions, 6 px figures).
2. **The sentence never says what happened.** For the whole rival stretch the line reads "Night Court is acting"; the only result ever
   written is the battle line.
3. **Empty waits.** Die choices, Watch allocations and nation steps change nothing visible: 2-10 waits of 1.2-1.6 s per 3 rounds where the
   player looks at a still board.
4. **Camera jumps instead of glides.** `seeBattle` cuts to an off-view battle; `camGuard`/`fitAll` snap back; on PC the camera moved 6
   times while we were deciding (`seeTarget` re-centring on the lit target); the board rescales whenever the tray grows.
5. **Battles are one lump.** Both dice rows, hits and losses appear at once after the tumble; the caption comes later.
6. **Rival stretch length** averages 3.6-5.7 s but the worst ones are 13-18 s (a battle + marches + turn end), all captioned the same.
7. **The overview is wrong for the chapter.** c06 squeezes all 104 regions into the phone; c02 zooms so far into one corner that the rival's
   side of the chapter is out of view.

## What the director must do (the brief, mapped to the findings)
Every event becomes ONE shot (glide 350-500 ms to frame actor + target, 250 ms beat, the action, 700-900 ms hold on the result with the
gold pulse), one at a time, each with a plain sentence; the rival's stretch = at most 6 shots; die choices merged into the shot they start;
battles in 4 beats on the contested region; no camera motion while we decide; a chapter overview (relic road + goals + fronts) instead of
the whole board or one corner; flat board on phone. Result: `CAMERA-CHECK.md`.
