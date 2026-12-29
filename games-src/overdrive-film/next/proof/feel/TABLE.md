# FEEL, measured (phone buttons, fixed steps, no pictures drawn; tools robots.cjs, city-robots.cjs, drive-feel.cjs, feel-touch.cjs)
Robots do not stand for people: poor .5 s, middling .25 s, good .15 s reaction, buttons pressed or not pressed, nothing between.

## Why nothing won: one cause at a time, in the old build (nord, grand, pana, synt; 3 races each)
| switched | places | reading |
|---|---|---|
| nothing changed | see below, 1st to 7th | the fault |
| only the steering help off | nothing: 888 888 888 888, two: 888 888 888 888 | **the cause**: the help held the lane, took the bend AND lifted and braked before it (9.8 s of braking a race) |
| only the waiting of the rivals off | nothing: 242 443 664 356, two: 282 464 545 344 | adds to it, is not the cause |
Two more gave the win away: the tank filled by itself (20 to 30 points of it in ten seconds) and a wall touched flat cost almost nothing.

### BEFORE, 4 races each at 60 and at 17 pictures a second

| robot | pictures/s | races | mean place | won | 8th | s behind middling | walls | s on walls | boosts | slides | brakes by itself, s |
|---|---|---|---|---|---|---|---|---|---|---|---|
| nothing | 60 | 48 | 4.4 | 8 % | 12 % | +11.6 | 0.0 | 0.0 | 0.0 | 0.0 | 7.0 |
| nothing | 17 | 48 | 4.2 | 8 % | 12 % | +11.1 | 0.0 | 0.0 | 0.0 | 0.0 | 7.3 |
| two | 60 | 48 | 4.3 | 2 % | 14 % | +11.4 | 0.0 | 0.0 | 1.9 | 0.0 | 6.9 |
| two | 17 | 48 | 4.4 | 4 % | 12 % | +10.9 | 0.0 | 0.0 | 1.9 | 0.0 | 7.3 |
| gas | 60 | 48 | 4.4 | 8 % | 12 % | +11.6 | 0.0 | 0.0 | 0.0 | 0.0 | 7.0 |
| gas | 17 | 48 | 4.2 | 8 % | 12 % | +11.2 | 0.0 | 0.0 | 0.0 | 0.0 | 7.2 |
| random | 60 | 48 | 6.2 | 0 % | 35 % | +18.1 | 8.1 | 3.1 | 68.6 | 27.2 | 4.7 |
| random | 17 | 48 | 5.9 | 0 % | 25 % | +17.8 | 8.2 | 3.7 | 66.8 | 25.4 | 4.8 |
| poor | 60 | 48 | 3.5 | 18 % | 6 % | +7.5 | 5.1 | 0.6 | 30.5 | 10.3 | 3.0 |
| poor | 17 | 48 | 3.2 | 18 % | 2 % | +8.0 | 4.1 | 0.6 | 24.1 | 8.0 | 2.9 |
| middling | 60 | 48 | 1.5 | 68 % | 0 % | +0.0 | 0.3 | 0.0 | 53.4 | 1.2 | 7.7 |
| middling | 17 | 48 | 1.4 | 72 % | 0 % | +0.0 | 0.1 | 0.0 | 48.5 | 1.2 | 7.8 |
| good | 60 | 48 | 1.3 | 79 % | 0 % | -0.7 | 0.1 | 0.0 | 50.8 | 0.9 | 9.4 |
| good | 17 | 48 | 1.3 | 77 % | 0 % | -0.2 | 0.1 | 0.0 | 47.1 | 0.8 | 9.0 |

Places race by race (60, 17 pictures/s)

| track | nothing | two | gas | random | poor | middling | good |
|---|---|---|---|---|---|---|---|
| nord | 3442 3442 | 3322 5442 | 3442 3442 | 3658 6534 | 5342 2385 | 2313 2112 | 1122 2111 |
| grand | 4756 3556 | 7542 5832 | 4756 6756 | 6547 6564 | 2212 1123 | 1111 1111 | 1111 1112 |
| pana | 2454 2454 | 3415 3433 | 2454 2454 | 5348 6878 | 2325 1413 | 1111 1111 | 1111 1111 |
| sachs | 5326 2326 | 2335 4336 | 5326 2326 | 8647 7748 | 7667 5646 | 1211 1113 | 1211 2112 |
| akro | 6143 5143 | 3446 3335 | 6143 5143 | 8446 6525 | 1233 3414 | 2111 1111 | 1114 1111 |
| synt | 6343 1343 | 5534 4767 | 6343 1343 | 5868 7527 | 2131 2311 | 2411 1121 | 2211 1221 |
| hafen | 4127 3127 | 3343 5331 | 4127 3127 | 8647 3347 | 3655 3355 | 1135 2212 | 3211 1113 |
| fraport | 7265 6265 | 3644 5756 | 7265 5265 | 7866 5768 | 3321 4433 | 1111 1111 | 1111 1111 |
| sky | 4314 3314 | 3523 3222 | 4314 3314 | 5768 6785 | 7876 5555 | 3232 1312 | 1111 1212 |
| kifi | 1334 3334 | 4442 4614 | 1334 3334 | 7722 7735 | 1452 1312 | 2113 4122 | 1313 1114 |
| fra_ufer | 8888 8888 | 8888 8868 | 8888 8888 | 8888 8888 | 3822 3232 | 1111 1111 | 1111 3111 |
| ath_akti | 6868 6868 | 7888 8583 | 6868 6868 | 8888 8858 | 1118 2362 | 1111 1311 | 1111 1111 |

