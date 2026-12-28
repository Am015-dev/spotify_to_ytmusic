# 7. Into our games
## What the example costs, what we have
Example: 1080p, 64 rays, 1.5 to 2 s a picture on a strong card with ray tracing. A game wants 0.016 to 0.033 s, on a phone, without that hardware in the browser (WebGL2 has none). Factor about 100 to 1000. So: calculate once, keep, and draw only what moves.
## The kept picture (our way since rumpus-cup)
1. Set drawn once per size, with depth, at the best quality the device can add up in 1 to 2 s; shown from the first rough picture on, it gets finer while the player already reads the board.
2. Pieces, their shadows and their mirror pictures are drawn on top, with depth test against the kept depth.
3. At rest nothing is drawn. New size, new set state: calculate again.
## Two budgets
| | phone 402x724 x2 | laptop 2048x1085 |
|---|---|---|
| set, once | up to 1.5 s in small steps, never more than 100 ms at a time | up to 2 s |
| moving picture | under 16 ms, 30 a second | under 16 ms, 60 |
| octaves / rain / mirrors | 3 / shader stripes / kept picture | 5 / same / kept picture + own rays |
| memory of kept pictures | under 60 MB | under 150 MB |
Measure on the device itself (first 3 pictures), then choose; let the player switch it. A machine that is too slow gets the drawn look, never a stutter.
## Which way (after eight trials)
| The camera ... | Way |
|---|---|
| flies or drives, or the world has no end | code, live |
| stands still, player may zoom in | code, kept picture that gets finer at rest |
| never moves, world full of small handmade things | Blender set, poses baked where they stand (a view 0.2 to 0.4 MB, a whole game about 3 MB a size) |
Do not mix in one view: a baked set with live pieces needs the lamps as a list and masks for what stands in front.
## Real sizes (software, to compare with, not to promise)
Nightrun full screen: city 67,000 to 98,000 triangles, 14 enemies and 120 shots about 200,000, 40 draw calls beside the city's 106. Overdrive street 1.0 to 1.45 million: too much for weak phones, mirror and far studs go first. Rumpus 26,000. Kept set about 1 s once.
## Which game wants what
| Game | From the example | Leave out |
|---|---|---|
| Redline Rally | wet road, neon, tail lamps, weight in bends, sparks, overtaking film | smear, moving camera |
| The Great Crumb Robbery | worn enamel, lit windows with rooms, damp lamp light, clutter, plans as rows, one hit list | rain |
| Rumpus Cup | springs, hit list, knock before contact, own rhythm for two figures | rust, neon |
| Pancake Derby | second skin as syrup, stack as a chain of springs, steam in the light | dirt |
| Dome Sweet Dome | worn tin, scratched glass, light from inside, screens and signs | rain |
| Nebula Aces, Final Approach | hit list with sparks and light, instrument glow, clouds as damp air | street |
## Must stay (laws of our playbook)
The eye stays; clear what comes next; random taps lose; nothing missing. A look that costs one of them goes back.
## Credits
Code from `code/` in a game: keep the comment in the file, name "cab-9-chase, Ez Jones, MIT" in the credits page.
