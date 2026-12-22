# Expansion pictures (exp-*): wired, tested with a plain test picture, then removed
How: build-all adds the list of existing media/exp-*.webp files to the page (window.gxExp); no file = no list, no request, today's drawing. Importer reads the names and sizes from the prompt files (white-background prompts are keyed).
Proof per game at 402x724 and 2048x1146: picture seen in place; after removing it the screenshots match the earlier ones pixel for pixel. Nothing deployed. Not every name was shot; one or two per game.

- redline-rally: driver portraits, upgrade cards (both seen); cars in lists and symbol icons in the words sheet (not shot; the car on the track stays drawn).
- wildmark: waymarks and card E (seen); cards E F G P all use the same path.
- onyx-atelier: patrons (one seen), glass token, workshop cards and back; x1 patrons only with the second "Patron pictures" setting.
- twin-thrones: all picture slots (Archivist seen); god backs, both boards and the barrier added, not shot.
- ochre-horizon: cards (one seen); outpost moons and ship not shot. build-all is stopped for this game by guard.py (game/src/data.js 133 KB, not from this work): tested with its own build.py.
- via-tessera: salt (seen).
- sunglaze: gold kiln (seen); other kilns, chips and prism tile not shot. The 3D table view stays drawn. A syntax error I pushed here was found by this test and fixed (never deployed).
- short-fuse: heart (seen).
- tidewake: rift tile on card and board (seen); cannon, maelstrom, wave, marker not shot; the 3D board version is patched but not seen.
