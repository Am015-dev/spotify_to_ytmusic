# Hollowbough: a first game in 4 stages (27 Dec)
- One continuous real game against Fern (easy), base box, real rules. Goods, city and points go on from stage to stage. 1 First card (goods, build), 2 Meadow (shared cards, free move-in, Prepare), 3 Spring (green cards pay, goals), 4 Summer (take 2 cards, Pass, points row by row, "Play the full game").
- It is short on purpose: it ends after Summer and says so. The deal is fixed by swapping cards; Fern leaves the taught cards alone. "I know this", undo of my last turn, own save, going on at the same stage.
- The title's first button is "First game: learn in 4 stages"; the old lessons are "Practise one rule" in the menu and under More.
- Script: node stages-test.js, real taps from the title to turn 1 of the full game at 402x724 and 1366x768: PASS. node first-test.js, 60 games: PASS; the computer in my seat won 56. No flat look to test (3D is only behind ?look=3d).
- Helper (no source, phone, screenshots): "Most points wins. A turn is one thing: send a worker for goods, or build a card. Meadow: 8 cards both can build. Green cards pay again." Fun 3 of 5. Then 3 turns of the full game with a plan (berries, cheap critters, berries into points).
- Repaired after the helper: goals always counted 0 cards; the lit Pass needed a second tap within 2.6 s; "which effect goes first" was squashed (also in the normal game). They got stuck at Pass, so they did not see the result card; the script did, after the repair.
- Still weak: a payment button says "Inn -3" for the Hostler Hedgehog; tokens are not called points on the cards; the city on the phone clips its lowest cards; cards drawn by chance (Pulley Lift, Toppled Hall) are not explained; no time was measured with a human.
- Older and the same without this change: lessons-test.js fails here, the menu scenario fails on its font check.
- Not published.
