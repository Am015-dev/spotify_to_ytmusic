// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: every piece, box by box =====================
// book = the printed number of pieces (coverage.json); every id comes from the game's tables, a piece that is in the box twice is listed twice.
// The switches are the four of the Play page (UI.setup.exp, saved as tw_setup).
const BXP = (() => {
  const rng = n => Array.from({ length: n }, (_, i) => i), setup = () => UI.setup = UI.setup || defaultSetup();
  const G1 = (k, l, ids) => ({ k, l, ids });
  const GR = {
    base: () => [G1('w', 'Wake tiles', CUR_TYPE.map(t => 'w:' + t)), G1('l', 'Leviathan tiles', LEV.map(L => 'l:' + L.id)), G1('s', 'Junks', SHIP_HEX.map((_, i) => 's:' + i)),
      G1('b', 'Board', ['b:' + BW]), G1('d', 'Dice', Object.keys(DIEC).filter(k => k !== 'r').map(k => 'd:' + k))],
    x1: () => [G1('g', 'Rift Gate', ['g:' + GATE_ID]), G1('r', 'Rogue Wave tile and edge marker', ['r:' + WAVE_ID, 'm:' + WAVE_ID]), G1('a', 'Maelstrom', ['a:' + MAEL_ID]), G1('c', 'Deck cannons', CANNON_IDS.map(() => 'c:0'))]
  };
  let board = '';
  const boardPic = () => { if (!board) { const c = document.createElement('canvas'); c.width = c.height = 720; TWKit.paintBoard(c.getContext('2d'), 720); board = c.toDataURL('image/jpeg', .85); } return board; };
  const img = u => `<img alt="" src="${u}">`;
  function card(id) {
    const [t, v] = id.split(':'), n = +v;
    if (t === 'w') return { n: 'Current ' + (n + 1), ty: 'Wake tile', pic: img(TWKit.cardURL(BASE_PATHS[n], { uid: 'bx' + n, size: 160 })), x: 'Four wake lines on one tile. Lay it on the square in front of your junk, turned any of four ways; your junk rides the line it enters. You may not lay it so that it sinks you, loops forever, or puts two junks on one wake going the same way, unless every tile does.' };
    if (t === 'l') { const L = LEV[n]; return { n: L.nm, ty: 'Leviathan, moves in order ' + L.order + (L.gold ? ', gold: moves before blue' : ', blue'), pic: img(TWKit.leviathanURL(levArrows(n), { id: n, uid: 'bxl' + n, size: 160 })), x: 'It rolls one die when the leviathans wake and does what that number says. A junk in its square sinks.', y: L.arr.map((a, i) => ['Die ' + (i + 1), a === 'R' ? (L.rd > 0 ? 'turn clockwise' : 'turn counterclockwise') : 'swim ' + ARR_TXT[a]]).concat([['Die 6', 'it stays, and a new leviathan rises']]) }; }
    if (t === 's') return { n: COL[n].name + ' junk', ty: 'Ship', pic: img(junkURL(n, { uid: 'bx' + n }, 160)), x: 'One captain, one junk. You never steer it: you lay current tiles and the wake lines carry it. The last junk afloat wins. A junk sinks off the edge, in a leviathan square, or when two junks meet on one wake.' };
    if (t === 'b') return { n: 'The sea chart', ty: 'Game board, ' + n + ' by ' + n + ' squares', pic: img(boardPic()), x: 'Die 1 to 6 names the 2nd, 3rd, 4th, 4th, 5th and 6th column, and the same rows counted from the bottom, so no leviathan rises on the outer ring. Junks sail every square. The gold marks on the edge are where junks start.' };
    if (t === 'd') return { n: v === 'g' ? 'Gold die' : 'Blue die', ty: 'Die', pic: dieHTML(5, v), x: (v === 'g' ? 'Gives the column.' : 'Gives the row.') + ' Roll both at the start of your turn: a total of 6, 7 or 8 wakes the leviathans. Together they pick the square where a leviathan rises.' };
    if (t === 'g') return { n: GATE_NAME, ty: 'Special current, in the current pile', pic: gateArt(), x: 'Play it instead of a current, or to escape a sinking. It stays on its square for the whole game. Junks and leviathans that touch it go to a square rolled on the dice. On a current, choose a wake and a direction; on an empty square, lay a current from your hand first.' };
    if (t === 'r') return { n: WAVE_NAME, ty: 'In the leviathan pile', pic: expArt('wave'), x: 'It sweeps the whole row or column across its heading. A junk in its line rolls one die and must reach the strength, or it capsizes: 2 when new, 3 after one or two moves, 4 later. It moves one square each round, spares the tiles, and is gone when it leaves the chart.' };
    if (t === 'm') return { n: 'Rogue Wave marker', ty: 'Marker on the board edge', pic: `<svg viewBox="-.36 -.36 .72 .72">${markerArt(2)}</svg>`, x: 'It lies on the edge the wave heads for and shows the strength a junk in its line must roll.' };
    if (t === 'a') return { n: MAEL_NAME, ty: 'In the leviathan pile', pic: expArt('mael'), x: 'A whirlpool. It moves only on calm rolls, one square the way of the arrow with the number rolled (5 or 6: nowhere). Its arrows turn with the tile as it was laid. It destroys whatever it enters, leviathans and junks too. A current it destroys leaves the game. Off the chart, it is gone.' };
    return { n: CANNON_NAME, ty: 'In the current pile', pic: cannonArt(), x: 'Fire it when a leviathan is about to sink you, even out of turn. Or, instead of a tile, shoot one beside your junk\'s tile or its front square. It goes to the bottom of its pile. You may show a new cannon and draw again. Hold two at most.' };
  }
  const box = (b, name, d, k, book, o) => Object.assign({ b, n: name, d, k, book, what: 'pieces', groups: () => GR[b]() }, o);
  const later = (b, name, d, p) => box(b, name, d, null, 0, { groups: () => [], say: 'Not in the game yet', inL: 'not yet', inT: 'not in the game yet', p });
  const B = [box('base', 'Base box', 'The sea chart, the wake tiles, leviathans, junks and dice.', null, 77, { inT: 'always in the game', p: 'Board numbers, leviathan arrows and doubled currents are as printed. Two of the 56 currents could not be read: we use two copies of the one pattern not seen. Leviathan names are ours.' }),
    ...(!PERILS ? [later('x1', 'Deepwater Perils', 'Not in the game yet.', 'Rogue Wave, Maelstrom, Rift Gate and five deck cannons. The printed arrows of the wave and whirlpool tiles could not be found.')]
      : [box('x1', 'Deepwater Perils', 'Rift Gate, Rogue Wave, Maelstrom and five deck cannons.', ['cannon', 'rift', 'wave', 'maelstrom'], 9, { p: 'Each piece also has its own switch under Play. The numbered arrows of the wave and whirlpool tiles are as printed.' })])];
  return GXBOX({ boxes: B, card, get: k => !!setup().exp[k], put: (k, v) => { setup().exp[k] = v ? 1 : 0; }, save: () => lsSet('tw_setup', setup()), title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => goPage('quick') });
})();
