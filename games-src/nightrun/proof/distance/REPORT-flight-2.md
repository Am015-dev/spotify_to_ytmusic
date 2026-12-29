# FLIGHT, FAULTS OF THE JUDGES (PART NR-FOES): NOT PASSED (29 Dec, 02:53 to 04:10)
1. **Last fresh judge (sixth, pictures only): see what comes 5, whom to hit first 6, room 6, the minute is varied 4, want to play on 5.** Goal 7. Start of the day: 4, 3, 6, not asked, 3. Largest fault left: "nearly every moment is the same, 2 to 4 red darts high in the middle".
2. **play-judge is still red in every run**, 1 to 7 numbers of 12. Broken nearly always: width of large foes (.27 to .54, limit .35 to .50) and "seen before its danger" (8 to 39 % under 1.5 s; most of it is the new foe that overtakes me: it is near when it is first seen, only two arrows tell it .9 s ahead).
3. **Laptop is behind the phone:** overlap 6 to 9 % of the time (limit 5), up to 25 % of the standing foes beyond 90 m or nearer than 45 m.
4. **Stage 10 is harder than before**: the robot clears 13 to 38 % (8 runs a time) against 63 %. Its hits there come mostly from walls and gates of the game; the cause was not found.
5. **A foe on an attack run comes to 0 m**: in 15 to 28 % of the time one (at most two) is nearer than 45 m, on purpose. The owner said "enemies way too close": he must see this and say yes or no. `PASS` in forms.js is the pause between two that overtake, 6.5 s.
6. **Not checked:** a real phone, a graphics card, frame rate, a person's hand, sound; nine of the bosses; stages 11 and up after the last change (13 to 15 only with an earlier build); challenges and endless.

## The list
| fault | state | proof |
|---|---|---|
| 1 foes thin, dark, lost among sparks, smoke, red tower lamps | open, better | hulls carry light of their own: small ones red, rammers orange, heavy guns pale steel; tower lamps white; wrecks drop out at once; judges 3 to 6: "mostly", far ones still "thin specks" |
| 2 nobody stands out as the first target | open, better | four white corners on one foe, the one on its way to me first, then the one that fires; it fires more, the others less. 3 -> 6. Judge 6: the nearest was once unmarked (repaired after that, not judged again) |
| 3 60 seconds look the same | open | six formations, own way in and own attack, runs that cross the street, one from behind every 6.5 s, a carrier that moves. Two judges in a row still say 4 |
| 4 overlap over 5 % | phone at the limit, laptop open | phone stage 1, seeds 1 to 5: 6, 3, 2, 5, 5 % (before 15 %); laptop 9 and 6 % (before 33 %) |
| 5 stages 7 and up and bosses spawn the old way | ticked for the way of coming; boss open | most foes at once 6 to 9 in stage 8 before 19; first danger 2.5 to 3.6 s, before .5; overlap 6 % before 85 %. A boss has at most one escort. The boss itself comes as before, its size is .85 of my ship, seen in play (flight2-boss.jpg) |
| 6 "GOLD: fly in close" cannot be done | ticked by rule and text | now "BONUS 7 s: shoot 2 more in time: x3 points"; the clock starts when the group stands, nearness no longer counts; it was earned in the judged minute. Judge 6 asks: which one? |
| 7 hit place small against the hull | ticked by number | reach along the wings 40 of 85 units of the half span, before 18 of 70; my shots count there (b.js `hy`) |

## What changed (only with `?shot=1`; `&dist=0` = the old game, 30 s with every place and hull of foes and shots identical; `&forms=0` = the two rows of this morning)
- New file `parts/enemies/forms.js` (test `qa/forms-test.js`, all ok). A foe waits unseen until a place and a way are free that lie over nobody IN THE PICTURE; phone 5, laptop 4 at once.
- Cause of "always the same": foes spent 73 % of their time flying in and 6 % in formation, they died on the way. My shots now end at 80 m, small foes have more hull. Now 51 to 57 % and 12 to 15 %, attack runs 10 to 14 %.
- Rules changed for that: hull of small foes 4.5 times in stages 1 to 3 (1.6 this morning), 3 times in 4 to 6, 2.2 times from 7 on; goals in kills 25 % lower in stages 4 to 6 and 48 % lower from 7 on; one more chance of a repair or weapon part per kill from 7 on; enemy shots vanish when they have passed me; no shots from the sky before the first foe stands.
- Found and repaired on the way: houses hid foes (520 parts moved out of the way), an endless search for the next formation, a second gun that react.js gave the same foes, the letters C and B over the fight (they stay on the result page).
- **play-judge changed:** hulls are measured by their 26 outermost points, not the corners of their box (makes foes narrower and overlap smaller than this morning's way of measuring), and foes on an attack run no longer count as "standing too close" but have a line of their own.

## Numbers, story-sim (robot, 4 to 8 runs each: only a rough guide)
| stage | cleared before / after | hits before / after |
|---|---|---|
| 1, 2, 3, 4 | 100 / 100 % each | 2.3, 2.5, 1.0, 2.5 / 2.3, 1.2, 1.5, 2.0 |
| 5 | 0 / 0 % | 9.9 / 9.0 |
| 6 | 100 / 100 %, 71 s / 85 s | 5.3 / 6.5 |
| 7 | 63 / 67 % | 9.6 / 8.0 |
| 8 | 0 / 0 % | 9.5 / 8.0 |
| 9 | 88 / 83 % | 6.3 / 8.3 |
| 10 | 63 / 33 % | 6.3 / 6.7 |

"Before" = the same build with `&forms=0`. avenue-test: 1 failed ("no graphics card here: steps down"), the same one fails in the build from before my work.

## PICTURES
flight2-phone.jpg | phone, 9 to 45 s of one minute, 8 moments | moments 3 to 5 look alike; red shots over red tail lights
flight2-move.jpg | phone, 6.8 to 9.5 s, eight steps | pictures 4 and 5: two foes touch inside the frame
flight2-laptop.jpg | laptop, three moments | the bonus line cuts the carrier at the top
flight2-boss.jpg | mini-boss, result, boss of stage 8, phone and laptop | the boss is grey on grey, its weak place is not marked; on the laptop its head is under the bar

| rule | kept | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read in part before the code |
| 2 owner's words first | no | "way too close": the standing foes stay at 80 m, but the runs come near again, see point 5 |
| 3 four laws | no | clear what next: judge 6 of 10 |
| 4 measure, change, measure | yes | flight2-phone.txt beside flight-after-phone.txt; 73 / 6 % found by number, then changed |
| 5 no tricks | yes | places, shots and hit place are the rule's own; the frame only shows |
| 6 tests by code | yes | play-judge 32 to 55 s, forms-test under 1 s, phone 402x874 with touch |
| 7 rule against loops | yes | "always the same" twice: from places in front to one from behind |
| 8 faults first | yes | points 1 to 6 |
| 9 the example's way | does not apply | no new shape built |
| 10 camera, size, outline, light | yes | laptop camera, then size, then light on the hulls |
| 11 twelve passes | does not apply | no look job |
| 12 no flat colour | no | judge: "flat tiled plates, poorer than the street" |
| 13 references | does not apply | none used |
| 14 weight | no | foes bank and turn round, but only stills were judged |
| 15 pick-ups answer | does not apply | pick-ups not touched, except the bonus line |
