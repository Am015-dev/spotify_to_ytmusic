# Sands of Qamar in 3D: independent critic

**Better than today's look: no. It makes the main question of every turn, "which tile may I lift?", harder. Keep it off.**

| | Today | 3D | Why (3D) |
|---|---|---|---|
| Readable | 7 | 5 | Every tile is equally loud; people, sign, number, camel and palm share about 60 px on the phone |
| Beautiful | 8 | 6 | Nice little people, but the painted land of the tiles is mostly gone or covered |
| Feels like a game | 7 | 7 | People who really walk are the best part |
| Clear next step | 9 | 4 | See 1; only the steps during a walk are clear |
| Fits the style | 8 | 6 | Toy figures and brown frames beside painted cards and djinns |

**Worse than today**
1. Which tile to lift: today the tiles I may touch have a thick gold ring and all others are pale. In 3D the ring is a hairline inside the brown frame, behind the people, and the others hardly fade (critic-phone-which-tile.jpg). The single white Sage in the top row and the red Shadow on my black tile cannot be lifted, and in 3D nothing I can see tells me so.
2. The fading is as weak in every later step: choosing who stays, the next tile, the last tile. The whole city keeps shouting.
3. The land: oasis, shrine and bazaar were told apart by their floor. In 3D they are a small object at the top edge, half behind the sign and the number.
4. Camels: today a clear round token in the owner's colour. In 3D a small brown camel, half hidden once people stand there.
5. Palms and palaces I have built are partly behind people or the number; how many there are is hard to count.
6. The rival's walked way stays as gold dots during my own choice and reads like a hint for me.
7. On the last step the sign for the gain covers the kind of the tile.

**Better than today**: arrows to the next tiles (critic-phone-walk.jpg), and one number for people of the same colour.

**Where 3D is missing**: the journey map and the result window. The first lesson and the first journey stop do have the 3D city.

**Fix first**: today's thick gold ring and strong fading in 3D (`board3d.js`, `pose()`: the `soft` ring and the `veil` layer). Then judge again. If the tiles are still full, keep only the walking people and the arrows on today's painted tiles.

How: Same seed and same taps in both looks, phone 402x724 (touch) and laptop 2048x1085 (mouse), software renderer; no real phone. All pictures: today left, 3D right. By taps with all extras: phone 154 taps and 16 turns, the same in both looks; laptop 16 turns today and 11 in 3D (time limit), so only the start (critic-laptop-start.jpg) compares the same laptop position. 0 page errors, no covered tap. The result was played ahead by the engine. Not seen: 3 to 5 players, online, lessons past the first step.
