# Wildhaven art bible: the picture book (owner, 22 Dec)

One look for everything: a picture book or painted wooden toys for four-year-olds. Every picture is drawn in the page, no picture file is loaded.
The old files in games/wildhaven/media stay on the server for pages still open; nothing names them any more.

| File | What it draws |
|---|---|
| src/toykit.js | the tools: silhouettes joined from ellipses, capsules and tubes; four-legged, sitting, monkey, bird, owl, lizard, snake, turtle bodies; heads |
| src/toyzoo.js | the 128 animals, one entry per card number, with what the animal is doing |
| src/toyworld.js | sceneries with the mark of the continent, peg people, other animals, buildings, and from them every card, sign and big scene by slot name |
| src/toybox.js | measured size of every animal; write it again with `node tests/toy-boxes.js` after changing a drawing |
| src/art.js | WHART.url(slot), .card(id), .alone(id) (the animal without its card, for the pen), .icon, .bld |

Rules: flat warm colour, ONE soft shadow tone on the lower edge, no outlines, dot eyes with a light, rosy cheeks. The true build, coat and marks of the
animal come first. No two cards alike. Continent marks: acacia and sun, pagoda, table rocks, red rock, castle, red barn (farm).
Ground light and warm, no dark surface; ink #4a3540; text never on a picture. Two families: Lilita One (heads), Nunito (text), both OFL.
Five sizes: --t1 14 (laptop 16), --t2 16, --t3 18 (laptop 20), --t4 28, --t5 40 and more.
Check: `node tests/toy-check.js` (every card drawn, no two alike, no picture file, fonts and sizes at both screens).
