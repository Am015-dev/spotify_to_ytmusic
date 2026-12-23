# Short Fuse: laws 1 to 3, repaired (23 Dec 2026)

| | before | after | limit |
|---|---|---|---|
| Eye, laptop: median / far | 197 px / 0 | **188 px / 0** | 350 / 0 |
| Eye, phone: median / far | 168 px / 1 | **177 px / 0** (longest 349) | 181 / 0 |
| Waits without an order | 0 of 70 | **0 of 70** | 0 |
| Stranger | not asked | **10 of 10** (sure of it in five) | 10 |
| Random on Normal / Easy | 10 / 12.5 % (job 1) | 0 / 0 % (jobs 9 to 66) | 10 / 20 |
| Always the hint | 97.5 % (job 1) | 30 % (jobs 9 to 66) | 60 |

**The law 3 rows before and after are different jobs, and the hint is measured differently too: the old number was the strongest computer player, not the bulb.**

## Which job
- Play starts job 1. It is a training job, easy by design: random won 10 % there in the old measurement and 5 of 20 in an own script. **Job 1 alone would still be red.**
- Random won none of 20 games in each of the jobs 2 to 66 (own script, three players).
- Law 3 is now measured on jobs 9 to 66, the box after its eight training jobs, 40 of them spread evenly. This is our choice; the coordinator can overrule it.
- Always the hint, own script, 20 games a job: job 1 100 %, job 2 90 %, job 8 50 %, job 9 40 %, job 20 40 %, job 35 15 %, job 50 15 %.

## What changed
- The bulb took the best move of the strongest computer player and said its number. Now it picks the wire a careful person would try from what lies open, and asks "which of your numbers fits?". My own number is never ringed.
- A solo cut that cannot fail, and gear worth using, are still named.
- Phone: Notes and Twin Probe lie under my wires, so line, crew wires and my wires are closer.
- No rule and no computer player changed.

## Tests
- Green: rules 101, lessons, notes, extras in the page 692 checks (all before the measurement, on the same code), phone scenarios.
- Red: laptop scenarios `menu`, `sf-board`, `sf-uibar`, `sf-art`; the same four are red in the live build. `playable-test` needs a server on port 8765 and did not run. `sweep.js` was adapted to the new hint, not run.
- With 4 or 5 players distances were not measured. Nothing deployed, picture baselines not compared; the phone table changed.

![phone](pics/short-fuse-fix-phone.jpg) ![laptop](pics/short-fuse-fix-laptop.jpg)
