# HB3F.parts(id): the joints of a folded figure, for act3d.js (first version, 28 Dec)
`HB3F.parts('h0')` or `'m12'` (the data-f of the .fig) gives null while the figure is still today's card (about the first second, or if folding failed), else
`{ foot, body, head, armL, armR, weapon }`, each `{ node, pivot, rest }` or null when the drawing has no such part (jellyfish: no arms).
- `node` is a THREE.Bone: `node.rotation.z` turns the part round its brass fastener, `rotation.x / .y` tip it a little; `node.position` = `rest` at home. 1 = 1/100 space. weapon hangs on its arm, head and arms on body, body and foot on the figure.
- armR is the arm that holds the weapon. `turned` is true for monsters (they look left): mirror your angles.
- `poses.strike.armR`, `.armL`, `.weapon` = angles read from the game's own drawing of that pose; there as soon as the table asked for that picture.
- `parts.own = true`: I leave arms and weapon alone from then on; false gives them back, they go to the angle of the pose. The face is changed by me with the picture of the table.
- `g` = the whole figure (place, hop, lean: tick() in figures3d.js sets it every picture), `unit` = spaces for 1 of the drawing.
- Call it after figures.tick() of the same picture. Several figures of a kind share one mesh: move nodes, never geometry. Do not keep a part across pictures: a new thing in the hand makes a new figure.
