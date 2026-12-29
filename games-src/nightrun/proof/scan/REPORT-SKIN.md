# Nightrun on foot, PART SKIN: material of scanned people. NOT PASSED (last mark 5, needed 7), 4 of 4 rounds used
1. **Faults:** short and shaved hair still looks like a cap (cards torn at the edge, painted hairline); eyes look empty; the grey beard has no depth; light through the ear is too weak to be noticed in the last picture; skin shine on brow and nose is still a little greasy.
2. **Not done, not checked:** the street does not use the file yet (`scan.js` of PART PEOPLE has a skin of its own), so no picture in the street, on foot or after the first blow exists with it; never seen on a real phone or laptop card, only on a software card; no speed measured.
3. **There now:** `film/scan/skin-glsl.js` (skin, eye, mouth, hair painted / cards / layers, cloth, leather, hard, rubber, metal, rain, sweat, phone version), test page `skin-test.html`, bake `skin-bake.mjs`, maps `skin-maps.py`, pictures `skin-shoot.js`. How to take it over: the first 12 lines of `skin-glsl.js`.
4. **Cost, counted:** head 16 reads of pictures a point (phone version 11), up to 2 more in rain; one more small picture (256x256x5) made at the start. Hair in layers: draw ONLY the scalp (5,590 of 19,076 triangles of the third man, times 18 layers = 100,000; about a quarter of that without `fine=1`); the test page wrongly draws the whole bust for each layer. Test data 5.7 MB, never loaded by the game.
5. **Next, for PEOPLE:** call skHead / skBody in `scan()` instead of its own skin; hood, cap or mask for everybody who has no curls, that hides the largest fault.

Judges, each fresh, three unnamed pictures (ours, a shooter, the target G6), people only: round 2 = 4.5, round 3 = 5, round 4 = 5. All of them recognised the two other games, so the test was not fully blind; all saw ours at once because of the empty background, and with that counted JUDGE.md allows 3 at most.
Round 4 brought no better mark than round 3 (the second judge gave the shooter 6.5, the last one 5). Largest faults left, in the last judge's order: the shaved head is a smooth cap with a hard edge; white wet patches on brow and neck like varnish; red light lies as a flat stain with hard edges and drowns the skin; empty stares, weak shade of the lid; clumpy short hair, even ball of curls, weave of the tan jacket too coarse and too regular.
Pictures: `skin-1.jpg` (library's own plain light above, first material below), `skin-2.jpg`, `skin-3.jpg` (last), `skin-passes.jpg`, `skin-materials.jpg`.

| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read before the first line of code; fun-game-design not: nothing is played here |
| 2 | no | the owner's complaint (faces like clay) is repaired on three heads in skin-3.jpg, not yet in the same place in the street: PEOPLE must wire it |
| 3 | does not apply | a material changes no rule and no help of the game |
| 4 | yes | hair and skin told apart by measured colour (scalp under .025 bright, skin over .034), after two guesses had failed; every pass switched off singly: skin-passes.jpg |
| 5 | yes | glow through the whole head was removed by asking for the shadow right behind the ear, not by turning it down |
| 6 | no | pictures by code, each set under a minute; phone only as `low=1` at 402x874 on a software card, not as an iPhone in play |
| 7 | yes | hair named twice: cards given up for curls, layers over the skull instead; four rounds, then stop |
| 8 | yes | faults are line 1; NOT PASSED in the title |
| 9 | no | 18-code-only.md read, the example's source not opened: its people do not exist, method for skin is our own |
| 10 | no | G6 beside ours only for the judges, not in every round by me |
| 11 | yes | `?pass=N` on the test page, skin-passes.jpg, table below |
| 12 | yes | weave, leather grain, pores, wet shoulders: skin-materials.jpg |
| 13 | yes | G6 used for light colours and skin only; no picture or name of it in the repository |
| 14 | does not apply | nothing moves in this part |
| 15 | does not apply | no button, no pick-up |

Share = points of the picture that change by more than 6 of 255 when this one is off.
| pass | seen / not seen | where |
|---|---|---|
| 1 | seen | film curve of the street, whole picture, 99.6 % |
| 2 | seen | pores on the lit cheek and brow, weak: 2.2 % |
| 3 | seen | wrinkles, brow, lips, 11.9 % |
| 4 | seen | shine on brow and nose, eyes go dull without it, 2.6 % |
| 5 | seen | between the lips, inside the ear, under the collar, 5.2 % |
| 6 | seen | jaw, neck and collar under the red lamp, 27.3 % |
| 7 | not seen | 2.3 %, only at the ear, a stranger would not notice it in this pose |
| 8 | seen | collar and dark side of the face, weak: 3.8 % |
| 9 | does not apply | no water over ground on a person |
| 10 | seen | edge of cheek and shoulder against the dark, 7.7 % |
| 11 | does not apply | air belongs to the street, the test page has none |
| 12 | seen | red glow round the lit cheek, 9.1 %; made by the page, not by the material |

| source | page | licence | changed how |
|---|---|---|---|
| Male_Adult_05, 12, 04 of the Rocketbox library | github.com/microsoft/Microsoft-Rocketbox | MIT, text in `film/scan/skin-test/LICENSE-library.md` | cut to a bust, stance and face set, triangles divided, open and thin places worked out, maps as webp 2048 / 1024, gloss put into the normal map |
