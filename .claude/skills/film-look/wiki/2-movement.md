# 2. Movement with weight (`code/motion.js` does all of this)
## Order of work, never another
1. **Path** (corners as real arcs, then smoothed). 2. **Speed** along it: limit in each bend from grip, then a pass forwards for pulling away and one backwards for braking. 3. **Place** on the clock. 4. **Rows** for sideways and up. 5. **Keep clear** of walls: the push is held a while before and after the narrow place, so it is one wide arc and no twitch. 6. **Lean** from the real acceleration, through a spring. 7. **Knocks and wobble** from the hit list. 8. Camera. 9. Framing. 10. Shake.
## Rows (the script)
`[time, value]`, places measured FROM THE HERO: ahead, sideways, up. "Tail-gate, ram, fall back, dive inside, cut in front" = 6 rows. Curve: monotone cubic (`FILM.track`): passes through every row, never swings past it. Then a light smoothing (0.1 to 0.2 s).
Rows count places on the path, not clock seconds: when the driving gets slower, every event stays at its corner.
A little own unsteadiness (slow noise, half a metre) keeps two actors from moving in step; it fades out close to the target so that contacts still land.
## Numbers (metres, seconds)
| | light, wrong | heavy, right |
|---|---|---|
| grip in bends | 74 m/s2 | 43 |
| pull away | 42 | 26 |
| brake | 55 | 34 |
| speed smoothing | 0.20 s | 0.32 s |
Flying taxi at 80 m/s; for a board piece keep the RELATIONS (brake > pull away, grip about 60 % of what feels "arcade").
## Lean, slide, squat: springs
| Actor | quickness w | damping | leans before | roll |
|---|---|---|---|---|
| taxi | 4.6 rad/s | 0.46 | 0.24 s | 1.0 |
| police A, nimble | 5.0 | 0.50 | 0.17 s | 0.95 |
| police B, heavy | 3.6 | 0.42 | 0.10 s | 1.12 |
Damping under 1 = it rocks over once and settles. Roll from sideways acceleration (`atan(side/42)`), tail slides out up to 24 degrees, nose dips when braking (up to 0.2 rad), body sinks in the bend.
## A hit
Row: `time, push sideways, push ahead, yaw, roll, side (rear, left, right), power, scrape seconds`. `knock` begins 0.06 s before the contact and swings back within about a second; `wobble` rocks with 5.6 rad/s and dies away in 2 s. A wrecked car simply tumbles: roll grows with time, it falls away.
## For board pieces
| Moment | Use |
|---|---|
| figure walks to a space | path of spaces -> `drive` -> `clock`; lean from the spring; no even speed |
| piece is put down | fall, `knock` on landing, 1 wobble, dust from the contact point |
| push, bump, stack | one hit row; the pushed one reacts, the pusher too, a little |
| two pieces move | different springs, 0.1 to 0.2 s apart, never in step |
| camera | does not move |
Every move ends exactly on its space: the last row is the space, `drive` ends with speed 0.