### AFTER, 10 races each at 60 and 10 at 17 pictures a second

| robot | pictures/s | races | mean place | won | 8th | s behind middling | walls | s on walls | boosts | slides | brakes by itself, s |
|---|---|---|---|---|---|---|---|---|---|---|---|
| nothing | 60 | 120 | 8.0 | 0 % | 100 % | +38.0 | 6.7 | 87.0 | 0.5 | 0.0 | 0.0 |
| nothing | 17 | 120 | 8.0 | 0 % | 100 % | +38.1 | 6.7 | 87.0 | 0.5 | 0.0 | 0.0 |
| two | 60 | 120 | 8.0 | 0 % | 100 % | +37.8 | 6.8 | 87.1 | 0.9 | 0.0 | 0.0 |
| two | 17 | 120 | 8.0 | 0 % | 100 % | +38.3 | 6.9 | 86.9 | 0.9 | 0.0 | 0.0 |
| gas | 60 | 120 | 8.0 | 0 % | 100 % | +38.0 | 6.7 | 87.0 | 0.5 | 0.0 | 0.0 |
| gas | 17 | 120 | 8.0 | 0 % | 100 % | +38.1 | 6.7 | 87.0 | 0.5 | 0.0 | 0.0 |
| random | 60 | 120 | 8.0 | 0 % | 100 % | +37.0 | 20.7 | 46.8 | 15.0 | 23.3 | 0.1 |
| random | 17 | 120 | 8.0 | 0 % | 100 % | +37.6 | 20.8 | 47.3 | 15.6 | 22.2 | 0.2 |
| poor | 60 | 120 | 6.6 | 0 % | 41 % | +14.1 | 10.2 | 6.2 | 15.4 | 15.9 | 0.0 |
| poor | 17 | 120 | 6.6 | 0 % | 40 % | +13.9 | 9.8 | 5.8 | 15.2 | 15.6 | 0.0 |
| middling | 60 | 120 | 2.5 | 24 % | 0 % | +0.0 | 3.3 | 1.9 | 13.9 | 10.7 | 0.0 |
| middling | 17 | 120 | 2.4 | 28 % | 0 % | +0.0 | 3.3 | 1.8 | 13.6 | 10.2 | 0.0 |
| good | 60 | 120 | 1.6 | 62 % | 0 % | -5.2 | 2.0 | 1.2 | 17.5 | 11.8 | 0.0 |
| good | 17 | 120 | 1.6 | 65 % | 0 % | -4.7 | 2.0 | 1.4 | 17.0 | 11.4 | 0.0 |

Places race by race (60, 17 pictures/s)

| track | nothing | two | gas | random | poor | middling | good |
|---|---|---|---|---|---|---|---|
| nord | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 6457888886 6458878688 | 6232345311 1235323112 | 1111112111 3112111111 |
| grand | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8778878388 8877876485 | 2335224335 2531253131 | 1151124113 2122132121 |
| pana | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8777868788 8868878783 | 2121221231 3223114121 | 1122111111 1111111111 |
| sachs | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888788 8688888787 | 2322142311 2232151121 | 2212111111 1221212211 |
| akro | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8774278655 4577588788 | 2132121221 1442233231 | 1112121111 1111111111 |
| synt | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 7877888788 8586868878 | 2412422111 2125334111 | 1121211121 1323121221 |
| hafen | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 6767578666 5678666867 | 1122212112 2232111212 | 1221111111 1111111122 |
| fraport | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 5432876274 7344737444 | 3332143312 2122112223 | 1222142112 4323141121 |
| sky | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8887878877 7877887878 | 2436254333 1334344142 | 1122121111 2121121112 |
| kifi | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 5377545658 8347765745 | 1223243142 3235411131 | 1223123141 1222121121 |
| fra_ufer | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 5884868886 8888785888 | 4134123525 1322522325 | 1821111251 1111111211 |
| ath_akti | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 8888888888 8888888888 | 7388364774 6755553385 | 4643331644 5642223235 | 2432431244 1255171151 |

A race not finished 40 s after the first is over (rule of the game), so "s behind" of the first four robots is cut at that.

## City race, final code, 2 races each, 5 cars
nothing 5 5, two boosts 5 5, gas only 5 5, random 5 5 (0, 1, 26 to 79 and 36 to 48 % of the way when it ends); the same in 3 races each one version earlier. Rivals waited up to 70 % and took the player's own average as their speed: removed. Middling robot 5 5, not finished: it hangs on house corners 17 times a race, so whether a middling person comes 2nd to 4th is NOT known; the good one won 3 of 3 one version earlier.

