# Short Fuse: played as a stranger (22 to 23 Dec 2026, branch at b756845c)

How: own build, real clicks at 2048x1146 and real touches at 402x724, a picture after every step, the published rule text open beside it.
Played: big lit button (Play: job 1, crew of 3) and job 1 with 2; on the phone jobs 3 to 8 with a crew of 2, several of them to the end; job 4 with 3 on the laptop; box "End wires"; journey stop 1. Lesson list opened only.
Most turns were clicked by a helper that follows my plan (sure cuts first, then the likeliest). Speed is not judged.

## Faults, worst first
| Rank | Fault | Picture |
|---|---|---|
| stops play | **Phone, 2 players, base jobs: the picture of the bomb and "0/41 wires cut" lie on the answer buttons.** Card "Sweep" asks for a number: 3 to 7, 10 and 11 cannot be read. Seen in job 3; I unlocked the card from the console to get there, the taps were real | short-fuse-1 |
| stops play | **The goal says "Cut all 53 wires" and never says that a red wire blows up the bomb.** That is the most important rule of the game. Seen in jobs 4, 5 and 8, all with red wires | short-fuse-3 |
| annoys | **The computer partner loses the job for me.** Job 7, crew of 2, Normal: 8 turns, 2 misses, "None of the misses were yours". With 2 players the second miss ends it, so his guess is my defeat | short-fuse-3 |
| annoys | A green card says "Ready". One tap gives "Use it" in one game; in another a full page "READY TO USE" without any button to use it | short-fuse-2 |
| annoys | "Pick one" with a single button "Use it: use Recharge". Not a word about what it does. "Rewind" and "Damper" are used up by the first tap, without a question | short-fuse-2 |
| annoys | "Which wire is cut?" It means: the partner hit both of my 10s, I choose which goes. The two wires are hardly lit, 480 px below | short-fuse-2 |
| annoys | Laptop title: first an old plain orange page, then the painted one. "Play" jumps from y 176 to 295 and grows by two thirds. I held pictures back by 1.5 s to see it. He named this fault for another game on 22 Dec 21:05 | short-fuse-5, -6 |
| annoys | Box "End wires": a tag with its name, no rule. Purple "E end" wires stand in my rack and nobody says what they do | short-fuse-3 |
| small | Phone: using a card makes the whole table shrink and rearrange (4.6b) | short-fuse-2 |
| small | Laptop: the journey's "Play" sign for stop 1 hangs beside stop 5, 450 px from stop 1 | |
| small | Laptop: "More" makes the title page shrink; lessons 9 and 10 are out of sight on the phone | |

Where the first fault sits: `plCenter()` in game/playable.js line 78 keeps the picture away from the answer tray only when `G.mission>66||G.ew`. In jobs 1 to 66 the tray is forgotten.
The picture lets touches through, so a test that asks "what is under the finger" says all is well. Compare the rectangles instead.

## 1. When I did not know what to do next
- Setup: "Show one wire: it helps your crew place the rest." Nothing is lit. Should say "Tap one of your own wires to show it", my wires lit.
- My first turn opens with "Example: left of Teal's 3, so 1, 2 or 3: noted." For some seconds nobody tells me that it is my turn. Should start with "Your turn: tap a crew wire you can guess". (short-fuse-4)
- "Now tap your number to say it": right, but none of my numbers is lit.
- "Which wire is cut?" should say "Teal hit both your 10s. Tap the one to cut."
- Recharge should say "Recharge: a used Twin Probe works again. Use it?"
- Goal card should say "Never point at a red wire: the bomb explodes. Red here: 3.5, 7.5 or 11.5".

## 2. Where the eye had to jump
Laptop: line (1024,115) > crew wire (1227,334) > my wire (947,1026): 299, then **746 px**; from the line to my own wire 914. Journey with 3: longest 1035, 3 of 4 too far. Limit 700.
Phone: line (201,114) > my wire (184,684): **570 px** at the setup step; crew wire (64,399) > my wire (76,684): 285, fine. Other jobs: median 210 to 310, longest 436. Limit 362.
The line is always at the top edge, my wires at the bottom edge. The space between crew and me is free and would be the right place.

## 3. Where a move was no real choice
- In 37 of 48 turns I had a certain cut: a wire with a token, or a full set of my own (my plan takes those first). Full sets carry a green scissors sign, so I only follow the sign.
- The computer partners cut their sure wires the same way. The thinking begins late in the job, there it is good.
- "Pick one" with one button is no pick.

## 4. Differences from the rules
- **I do not choose which of my wires is cut.** I tapped my second 3, the game cut the first one, the one with the token. The rule text lets me take any of them, and it matters what stays hidden.
- The partner gives his reason aloud ("it is the lowest wire", "next to the 5"). The rule text forbids sharing thoughts. Kind to beginners, but it should be an option.
- "Cut all 53 wires" counts the red one, which may never be cut by guessing.
- Right, as far as I met it: 2 stands each with two players, one token at the start, dial by number of players, equipment opens after two cuts, one card per player from job 3, Twin Probe once per job.
- Not checked: jobs 9 to 71 except the box above, timers, four and five players.

## 5. Cut off, covered, ugly, other style
The covered buttons and the title above. The story is a flat cartoon, the table is painted; Brix has two faces. The lesson window is a plain brown one over half the title.

## 6. Would I play a second game?
Yes with three players, because working out a wire feels clever; no with two on Normal, because I was blown up by the computer's guess.

Pictures: player-shots/short-fuse-1 to -6.
