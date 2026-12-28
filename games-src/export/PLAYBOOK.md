# Playbook: a game that looks good, feels heavy and is clear to play
Short version for any project. Details: `wiki/START.md`.

## 1. Before anything is built
1. **Is it a game?** Count the real choices a minute. The most beautiful trial we made was called "mostly a film". Tapping at random must lose, a plan must win.
2. **One sentence for the picture:** "Night, rain, one yellow taxi is the only warm thing." One hero, one place, one light.
3. **One still picture first.** Nothing else until the person who decides says yes.

## 2. Four rounds, in this order
| Round | What | Finished when |
|---|---|---|
| 1 Still | one picture from the real game view, phone and laptop | yes from the owner |
| 2 Grey film | movement only, grey boxes, with numbers on screen | hits land, nothing slides |
| 3 Weight | lean before the turn, squat, rock back, sparks, sound, all from ONE list of hits | one feels which thing is heavy |
| 4 Full look | rounds 1 and 3 together, on the slowest device | speed holds, everything can still be read |
A job that stops at a beautiful still is a quarter done.

## 3. The ladder: one technique at a time
1 shape > 2 material (grain, bumps, shiny here and dull there) > 3 contact (dark corners, soft shadow) > 4 light that travels (haze, shafts) > 5 mirrors and water > 6 glow, film colours, blur.
- **Film curve and light come before all of this**: one warm sun, cool sky, no flat ambient light. Every later value is judged through them. Values, checks and traps for twelve passes: `wiki/3d-look/17-twelve-passes.md`.
- A pass nobody sees is too weak; a pass one sees first is too strong: halve it.
- A later step cannot repair an earlier one: glow over boxes stays boxes.
- **Do the largest surface of the picture first.** On a phone that is usually the ground.
- Each step gets a switch, the same view, and a sheet side by side. If nobody sees the difference at play size, it goes out again.

## 4. How to write a prompt
Never "realistic", "better graphics" or "film quality". Write **technique: verb, exact place**.
| Instead of | Write |
|---|---|
| make it realistic | Ambient occlusion: darken where walls meet the ground and under the car |
| better road | Wet asphalt: the lower half mirrors signs and tail lamps, sharp in puddles, drawn out elsewhere |
| add atmosphere | Volumetric fog: fill the canyon with dust, two rock shapes one behind the other in it |
| nicer light | One low sun in front of the camera, long shadows towards the viewer, everything else one cool tone |

One prompt changes one thing. Say what must NOT change (rules, camera, sizes, texts). Say how it is checked. Whole prompts: `wiki/3d-look/13-step-prompts.md` and `wiki/playbooks/PROMPTS-FILM-LOOK.md`.

## 5. Notes: how a draft gets good
From a maker who took a space battle from first draft to finished film in 36 hours with 58 notes (`wiki/3d-look/16-directing.md`):
- Print the picture number on every draft, then a note can be "at 412 I lose the ship".
- Say what is wrong, not how to repair it: "looks like plastic", "needs more weight".
- One reference picture beats a page of words.
- The AI looks at its own test pictures first and answers every note one by one, also with what is still not good.
- "Looks flat"? First turn the light to the side, then add shape. "Looks like plastic"? The shine is the same everywhere.
- Explosions: thick smoke first, fire only in the cracks. Large things break slowly.
- After "more" comes "less". Plan that round.
- An AI sees stills, no film: rhythm, shake and weight are judged by a person.
- To let it learn from a film: `code/scripts/watch-video.py film.mp4` writes down the words with their times and makes sheets with one picture of every scene, the time printed on it.

## 6. Rules for play that no look may break
1. **The eye stays:** what to do, where to touch and the button lie close together.
2. **Always clear what next,** also while waiting.
3. **Random taps lose.**
4. **Nothing missing:** every card, rule and piece is there.
5. Every press is SEEN within a tenth of a second.
6. A piece is about as large as its place on the board. Nothing covers what one must touch.
7. A phone shows only what this moment needs. We went from 14 things on the screen to 6.
8. The camera stands still while the player thinks. Under three flashes a second. "Reduced motion" gets stills.
9. The look changes no result: same dice and numbers with and without it.

## 7. Phone and speed
- Try it on the real phone after the FIRST step, not after the fifth.
- Dearest first when it is too slow: mirrors, fog, glow. Then draw smaller and enlarge.
- Draw nothing while nothing moves. Step down by itself, keep a way back to the simple look.
- Put a small fault box into test pages: it shows errors, lost 3D, memory and limits on the player's own device. Ours found in one picture what three rounds of guessing had not.
- Test with a saved game, an unusual choice, a reload and slow files, not only with the standard start.

## 8. Working with AI helpers
- One helper, one job, one thing to hand in, 30 to 60 minutes. The brief holds the task, exact files, limits and how it is checked.
- Each helper owns its files. Two never edit the same one.
- A helper reports the weakest point first. "Finished" is decided by somebody who did not build it.
- Simple jobs to a small model, clear code to a middle one, open design or anything that failed twice to the strongest.
- Never test the same unchanged thing twice. Unfinished work stays behind a switch.
- Say a cause only when it is proven. Otherwise: "my guess".

## 9. Before you show it
Watch it RUN for 20 seconds. Then ask, each 1 to 10, at least 8:
would I take the still for a photo? one hero? three layers of detail on every large surface? do lamps make the colours? wear where hands, wheels and water are? is everything readable at phone size?
