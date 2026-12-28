# 19. Fixed references, so that no look job runs in a loop (owner's idea, 28 Dec 23:11)
"Maybe you should provide some reference videos images so you don't end up in a loop?" Until then the workers on the street had stills of a taxi and a spaceship, and no picture of a person in a street.

## The references for Nightrun on foot
Pictures stay in your scratch folder, never in the repo (public; other people's work). Load each once, one after the other with pauses (Wikimedia answers 429 when asked quickly). Pexels and Pixabay refuse automatic access: leave them.
| Name | What it fixes | Where |
|---|---|---|
| R1 TARGET STILL "Rainy night in San Francisco" (CC BY-SA 2.0) | composition and light: person from behind, a third from the left, wet pavement running into the depth, wall on one side, tram on the other; warm orange far, cold blue near, the person nearly a dark shape with one warm edge; mirror only in broken patches | commons.wikimedia.org, File:Rainy night in San Francisco (52768468996).jpg |
| R2 MOVEMENT, taxi film | camera and speed: github.com/ezjones/cab-9-chase, docs/4-final.gif, the same seconds in grey in docs/2-grey-choreography.gif | step through the frames |
| R3 DENSITY, space battle | how much flies about in a fight: github.com/ezjones/space-battle, docs/dogfight.gif | step through the frames |
| R4 PEOPLE | the owner's own frames, games-src/anims/mainhattan-nightrun/sheets | in the repo |
| R5 puddle at night: "DFC 0505 Neon-lit city street at night reflected in a rain puddle" (CC BY-SA 4.0) | the ground: mostly black, the mirror is torn, never a grey sheen | commons.wikimedia.org |

## What the measuring said (480x270, mean of frames)
| | median | black under .06 | bright over .6 | colour strength |
|---|---|---|---|---|
| taxi film | .32 | 0 % | 12 % | .29 |
| taxi, four stills | .20 to .38 | 0 to 9 % | 5 to 12 % | .18 to .45 |
| space battle film | .10 | 41 % | 5 % | .48 |
| R1, the target still | .25 | 1 % | 20 % | .58 |
| our street, six moments of 23:00 | .26 | 7 % | 6 % | .27 |
Brightness and colour strength are already the same as the taxi's: **"make it darker" is a loop, do not start it.** Beside R1 ours lacks strength in two colours (orange against blue, .58 to .27) and real bright lamps (20 to 6 %): few lamps, but strong ones. What else differs, seen frame by frame:
1. the horizon is never level: 10 to 25 degrees of roll, another angle every second; ours is level all the time
2. the hero is 35 to 50 percent of the width; ours 10
3. behind the hero nothing is sharp: lines of light along the way of the camera; ours is sharp to the last sign
4. each moment has ONE colour over the whole picture (red, then blue, then gold), given by a lamp that passes; ours has six colours at once
5. every frame has 50 and more small bright pieces in the air (sparks, rain, lights); ours has a few rain lines
In a game the roll stays under 6 degrees while the player aims, more only in a dash, a hit, a landing; "less movement" switches it off.

## The rule against loops
1. Before work: name the reference and the ONE difference of this round (from the list above, largest first).
2. After work: reference, before, after, same size, in one sheet. A fresh judge names the largest difference that is left.
3. Two rounds without a better mark, or the same difference named twice: STOP. Not a third try with other numbers; write what you tried and choose another way (other camera, other technique, less in the picture) or hand it back.
4. A fault that measuring shows as equal to the reference is closed.
5. The owner's own picture of what they want, if they send one, comes before all of these.
