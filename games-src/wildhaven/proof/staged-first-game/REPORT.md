# Wildhaven: first game in 4 stages (27 Dec 2026, not published)
1. Stages: Your first animal / Money and a break / Save the wild / The finish. One real game, seed 365 = the deal of film 1; Suggest marks the same 2 animals and 2 sponsors; same first pen and first animal.
2. Stage 4 moves the finish line from 114 to about 30 steps (the engine's own short track, said on the card), so the end is seen. Everything before it runs on 114, as in the film.
3. Code: src/first.js, first.css; hooks in play.js and table.js. Undo goes back whole turns, Continue names the stage, "I know this" skips, old lessons = "Practise one rule".
4. Faults of the two newcomers: break track visible on the phone while drawing; "Free move" says what slot 5 and slot 1 mean; hints name the animal and the true reason. Also repaired: "Go on" pressed early could leave the rival's pause on for ever.
5. Proof: tests/first-stages.js, real taps from title to result: 402x724 and 1366x768 in 3D, 402x724 flat, all pass, about 70 s. Undo, skip and full game checked at 375x667 and 1366x768. Journey test 256 of 256, newcomer tests pass; lesson-pointers has the same 8 failures as before this change.
6. Helper (had read no source) in their words: "markers walk toward each other ... furthest past wins"; a turn is "play one action card", "number = its strength, after use it drops to 1"; a full break track pays every zoo. 3 turns of the full game with a plan: all three worked.
7. Repaired after the helper, not shown to a second one: hints without a name, hand limit, "visitors", project only once, secret goals.
8. Still weak: stage 4 is long (helper: 8 turns, not finished; the script needs 9 to 11). Reputation, universities, partner zoos and map signs are hardly taught. The II mark looks like a pause sign. A hand of 5 is cut at the phone's edge.
Pictures: phone.jpg, laptop.jpg.
