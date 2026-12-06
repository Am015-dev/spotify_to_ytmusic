# Gloamwar (now titled Basileia): fun review loop, final (6 Dec 2026)

Loop: a fresh independent reviewer (no knowledge of the fixes) plays through the real UI at real speed (ch1 phone, ch5 PC,
ch12 phone), scores 13 rows, then every finding is fixed and tested, then deploy. Stopped after 2 rounds: the ~4 h budget was spent
(16:36 UTC). Reviews: `FUN-REVIEW-R1.md`, `FUN-REVIEW-R2.md`. Sheets: `proof/fun1/`, `proof/fun2/`.

## Scores per round (independent reviewer)

| Row | R1 | R2 |
|---|---|---|
| FUN | 5 | 5 |
| CLARITY | 5 | 5 |
| TURN PACING | 6 | 6 |
| DICE | 7 | 7 |
| GAME FEEL | 6 | 6 |
| TABLETOP PRESENCE | 7 | 7 |
| STRATEGY | 5 | 4 |
| STORY/THEME | 6 | 7 |
| TEACHING | 5 | 5 |
| PHONE LAYOUT | 7 | 6 |
| PC LAYOUT | 6 | 6 |
| TEXT READABILITY | 8 | 7 |
| STABILITY | 5 | 7 |
| Verdict | FUN: no | FUN: no |

R2 found new problems the R1 fixes uncovered (battles chaining, army moves felt pointless). The round-2 fixes below are deployed
but have **not** been scored by a third reviewer.

## What was fixed
Round 1 (14 findings, all fixed, deployed 14:23 UTC):
- No move is played that you did not choose (no auto-advance into your choices, 400 ms tap guard, no button swap in place).
- Fewer pointless taps: dice explained and moves shown directly, no Next-turn tap, rival moves play themselves with Hold.
- Rival lines say what the move means for you, with the camera on the place; the "Gloam uses Card: turn 2" placeholder is gone.
- One message at a time (toast queue, nothing over the battle panel, turn banner after the last rival move).
- Lit move never a walk the hunt finds more than 50% of the time; options state benefit and cost.
- Goal on the board: war-track plaques on target capitals, goal banners, live progress chip; PC dock goal card with stars.
- Board moments: nation to war (flash, figures rise, horn), chapter win flourish; the hidden lantern drawn on the map with footprints.
- Labels pinned to regions; outlines clipped to their own region.
- Battle: miniature formations instead of photos, "hits on 5+", odds on every choice, best-odds choice lit, fits 1366x768.
- Every chapter has its own start, rival band and camera; chapter Help page; one name per thing; end screen fixed; a story scene per act.
- Lamp tokens in the dice tray (chapter 12 rule).

Round 2 (15 findings, all fixed, deployed 16:36 UTC):
- Hopeless defences resolve as one paced board moment + toast; card prompt only when a card shifts the odds by 15+ points;
  round result and Stand/Retreat on one screen; act-1 rival attacks at most once per turn.
- Lit move: never under 20% when a no-loss option exists; Walk lit at <= 50% in Lantern chapters.
- Odds in words with an icon (Likely win / Even fight / Long shot / Hopeless) and the cost spelled out; exact % in the battle "?".
- Armies matter: a Dawn army of 2+ next to a Gloam city makes the rival send one hunt die fewer (AI choice, rules unchanged); the
  march button says so; attacks show the points they would win.
- Steps count the moment a walk succeeds; Rest renamed to "Bank N steps"; Hide taught in one bubble on first find.
- Goal turn numbers agree everywhere (the easy mode's +2 turns now rewrites the goal text).
- Chapter 1 teaches only the Lantern and the hunt (rival does not attack, army dice only rest); 3rd star needs a risky walk.
- Win peak: unlocks shown open as tiles, a cast line, a light burst.
- Cast portrait bubbles during play at the token (a fall, a nation to war, a champion arrives); one telling per event.
- Compact rival card banner (no empty art box), danger meter fits 375-402 px, PC buttons size to content, dice strip after turn 1,
  +8 px above the home indicator.

## Gates (round 2 build)
rules-test 110/110; camp-test 60 chapters; cards-test 96/96 + 96/96; gauntlet 20 games 0 errors (Dawn 8, Gloam 12);
blind tester c01 and c05 at 402x874 and 1366x768: 0 stuck, 0 bad primaries, max 6 controls (c05 phone lost on the turn limit
playing only lit moves); pace, dice-pace, dice, table tests pass (figures == pieces 808/808, 60 fps tilt); monkey 3 x 1000 taps
0 errors 0 stuck; contact sheets phone (59/34 insets) + PC 0 flags, looked at; deploy scenarios pass.

## What remains (honest)
- No third review: whether the round-2 fixes lift FUN, STRATEGY and TEACHING to 7 is unknown.
- STRATEGY was the weakest row (4). The army threat link is one AI rule; there may still be too few decisions that touch the goal.
- c01 bot win rate is 82% in camp-sim and lit-only play wins it on turns 2-4; c05 is lost on its turn limit when only lit moves are played.
- Art is placeholder (story vignettes and figures are drawn; owner art slots in ASSET-SLOTS.md stay wired).
- Battle "N standing" can lag a falling figure by one tick during the loss reveal.
- The game was re-themed to "Basileia" by another worker during this loop; both sets of changes are merged and deployed together.

FUN: no, because the last independent review (R2) scored FUN 5 and STRATEGY 4, and the round-2 fixes, deployed and passing every
gate, have not yet been confirmed by a fresh reviewer.
