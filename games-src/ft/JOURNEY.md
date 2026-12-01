# Sands of Qamar: The Journey

## What it is
- Start screen: **Start/Continue the journey**, **Journey map**, **Classic game**. Classic keeps the old menu (lessons, Play vs computer, Story mode, More ways to play) with everything open.
- 8 regions x 14 stages (13 + boss) = **112 stages**. Each stage is the real game with a goal and a twist. Data: one row per stage in `src/journey.js` `J_ROWS` (`'goal|ai|twists'`). To add a stage, add a row.
- **Features unlock one at a time** (`J_FEAT`): stage 1 = walk and claim only. Then Players (2), tribe powers (3), tile actions + market (5), bidding + log (7), selling (9), djinns (11), 3 seats (15), Crafters (29), Cutpurses (43), Wonder Cities (57), rare djinns (71), 4 seats (85), 5 seats (99).
  Until a feature unlocks, its dock/header buttons are hidden and that decision is made for you by the computer (`jAutoNow` in `src/journeyui.js`). The coach strip above the line shows the stage, the goal, what is new and the one next action. The glowing targets are the existing highlight.
- Goals: win, score N, win by N, win before round R, own N tiles / N tiles of a kind, goods points, coins left, djinns. Twists: gift/cut coins, rival purse, rival starts with goods or a djinn, short game, scarce market, round limit, double-counting tile kind, 2-5 seats.
- Rival strength 1-10 = new AI levels `j1`..`j10` (noise/depth/bid interpolated, `j10` = the existing hard).
- Stars: 1 = goal met, 2 = also win by 10+, 3 = win by 25+ (margin goals shift both).
- Prizes: coins per stage (first clear + new stars; replays pay 40%, losses 2), a chest per region boss (coins + a board frame skin), trophy room. Camp: **26 perks in 5 tiers**, bought with coins, equipped in slots (1, +1 per two regions cleared, max 5). Tiers open one per region chest.
- Saves: `localStorage['soq_journey1']`, every read/write in try/catch. Journey games are not written to the classic "Continue" save.

## Tests (code-first, no browser): `node --test games-src/ft/test/`
Data shape; difficulty rises inside a region, dips when a mechanic is new, resets each region; every stage is cleared by the expert bot within 20 seeded tries; stages 1-5 >= 90% for the novice bot; final boss <= 25% for the expert bot without perks; economy has no soft-lock; saves round-trip; twists and perks reach the engine. Headless runner: `test/jsim.js` (real engine + AI, seeded `Math.random`).

## Playtime: a MODEL, not a measurement
`node games-src/ft/journey-sim.js 8 pmed,hard` plays every stage 8 times per bot on the headless engine (4 processes, ~5,600 simulated seconds per wall second), then `node journey-sim.js model`:
hours = sum over stages of (expected attempts = 1/win rate, floor 8%) x (minutes per attempt) + star replays + perk grind.
Minutes per attempt = own decisions x 4 s (median) / 3 s (skilled) + rival decisions x 0.8 s + 25 s per attempt. Star replays: 15% of stages (median), 40% (skilled). Bots: median = `pmed` (no easing off), skilled = the better of `pmed` and `hard` per stage.

| player | journey | perk grind | total | min/attempt |
|---|---|---|---|---|
| median | 52.7 h | 0 h | **~53 h** | 11.6 |
| skilled | 47.4 h | 0 h | **~47 h** | 9.5 |

Honest caveats: seconds per decision are assumptions (no human timing data yet); bots are not people (the bot "skilled" is barely better than "median"); the median is ~3 h above the 40-50 h band. Perk grind is 0 because a full journey earns more coins (~6,700) than all perks cost (4,600). Raise perk prices if a grind is wanted.

## Not done yet
- Browser smoke test (stage 1 played by taps with the highlight follower, locked feature appears after its stage) is manual so far; no automated script in this commit.
- Wandering rival tribe and blocked tiles (rule modifiers in the brief) are not implemented; free re-bid / reroll perks are not implemented (perks are setup bonuses only).
