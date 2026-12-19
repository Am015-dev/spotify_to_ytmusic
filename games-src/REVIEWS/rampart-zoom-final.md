Rampart & Vine camera framing, 19 Dec: the 375x553 failures are fixed (bf.js only).
Fixed: zoomTile (follower step) now uses 45% of the free height, so the new tile is 152px wide (was 135, gate 140); fitTarget/viewFor now centre inside the space between the banner and the hand on phones, and topSafe counts the instruction line, so no glowing spot sits under the banner text (menu).
Remaining: nothing in these two; PC framing is untouched. Contact-sheet "clipped" flag on the status banner appears in every cell and looks fine in the shots (not changed).
Evidence: ?scn= scenarios 60/60 pass on all six projects (phone-s, phone, tablet, pc, desk, wide); build-all.py --full rampart-and-vine PASS (phone-check + sweep clean); phone and pc contact sheets looked at, tiles and glows clear of the banner.
Not done: visual baselines (never approved), nothing deployed.
