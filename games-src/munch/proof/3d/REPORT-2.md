# Doorkick Dungeon, `?look=3d`: the critic's points

1. **Phone, the monster is hidden: fixed.** It stands large in front of the door, left of its card, with my hero beside it. The card is narrower and shows all its words; the mark of the box is left out there. Checked with all 197 monsters of the full game: 193 fit. For the other 4, and for two or more monsters, today's cards with their pictures are used. With two monsters the words are cut at the bottom exactly as today.
2. **Laptop, the dungeon card covers my hero: fixed.** The room now fits between that card and the monster's card.
3. **The stairs with levels: taken out.** The level row says it already. Barrels and crates stand there.
4. **Phone, door cut and "KICK!" sliding off: fixed.** The whole door is seen, "KICK!" is in its middle. The dungeon card is 48 instead of 78 pixels high in 3D and keeps its picture.
5. **A found card covers the room: fixed.** The card lies to the right of the open door, on both sizes. On the laptop it covers a part of a rival's mat meanwhile. Two found cards at once stay in the middle.
6. **Two kinds of figures: fixed.** 27 more pictures got an outline, and the 25 drawn monsters use their own. No monster stands in a black slab any more. A few outlines keep a little of the dark behind them (whirlwind, melting sword).

**Not done:** the scene for the end. It is a wish for something new, not worse than today: the end sheet is the same in both looks. In the chase on the phone the room is still a low strip above the die. The `cname` error in today's look is not 3D and was left alone.

**Like a stranger (my own scores, not independent):** readable 8 (phone 7), beautiful 8, feels like a game 8, clear next step 8, fits the style 8. I would choose 3D on both sizes; with two monsters on the phone the two looks are about equal.

**Tests:** look3d-test.js passed (same seed, same result with and without, a tap ends a scene, lost picture card, reduced motion, released on leaving). Played by taps in the full game: phone 19 turns, laptop 11, no page error; neither game was played to its end. Without the switch the page differs only in the version number of the 3D file; guard.py ok. The page kept its size on the laptop. At most 26 draw calls and 20,000 triangles seen, 890 KB (291 KB zipped, 17 KB of it new outlines). Software renderer only: speed not judged.

Pictures: before, after, today (left to right on the phone, top to bottom on the laptop); `film-phone.mp4`: kick, fight, victory, a rival's fight.
