# Dash/EMP balance, 28 Dec: bots, x100 sim, stages 3/20/35. Old = timing.js before "every DASH and EMP press works".
Changed: ONE number, Legend dash refill (parts/difficulty/legend.js RK 1.15 -> 1.8, about 6 -> 9 s per charge at dash level 1).
Cells = % of stages cleared, old / new / corrected. Runs per cell: Easy, Normal 24; Hard, Legend 72. Does nothing (parked): 0% everywhere, 6 runs.
| bot | Easy | Normal | Hard | Legend |
|---|---|---|---|---|
| moves, never presses | 75/79/- | 100/100/- | 36/35/- | 21/28/10 |
| random taps | 79/96/- | 100/100/- | 26/57/- | 35/54/22 |
| heavy random taps | 71/88/- | 100/100/- | 35/56/- | 25/62/14 |
| reflex | 100/100/- | 100/100/- | 53/88/- | 62/88/72 |
| on the beat | 100/100/- | 100/100/- | 100/100/- | 100/100/99 |
Legend: challenge is back (random below old; reflex still 10 points above old).
Hard: NOT restored. Random and reflex win much more. Tried and no clear gain: EMP refill .2, kill meter .35, overheat 2, dash refill x1.7-2.3.
Only dash refill x6 brought reflex back (53%), but beat play fell to 81% and the button sits empty; not shipped.
Likely cause (not proven): the removed penalties (unshielded off-beat hop, wasted EMP), which refill speed cannot replace.
Easy: random taps win more, not corrected. Normal: every moving bot wins 100% old and new, so these bots cannot tell.
Random taps by stage 3 / 20 / 35, all difficulties pooled, 32 runs, old -> new: 78->97, 59->72, 66->81 (before correction).
Noise: at 72 runs about +-10 points (the never-press bot alone read 6-28 on Legend). Very Hard not measured. No human play.
Already failing without my change: timing-test "beat dash catches a marked seeker shot"; abil-test "burn fires", "EMP+ram spam 8 <= 4".
