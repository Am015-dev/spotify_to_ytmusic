# Rumpus Cup: the rules of the clay look
1. It is a stop-motion film on a small table set. Everything you see was pressed or rolled by hand: no straight edge, no perfect ball.
2. One material for all (`RC.material`, clay.js): matt clay pushed into place dab over dab, with crumbs, tool lines, specks and a hair; the lamp's light goes a little into it at the edge of the shade. Every lump starts its skin somewhere else (`seed`), so there is a seam where two meet; corners are darkened when the shape is pressed (`nooks`). Never a second shader.
3. Finger prints are single marks (thumb, finger, nail, cloth) in the true size of a hand beside a figure, one place in three at most, on big things one in ten (`few`), never in the repeating skin. Eyes and numbers are wiped clean (`clean`).
4. Colours are lumps of coloured clay, a little unevenly kneaded. Set: lake blues #2768b4 to #4397dd, foam #8fcdf0, grass #8dbb4a, wood #b9783f, wall #f3a66b, sun #ffd95c.
5. Teams, one body colour each: Cupboard red #d8321f, Attic pale lilac #d9d0f2, Low Tide mint #2fc3a4, Moon Office yellow #f7a90f, The Muck pink #f7859c. A figure may have its own body colour if a scarf or the card frame carries the team's (the sheep: cream wool, dark face, pink scarf).
6. Three more teams to come: new colour AND new outline (free: chocolate brown, lime, near black). Never green like the grass or blue like the lake.
7. Sides are not teams: mine cream #fdf0cf, the rival's plum #6b3a78 (badge and bench). Sum: slate while too small, gold #ffc93a when enough.
8. Ink #2b1d1a and cream #fbeed0 for faces, shoes, gloves. No pure black, no pure white except the eyes.
9. Light: one warm lamp as large as a plate from the upper left front, its pool on the raft and dark corners; cool light from behind that cuts the figures out; blue green from the lake below. Shadows are dark and sharp at the foot, soft far away.
10. A figure: body from 3 to 12 lumps, two arms, two eyes, at most one loose piece (toast, mouth). About 1.6 high, under 8,000 triangles, 5 or 6 draw calls; a simple shape of about 1,900 for the bench and for every shadow.
11. Outline first: it must be known at 60 px in one colour. One big idea per figure (toaster, curlers, wellies, plunger, plaster).
12. Eyes: two sizes, slightly cross, pressed into a rim of the body's clay, and nobody shares a pair with a neighbour (`LOOKS` in figures.js: shape, pupil, lid, iris, bead). They always look at somebody: the holder at the attacker, the bench at the action. At rest everybody has a habit of their own (`HABIT`) and blinks.
13. Numbers are rolled sausages on a clay disc on a stick, always turned to the lens. At least 24 px high on a phone.
14. Figures move in steps of 1/12 second, and the clay shifts a hair on every picture (`uBoil`). Nothing is drawn between two steps.
15. Every action has: small (wind-up), long (in the air), flat (landing). Eyes grow when frightened. Hold the funny picture for a third of a second or more.
16. Every kind of figure has its own knock, and the joke is in the thing itself: ten are in knocks.js, the others in the fig files (RC.ownKnock plays them). The other figure's face must stay in sight at the funniest moment.
17. The knock: the attacker leans back, goes through with it, the other one's body is squashed and rings, crumbs jump off, the winner's bench cheers (`accent` in stage.js, laid over every joke, no longer than the joke). Then always the same: arc, crown of clay, bob, swim, climb, shake, drip. The player learns it once.
18. The camera stands still in a match. Mine is below (phone) or left (laptop), the rival's above or right. Knocked figures land beside the raft, on their own side.
19. One line says what happened, on a pressed clay strip at the bottom, at most 45 letters: 19 px phone, 30 px laptop, Grandstander 700.
20. Cards are cream slabs with a frame in the team colour and the figure as a relief; the strength disc hangs over the top left corner.
21. Reduce motion: the same story as 13 stills, water still, no shaking, no fade.
22. Water is rolled snakes of blue clay side by side; it shifts every second picture.
23. Forbidden: glass, glow, sparkles, smoke, motion blur, thin lines, gradients on things, sharp blocks, plastic shine, flat icons, emoji.
24. Forbidden: a figure in front of the sum; text on moving things; camera shake; a second line of text; a character that belongs to somebody.
25. Budget: under 90 draw calls and 80,000 triangles, shadows included, with full benches; 1.5 MB with three.js. The set is a kept photograph (still.js, `photo`): up to 24 pictures with lamp and lens a little elsewhere, two at once and then one a page frame, 0.9 s at most; nothing on it may move.
26. Bench: two steps with three places each, figures at .7. The same card again is one figure and a counter (x2). Helpers of a won attack sit small on the raft and fall with the holder.
27. The place: the village pond on cup day, made of things from a kitchen table (lolly sticks, biscuit, cotton reel, buttons, broccoli, lemon). Everything behind the raft is a little out of focus; new things go to the back or the edge, never behind the raft.
