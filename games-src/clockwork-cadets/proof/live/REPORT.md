# Clockwork Cadets, live (29 Dec): look NOT PASSED, the first named fault (the clump round the heart) is gone
1. **Faults left, largest first:** the suits still read as toys: seams, bare tin and rivets show only when zoomed, dents and belts do not read at phone size (about 45 points wide); the picture is soft on a phone (802 of 1206 points drawn); the goal's label can cover a beetle below the pad, a beetle on the pad hides it; in the bite picture the biter stands at the edge; floor discs, brick line, oil and flat portraits do not explain themselves or fit.
2. **Marks of three fresh judges, wanted 7:** look 3, 3, 3; what to do 6, 6, 5; tell apart 5, 4, 5; world 5, 4, 4; play on 4, 4, 4. Asked pair by pair, me, both partners and the heart are told apart at once: all six pairs in rounds 1 and 3, four of six in round 2. Three rounds done, so stopped. "Home made", seen in under a second, every time.
3. **What is new:** the heart hangs in a cage on a tall cart, over the heads, nothing shines through a suit; neighbours lean apart; four suits from cut, bent sheets with four outlines, bare tin limbs, leather belts, rivets in three sizes; three builds of beetle (the build means nothing in the rules); the phone camera is nearly straight again and holds me, heart and goal together; one more pass smooths edges.
4. **Counted by code in the first 45 waits of mission 1, phone, before -> now:** a suit stands before the heart itself 30 of 71 -> 0 of 64; beetles touch 108 of 3045 pairs -> 0 of 5108; suits overlap 40 of 116 -> 6 of 106; goal out of the picture 38 of 45 -> 3 of 45; a suit still covers part of the cart 34 of 125; 13 of 1038 beetle and suit pairs overlap, the worst beetle wholly hidden. Laptop, measured one round earlier: 0 before the heart, 0 beetles touching. Phone, choosing: 319,119 -> 289,838 triangles, 40 -> 45 calls. Hard edge steps with the new pass 418 -> 310. No speed is claimed, there is no graphics card here.
5. **Tests:** first game won by real taps at 402x724, 402x670, 1366x768 (these runs do not draw); rules 160 of 160, night safety, spaces, ui all passed; missions 0 and 2 to 10 opened and drew before the last two rounds of shapes. My camera first broke 402x670 (a lit start space under a panel), repaired in `src/board.js`. Not checked: a real phone, movement by a judge, missions 2 to 10 played.

Test page: `games/test/clockwork-night/` (the short link now opens the night look). Made by `tools/live-page.py`, measured by `tools/live-apart.js`.
**Another way for the next one:** at 45 points a suit cannot show sheet metal. Either a near camera only for the moments one watches (move, push, bite), or fewer and larger plates per suit. More surface work in this view is the loop.

## PICTURES
step-3.jpg | choosing, before and now, phone and laptop | suits toy-like, goal label lies between pad and next beetle, far beetles small
checks.jpg | a bite (left) and my move (right), phone | biter at the edge, I cover the foot of the cart
passes.jpg | choosing, each pass off alone, 11 different settings | 7 and 10 hardly change anything

`step-1.jpg` and `step-2.jpg` are the earlier rounds of the same turn.

## The 15 rules
| Rule | Answer | Proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; of fun-game-design only the beginning |
| 2 | yes | the clump and the heart behind heads first, same turn, same phone: step-3.jpg |
| 3 | no | the camera no longer turns 42 degrees and keeps the goal in view, but it moves once a round and the eye was not measured by laws.py; rules untouched, 160 of 160 |
| 4 | yes | tools/live-apart.js on the old and the new build, line 4 |
| 5 | yes | the heart was put higher and the see-through trick removed; the covered start space repaired in the rule that chooses the view |
| 6 | no | by code, each run under a minute, but the same tap test ran again after every change of the camera or the shapes |
| 7 | yes | second mark of 3: other materials (bare tin) instead of more shine; stopped after three |
| 8 | yes | NOT PASSED in the title, faults first |
| 9 | no | dark body with plates kept, sources of the examples not opened again in this job |
| 10 | no | camera, size, outline, light, then surface; real games stood beside ours for the judges only, the two examples did not |
| 11 | yes | `?pass=N`, passes.jpg, table below |
| 12 | no | seams, wear and dirt yes; judges still see plastic; flames of the fire cards not looked at |
| 13 | yes | set G6 only looked at by the judges, outside the repository |
| 14 | no | movement code kept, no strip of 8 pictures made or judged |
| 15 | no | no button or pick-up was changed or measured |

## The twelve passes
Moved = how far the picture changes (0 to 255) when that pass alone is off.
| Pass | Seen? | Proof |
|---|---|---|
| 1 film curve and light | seen | moved 40.4 |
| 2 noise | seen | 19.3 |
| 3 bumps | seen | 6.0; last judge: weak |
| 4 rough and shiny | seen | 4.4; last judge: weak |
| 5 dark corners | seen | moved 5.3; joints, under figures |
| 6 soft shadow | seen | 23.6; last judge: weak under the feet |
| 7 light through thin things | not seen | 2.2; wings only |
| 8 mirror | seen | 8.1; wet floor by the goal, last judge: weak |
| 9 water light | does not fit | nothing lies under water |
| 10 rim light | not seen | 2.1; turned down on purpose, it looked like neon |
| 11 haze | seen | 12.6; last judge: weak |
| 12 glow | seen | 4.0; heart, eyes, signs |
