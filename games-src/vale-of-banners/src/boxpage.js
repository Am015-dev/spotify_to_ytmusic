// ===================== "Boxes and cards" (shell/gx-boxes.js): every box, every piece, counted from the game's own tables =====================
// book = the printed number of pieces (coverage.json: tiles, crates, bonus tiles, estates, boards, cards, figures). The switches are the add-ons page's own (BOXSET).
const BXP = (() => {
  const V = VB, ids = (p, L) => L.map(x => p + ':' + x), seq = n => Array.from({ length: n }, (_, i) => i);
  const g = (k, l, list, o) => Object.assign({ k, l, ids: list }, o || {});
  const key = t => [t.t, t.k || '', t.n || ''].join('.'), tile = s => { const [t, k, n] = s.split('.'); return { t, k, n: +n }; };
  const tiles = pool => [['bld', 'Buildings'], ['pas', 'Pasture tiles'], ['mine', 'Mines'], ['ship', 'Barges'], ['know', 'Lore tiles'], ['castle', 'Keeps']].map(([c, l]) => g(c, l, ids('t', pool.filter(t => t.t === c).map(key))));
  const maps = f => ids('m', V.MAPS.filter(f).map(m => m.no));
  const estates = (f, l) => g('m', l || 'Estates', maps(f));
  const GR = {
    base: () => tiles(V.pool()).concat(g('g', 'Goods crates', ids('g', [].concat(...V.GOODS.slice(1).map((_, i) => seq(V.CRATES).map(() => i + 1))))),
      g('cb', 'Colour bonus tiles', ids('cb', [].concat(...V.SKINDS.map(c => [c + '.0', c + '.1'])))), estates(m => !m.box, 'Estates')),
    x1: () => [estates(m => m.box === 'x1')],
    x2: () => tiles(V.boxPool({ x2: 1 })),
    x3: () => [estates(m => m.box === 'x3')],
    x4: () => [estates(m => m.box === 'x4'), g('sb', 'Boundary bonus tiles', ids('sb', V.COLOUR_BONUS[2].map((_, i) => i)))],
    x5: () => tiles(V.boxPool({ x5: 1 })),
    x6: () => [g('w', 'Waystations', ids('t', V.PHASES.map(() => key({ t: 'way' }))))],
    x7: () => [estates(m => m.box === 'x7')],
    x8: () => [g('r', 'Road tiles', ids('r', V.ROAD.map((_, i) => i)))],
    x9: () => [g('m', 'Team estate sheets', [].concat(...maps(m => m.box === 'x9').map(i => [i, i])), { note: 'Each side is two sheets, one for each partner, laid together. The whole side is shown.' })],
    x10: () => [estates(m => m.box === 'x10', 'River lands')],
    x11: () => [g('c', 'Crests', ids('c', V.CRESTS.slice(1).map((_, i) => i + 1)))],
    x12: () => [estates(m => m.box === 'x12'), g('cf', 'Castle figures', ids('cf', FIG12.castle.map((_, i) => i))), g('sf', 'Score figures', ids('sf', FIG12.bust.map((_, i) => i)))],
    x13: () => [g('d', 'Pairs of trees', ids('d', V.treePool([]).map(t => t.a + '.' + t.b))),
      g('fb', 'Fruit bonus tiles', ids('fb', [].concat(...V.FRUIT.map((_, f) => seq(V.FRUITBONUS).map(() => f))))),
      g('ob', 'Orchard boards', ids('ob', V.SEATCOL.map((_, i) => i))),
      g('tr', 'Terraces on each board', ids('tr', V.TERR.map((_, i) => i)), { extra: 1, note: 'Part of the board, so not counted again.' })],
    x14: () => [g('bd', 'Steward board', ['bd:0']), g('sc', 'Steward cards', ids('sc', V.SCARDS.slice(1).map((_, i) => i + 1))),
      g('so', 'Cards for orchard play', ids('sc', [10, 11, 12, 13, 14, 15, 16, 17])), g('aid', 'Aid sheet', ['aid:0'])]
  };
  const img = (stem, col, cls) => `<span class="vbhx ${cls || ''}" style="background-image:${picUrl(stem).replace(/"/g, "'")};background-color:${col || 'transparent'}"></span>`;
  const row = a => `<span class="vbrow">${a.join('')}</span>`;
  const hx = (col, txt) => `<span class="vbhx" style="background:${V.COLHEX[col]}">${txt || ''}</span>`;
  const fruit = f => img('fruit-' + f, V.FRUITHEX[f] + '55', 'vbsq');
  const colours = m => Object.keys(V.COLNAME).filter(c => m.COLCOUNT[c]).map(c => V.COLNAME[c].toLowerCase() + ' ' + m.COLCOUNT[c]).join(', ');
  const up = s => s[0].toUpperCase() + s.slice(1);
  function card(id) {
    const i = id.indexOf(':'), p = id.slice(0, i), a = id.slice(i + 1), n = +a;
    if (p === 't') {
      const t = tile(a), all = V.pool().concat(V.boxPool({ x2: 1, x5: 1 })).filter(x => key(x) === a), black = all.filter(x => x.b).length, col = t.t === 'way' ? '' : V.COLHEX[t.t];
      return { n: V.tileName(t).replace(/^Lore: /, ''), ty: t.t === 'way' ? 'Tile for any colour' : V.COLNAME[t.t] + ' tile' + (t.t === 'pas' ? ', ' + t.n + ' animals' : ''), pic: img(V.tileStem(t), col, 'vbtile'), x: V.tileText(t),
        foot: black ? [all.length > 1 ? black + ' of the ' + all.length + ' have a black back: back lane only.' : 'Black back: back lane only.'] : [] };
    }
    if (p === 'g') return { n: V.GOODS[n], ty: 'Goods crate, number ' + n, pic: img('goods-' + n, GCOL[n], 'vbsq'), x: 'A barge loads it. A ' + n + ' sells all your crates of this kind.' };
    if (p === 'cb') { const [c, s] = a.split('.'), big = s === '0'; return { n: V.COLNAME[c] + ' bonus, ' + (big ? 'large' : 'small'), ty: 'Colour bonus tile', pic: row([hx(c, big ? '★' : '☆')]), x: 'For the ' + (big ? 'first' : 'second') + ' estate with every ' + V.COLNAME[c].toLowerCase() + ' space built: ' + V.COLOUR_BONUS[2][+s] + ', ' + V.COLOUR_BONUS[3][+s] + ' or ' + V.COLOUR_BONUS[4][+s] + ' points with 2, 3 or 4 players.' }; }
    if (p === 'sb') return { n: 'Boundary bonus, ' + (n ? 'small' : 'large'), ty: 'Bonus tile', pic: row([`<span class="vbnum">+${V.COLOUR_BONUS[4][n]}</span>`]), x: 'For the ' + (n ? 'second' : 'first') + ' player to link all three boundary stones: ' + V.COLOUR_BONUS[2][n] + ', ' + V.COLOUR_BONUS[3][n] + ' or ' + V.COLOUR_BONUS[4][n] + ' points with 2, 3 or 4 players.' };
    if (p === 'm') { const m = V.MAPS[n - 1]; return { n: m.box === 'x10' ? (n === 34 ? 'Harder river land' : 'River land') : m.box === 'x9' ? 'Team estate, side ' + (n - 30) : 'Estate ' + n, ty: 'Estate of ' + m.CELLS.length + ' spaces', pic: estateSvg(n, 200), x: up(colours(m)) + '.' + (m.box === 'x4' ? ' Three boundary stones stand on it: every link between two scores the season.' : '') }; }
    if (p === 'r') { const L = V.ROAD[n]; return { n: 'Road tile ' + (n + 1), ty: 'Three spaces of the road', pic: row(L.map(x => `<span class="vbroad"><b>${x[0]}</b>${gainPic(x[1]).outerHTML}</span>`)), x: L.map(x => 'A crate ' + x[0] + ': ' + V.GAIN[x[1]].toLowerCase() + '.').join(' ') }; }
    if (p === 'c') { const c = V.CRESTS[n]; return { n: c[1], ty: 'Crest, ' + c[0] + ' points at the end', pic: img('crest-' + n, '', 'vbsq'), x: c[2], foot: ['It costs 1 silver at the end of every season.'] }; }
    if (p === 'cf') return { n: ['Gate tower', 'Spire', 'Great hall', 'Round keep'][n], ty: 'Castle figure', pic: `<span class="vbfig">${castleFig(n)}</span>`, x: 'Stands on a built keep. A look only, no rule.' };
    if (p === 'sf') return { n: V.SEATNAME[n] + ' figure', ty: 'Score figure', pic: `<span class="vbfig" style="--fig:${V.SEATCOL[n]}">${bustFig(n)}</span>`, x: 'Stands beside the points of this player. A look only, no rule.' };
    if (p === 'd') { const [x, y] = a.split('.').map(Number); return { n: V.tileName({ t: 'dbl', a: x, b: y }), ty: 'Pair of trees', pic: row([fruit(x), fruit(y)]), x: V.tileText({ t: 'dbl' }) }; }
    if (p === 'fb') return { n: V.FRUIT[n] + ' bonus', ty: 'Fruit bonus tile', pic: row([fruit(n)]), x: 'At the end, your largest ' + V.FRUIT[n].toLowerCase() + ' grove scores. A second tile of this fruit scores the second grove.' };
    if (p === 'ob') return { n: V.SEATNAME[n] + ' orchard', ty: 'Orchard board', pic: `<span class="vbboard" style="border-color:${V.SEATCOL[n]}">${V.TERR.map(x => `<i>${x[0]}</i>`).join('')}</span>`, x: V.TCELL.length + ' spaces on ' + V.TERR.length + ' terraces in ' + V.TERRLAYER.length + ' layers. A full layer gives a fruit bonus tile.' };
    if (p === 'tr') { const x = V.TERR[n]; return { n: 'Terrace ' + (n + 1), ty: V.LAYERNAME[V.TERRLAYER.findIndex(l => l.indexOf(n) >= 0)] + ' layer', pic: row([`<span class="vbnum">${x[0]}</span>`, gainPic(x[3]).outerHTML, gainPic(x[4]).outerHTML]), x: 'A ' + x[0] + ' plants here. One space: ' + V.GAIN[x[3]].toLowerCase() + '. The other: ' + V.GAIN[x[4]].toLowerCase() + '.' }; }
    if (p === 'bd') return { n: 'Steward board', ty: 'Two sides', pic: row(V.SKINDS.map(c => hx(c, V.SSPACES[c]))), x: 'Spaces for its tiles: ' + V.SKINDS.map(c => V.COLNAME[c].toLowerCase() + ' ' + V.SSPACES[c]).join(', ') + '. On the second side some spaces give it another tile.' };
    if (p === 'sc') { const c = V.stewCard(n); return { n: 'Steward card ' + n, ty: n > 9 ? 'For orchard play' : 'Its plan', pic: row(c.spaces.map((k, j) => hx(k, j === c.tree ? 'T' : j === c.sell ? '$' : ''))),
      x: 'Build ' + c.spaces.map(k => V.COLNAME[k].toLowerCase()).join(', ') + '. Full card: ' + c.pts.join(', ') + ' points for gentle, middle, heavy.' + (c.crest ? ' It takes a crest, with crests on.' : '') + (c.stone ? ' It lays a stone, with boundary stones on.' : '') + (c.sell >= 0 ? ' The $ space sells.' : '') + (c.tree >= 0 ? ' The T space plants trees.' : '') }; }
    return { n: 'Aid sheet', ty: 'The steward in short', pic: `<span class="vbsheet">${seq(5).map(() => '<i></i>').join('')}</span>`, x: 'It has two cards. The white die picks one, its own die picks a stall, and it takes the first tile that fits. A full card scores. It also sells, buys in the back lane and wins colour bonuses. It hires nobody and reads no lore. At the end it scores 4 a lore tile, 1 a crate, silver and reserve tile, 2 a tile on open cards. You need more points than it has.' };
  }
  const box = (b, book, o) => { const B = V.BOXBY[b] || {}; return Object.assign({ b, n: B.name, d: B.line, k: WAYS.indexOf(b) < 0 && b !== 'base' ? [b] : null, book, what: 'pieces', groups: () => GR[b]().filter(x => x.ids.length) }, o || {}); };
  const way = how => ({ inL: 'a way to play', inT: how });
  const C = { boxes: [
    box('base', 228, { n: 'Base box', d: 'Tiles, goods, bonus tiles and the first ten estates.', p: '6 market stalls, the back lane, the season, round, banner and points tracks, 9 dice, 24 silver coins and 26 worker markers. Silver and workers never run out in the game.', print: 'How many animals each pasture tile shows is not public: the split of 2, 3 and 4 is ours.' }),
    box('x1', 8), box('x2', 4), box('x3', 1),
    box('x4', 10, { print: 'Only estate 23 has a public plan. The edges of some others are seen in pictures; estates 24 to 30 are our own plans.' }),
    box('x5', 9), box('x6', 5), box('x7', 1),
    box('x8', 12, { print: '9 road tiles are as printed; 3 are our own.' }),
    box('x9', 4, way('choose 4 players and "2 v 2, one estate"')),
    box('x10', 2, Object.assign(way('choose Solo and "River land"'), { print: 'The harder river land is our own plan.' })),
    box('x11', 18),
    box('x12', 22, { print: '12 castle figures of the printed 16 are not drawn: we have 4 shapes, and every built keep still gets one. Most of estate 22 is our own plan.' }),
    box('x13', 79, { p: 'Also one stall row for trees, one tree store and one draw bag.' }),
    box('x14', 19, Object.assign(way('choose a paper steward with the players'), { print: 'Card 1 is as printed; the other 16 cards and the free-turn spaces are our own.' }))
  ], card, title: () => !$('#start').hidden, get: k => !!BOXSET[boxKey(k)], put: (k, v) => { if (v) BOXSET[boxKey(k)] = 1; else delete BOXSET[boxKey(k)]; }, save: boxSave,
    render: () => { if (!$('#start').hidden) showTitle(); else if (G) render(); }, play: () => showSetup() };
  return GXBOX(C);
})();
