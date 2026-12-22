# Review 3: doorkick-dungeon, emberclimb, hollowbough, stitchwise (22 Dec, 402x724 touch and 2048x1085 mouse)
Pictures: suite2/<slug>/r3-<402|2048>-<name>.jpg. L* = lesson, G* = normal game. "402-G4" below means r3-402-G4.jpg.
Limits: first lesson only in each game (hollowbough: second one opened, not played; stitchwise: steps 1-6 of 10). One to three turns per
normal game. Not seen: endings, final scoring, story, sound, later lessons. Frames about 0.7 s apart and near-identical frames
are dropped, so very short events can be missed. Laptop shots are dpr 1.
Scores: TUTORIAL / GAMEPLAY / PACING / PIECES / FEEL / LAYOUT. Under 7 blocks "ready" (6.6).

| | phone | laptop |
|---|---|---|
| doorkick-dungeon | 5 / 7 / 4 / 7 / 7 / 6 | 5 / 7 / 4 / 8 / 7 / 5 |
| emberclimb | 4 / 7 / 7 / 7 / 7 / 7 | 4 / 7 / 7 / 7 / 6 / 6 |
| hollowbough | 7 / 7 / 7 / 8 / 8 / 7 | 5 / 7 / 7 / 6 / 7 / 5 |
| stitchwise | 7 / 8 / 7 / 8 / 8 / 7 | 6 / 8 / 7 / 7 / 6 / 4 |

## Shared laptop fault (doorkick, hollowbough, stitchwise)
The whole page changes size by itself about 2.3-2.5 s after a screen opens. Measured page zoom: doorkick and stitchwise 1.59 -> 1,
hollowbough 1.59 -> 1.29; same at dpr 1.25. Everything jumps under the mouse, and the small size stays. Emberclimb does not do it.
Pictures: doorkick 2048-L2, 2048-G2; hollowbough 2048-G1; stitchwise 2048-L1, 2048-G2 (big frame first, small frame after).
I measured the jump, I did not look for its cause in the code.
Second shared fault: on the laptop the lesson window is about 310 px wide in a far corner, away from the thing it talks about.

## doorkick-dungeon
Old faults
1. Strength not tied to the shield, card covers the door: GONE ("until your blue shield says 7", 402-L2). The card now covers the rivals and the level track instead.
2. Rival's attack line is cut: NOT SEEN (no rival joined a fight). Other rival lines are whole (402-G8). A different line is cut on the laptop, see new 4.
3. Rival gains a level with no reason: GONE ("Morwen plays Tonic of Pure Swagger: level +1", 402-G3).
4. No lessons on the title: GONE (402-L1).
5. Opens on rivals' turns, 8 small cropped cards: STILL THERE, softer. You may gear up first, then all three rivals act before your first door (402-G3, 402-G4). Hand is still 8 small cards in two rows, art mostly hidden.
New faults
1. A rival cursed me before my first turn and the table never said so. The step read "Tansy gears up: strength 1" while a mirror appeared on my mat. Only the diary says "Tansy curses Pip: in your next fight weapons give you no bonus" (402-G4, 402-G5). Breaks 4.4 and 4.5. Later curses are announced (402-G8).
2. Rival round is a tap marathon: 7 Continue taps after my turn and the first of three rivals was still playing (402-G8). Rule 4.5 allows 2 per rival turn.
3. Cards glow as playable although they do nothing for you: +4 cloak "Thieves only", +3 blade "Women only", +4 hammer "Dwarves only". The reason comes after the card is spent from the hand (2048-G3, 402-G5). Breaks 3.3.
4. The lesson says "Tap items"; one tap only lifts the card. A second tap on a glow is needed, and on the phone the lifted card hides the glow and the instruction (402-L3). On the laptop the instruction for a monster is cut: "Look for trouble: fight i...: tap the glow" (2048-G6).
Laptop, 10 seconds: what to do is clear (Kick), why is not. Lifted cards lose their title at the top edge (2048-L3). Hand and buttons are small under a large, mostly decorative table.

