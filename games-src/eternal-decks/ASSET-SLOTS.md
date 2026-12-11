# Eternal Decks: art slots for the owner's own pictures
All art in the game is drawn in code (SVG emblems, CSS cards). To use your own picture, put the file in `games/eternal-decks/media/` and add its name to `ART` at the top of `src/ui.js` (e.g. `ash: 'media/eternal-ash.webp'`). Empty slots keep the drawn emblem. Never remove a wired owner file.

| slot | what | shown on | size (portrait card) |
|---|---|---|---|
| ash, salt, crown | Summit Eternals: Ashwing, Saltsinger, Hollow Crown | row end, Waking line, card zoom, their power cards | 3:4, 600x800 |
| lantern, bones, brew | Hollow Eternals: Pale Lantern, Rattlebones, Brewmother | same | 3:4, 600x800 |
| mirror, maze, coil | Hearth Eternals: Mirrorveil, Mazehorn, Deepcoil | same | 3:4, 600x800 |
