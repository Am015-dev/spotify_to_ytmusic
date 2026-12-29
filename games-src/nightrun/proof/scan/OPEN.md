# Open after people round 3 (NR-MEN), word for word from four fresh judges; what was tried; the next way
1. **"Faces are masks: flat skin, dead eyes" (mark 2, all four judges).** Tried: mouth, brows and eyes move; sockets and shade painted into the map; half the light on skin. Next way: other heads, not more shade: one head of 4 000 triangles for the nearest foe only, a light point in each eye, and the camera nearer when he strikes. At 25 points a face cannot say more than its outline.
2. **"Recoil: whole-body twitch" (4th judge); "no visible recoil through the body" (3rd).** Tried: arm only, then chest and hips, then a middle value; no judge has seen the middle value. Next way: a recorded pistol shot as a clip in place of a push on four numbers (`rec` in avenue-street-cast.js).
3. **"Three red men are one man copied, same stance".** Tried: jacket red, grey or faded by dice. Next way: a second body for the gunman (one more entry in WHO: Male_Adult_17 or 12) and two different `g_idle` poses.
4. **"Enemies' clothes glow evenly, pasted on the night."** Tried: light from one side, dirt, darker to the ground. It pulls against the rule of +25. Next way: take Kai's lamp off them (`reach`, scan.js) and put a real lamp of the street behind each place where they fight.
5. **"Hardly any contact shadow" under foes far away.** Tried: dark spot under each sole, also on the shine of the wet road. Seen under Kai, weak at 100 points of height. Next way: the shadow map covers 13 m round the camera; a second small one for the fight.
6. **"Shield man is smooth plastic", "shield burns out white".** Tried: flat plates with seams, chips, dirt; flash halved. Still white when Kai fires at arm's length (people-3-laptop.jpg). Next way: a top limit for light in `pane()` (street-body-big.js).
7. **"Weapons vanish against the clothes."** Tried: foes' weapons twice as bright, knife held ahead. Next way: larger weapons, barrel at the player in g_idle.
8. **"Player's legs cross, narrow, while he shoots and runs."** Not tried: the steps come from the recorded gait.
0. **Rule of +25:** shield man median +23, gunman 6 of 9 moments. The pane at 1.4 times its old colour gave +9, at 4.5 times +23 (`scan.js`, `4.5:1`). Next way: his helmet above the edge of the pane, a lamp on it.
For NR-BLOWS (street-rag.js), found here and not touched:
9. "Green man folds double, arms dangling like a puppet"; "red man aims at the sky": while he is struck again and again the simulated body throws his hands to 1.6 m (23.7 to 23.9 s, dice 4321).
10. "Fallen man is an unreadable black heap."
For whoever changed parts/ since 03:22:
11. `qa/people-same-rules.js` is red: "cb is not a function" in the classic look, 2 of 3 lines. It is red without my files too (built from the same commit with my files of before).
