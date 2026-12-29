# The fan gun alone, round 3, 29 Dec: NOT PASSED
Pictures: r3-strips.jpg (8 pictures 33 ms apart, before and now at level 1, 5, 10; last row a real flight, 67 ms apart), r3-close.jpg (402x874 at double sharpness), r3-strip-1.jpg (first strip). `?look=new&street=new&sky=avenue&film=0&shot=1`. Made with `qa/weapon-strip.js` + `.py`.

## Faults first
1. **Two fresh judges, 7 was needed. First: gun 3, shot 3, hit 2, view 4, whole 3. Second, after repairs: gun 2 to 3, shot 3 to 4, hit 3 to 4, view 3 to 5, whole 3.** Both picked ours out as home made in one second. No better whole mark in two rounds, so I stopped (rule 7). No recipe for the other fifteen was written, because this one did not pass.
2. **Many bolts fly over a foe's wing and do nothing.** The drawn foe is far wider than the circle that counts. That is a rule of size, not of my drawing.
3. **The gun is still too small.** The whole ship is about 155 of 402 points wide, one barrel 5 to 8. Both judges ask for fewer and thicker barrels; the rules fire 4, 6 or 8 fan shots.
4. **Level 1 and 5 are hard to tell apart while firing** (both judges); level 10 is clear. Both put the three in the right order.
5. **A hit still looks like an orange patch to a stranger**; dent and push were not seen by either judge, though both are drawn.
6. **Side effect on all weapons: foes standing close together are drawn smaller and nearer to their true place** (`room()` in avenue-game.js, the foe worker's rule, changed by me: they may step aside .22 of their half width, before .65). They can cover each other more than before; not judged.
7. **A hit is still moved more than half a metre to reach the hull in 77 of 260 cases** (112 before that change; middle .34 > .17 m, nine of ten within 2.30 > 1.11 m).
8. **Heavier:** 375 > 475 thousand triangles a picture, 30 > 33 draw calls in avenue-test (one run each). Speed on a phone or graphics card NOT measured. The laptop picture shows the level lamps slightly off the wing.
9. **Not checked:** a real phone, sound by ear, real movement, bosses, other ships (they keep the old tubes), two weapons at once, less movement.

## What changed
| point | now | proof |
|---|---|---|
| gun | one modelled piece on the nose: breech, belts, barrels, coils under steel, recoil; it is part of the ship's model, so it has its shadow and dirt | r3-close.jpg |
| surface numbers | own ones in the ship's shader: 12 lit coil, 13 gun steel; no clash found, no drawing error | avenue-test 0 failed |
| aim and shot | each barrel lies on the line the rules fly; nothing bent sideways by design. The tail of a bolt no longer starts behind its muzzle | r3-strips.jpg |
| hit | on the plate behind the end of the shot, stays on the foe: burst, glowing dent, plates off, push, smoke | r3-strips.jpg |
| sound | 155 of 155 hits have the hit sound in the same step of the game (by code, not heard) | robot flight, 40 s, 23 kills |
| line of fire | muzzle smoke goes back over the wings; the burst of level 10 still covers the near foe's wing | r3-strips.jpg |
| rules | damage, times, speed untouched | only film/ and qa/ changed |

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design NOT loaded: look only, no rule of play changed |
| 2 | no | owner's words read in the brief; his picture note-2337.jpg was not opened again and is not in the sheet, the before row is round 2 |
| 3 | yes | nothing of the rules touched; the level is still named on the screen |
| 4 | yes | place of hits measured before and after in the same flight, point 7; removing the reach of `room()` moved it |
| 5 | yes | barrels moved onto the line of the shots instead of bending shots; foes drawn nearer to where they count |
| 6 | yes | by code, 402x874, iPhone name, each run about a minute or less |
| 7 | yes | stopped after two judged rounds without a better whole mark |
| 8 | yes | NOT PASSED in the title, faults first |
| 9 | no | 18-code-only.md and 17-twelve-passes.md read, guns.jpg opened; the example's source was loaded, not read this round |
| 10 | no | outline, light, then surface; the example lay beside ours for the judges, not in every round of mine |
| 11 | no | passes not switched one by one, see below |
| 12 | no | gun has seams, wear, real shapes; the flash is still a flame of one colour |
| 13 | yes | real games only as pictures for the judges, kept outside the repository |
| 14 | no | strips of 8 pictures judged; nobody has seen it move |
| 15 | no | hit seen and its sound in the same step; pick-ups were not part of this round |

## The twelve passes, on the fan gun and its hits only
Judged by eye from r3-close.jpg, not by switching.
| pass | seen / not seen | where |
|---|---|---|
| 1 | seen | film curve of the street, not mine |
| 2 | seen | worn steel of the breech |
| 3 | not seen | bumps are in the shader, too fine at this size |
| 4 | not seen | steel and paint differ in colour, hardly in shine |
| 5 | seen | dark gaps between barrels and under the breech |
| 6 | not seen | the shadow of the gun on the nose is worked out, but I cannot point at it |
| 7 | does not apply | nothing thin |
| 8 | not seen | not checked for my shots |
| 9 | does not apply | no water below the surface |
| 10 | seen | edge of the collars |
| 11 | not seen | shots do not fade with distance |
| 12 | seen | coils, muzzles, wounds |

## Next (for the coordinator)
Another way, not more numbers, and it is not in my files: decide the SIZE. Either foes drawn as large as they count, or the circle that counts as large as the hull (changes the balance), then every bolt on a hull stops there. And a camera nearer to the ship, so that a gun can be seen at all. `games/` untouched, nothing published.
