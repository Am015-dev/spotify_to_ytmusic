# SPACE, 28 Dec (`?look=film`; today's look stays the default; not published). Weakest point first
1. **Hulls stand off less than today:** lightness distance to the ground, phone 15 to 21 (today 17 to 25), laptop 15 to 24 (today 20 to 27). Weakest: Kael on the laptop, 15 against 23. Names are unchanged. Next step for FLEET: paler metal on top.
2. **The phone is still hazier than the laptop:** no glow pass there. Darkest tenth of the ground 0.5 (wanted under 8), brightest hundredth 60 (wanted 45 to 55), so a little too bright. Teal only in the lower right corner.
3. **No real device yet.** Software drawing, run alone, FLEET's ships included: phone 95 -> 100 ms, laptop 288 -> 293 ms. Space alone, before the ships: phone about +13 ms, laptop +17 ms.
4. Draw calls phone 116 -> 74, laptop 124 -> 82; triangles 73,000 -> 40,000 and 321,000 -> 257,000. That saving is FLEET's; space alone costs 4 calls and 17,000 triangles more than today.
5. **Better than today:** arcs 12 and 16 (today 5 and 3). Squares 8.5 and 9.2 (today 9.1 and 9.0), same places. The dark inks of paths and end boxes have bright partners.
6. **Rocks now show the outline the rules measure.** Today's models are smaller than it, so a move could "hit" empty space. Only the picture changed, but players will see larger rocks.
7. Same game: 3 seeded battles played to the end, every state and 89 places of bases and guides equal with and without the look (`space-same.js 80`).
8. In: nebula on three shells, stars, dust, sun with shadows, reflections, plane of light, wreck, flashes (`XWF.flash`), four moods by mission (`?mood=ember|ice|rift|grave`). The hook lines of FLEET and ACT are in; after joining all three: same-game test OK, `film-act-test.js` 28 of 28.
9. Not checked: mission maps one by one, two-table missions, debris clouds, three sides, reduced motion by eye. The mood of each mission is my choice from its name. `games-src/xw/MODULES.md` from the brief does not exist.
10. Pictures: `space-phone.jpg`, `space-laptop.jpg` (beside today's), `space-moods.jpg`, `space-wreck-flash.jpg`. Again: build, then `space-shot.js`, `space-grey.js`, `space-same.js`.
