# Perch & Plume: pictures

Everything is drawn by the page itself, in one comic hand. There are no picture files and no empty slots.

| what | where |
|---|---|
| how a bird is drawn: line, shadow, eyes, beaks, stances | `src/toon.js` |
| the 90 species, each with its pose and its joke; colours and faces of the three birds of one species (`TVAR`) | `src/toonbirds.js` |
| food, eggs, nests, actions, cards, landscapes, title, the birds' reactions | `src/comic.js` |
| the journey map | `src/place.js`, `src/scenery.js` |
| colours, type, sizes (written outside the CSS layers, so it always wins; see `src/layer.py`) | `src/comic.css`; the table itself `src/table.css` |
| two fonts, only the letters we use: Lilita One (titles), Nunito (all else), both SIL Open Font License 1.1 | `fonts/` |

A new bird: one entry in `TOON` (new species) or one line in `TVAR` (new bird of a species). `node tests/card-fit.js` checks all birds on real cards at four sizes.
The old paintings (`games/perch-and-plume/media`, `free-art/`) are not used any more. The live page still loads them until the next deploy, so the files stay until then.
