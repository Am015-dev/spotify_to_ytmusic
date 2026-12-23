# Hoardbreakers: laws 1 to 3 repaired (23 Dec 2026, measured on 369347af)

| | Before (df9fa760) | After | Limit |
|---|---|---|---|
| Eye, laptop: median / jumps over 700 px | 728 / 24 | **428 / 5** (longest 1049) | 350 / 0 |
| Eye, phone: median / jumps over 362 px | 174 / 3 | **147 / 3** (longest 433) | 181 / 0 |
| Waits without a clear order or a lit thing | 46 of 71 | **4 of 70** | 0 |
| Random wins, Normal / Easy | 10 / 30 % | **7.5 / 15 %** | 10 / 20 % |
| Always the hint, Normal | 90 % | **32.5 %** | 60 % |
| Turns with one move only | 40.3 % | **23.2 %** | 25 % |
| Stranger, ten pictures | 7 | **9** | 10 |

## Diagnosis
1. **Random taps won because the companion won for me.** He tried his plans one round ahead on copies of the table. With his quick brain random wins 4.4 % of 320 games on Normal; a sensible player loses almost nothing (65 % against 67.5 %).
2. **Easy was too easy by our own additions:** a 4th surge and buying off an encounter for 3.
3. **The hint was the same looking-ahead brain**, and in the count it also answered every question on the table, which the real button never does.
4. **One move only:** 648 of 649 such touches were confirmations: "Face it" on a card nobody can buy off, turning the pile after a black arrow, ending the turn after a blow.

## What changed
- First two adventures: the companion plays his quick brain. From the third on he looks ahead as before (there he is needed: 9 of 19 won against 5 of 19; random wins 0 of 24 at the third place).
- The hint names a plan with the cards for every turn. When to spend a card for once, a treasure or experience stays my question.
- Easy: 3 surges as published, level 2, and 4 experience buy off an encounter. Sensible play wins 87 %.
- What leaves no choice goes on by itself, at reading speed; a touch hurries it. After a walk it waits, because the walk can be taken back.
- The line stands over the hand and is always an order. Answers stand right at it. The die stands beside the monster it is thrown at. The hero stands near my hand; piles and dice bowl changed places. Paper look untouched.

## Checked
All rule tests pass. Four whole games by real taps (two phone, two laptop), all won, no error.

## Still red, after two rounds
- **Law 1, laptop:** the board is 1100 px wide and one walk reaches five spaces, so many good places lie 400 to 650 px from any fixed line. Only a smaller board or a line lying on it would bring the median under 350. Phone: 3 jumps, to a monster or an open edge at the top.
- **Law 2:** the four silent waits are cards and sheets I opened myself to read. The stranger found the lit monsters hard to tell from their purple rings (picture 6).
- After the measurement, only seen in played games, not measured: the pile no longer glows while the die waits; all monsters of a question are brought into the picture.

![laptop](pics/hoardbreakers-fix-laptop.jpg) ![phone](pics/hoardbreakers-fix-phone.jpg)
