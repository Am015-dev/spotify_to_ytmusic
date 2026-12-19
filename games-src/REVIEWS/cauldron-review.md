# Cauldron Fair: independent review (2026-12-19 15:38 UTC)

Build md5 b8ca50cd0b6afd591281f71b8faa26e4. I played it at 390x763 and 375x553 (touch) and at 1366x768. I covered the title screen,
lesson 1, two full days including the computer's turn and the results screen, the shop, How to play and the end screen.

**Verdict: FAIL.** The deploy bar needs 7 in every row. Layout, motion, PC and consistency all score below 7.

| Row | Score | Evidence |
|---|---|---|
| understand | 7 | The goal card has 3 short lines and a "Let's brew" button. The board line reads "YOUR TURN Whites 1/7. Draw, or Stop to keep this space." The bust meter says "Next chip explodes it: 0%". Eight one-rule lessons. |
| decisions | 7 | Push-your-luck Draw/Stop with the Stop button showing what you would get (stars and coins). The shop offers 7 chip families with one-line powers. |
| challenge | 6 | On easy, Odo scored 48 against 25 for a random-ish driver. The rival badge shows "exploded" and "finished" live. I couldn't judge the depth on hard in 15 minutes. |
| rules | 7 | 9 days, the white limit of 7, rubies, the flask, the rat catch-up, fortune cards and a score table with tie-break text. It matches the genre's real structure. I didn't do a rule-by-rule audit. |
| stability | 7 | No page errors in 4 full runs. The game reached the end screen. My driver stalled twice: on day 9 the view sat on a rival's cauldron ("Back to your cauldron"), and once in the shop after How to play was closed with Esc (see defect 5). |
| looks | 7 | The painted fair backdrop, title art and portraits form one style, and the board numbers read well. But the results and shop screens are flat brown boxes, a big drop from the board art. |
| layout | 5 | At 375 the top bar's Menu button is cut off (right edge at 377px). Lesson panels cover the board and the results card. The phone results screen leaves its lower third empty. |
| motion | 6 | The drawn chip flies and grows, "+1" floats, and the explosion burst plays. The computer's chips are shown only as dots on the results screen, not played out step by step. |
| pc | 6 | The board view is a real wide layout with a side panel. The PC title is small and floats over the art, with its buttons covering the characters. The shop stretches 7 wide cards with tiny 1/2/4 chips and lots of empty card space. |
| consistency | 6 | The title has two primary buttons (green Lessons and cream Play). Action colours vary: red Stop, orange "Start day 3", green "Back to your cauldron". How to play repeats the goal twice and uses numbered step lists (UI-BAR rule 5). |

Averages: gameplay 6.8, visual 6.0, overall 6.4.

## Top 5 defects
1. **The top bar overflows at 375px wide.** The Menu button's right edge sits at 377px, so it is cut by the screen edge. On day 9, with more points, it is cut further (phones-7end from the first run). This breaks UI-BAR rule 9.
2. **Lesson panels sit at the bottom instead of next to their target, and cover the game.** "1/8 Draw and walk" sits over the lower board ring. After the day ends, the same panel moves to the top and covers the player's results card and the "+1" float. This breaks UI-BAR rule 10. Seen at 390x763.
3. **The shop on PC is stretched.** At 1366x768 each stall card is about 670px wide with 64px chips and large empty brown areas. The coin total sits on a striped awning with nothing around it. The chips should be bigger, or the cards should fit their content (UI-BAR rules 6 and 8).
4. **How to play reads as a wall of text.** It opens with a 5-step numbered list, then "The full rules follow", then the goal again and more numbered lists. The goal appears 3 times between the goal card and this panel (UI-BAR rule 5). The panel's top padding and header block also look misaligned at 375 and 390.
5. **The flow can stall at the end of a day.** On day 9 the screen showed a rival's cauldron and needed "Back to your cauldron", with "Last day: Draw or Stop, secretly" below it. Separately, after How to play was closed with Esc during the day 1 end screen, the game sat at "Start day 2" and the shop's buy flow didn't continue. This needs a human re-test: it may be my driver, but both cases left the player without an obvious next step.

Also seen: the phone results screen leaves its lower third empty. The title on PC is small (about 24px next to a 1366-wide hero). The rival badge overlaps the board's top ring at 390.

Screenshots are in my scratchpad and were not committed: phone/phones/pc -1title, -2lesson1/2, -3game, -4turn0a/b, -5ai0, -6rules, -7end.
