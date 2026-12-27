# Lantern Dive, `?look=3d`: the critic's points

1. **The laptop page jumps: fixed.** Cause: the shared big-screen zoom (`shell/gx-wide.js`) counts how much of the window is filled. 3D hides the wooden table, so it counted 28 to 32 % instead of 82 %, enlarged the page to 1.26 or 1.2 and took it back. `look3d.js` now switches that zoom off for 3D only. Measured every frame at 2048x1085 with the same seed and real taps: before 1 → 1.26 → 1 → 1.2, after 1 all through a whole dive (311 frames).
   **Does today's look jump too? No:** it stayed at 1 in 1,140 frames at 2048x1085, and at 2560x1440 on the first screen.
2. **Glowing frames above the cards in the lesson:** same cause. The same offset frames showed in "Signal" before the repair. The lesson itself was not replayed.
3. **Lantern and crate between the cards: fixed.** On the laptop they stand on the sand left and right of the slab, on the phone small in its two lower corners. The glow is a third weaker.
4. **Seats on coral (laptop): fixed.** Nothing grows behind faces, names and card counts any more; they stand on sand or water. The large wreck of the kelp and wreck dives still passes behind them, dark and far away.
5. **Phone, lantern behind the job card, coral behind heads: fixed.** Two small plants stand between the seats, two beside the hand. "Tap to go on" still touches the top of the lantern, as it does with today's painted one.

**Not done:** the scene for the end (rising to the light, or the dark). It is a wish for something new, not worse than today: the end sheet is the same in both looks, and on the phone it covers the whole sea.

**Like a stranger (my own scores, not independent):** readable 8, beautiful 8, feels like a game 7, clear next step 8, fits the style 7. I would choose 3D on both sizes.

**Tests:** one whole dive by taps on phone and laptop, no page error; same seed, same result with and without (28 moves, to the end of the dive); without the switch nothing is fetched and the page differs only inside `look3d.js` and the build number; guard.py ok. At most 41 draw calls, 61,000 triangles, 698 KB (178 KB zipped). Software renderer only: speed and battery on a real phone not judged. With many jobs to choose from (dive 28) the job cards cover a corner of the lantern on the laptop.

Pictures: `laptop-before-after-today.jpg` (top to bottom), `phone-before-after-today.jpg` (left to right; same tap, the middle and right ones are moments later in the trick), dives 9 and 28 retaken, `film-phone.mp4` new.
