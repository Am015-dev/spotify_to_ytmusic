Rampart & Vine playthrough, 19 Dec: scripted play on WebKit iPhone 15 and Chromium PC (about 17 turns each, not to the last tile); the old worker's notes were lost.
Fixed (skin.css): PC status banner now 16px at >=1024 wide (ui-bar); on screens <=600px tall the start card no longer scrolls (tagline and the learn button's sub-line hidden, title kept on one line), which also clears the title frame-art inset hit (ui-start, menu title).
Remaining on 375x553 only: rv-zoom (new tile 135px, wants 140) and menu board (instruction text sits under a glow spot); both are camera framing, not a small fix. No stuck states, no console errors.
Evidence: build-all.py rampart-and-vine PASS; ?scn= scenarios 28 pass / 2 fail (the two above) on phone-s, phone, pc; story-scene failed once on phone, passed on rerun (flaky).
Not done: phone-check --full, visual baselines (never approved), full end-of-game playthrough.
