# emberclimb: laws 1 to 3 after the fix (23 Dec 2026)
Tool: `LAPTOP_H=1085 measure-laws.js`, 35 touches a size (before: laptop height 1146). Local build, not deployed.

| | before | after |
|---|---|---|
| 1 laptop: far / median (0 / 350) | 2 / 514 | 0 / 319 |
| 1 phone: far / median (0 / 181) | 0 / 200 | 0 / **200** |
| 2 silent waits (0) | 0 of 70 | 0 of 73 |
| 2 stranger (10) | 10 | **9** |
| 3 random Normal / Easy / hint / one move | 0 / 0 / 0 / 23.8 | same: not touched, not played again |

## Changed
Big laptop only (from 1701x881): End turn stands beside the line over the middle of the hand; before it lay at the right edge. The tavern look is untouched.

## Still red, and why
- Phone median 200: the line stands above the row with energy, piles and End turn, the cards lie under that row. Lower, the lifted card would cover the line. No jump is far (longest 340).
- Stranger, 9: on the tower map it took the coach's tip for a cover over the ringed room; the ring is in plain sight. The map was not changed.

No scenario tests or sweep were run (they run with --deploy).

Pictures: emberclimb-fix-laptop.jpg, emberclimb-fix-phone.jpg
