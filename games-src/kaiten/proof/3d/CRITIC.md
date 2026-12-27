# Kaiten Kitchen in 3D: independent critic
**Better than today's look: yes, on phone and laptop. The order rivals, belt, my counter is also the better layout.**

| | Today | 3D | Why (3D) |
|---|---|---|---|
| Readable | 7 | 8 | The price tags no longer cover the food; the line stands right above the dishes |
| Beautiful | 7 | 8 | Food stands up on its plate; one dark belt instead of grey strips |
| Feels like a game | 7 | 8 | The belt separates us and carries the hands; steel lids for hidden picks |
| Clear next step | 8 | 9 | Line, dishes, my counter: one short way down, and the dish lands where I look |
| Fits the style | 8 | 8 | The painted food is kept. The bare grey belt is plainer than the rest |

**Hidden, cut, small or confusing in 3D**
1. Laptop: the place for custard cups when somebody has none shows an empty pink plate with a painted cherry left on it. Today it is a pale custard cup. With "end -3" under it a new player cannot tell what is missing (critic-laptop-empty-plate.jpg; drawn bare in belt3d.js:173).
2. Phone: the rivals' plates are lower ovals; three roll plates in a row become one heap. The number on top (6, 7) saves it (critic-phone.jpg).
3. The colour dots sit between overlapping plates and cover food.
4. In the reveal the dish's name and colour dot can be read while the lid is still coming off, so the surprise is gone early. Seen in one still picture; today's lids stood without a name at the same moment of the script.
5. My counter ends at the edge of the screen with no space below, on both sizes.
6. With one or two dishes left the belt is a large empty grey field (today's is empty too).

**Where 3D is missing**
- End screen: 3D is switched off when the game is over (belt3d.js:216), so the table changes back to today's look and the old order under the result. That jump is the worst gap.
- Journey map and talks are flat. Present: the first guided game and the first journey stop.

**Fix first**: a pale custard on the empty place, and keep the 3D table under the result.

How: real taps, same seed and same 14 picks of 27 in both looks, phone 402x724 and laptop 2048x1085, 3 diners, same position in every pair. The end screen was read from the code, not played. Software graphics, so speed was not judged. No page error. Not seen: 2, 4 and 5 diners, dragging, online. Pictures: today left or top, 3D right or below.
