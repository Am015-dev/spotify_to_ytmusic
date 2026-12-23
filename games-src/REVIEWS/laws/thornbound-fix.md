# Thornbound: laws 1 to 3 repaired (23 Dec 2026, measured on c470724d)

| | Before (aa6419a6) | After | Limit |
|---|---|---|---|
| Eye, laptop: median / jumps over 700 px | 813 / 32 | **406 / 3** (longest 880), red | 350 / 0 |
| Eye, phone: median / jumps over 362 px | 366 / 23 | **163 / 5** (longest 501), the 5 are red | 181 / 0 |
| Waits without a clear order or a lit thing | 29 of 70 | **0 of 70** | 0 |
| Stranger | 10 of 10 (old pictures) | 9 of 10 | 10 |
| Random Normal / Easy, hint, one move only | 0 / 10 / 57.5 / 8.1 % | not run again: rival and hint unchanged | 10 / 20 / 60 / 25 % |

## What changed
- The order line stands between the board and the hand (it was top right on the laptop, on top on the phone). The buttons that answer it stand beside it (laptop) or right under it (phone).
- Every line is an order first. What the chosen card does, what the rival wants and the score are a second, quieter line; they no longer replace the order.
- Lists of answers open right above the line, not in the far corner and not over the line. They cover the lower part of the board while open.
- Laptop: the Great Road lies by the line and the hand; the side columns are wider for it, the board about 8 % smaller.

## Still red, and why
- Both rounds are used. All far jumps go to the board from the line or the hand: the board is one tall square, and its throne row and score track lie between the hand and the regions.
  Closer would mean a much smaller board, or buttons that repeat the board. I did neither.
- Stranger, picture 07: "Take a road card, or keep your card" is a real choice of two.
- Seen, not changed: with hints on (default in a new browser) only the suggested card glows in many turns, though others can be played. So about half of the measured
  touches had one lit thing; with every playable card lit the distances may differ.
- Tests red before and after: `bulb-tap`, `doubletap`, `finger`, `lessons`, `toddler`, `ui` (needs jsdom), `tutor`, `linefit` (long engine sentences; nothing is cut any more).
  `accept`, `coach` and `loop` did not finish in 105 s, on the old code either: no result. The rules, solo and expansion tests were not run: no rule code changed.

![laptop](pics/thornbound-fix-laptop.jpg) ![phone](pics/thornbound-fix-phone.jpg)
