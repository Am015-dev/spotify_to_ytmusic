# Printed, not built

In the game since 27 Dec:
- 18 small-ship missions (m4 to m7, m9 to m11, m14 to m20, m18m, f1 to f3): mission-kit.js, mission-raids.js, mission-hunts.js, mission-view.js, test mission-rules-test.js.
- 20 missions with huge ships: m8, m13 (mission-huge.js), H (mission-supply.js), T (mission-frigate.js), R (mission-raider.js), G (mission-brood.js), test mission-big-test.js. A mission brings its table size (MSN[k].size, in feet) and huge:1.
- m12 (box x10), three sides: mission-three.js. C (box x20), 4 missions: mission-trade.js. Test for both and for the epic repairs: mission-three-test.js.
- 5 campaigns with progress sheet, branches, rosters and what a battle leaves behind: campaigns.js (rules), campaign-view.js (page), campaign-sim.js (whole campaigns, computer against computer).
All sheets are read (content/missions.json). Source of the pictures: the mission guide PDF linked in elock.bin (63 pages, https://cdn.steamusercontent.com/ugc/2497886839268765711/430F0DF8B89B243C17D88E9CF392659D20EB7936/).

## How the third side works
- MSN[k].facs with three entries = three sides (G.fac, G.players, G.pts have three, too). order = the order of play (G.ord). hooks.js: SIDES(), iRank, rivalOf (who is "the opponent" when a card needs one player: the next side in the order of play that still flies). Role 2 sits on side G.ms.T.
- mix:1 = one command flies ships of several factions (campaign C): facOf(ship) is the faction, s.side the command.
- tables:2 = two separate tables on one mat: SEAM in geo.js is the strip between them; enemiesOf, friendsOf, baseDist and arcReach see only their own table.

## Not built
Every printed mission is in the game.

## Open "?" in what is built
- With how much energy huge ships start in m8, m13, H, T and R: no sheet says it. They start full, as in an epic battle. (G says it: none, unless the sheet gives 3.)
- r2: the sheet names no result when no attacker is left and nobody was taken aboard. Ours: a draw, which leads to r4 like the printed draw.
- t4: the token of a dud and the rock stay as printed; what an asteroid does to the ship that set off a live charge is not said. Ours: the rock is gone, so no second die.
- r4: the attackers may buy an Ox transport for their points. Our drawn squadrons never do.
- G: the sheets let both sides add cards to the champion and the carrier between battles. Ours keep the first ones.

- m12: the printed squad totals (48, 47, 49) do not match the printed cards (52, 53, 51 by the card list); the cards are the printed ones.
- m12: a red maneuver revealed while stressed is replaced by "the opponent": with three sides ours is the next one in the order of play.
- m12: the sheet has no draw; ours: all champions lost at the same skill step is a draw.
- C: with how much energy the cruiser starts in c3 is not said: full, as in an epic battle. In c1, c2a and c2b the sheets fill the ship card only.
- c2b: the sheet names no winner when three prisoners are out of reach (cruiser gone, or no rescuer left on its table). Ours: the outlaws win.
- c2b: a rescuer that flies off the mat counts as destroyed with its prisoners. c1: a cruiser that flies off the mat counts as destroyed.
- C: rosters are drawn inside the printed limits, with a button for another draw; the player picks what moves from the reserve to the active part. The printed rule lets a player write the lists.

## Faults found on the way, not touched
- ai.js scorePose: when a mission leaves the computer without any enemy on the mat, its ships prefer to fly off the edge (the distance to nobody counts more than the edge). Seen in m8. The new missions switch it off with alone:1; without the switch m8 changes its seeded games.

## Not usable
missions.bin holds converted community missions (their site was not reachable), not box sheets.
