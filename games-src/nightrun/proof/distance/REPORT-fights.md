# Nightrun on foot, PART NR-FIGHTS: NOT PASSED (29 Dec 2026)
Fresh judge, stills of step 3: 4 / 4 / 5 / 5 (needed four times 7). Three of his faults were repaired after that (step 4); no judge has seen step 4. What stays open: `OPEN-fights.md`.

## Faults that remain (worst first)
1. **Station: the gunman on the landing stands outside the phone's picture** once Kai is close; the mark points at the wall.
2. **The van as cover is not proven.** No robot ever stood behind it: 0 shots stopped in the check. Only that nobody walks through it is measured.
3. **One of five phone seeds is red** (seed 4): Kai's height lies outside 30 to 34 % for just over 5 % of the time. When the shield man rams him he is thrown towards the camera (up to 46 %).
4. The kiosk man is cut by the left edge in the moment he breaks out.
5. The first two fights (kiosk, garage) are the most alike: both a lit box at the left (judge).
6. The shield fight is long: about 30 s for a player who guards but shoots little.
7. The fallen lie between Kai's feet and under the stick (judge); not touched here.
8. Not measured: a real iPhone, real thumbs, the sounds by ear, laptop seed 2 (it ran out of time twice; seed 1 is green).

## The seven fights (`parts/street/fights.js`, `?fights=0` = as before)
| section | place and side | answer |
|---|---|---|
| Shops | runner breaks through the glass of a lit kiosk, left | punch |
| Garage | van on the lane, gunman behind it; shield man out of the garage door, left | cover, then guard |
| Site | gunman on a container under a lamp, partner below; group beside a barrel | step aside; barrel or bomb |
| Market | stalls; big man; then the light goes out and the dog comes, red eyes | dash; jump |
| Crossing | shield man left and runner right, one after the other | guard, then punch |
| Station | ninja down a stair; gunman on its landing, jumps down when Kai is under him | step aside |
| Door | the doorman, half the light gone | as before |

## The other points of the job
- **Time that reads:** each man walks up slowly (1.5 m/s), holds his pose .8 s with a sound, strikes, goes back. Shortest pose measured .8 s. Each one shows its answer and lights the button, every time.
- **Kai 30 to 34 % high**, camera higher, `LIM` in play-judge.cjs changed to that. Buttons lie on empty road.
- **"GO RIGHT"** is now "RUN DOWN THE STREET". **BOMB THE GROUP** marks every man of the group in yellow.
- **Man lost after a blow:** foes within 7 m but not in the picture: 0 to 1 % of the time.
- **Start again** at the last section reached: five sections saved; pressed by its own button in the test. No free heart for it.

## Two older faults found on the way
- The walking dog could be shot: "tired" was unset, not false, and the hit test asks for exactly false. Its fight lasted about a second.
- Kai's gun pointed at a barrel's foot when a man stood in another lane: every ball went into the road. Pistol balls also died of age at about 6 m, not 8.

## Numbers
| check | result | build |
|---|---|---|
| play-judge phone, seeds 1 to 5 | 4 green, seed 4 red | step 3 |
| play-judge laptop, seed 1 | green | step 3 |
| hunt-foot | green | step 4, merged |
| qa/fights.cjs (new, about 35 s) | green | step 4, merged |
| balance, 20 runs each: good / random / walking only / good without punch | 19 / 0 / 0 / 17 arrive | step 3 |

Step 4 changed words, lamp and brightness, no rule. Good robot before this job: 20 of 20. Early runs of this job had fewer hits on him (23 in 10 runs; 78 in 20 before), so blows are rarer; hits on the final build were not counted.

I changed the judge: limit of Kai's height; a man still behind the glass does not count; a man on a roof is measured where he stands; with PICS=0 it draws nothing and works out every second picture.
Camera shared with NR-BLOWS: while Kai is rammed it follows at 14, not 5 (their number); else he filled half the picture.

## PICTURES
proof/distance/fights-phone.jpg | one sheet, eight fights, phone; 1 to 3 and 8 are step 3, 4 to 7 step 4 | 1: kiosk man cut at the left edge; 2: shield reads as a shop sign; 3: barrier fills the front; 4: Kai covers the big man's left arm; 5: still dark round the feet; 6: shield man glows like plastic; 7: gunman missing, mark on the wall; 8: a body fills the lower edge

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read in their main part |
| 2 | yes | fault 2 of REPORT-foot.md first, same phone 402x874 |
| 3 | no | random and walking lose (0 of 20), but "what next" got a 4 from the judge |
| 4 | yes | dog, gun and camera faults traced by number before the change |
| 5 | yes | rules repaired (unset value, aim, camera), no help that drives |
| 6 | no | fights.cjs 35 s; play-judge 80 to 160 s and hunt 95 s are over the minute |
| 7 | yes | overlap: three tries with numbers, then another way (side lane only on the phone, until the first blow) |
| 8 | yes | NOT PASSED on top |
| 9 | does not apply | play job; new things are plain boxes of the street's own kind |
| 10 | does not apply | no look round; only camera height changed |
| 11 | does not apply | no look pass in this job |
| 12 | no | kiosk, container and stair have edges, lamps and housings, but no wear of their own |
| 13 | yes | no pixel or shape taken from another game |
| 14 | no | stills only, no strips of 8 judged; the jump down from a roof has no pose of its own |
| 15 | no | five announced answers light their button; sounds counted as played, not heard |
