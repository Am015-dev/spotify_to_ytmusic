# Redline Rally: independent review (2026-12-19 15:24 UTC)

Build: `python3 build.py` in games-src/redline-rally, md5 3cbf3f13c1186a378fde88177b801397, served with the live media folder.
Played with real taps/clicks at 390x763, 375x553 and 1366x768: title, How to play, Lessons (lesson 1), quick race with the goal
card, two full rounds (gear, cards, Go, boost react, discard, rivals' moves), forced finish to the result screen.
No page errors at any size (only favicon 404).

## Verdict: FAIL (layout 5, looks/motion/consistency/challenge 6; bar is 7 on every row)

| Row | Score | Evidence |
|---|---|---|
| understand | 7 | Goal card ("Gear = cards, add them up, corners burn heat") is short and clear; Suggest and the green "Speed 3: road clear, corner in 13" line explain each pick. But the phone dock stacks 7 layers (round line, standing, phase chips, hint, gears, hand, heat). |
| decisions | 7 | Every round has real choices: gear (cards vs heat), which cards, boost for heat in React, what to discard. Coaching line "Okay: 1 spaces. The best play went about 11." shows the gap. |
| challenge | 6 | Rivals burn heat and spin (result: Kit 10 heat, 2 spin-outs), but a short session could not show whether a skilled plan beats Suggest-only play; no difficulty choice seen on the title. |
| rules | 7 | Full rules panel plus 6 one-rule lessons with stars. How to play still opens with a numbered 5-step list (UI-BAR rule 5). |
| stability | 8 | Two full rounds and the finish at all three sizes, no JS errors, all buttons reachable. |
| looks | 6 | Painted track, trees and cars are good. Floating "Slipstream +2", "+1 spaces", "safe · slip +2" are plain heavy outlined text stuck on the art; podium caption on phone has a white rail line through the text. |
| layout | 5 | 375x553: the board is a ~190px strip, cars and the "safe" label are a few pixels tall. Lesson goal sits in a top banner far from the cards (rule 10). PC: corner sign "4" cut by the left edge, sign "5" under the minimap; result list at 768 high cuts row 5 (needs scroll). |
| motion | 6 | Cars slide and the start lights run, but "Lights..." with red lamps stays on screen through round 1 planning and React; "Your move" pill still shows during the discard step after rivals have moved. |
| pc | 7 | Real wide layout: bottom dock, speed/gear gauge, corner signs, standings list. Lessons panel, goal card and Suggest are 15px (< 16px rule at >= 1024). |
| consistency | 6 | Cream Lessons/lesson panels clash with the dark game UI; title background swaps (dark stripes vs orange car art); player avatar is a plain "Y" while rivals have portraits; "Your turn" vs "Your move" pills. |

gameplay 7.0, visual 6.0, overall 6.5.

## Top 5 defects

1. Phone-small board too small: at 375x553 the track strip is ~190px tall, cars unreadable (shot phs-05-r1-picked). Give the board more height (collapse the round/standing lines into the top bar).
2. Lesson guidance is a top banner ("1/6 Gear and speed: Move 7 or more spaces") far from the hand it refers to; UI-BAR rule 10 wants a bubble next to the target (ph-03c-lesson1-gear2).
3. Stale overlays: start lights "Lights..." stay up during round 1 play/React (ph-05-r1-picked, pc-06-r1-drive); "Your move" pill during discard after rivals moved.
4. PC edges: corner sign cut at the left edge and under the minimap (pc-06-r1-drive); result list cut at 1366x768 (pc-09-end); 15px text in lessons panel, goal card, Suggest (pc-03-lessons, pc-04-plan).
5. Copy/visual polish: "1 spaces" / "+1 spaces" grammar; "Speed 2?:" in the hint line; rail line through the phone podium caption (ph-09-end); How to play numbered step list (ph-02-howto).

Screenshots: reviewer scratchpad (ph-*, phs-*, pc-* 01-title .. 09-end).
