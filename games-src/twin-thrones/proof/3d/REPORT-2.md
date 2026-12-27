# Twin Thrones in 3D: the critic's list worked off
The same seeded position in all three looks: after-phone.jpg, after-laptop.jpg; the end: after-end.jpg. New film: film-phone.mp4 (18 s; two moments set up by hand). The old 3D pictures are gone, they show a look that no longer exists.
The idea changed: 3D now takes the place of the war track only. Everything else keeps today's place.

| Critic's point | Now |
|---|---|
| Phone: rival's built cards missing | Fixed. Both rows of his panel are back, with coins, symbols and wonders. |
| Phone: help, menu, scores and 2/6 signs hide the city | Fixed. Only woods lie behind the top bar; the signs moved back into the panels. |
| Phone: buildings too small to tell apart | Better. One quarter for each colour, with its three newest cards, instead of up to 18 plots. They are still small: the cards tell the detail, the city shows the kind. |
| Laptop: war track less than half as wide | Fixed. As wide as today. |
| Laptop: panels a fifth of the screen lower | Mostly fixed. They start 86 px (8 %) lower than today, it was about 240 px. |
| "Pawn" in the warning | Fixed. All texts say "army" while 3D is on, lessons too. The text of the game itself is untouched. |
| Scores at opposite ends | Fixed. Side by side as today. |
| "Practise one rule" flat | Fixed. Lessons and the board tour show the road and the army. |
| End screen flat | Fixed. The card shows a picture of the winner's finished city, or of the fallen gate with the army in it. The gate also falls on the table. |
| Wonder draft flat | Not done: it is a choice between cards with text, and it needs the whole screen on the phone. The road appears right after it. |
| Bright land against dark wood | Partly: it is now one closed band at the top instead of three pieces around the table. |

The library with its windows is gone: it was too small to read and today's 2/6 in the panels says it better.
Phone: the pyramid starts 16 px lower than today; the cards keep today's size and show every price.
Scores, my own and not an independent audit: readable 8, beautiful 8, feels like a game 8, clear next step 8, fits the style 8.
Cost: at most 10 draw calls, 20,000 triangles.
Tests: look3d-test.js phone and edge pass on the final code. The laptop part (a whole game by 69 taps, same result) passed before the last changes, which touch the phone layout, short laptops and the word at the fallen gate. The page without the switch is the same byte for byte except the address of the lazy file. guard.py ok.
Hook lines unchanged. Not good yet: never run on a real phone; close to a gate the army hides the quarter behind it; at 1366x724 the wonder texts overlap, as in today's look.
