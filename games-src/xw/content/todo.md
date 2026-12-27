# Printed, not built

In the game since 27 Dec: 18 small-ship missions (m4 to m7, m9 to m11, m14 to m20, m18m, f1 to f3), files mission-kit.js, mission-raids.js, mission-hunts.js, mission-view.js, test mission-rules-test.js.
All sheets are read (content/missions.json). Source of the pictures: the mission guide PDF linked in elock.bin (63 pages, https://cdn.steamusercontent.com/ugc/2497886839268765711/430F0DF8B89B243C17D88E9CF392659D20EB7936/).

## Small ships, not built
- m12 (box x10): needs exactly three sides, each with its own edge and turn order. The engine knows two sides (G.fac, G.players, side 1-k). Squads are known: reavb is the third champion (49 points).

## Large ships, not built
First needed for all of them: a table size per mission (MATX is 914 or 1829 today, wanted 1219, 1524, 1829; the "deep" tables can be played turned by a quarter), and huge ships outside the epic battle
(huge.js and hooks.js ask G.epic for: huge ships move last, obstruct shots, bombs hit one section, rear section shown). Then a huge-ship version of mPut in mission-kit.js.
- m8 (x5, 4x3) and m13 (x11 and x6, 4x3)
- H: h1, h2, h3 (x5). Open: which of the 6 mine tokens carries which effect beyond the order in the facts
- T: t1, t2a, t2b, t3a, t3b, t4 (x6)
- R: r1, r2, r3a, r3b, r4 (x11)
- G: g1, g2, g3a, g3b (x15). Signal tokens: 3 projectors, 3 false (counted in the mod bag)
- C: c1, c2a, c2b, c3 (x20)
Each campaign also needs its progress sheet: winners, lost named pilots, branch. The rules are under "campaigns" in content/missions.json.
Check every pilot and upgrade key of the fixed squads against the sheet first: one of the small missions had the wrong pilot (m18 is maeva, not omm).

## Not usable
missions.bin holds converted community missions (their site was not reachable), not box sheets.