### BEFORE

| | 60 pictures/s | 30 pictures/s | 17 pictures/s |
|---|---|---|---|
| touch to first turn seen, ms (touch in the middle between two pictures) | 25 | 17 | 29 |
| touch to full turn, ms | 108 | 117 | 147 |
| let go to straight again, ms / metres it runs on | 1550 / 2.5 | 1533 / 2.5 | 1529 / 2.0 |
| sideways in a tap of .1 / .2 / .4 s at 100 km/h, m (swing back) | 0.3 (0.4) / 0.8 (0.5) / 2.7 (1.3) | 0.3 (0.4) / 0.8 (0.5) / 2.7 (1.3) | 0.3 (0.4) / 0.5 (0.5) / 2.1 (1.1) |
| sideways in a tap of .1 / .2 / .4 s at 180 km/h, m (swing back) | 0.3 (0.3) / 0.8 (0.5) / 2.4 (1.1) | 0.3 (0.3) / 0.7 (0.5) / 2.4 (1.1) | 0.2 (0.4) / 0.4 (0.4) / 1.8 (0.9) |
| sideways in a tap of .1 / .2 / .4 s at 250 km/h, m (swing back) | 0.2 (0.3) / 0.6 (0.4) / 2 (0.9) | 0.2 (0.3) / 0.6 (0.4) / 2 (0.9) | 0.2 (0.3) / 0.4 (0.4) / 1.6 (0.7) |
| boost: speed after .4 s / most, % | 12 / 32 | 13 / 32 | 11 / 29 |
| boost: ms to 90 % of the gain / lasts, ms | 1300 / 1283 | 1333 / 1267 | 1353 / 1353 |
| boost: view opens, degrees / camera falls back, m | 6.8 / 5.3 | 6.8 / 5.2 | 6.7 / 5.0 |
| camera to car at speed, m | 9.3 | 9.3 | 9.5 |

Bends that ask for a brake or a slide at top speed: grand 2 of 10, hafen 4 of 10, fraport 2 of 5, sky 1 of 5, nord 4 of 8, sachs 4 of 8, akro 5 of 10, synt 5 of 11, kifi 5 of 7, pana 8 of 12, fra_ufer 0 of 7, ath_akti 0 of 4

### AFTER

| | 60 pictures/s | 30 pictures/s | 17 pictures/s |
|---|---|---|---|
| touch to first turn seen, ms (touch in the middle between two pictures) | 8 | 17 | 29 |
| touch to full turn, ms | 258 | 250 | 265 |
| let go to straight again, ms / metres it runs on | 467 / 2.4 | 467 / 2.4 | 412 / 2.3 |
| sideways in a tap of .1 / .2 / .4 s at 100 km/h, m (swing back) | 0.2 (0) / 0.7 (0) / 2.5 (0) | 0.2 (0) / 0.7 (0) / 2.5 (0) | 0.3 (0) / 0.6 (0) / 2.7 (0) |
| sideways in a tap of .1 / .2 / .4 s at 180 km/h, m (swing back) | 0.2 (0) / 0.7 (0) / 2.3 (0) | 0.2 (0) / 0.7 (0) / 2.3 (0) | 0.3 (0) / 0.6 (0) / 2.4 (0) |
| sideways in a tap of .1 / .2 / .4 s at 250 km/h, m (swing back) | 0.3 (0) / 0.7 (0) / 2.2 (0) | 0.3 (0) / 0.7 (0) / 2.2 (0) | 0.3 (0) / 0.6 (0) / 2.3 (0) |
| boost: speed after .4 s / most, % | 35 / 42 | 35 / 42 | 35 / 42 |
| boost: ms to 90 % of the gain / lasts, ms | 867 / 2083 | 867 / 2067 | 882 / 2059 |
| boost: view opens, degrees / camera falls back, m | 20.5 / 1.9 | 20.5 / 1.9 | 20.5 / 1.9 |
| camera to car at speed, m | 7.1 | 7.1 | 7.1 |

Bends that ask for a brake or a slide at top speed: grand 2 of 10, hafen 5 of 10, fraport 2 of 5, sky 3 of 5, nord 5 of 8, sachs 5 of 8, akro 5 of 10, synt 5 of 11, kifi 5 of 7, pana 10 of 12, fra_ufer 2 of 7, ath_akti 0 of 4


## Cost of a picture on the phone way, in the middle of the field (draw calls / triangles)
| track | before | after | after, slow phone (below 40 pictures a second) |
|---|---|---|---|
| pana | 334 / 1.34 M | 265 / 1.38 M | 217 / 1.25 M |
| nord | 243 / 1.06 M | 244 / 1.14 M | 220 / 0.96 M |
| sachs | 272 / 1.27 M | 281 / 1.15 M | 249 / 1.11 M |

Not halved. What is left lies in the houses (4 pieces, 484 000 triangles, never cut), the rivals (13 calls each) and the tyre walls. Pictures a second on a real phone: not measured.
Steering help ON, and the easiest setting with rivals adapted down as far as they go: nothing and two boosts still 8th in 60 of 60 (5 tracks, 3 races each).
