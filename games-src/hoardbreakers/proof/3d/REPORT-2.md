# Hoardbreakers in 3D: the critic's points, second round
Pictures: r2-laptop-crowd.jpg and r2-laptop-start.jpg (above before, below after); r2-phone-crowd.jpg (before, after, flat). Film: r2-phone.mp4.

| Critic's point, worst first | Now |
|---|---|
| 1. Crowds: figures overlap by half, unclear whose heart it is | **Fixed.** Neighbours shrink to four fifths towards their foot and step aside: in a crowd of seven every face is free. The heart hangs on the figure's own foot; whoever has somebody in front wears it on the shoulder. Nobody turns to glass (house rule) |
| 2. A figure covers a lit space behind it | **Fixed.** The frame of the lit space shines faintly through whoever stands before it, and through the front wall |
| 3. Deep Pit stretched, a mushroom on it | **Fixed.** The card is as high as its picture and name, in the flat table's size and place; nothing of the floor stands on it |
| 4. Laptop: river, dragon and lanterns gone, floor empty | **Fixed.** A paper river in the west, the sleeping dragon on his gold and two lamp posts with warm light, never on a tile or where one is laid next. The companion's plate covers the dragon's back, as in the flat cave |
| Same in both: the instruction over the lower edge on the phone, figures cut at the edge | **Not changed.** The line belongs to the flat page; the edge is the calm camera, one drag shows the rest |
| Fault in both looks: Come and Get It lifts and nothing happens | **Not changed, cause found.** src/table.js has two functions called why: line 150 (id, h) and line 233 (p, b, m). The second replaces the first, so pickCard() asks for the armour of nobody. Rename one of them; it is the flat page, so not mine here |

Scores, my own look as a stranger, not independent: readable 8, beautiful 9, feels like a game 9, clear next step 8, fits the style 9.
Cost: 39 draw calls, 16k triangles in the crowd (before 24 and 7k); file 749 KB, 196 KB zipped (+6 KB).
Hook lines: none new. Flat page: the same, letter for letter, but for the version stamp of the 3D file.
Tests: same seeded game with and without 3D (2 seeds); over 700 random taps in 3D on the phone and 80 on the laptop, one adventure (set up with weak heroes) played to its end by taps on the phone, not on the laptop; the only page error is the one above, and it comes in the flat look too; guard.py ok.
Not good yet: the town, the mountain map and later adventures were not looked at; no real phone.
