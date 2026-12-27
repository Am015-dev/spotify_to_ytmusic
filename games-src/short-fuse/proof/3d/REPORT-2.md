# Short Fuse in 3D: the critic's list worked off
The same seeded position in all three looks: after-phone.jpg, after-laptop.jpg, after-end.jpg. New film: film-phone.mp4 (13 s). The old 3D pictures are gone, they show a look that no longer exists.

| Critic's point | Now |
|---|---|
| Green scissors for the free solo cut missing | Fixed. Back in the first jobs, exactly today's sign, and the whole wire has a green frame. |
| Big count of cut wires gone, small one under the "+2" | Fixed. The big count is back where today has it. New: a ring round the bomb with one mark a wire, green when cut. |
| Burning rope became a small dial | Fixed. The dial is gone. A real twisted rope burns towards the bomb, a brass clip parts the steps, the painted flame sits on its end, the number stays. On the phone it is about a third shorter than today, because the number lamps are bigger. |
| Painted workbench gone on the phone | Fixed. The grey casing is gone on both sizes; the painted table is in view and the trays throw their shadow on it. |
| Pliers cover the number | Fixed. Smaller, they grip the lower edge of the wire; the number is hidden for 0.13 s instead of 0.5 s. |
| Panels, casing, background all dark blue | Fixed. Trays are dark wood with the player's colour, wires stay blue. |
| Bomb small, dark, muddy | Fixed. The owner's model with painted light on a cream dial with a brass rim. |
| Lesson box over the bomb | Fixed on the phone (no bomb in lessons there, as today). On the laptop the box stands in the corner. |
| No 3D finish | Fixed. The ring turns green, the flame goes out, the bomb hops with green sparks (lost: it shakes, red ring); the card comes 1.5 s later. With reduced motion the card comes at once. |
| Journey map and talks flat | Not done: they are pages of text and paintings, 3D would not help a decision there. |

Scores, my own and not an independent audit: readable 9, beautiful 8, feels like a game 9, clear next step 8, fits the style 9.
Cost: at most 46 draw calls and 138,000 triangles (laptop, five players), 68,000 on the phone. Download 36 KB plus the 200 KB bomb.
Tests: job 1 by taps to the win at 402x724 and 1366x768, with and without 3D: same history, no page error. Lost context, a loss, a lesson and five players checked. The page without the switch is the same byte for byte except the address of the lazy file. guard.py ok.
Until the bomb model has loaded, or if it never does, today's painting lies in its place.
Hook lines unchanged. Not good yet: never run on a real phone, so its speed is unknown.
