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
