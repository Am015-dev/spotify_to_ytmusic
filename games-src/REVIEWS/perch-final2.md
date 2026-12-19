# Perch & Plume final 2 (staged build, not deployed)
1. Fixed (phone name strip): board bird names now wrap inside the card at 12 px with soft hyphen points ("Wood-/pecker", "Nut-/hatch"), so no more "Woodpecke" cut-offs in any browser; the strip grows upward to 3 lines if needed.
2. Fixed (subtitle minimum): the start-screen subtitle was already 16.2 px phone / 17.3 px PC; the real offender was the shell story-map subtitles (14.4 px on PC), now forced to 16 px by an override in perch's own head.html (shell untouched). Probe at 390x763, 375x553, 1366x768 finds no text under 12 px phone / 16 px PC on title and story map.
3. Round-4 defects: rival-turn popup duplicate text, hand-strip row count and PC carousel stub were not small and local, so left open.
4. Evidence: build-all perch-and-plume (VIS_SLUGS=",") PASS; contact sheets phone (tiny 0) and PC (story-map text no longer small) read; pp-chain phone shot checked by eye.
5. Not re-scored by an independent reviewer; no deploy, no --approve-visual.
