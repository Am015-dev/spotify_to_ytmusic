// The extra boxes, each behind its own switch and off by default. The base game never reads this file's cards. Names are ours; numbers and functions are the published ones.
// ---- new valleys: sides C and D ----
// BOARDS counts hexes per column, START is the first row of each column, HOLES are gaps where nothing can lie, FRESH are the hexes of side D that never start dry.
MF.BOARDS.C = [3, 4, 4, 5, 4, 4, 3]; MF.BOARDS.D = [2, 3, 3, 4, 3, 4, 4, 2];
MF.START = { C: [2, 1, 1, 0, 1, 1, 2], D: [1, 0, 1, 0, 1, 0, 0, 0] };
MF.HOLES = { C: { '3,2': 1 } };
MF.FRESH = { D: { '0,1': 1, '0,2': 1, '1,0': 1, '1,2': 1, '6,0': 1, '7,0': 1, '7,1': 1 } };
MF.SIDES = { A: 'river', B: 'islands', C: 'city', D: 'dry land' };
// ---- three-colour habitats: 10 more animals (ids 51-60). Their habitats may also be mirrored. ----
// Read on the publisher's pictures; card 59: its third token is hidden on every public picture, the building there is our own choice (the only colour mix the other nine leave open with water and leaves).
MF.THREE = [
  { id: 51, an: 'armadillo', name: 'Scree Armadillo', pts: [7, 16], pat: [{ d: -1, n: 'water' }, { d: 0, n: 'mount2', cube: 1 }, { d: 0, n: 'field' }] },
  { id: 52, an: 'gecko', name: 'Moss Gecko', pts: [3, 10, 15], pat: [{ d: -1, n: 'water' }, { d: 1, n: 'mount1' }, { d: 0, n: 'tree1', cube: 1 }] },
  { id: 53, an: 'praying-mantis', name: 'Wheat Mantis', pts: [5, 12], pat: [{ d: -1, n: 'build' }, { d: 0, n: 'field', cube: 1 }, { d: 0, n: 'mount1' }] },
  { id: 54, an: 'raven', name: 'Chimney Raven', pts: [4, 10, 17], pat: [{ d: -1, n: 'tree1' }, { d: 5, n: 'mount1' }, { d: 1, n: 'build', cube: 1 }] },
  { id: 55, an: 'crane', name: 'Reed Crane', pts: [6, 13], pat: [{ d: -1, n: 'field' }, { d: 1, n: 'tree3' }, { d: 0, n: 'water', cube: 1 }] },
  { id: 56, an: 'chicken', name: 'Yard Hen', pts: [5, 11], pat: [{ d: -1, n: 'water' }, { d: 1, n: 'field' }, { d: 0, n: 'build', cube: 1 }] },
  { id: 57, an: 'snail', name: 'Pool Snail', pts: [7, 16], pat: [{ d: -1, n: 'mount2' }, { d: 1, n: 'tree2' }, { d: 5, n: 'water', cube: 1 }] },
  { id: 58, an: 'badger', name: 'Sett Badger', pts: [4, 9, 16], pat: [{ d: -1, n: 'build' }, { d: 1, n: 'mount1', cube: 1 }, { d: 0, n: 'field' }] },
  { id: 59, an: 'parrot-head', name: 'Canopy Parrot', pts: [4, 8, 15], pat: [{ d: -1, n: 'water' }, { d: 1, n: 'tree1', cube: 1 }, { d: 0, n: 'build' }] },
  { id: 60, an: 'ostrich', name: 'Plain Ostrich', pts: [5, 13], pat: [{ d: -1, n: 'tree3' }, { d: 5, n: 'mount1' }, { d: 1, n: 'field', cube: 1 }] }];
MF.MIRROR = [4, 3, 2, 1, 0, 5];   // direction of the mirrored habitat for each direction 0-5
// ---- refuges: 10 tiles, one for each pair of colours. st = the stack from the ground up, cols = the 2 colours that score and whose animals may move in. ----
MF.REFUGE = [
  { id: 1, name: 'Cliff Hamlet', st: ['build', 'build', 'mount', 'mount'], cols: ['mount', 'build'] },
  { id: 2, name: 'Golden Mesa', st: ['field', 'field', 'mount', 'mount'], cols: ['mount', 'field'] },
  { id: 3, name: 'Flower Hill', st: ['leaf', 'leaf', 'field', 'field'], cols: ['field', 'leaf'] },
  { id: 4, name: 'Warm Springs', st: ['field', 'water', 'water', 'water'], cols: ['water', 'field'] },
  { id: 5, name: 'Long Falls', st: ['mount', 'mount', 'water', 'water'], cols: ['water', 'mount'] },
  { id: 6, name: 'Drowned Wood', st: ['water', 'trunk', 'leaf', 'leaf'], cols: ['leaf', 'water'] },
  { id: 7, name: 'Lone Pine', st: ['mount', 'mount', 'trunk', 'leaf'], cols: ['leaf', 'mount'] },
  { id: 8, name: 'Stilt House', st: ['water', 'water', 'trunk', 'build'], cols: ['build', 'water'] },
  { id: 9, name: 'Tree House', st: ['trunk', 'trunk', 'build', 'leaf'], cols: ['leaf', 'build'] },
  { id: 10, name: 'Old Mill', st: ['field', 'trunk', 'trunk', 'build'], cols: ['build', 'field'] }];
// ---- echo cards: 10 cards (ids 61-70) in the animal deck, 2 echo blocks each. trunk1 and red1 = that token alone on the ground. ----
MF.ECHO = [
  { id: 61, name: 'Slate Echo', pat: [{ d: -1, n: 'tree2' }, { d: 3, n: 'mount1', cube: 1 }] }, { id: 62, name: 'Garden Echo', pat: [{ d: -1, n: 'tree1' }, { d: 3, n: 'build', cube: 1 }] },
  { id: 63, name: 'Stubble Echo', pat: [{ d: -1, n: 'trunk1' }, { d: 3, n: 'field', cube: 1 }] }, { id: 64, name: 'Driftwood Echo', pat: [{ d: -1, n: 'trunk1' }, { d: 3, n: 'water', cube: 1 }] },
  { id: 65, name: 'Willow Echo', pat: [{ d: -1, n: 'water' }, { d: 3, n: 'tree2', cube: 1 }] }, { id: 66, name: 'Lantern Echo', pat: [{ d: -1, n: 'red1' }, { d: 3, n: 'field', cube: 1 }] },
  { id: 67, name: 'Cabin Echo', pat: [{ d: -1, n: 'trunk1' }, { d: 3, n: 'build', cube: 1 }] }, { id: 68, name: 'Shore Echo', pat: [{ d: -1, n: 'field' }, { d: 3, n: 'water', cube: 1 }] },
  { id: 69, name: 'Grotto Echo', pat: [{ d: -1, n: 'water' }, { d: 3, n: 'mount1', cube: 1 }] }, { id: 70, name: 'Heath Echo', pat: [{ d: -1, n: 'mount1' }, { d: 3, n: 'tree1', cube: 1 }] }];
MF.ECHO.forEach(function (c) { c.echo = 1; c.an = 'echo'; });
// ---- launch gift: an 11th spirit card and clear pawns for the settled spirits. The bonus is the published one; the habitat is on no public picture, so this one is ours. ----
MF.GIFT = { id: 43, an: 'gorilla', name: 'Spirit of the Full Clearing', sc: 'friends', pat: [{ d: -1, n: 'tree1' }, { d: 3, n: 'field', cube: 1 }, { d: 5, n: 'tree1' }] };
