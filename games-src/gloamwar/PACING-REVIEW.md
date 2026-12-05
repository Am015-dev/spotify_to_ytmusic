# Gloamwar pacing review (5 Dec 2026, live build dice1)

Owner: "everything moves so fast, no time to think or play, it's like a recorded game, no animations".
Method: `node tools/pace-probe.js 402 874 3 proof/pace0` plays a quick game as the Dawn at REAL speed (no `?fast=1`), seed 7,
like a person: it waits 1.2 s after a lit button appears, then taps it (never Skip). It hooks `performMove` on the live game
(AI look-ahead clones excluded) and takes a frame every 250 ms (`proof/pace0/strip-402x874-*.jpg`, 9 sheets, looked at).

## Numbers (3 turns, 107 s)
| What | Value |
|---|---|
| State changes (engine moves on the real game) | 66 |
| Player taps | 38 |
| Most state changes between two taps | **10** (end of turn 3: rival card, our auto recruit, rival card, recruit, card, two marches) |
| Rival step delay (`AIDELAY + 300`) | 560 ms timer + AI think time, measured 1.2-1.7 s per rival move |
| Own forced follow-ups (auto) | 350-540 ms each (`erec`, `eskip`, `adv`, `rec`, `sep`) |
| Check screen ("Turn 2 begins") | moves on by itself after 1.8 s |
| Rival chain without a tap | 4 moves / 6.9 s at the end of turn 1 (riders hunt, card, …), 9 moves / 14 s at the end of turn 3 |
| Banner per rival move | **none**: only the dock's grey sub-line changes ("The hunt finds the Company!"), 13 px, under a gold **Skip** button |

## What a human could read
- A rival move = one grey line in the dock, replaced 1.2-1.7 s later by the next one. On the strips (frames at 7.2-8.9 s and
  11.8-12.9 s) the map does not change visibly: a 1-region yellow flash, no unit travels, no arrow, no camera move unless the
  region is off screen. The only lit button during the rival's turn is **Skip**, so the eye goes to it, not to the move.
- Captures get a banner (1.1 s), cards a 1 s fly-in; marches, musters, nations waking, riders, the hunt allocation and the
  rival's battle steps get nothing but text.
- Our own auto steps ("Aurelmont musters at Seawatch" then the next) change the prompt line twice in under a second.
- Names: in one screen the player reads Greenhold, Aurelmont, Seawatch, Hearthlands, Corvel, Gloam, Dawn, Kiln, taint, Hero die,
  Any die; nations differ by invented words only (Hearth/Greenhold/Deepforge are all "place-y" compounds; Corvel vs Coldstead).

## Diagnosis
1. The rival's turn is a timer chain, not beats: nothing waits for the player, nothing shows WHAT happened WHERE.
2. State changes are text swaps; the map has no motion (no travelling stacks, no flags, no taint pulse).
3. One battle round already waits for Continue (good); everything else outside battles does not.

## Fix plan (PACING-CHECK.md has the proof)
Rival moves become one beat each: banner ("Gloam marches on Silverbough"), camera pans there, the stack travels 0.7 s, the result
pops, then **Continue** (Speed: Tap to continue / Slow / Normal / Fast in Menu; Tap by default in chapters 1-10). A "What just
happened?" chip replays the last move. Every change animates (stack slide, capture flag, clash + shake, taint pulse, lantern
glow on the Kiln road, card fly in/out, turn banner), 300-900 ms, skipped under `?fast=1` and reduced motion.
