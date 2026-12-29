# PART NR-BLOWS: NOT PASSED (four fresh judges; 4 of 10 in most rows, 7 needed). Only with ?shot=1
Source files only. Nothing published. My first test build overwrote two files under games/mainhattan-nightrun/scan/ through a link; both were put back from the commit in the same minute, nothing of it was committed.
1. **Marks** (weight, contact, fall, striker, Kai struck, phone): 4 3 4 4 2 4, then 4 4 5 4 3 4, then 4 4 5 4 3 4, then 4 4 5 4 4 4. Sum 21, 24, 24, 25 of 60. Judges saw stills 0.1 s apart, nobody saw it move. The fourth judge saw the state BEFORE the last two merges (new shooting stance, new cloth) and before the hips go aside with the feet.
2. **Still red by number:** legs that stand in a fallen man 1.1 to 1.9 % of the time (limit 1; 3.7 to 3.8 % when first measured, on the older rules). One gunner on the phone was seen 0.23 s of the 0.40 s asked (dice 4321, 43.9 s); two other dice none.
3. **What is worst now** (judge 4): the blow at a man behind Kai cannot be read on the phone; bodies rest in each other; rammed Kai hangs in one pose for 0.4 s; the shield man has no drive; Kai stands in a body while he strikes.

## THE LIST
| fault | ticked / open | proof |
|---|---|---|
| 1a fists miss up to 1.2 m | ticked | 15 of 144 blows missed before; last code, three dice, 87 blows: worst 1.0 cm (qa/foot-rag.js proof). Dogs are not measured |
| 1b feet slide 8 cm | ticked | last code, three dice: worst 2.4 cm. One run on the way there still had 11.9 cm in a man falling over bodies |
| 2 rammed Kai hardly answers | open | mark 2, then 3, 3, 4. He goes back chest first, about 1.5 m, three to four steps; judge 4: hangs in one pose |
| 3 level in the air, "sits" on the phone | open | "level" named once more by judge 3 (laptop), "sinks as if sitting down" by judge 4 (phone, man who was already crouched) |
| 4 all head knock-outs go backwards | ticked | three ways in turn: back, spin, tip over one knee (rag-grey-8.jpg); no judge named it again |
| 5 no bounce or settling | open | landings give back up to 36 %; judges 1 and 2 still saw none, 3 and 4 did not name it |
| 6 next foe's legs cross the fallen one | open | 3.7 to 3.8 %, now 1.1 to 1.9 %; now it is mostly Kai's own legs |
| 7 rear leg stiff, wind-up not seen | open | hands up when a man is within 2.3 m, bigger wind-up, heel up; three judges still miss the wind-up |
| 8 shield man fills the picture at the ram | ticked | he is drawn on the far side; no judge named it. A street barrier in front of the clash was named instead |

4. **Causes found, each by number:** (a) the new distance rules move a struck foe up to 1.8 m sideways in one step: he now keeps his place while he reels and walks there after. (b) Kai aimed before he had finished his turn. (c) The gap to a charging man froze on the wrong side. (d) The recorded knee was forced into line in the first 1/600 s: that was the sliding foot. (e) The ram was cleared before it began. (f) The shield stood up to 40 cm inside Kai. (g) A foot wedged between road and joint pumped speed into a limp man: he flew 1 m; now a limp body can never gain energy (13 cm at most).
5. **A trick to know about:** in the picture of the contact Kai is moved the last bit so that the fist meets the skin (AVST.land). Without it 10 of 216 blows missed. How far he is moved was not measured.
6. **My own mistakes on the way:** one push (the one before judge 3) held a version that failed two of its number checks; replaced about 25 minutes later. A version that threw men 47 m was caught by eye in a strip, not by a check, and never pushed; the check now exists.
7. **Rules unchanged:** same play for 10 s with and without ?shot=1 (qa/foot-impact-same.js PASS). The score differs between runs (180 or 120), as REPORT-7 says of the build before.
8. **Not checked:** no graphics card, no real phone, no sound, less movement and FLASH not tested, cost of a picture not measured, random taps not tested. A fallen man lies under the stick 1.2 to 4.9 % of the time (0.8 to 1.2 % in REPORT-7): worse.
Open lines word for word, with what was tried and the next way: OPEN.md.

## PICTURES
blows-8-ram.jpg | laptop, Kai rammed by the shield (seen by judge 4) | from +0.22 s he leans back in nearly one pose; the barrier stands in the clash
blows-8-ko.jpg | laptop, blow at a man behind him (seen by judge 4) | Kai's legs stand in a body; the railing hides the landing
blows-8-phone.jpg | phone, upper row one blow, lower row a man behind him (seen by judge 4) | below: his back hides the fist, lamp post in front at 0; above: pack covers the fist from +0.10 s
blows-8-last.jpg | phone, last code, end of a chain (no judge saw it) | the man in orange already falls at 0, fist not seen; his head is cut by the right edge
rag-grey-8.jpg | seven falls in grey, no street | the blow from behind still hangs over the hands

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | first part of karpathy-guidelines, ponytail and i-have-adhd read; fun-game-design not opened |
| 2 | no | no picture or words of the owner about blows in the job; worked from the judges' list, fault 1 first as ordered |
| 3 | no | seen before he strikes: phone 1 of 30 missed on the last code; random taps not tested |
| 4 | yes | 15 of 144 missed and 8.2 cm before, 0 of 87 and 2.4 cm after, same tool |
| 5 | no | causes repaired at the rule, but the last bit of the fist is a correction of the drawing (point 5) |
| 6 | no | proof about 30 s for two dice, phone 402x874 with touch by code; two strips together take about 60 s; no real iPhone |
| 7 | yes | sum 24 twice: another way for the ram (push high on the chest instead of more push) and for limp bodies (energy) |
| 8 | yes | NOT PASSED in the title, open faults first, own mistakes in point 6 |
| 9 | no | 18-code-only.md and the taxi's source not opened; this part is movement |
| 10 | no | no picture of the reference beside ours this time; the judges compared from memory |
| 11 | does not apply | no pass of the look changed |
| 12 | does not apply | no surface, lamp or thing made |
| 13 | does not apply | no reference picture used |
| 14 | no | strips of 8 judged, punches recorded, falls simulated; weight 4 of 10 |
| 15 | no | blow and damage fall in the same picture; sound not checked |