## emberclimb
Old faults
1. Lesson card covers the status line: GONE (402-L2, 402-L3).
2. Gentle HP so high that blocking hardly matters: STILL THERE, softer: 240 HP against a foe that hits for 8 (402-G5, 402-G6). Another foe hits for 24 (2048-G6).
3. "Foe die" unexplained: GONE ("Foe die: 4. Gnawer attacks for 24, raises 8 Block next", 2048-G6).
4. First screen is a web list: GONE on the phone (four picture tiles, 402-G3), STILL THERE on the laptop (one picture, four text bars, 2048-G3).
5. Two taps not explained: REPLACED BY A WORSE FAULT, see new 1. The status line itself now explains it well.
New faults
1. The first lesson misleads: "Tap Strikes twice: kill Ooze". The foe has 24 HP and a Strike deals 8, so it takes three. I played two Strikes and one Guard and got "Not quite" (402-L3).
2. A foe's plan looks like its state. "Block 16, Strength +1" is what it will do next, but nothing says "next"; I hit it for full damage through "Block 16" (2048-G5). A round later it shows Block 8 above the bar and Block 16 below (2048-G6). Breaks 3.1.
3. "Gained rare card Double Down" never shows the card or what it does (402-G3, 2048-G3). The choice "Take a rare card" has a picture of a door.
4. Laptop map: the paths between rooms are almost invisible, and the labels of the only rooms you can pick are cut at the bottom edge (2048-G4). The hero screen is a small island with small text in the middle (2048-G1).
Also: the title uses the same painting as doorkick-dungeon (402-L1 in both folders); two games on one shelf look like one.
Laptop, 10 seconds: the fight is clear and big; the map is not.

## hollowbough
Old faults
1. "Got it" also hits what is under it: GONE in the taps I made (402-G3, 402-G4, 2048-G3).
2. Lesson window hides the rewards: GONE (402-L2, every place shows its reward).
3. Rival's move never said: GONE ("Bramble takes Resin Pool: +2 resin. Tap to go on", 402-G3). The view stays.
4. Tip steers to Prepare: GONE in words ("Build a glowing card, or tap Prepare"). See new 3.
5. Hand covers the reward: GONE (402-G2).
New faults
1. Laptop places have no names. The rival bar says "Bramble takes Resin Pool" and lesson 2 says "the Pebble Bank and the Berry Patch", but the board shows only "2 resin", "1 pebble", "1 berry" (2048-G3, 2048-L3). The phone has the names and pictures.
2. Laptop: the rival bar covers the costs on your hand cards, and in the lesson the lesson window covers the rival's sentence (2048-L3, 2048-G3).
3. Phone: "Build a glowing card" when no card on this screen glows; the only sign is a dot on the Meadow tab (402-G4).
4. Laptop: small hand cards lost on a very wide empty shelf, empty ground under the places, goals cut off after the first card is built (2048-G4). The status says "place a worker" although five cards say "Can build" (2048-G3).
Laptop, 10 seconds: no. Places, eight cards, nine goals and a hand compete, all in small text.

## stitchwise
Old faults
1. "Nothing fits" instead of too few buttons: GONE ("need 5 more", 402-G3).
2. No real choice in the first turns: GONE in the two games I opened (two affordable patches, or a patch or Advance, 402-G3, 402-G4, 2048-G4).
3. Lesson banner covers the rival's score: GONE (402-L1).
4. Icons without words, tiny time track: words GONE as a fault (price, time, income). Track is good on the phone, STILL TINY on the laptop (2048-L1).
5. Board swaps between my quilt and the rival's: label is now clear, but the SWAP IS STILL THERE (402-G3). On the laptop it is pointless, because both quilts are already on the table; they trade places during the rival's turn (2048-G3).
New faults
1. Laptop: after the size jump the quilt is about a third of the width, the rival's quilt and the time track are small, and the shop panel is more than half empty (2048-L1, 2048-G4). The first two seconds show the better layout.
2. Lesson step 1 says "Fill the 3 gold gaps", but the quilt shows two gold areas (402-L1, 2048-L1).
3. When the rival advances, nothing says so. "Poppy is thinking", then "Your turn" and Poppy has 4 more buttons (402-G4). Lesson step 5 says "Watch" and nothing named happens (402-L5).
4. Laptop: "+8 pts" and "+12 pts" float over the wallpaper, away from the patch (2048-L3, 2048-G3).
Laptop, 10 seconds: yes, the glowing patches are clear. Why (income against time) is less clear.

## Show the owner now
Phone: stitchwise and hollowbough. Laptop: none. Emberclimb after its first lesson text is fixed; doorkick-dungeon after the hidden curse and the rival taps are fixed.
