# Redline Rally: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the public rule sheets of all three boxes, text and pictures (4 pages each).

1. **Rows checked (23 rules, and the contents list of each box):** water, chicanes (two lines, one sign, corner sign and sector sign, press at the exit), arrows for automated rivals (also on the base circuit), deep cooling, tunnels (nothing thrown away; cooling and scrap allowed), draft (empty way, right behind a car, added up or one by one, over the finish, no speed), gravel, slipstream again (bonuses of the place where it starts), piles and stress of every mix, 7, 8 and 9 cars. Own test: `redline-rally/extras-check-test.js`.
2. **Wrong and repaired (4), all in the page; the engine agrees with the three sheets:**
   - The rules book had the pages of all boxes in every race, also with the boxes off. It follows the race that runs, or the switches on the title.
   - The list of card words never had the three new symbols (deep cool, draft, slipstream again). It has those of the boxes that are on.
   - "In the added boxes", its links and "12 more in each box" stood there with the base box only.
   - "With 3 extras" in a full race on a base circuit showed no card of any box: by the book their garage cards go into the advanced pile, and the race starts with the regular one. The set-up says now where they lie. (The report of 23 Dec said they were in.)
3. **Wrong and open:** nothing known.
4. **Open questions (not changed):**
   - Should a full race start with the pile "All"? Measured with all boxes, 4 cars, 100 races each: careful person 26 % with regular, 23 % with all; hint 44 % and 32 %; random 0 %. The hint would fall under the 40 % of the brief, so I left it.
   - Two rival lines and some arrows of Cactus Bend, some arrows of Dune Ring, the numbers of garage cards 50 to 54, the circuits of events e12 and e14: in no rule sheet; not confirmed by me.
5. **Mixes played:** three switches, so 8 mixes, all of them; every circuit of the mix with 2 to 9 cars, 2 races each, and every season (1 to 6 and mixed): 912 races, 44 seasons, 90,698 steps. No fault, no card, car, sign or event of a box that is off.
6. **In the page, by taps, 402x724 and 2048x1085** (`redline-rally/extras-check-ui.js`, 342 checks): each switch in two touches by three ways (Change race, Full race, Season), kept after a reload, circuits, seasons, rules and a whole race by the hint in all 8 mixes; a season keeps the boxes it began with. A script tapped, not a person. Older tests stay green: golden 60 races unchanged, logic 87, exp 158, rules.
7. **Finished but off:** nothing.

Pictures: `pics/redline-rally-extras-check.jpg` (looked at).
