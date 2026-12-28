First: git fetch origin alex/brave-carson-rbpmlk && git merge. Read CLAUDE.md and games-src/shell/gx-devreport.js, games-src/scripts/devserve.py (with_bug, PRE, do_POST, chunk upload).

THE FAULT: the owner sends bug notes from an iPhone (WebKit, 402x874 at 3) with the Bug button of our local app. On 28 Dec 21:38 the picture of Redline Rally (page games/test/redline-near/?look=night) came without the 3D view (its canvas was missing, the wooden dashboard was stretched over that place), things were shifted by some points and shadows were drawn as blocks. From Chrome on a laptop the picture is good. The tool copies the page into an SVG with foreignObject and draws that on a canvas; Safari does not draw canvas copies, blur, some backgrounds and sizes the same way.

THE JOB, only in games-src/shell/gx-devreport.js (and devserve.py if really needed):
1. Reproduce with Playwright WebKit if it is installed; if not, do not install browsers: build a test in Chromium that fails for the same reason (canvas copied as an empty box) and read the code for the WebKit case.
2. New order of drawing: first every visible <canvas>, <img> and <video> of the page drawn DIRECTLY onto the output canvas at its real place (getBoundingClientRect, object-fit, stacking as well as possible), then the page copy above it with those places transparent. WebGL canvas: read it in the same frame it was drawn, right after a requestAnimationFrame (preserveDrawingBuffer is set by devserve's PRE).
3. If the page copy fails or differs, send TWO pictures: the canvases alone and the page copy alone.
4. Put into the state: list of visible elements with text, place and size (at most 60), so that the coordinator can rebuild the moment; and for a game with a seed the summary that already exists.
5. The picture sent is 720 points wide today: 1000 for phones, as long as the chunk upload stays under 15 seconds on a slow line (count the bytes).
The tool stays silent without ?dev=1, no libraries.
PROOF: games-src/scripts test that opens games/test/redline-near/?look=night&dev=1, games/test/nightrun-new and one 2D game at 402x874, takes a note through the tool and compares the picture sent with a real screenshot (mean difference small, canvas area not empty). Each run under a minute. Commit with explicit paths, fetch, merge, push. About 30 minutes. End with 5 report lines in games-src/scripts/BUG-TOOL-REPORT.md.
