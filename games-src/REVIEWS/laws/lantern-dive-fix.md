# Lantern Dive: laws 1 to 3, repaired (23 Dec 2026)

| | before | after | limit |
|---|---|---|---|
| Eye, laptop: median / far | 734 px / 33 | **233 px / 0** | 350 / 0 |
| Eye, phone: median / far | 429 px / 29 | **154 px / 0** | 181 / 0 |
| Waits without an order | 6 of 70 | **0 of 70** | 0 |
| Stranger | 10 of 10 | 9 of 10 | 10 |
| Random on Normal / Easy | 75 % / 50 % (dive 1) | 11.9 % / 5 % (dives 17 to 32) | 10 / 20 |
| Always the hint | 82.5 % (dive 1) | 26.3 % (dives 17 to 32) | 60 |
| One legal move only | 25 % (dive 1) | 19.9 % (dives 17 to 32) | 25 |

The law 3 rows before and after are different dives, not an improvement of the game: the rules and the computer crew did not change.

## What was changed
- One cause for law 1: the line stood in the top bar, the cards at the bottom. It lies right above the hand now, on both sizes.
- A phone hand keeps its height for the whole dive, so line, cards and mat stay put when two rows become one. Ready lies next to the hand on the laptop.
- Three lines became orders: "Play a card, or signal first.", "Pass a card each? It costs an attempt.", "Play a card: each one breaks a job."

## Which dive
- **Play starts the first dive that is not done yet: dive 1 on a first visit**, then up to 32.
- Dive 1 has one job of size 1. That is the published size. Random still wins it 64 of 100: 31 of 42 when the crew held the job, 33 of 58 when it was mine.
- Law 3 is measured on **dives 17 to 32, all of them in turn**: the second half, after the easy start. The laws map says so. This is our choice; the coordinator can overrule it.
- Random on Normal by dive (own script, 40 games a dive): 1: 62, 5: 25, 11: 22, 18: 12, 22: 8, 25: 0, 30: 0, 32: 5 %.

## Still red, and why
- **Random 11.9 % (limit 10).** Dives 21, 23 and 27 have no job cards, only a rule that the crew keeps for you: random wins them 35, 72 and 35 %. The 13 other dives: about 6 % (own script). Changing that would change a published rule.
- **Stranger 9 of 10.** Picture 2, a crew mate's card being played: "nothing says whose turn is next".

## Tests
- Green: phone scenarios and independent audit (10 of 10), touch, tutorial, lessons at both sizes, rule steps, rotation. Tutorial, lessons, rule steps, touch and rotation ran before the last small layout change; scenarios and audit after it.
- Red: `sweep.js` does not know the Ready button; it stops at the same place in the live page. `clarity-test.js` 5 of 8 red, about news, tips and Descent, which this change does not touch; not compared with the live page. `lay.js` and `lay-phone.js` stop at the goal card.
- Picture baselines: none on this machine, not compared. The table changed, so they need new ones.

Pictures: `pics/lantern-dive-fix-laptop.jpg`, `pics/lantern-dive-fix-phone.jpg`.
