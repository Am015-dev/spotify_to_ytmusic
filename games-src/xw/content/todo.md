# Printed, not built

In the game since 27 Dec:
- 18 small-ship missions (m4 to m7, m9 to m11, m14 to m20, m18m, f1 to f3): mission-kit.js, mission-raids.js, mission-hunts.js, mission-view.js, test mission-rules-test.js.
- 20 missions with huge ships: m8, m13 (mission-huge.js), H (mission-supply.js), T (mission-frigate.js), R (mission-raider.js), G (mission-brood.js), test mission-big-test.js. A mission brings its table size (MSN[k].size, in feet) and huge:1.
- 4 campaigns with progress sheet, branches, rosters and what a battle leaves behind: campaigns.js (rules), campaign-view.js (page), campaign-sim.js (whole campaigns, computer against computer).
All sheets are read (content/missions.json). Source of the pictures: the mission guide PDF linked in elock.bin (63 pages, https://cdn.steamusercontent.com/ugc/2497886839268765711/430F0DF8B89B243C17D88E9CF392659D20EB7936/).

## Not built
- m12 (box x10): needs exactly three sides, each with its own edge and turn order. The engine knows two sides (G.fac, G.players, side 1-k). Squads are known: reavb is the third champion (49 points).
- C (box x20): c1, c2a, c2b, c3. c1 needs three rosters on the table and an ally picked in round 1, c2b two separate tables at once with ships that jump between them (one mat G, MATX x MAT today), all of them rosters with an active part and a reserve (sheets on pages 55 to 63 of the guide).

## Open "?" in what is built
- With how much energy huge ships start in m8, m13, H, T and R: no sheet says it. They start full, as in an epic battle. (G says it: none, unless the sheet gives 3.)
- r2: the sheet names no result when no attacker is left and nobody was taken aboard. Ours: a draw, which leads to r4 like the printed draw.
- t4: the token of a dud and the rock stay as printed; what an asteroid does to the ship that set off a live charge is not said. Ours: the rock is gone, so no second die.
- r4: the attackers may buy an Ox transport for their points. Our drawn squadrons never do.
- G: the sheets let both sides add cards to the champion and the carrier between battles. Ours keep the first ones.

## Faults of the epic battle found on the way, not touched (they change seeded epic games)
- ai.js aiPlan: the computer also plans the stern of a one-card huge ship, which sets the dial of the bow to its first maneuver: a transport, a brood carrier or a trader flown by the computer always banks left 1. In missions this is right (G.ms check).
- huge.js, hook 'save': damage beyond the last hull of a section goes on to the crippled section and destroys the whole frigate. In missions the rest is dropped (d.spared).
Both are one condition: take the G.ms check out and look at the epic win rates again.

## Not usable
missions.bin holds converted community missions (their site was not reachable), not box sheets.
