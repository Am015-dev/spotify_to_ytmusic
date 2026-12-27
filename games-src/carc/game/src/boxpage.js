// ===================== "Boxes and cards" (shell/gx-boxes.js): every tile and piece of the base box and of each added box =====================
// book = the printed number of pieces of the box (coverage.json, without rule books, score boards and score tiles). Tiles come from TT, supplies from STOCK and the engine's tables.
// Switches are the title's and the Extras page's (UI.setup, rv_setup2).
const BXP = (() => {
  const SETS = {}; TT.forEach((d, i) => (SETS[d.set] = SETS[d.set] || []).push(i));
  const TOK = {}, rep = (id, n) => Array(n).fill(id);
  const clean = t => String(t).replace(/<[^>]+>/g, '');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const PG = {}; RV_PAGES.forEach(p => PG[p.id] = p.blocks);
  // rule lines of the rules book: page id and the blocks a..b of it
  const rules = (id, a, b) => PG[id].slice(a || 0, b).filter(x => x[0] !== 'table' && x[0] !== 'example').map(x => x[0] === 'row' ? [x[2], clean(x[3])] : [x[0] === 'note' ? 'Note' : 'Rule', clean(x[1])]);
  const R = (...l) => [].concat(...l.map(a => rules(...a)));
  const NAME = { meeple: 'follower', champ: 'large follower', mason: 'mason', hog: 'hog', abbot: 'abbot', reeve: 'reeve', cart: 'cart', granary: 'granary', shepherd: 'shepherd', showmaster: 'showmaster', shadow: 'shadow helper', guard: 'guard' };
  // one figure per colour (PNAMES from..to), n of each
  const figs = (k, from, to, n, y) => [].concat(...PNAMES.slice(from, to).map((c, i) => { const s = from + i, id = `f:${k}:${s}`; TOK[id] = () => ({ n: `${c} ${NAME[k]}`, ty: 'Figure', pic: pcHtml(k, s), y: y() }); return rep(id, n || 1); }));
  const tok = (id, n, name, ty, pic, y) => { TOK[id] = () => ({ n: name, ty, pic: typeof pic === 'function' ? pic() : xpSvg(pic), y: typeof y === 'function' ? y() : [['Rule', y]] }); return rep(id, n); };
  const g = (k, l, ids, note) => ({ k, l, ids, note });
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const RULE = {};   // set -> the rule lines every tile of it carries
  const tiles = (sets, note) => { const ids = []; sets.forEach(s => SETS[s].forEach(i => ids.push(...rep('t:' + i, TT[i].c || 1)))); return g('t', 'Tiles', ids, [note, ...sets.map(s => RULE[s] ? RULE[s]().map(r => r[1]).join(' ') : '')].filter(Boolean).join(' ')); };
  function tileCard(i) {
    const d = TT[i], sd = e => list(e.map(x => SIDE[x])), x = [], y0 = [];
    d.C.forEach(c => x.push(`Town on the ${sd(c.e)} side${c.e.length > 1 ? 's' : ''}${c.p ? ', with a banner' : ''}${c.g ? ', with ' + c.g : ''}.`));
    d.R.forEach(c => x.push(c.e.length > 1 ? `Road from ${list(c.e.map(q => SIDE[q]))}.` : `Road to the ${sd(c.e)} side.`));
    if ((d.V || []).length) x.push('A river runs on this tile.');
    if (d.yard || d.crag) { x.push(d.yard ? 'A graveyard.' : 'An old castle.'); y0.push(...rules('fog', d.yard ? 5 : 6, d.yard ? 6 : 7)); } else if (d.mon) x.push('A priory or abbey stands here.');
    if (d.fog) x.push(`Fog on the ${sd(d.fog)} side${d.fog.length > 1 ? 's' : ''}.`);
    if (d.half) { const L = { C: 'town', R: 'road', F: 'field' }; x.length = 0; x.push(`North: ${L[d.e[0]]}. West: ${L[d.e[3]]}. Long side: ${L[d.hd]}.`); if (d.C.some(c => c.p)) x.push('With a banner.'); if (d.mon) x.push('A priory stands here.'); if (d.hx) x.push(d.hx === 'hi' ? 'Dealt only with the hills box.' : 'Dealt only with field signs.');
      if (d.hill) x.push('A hill: one unseen tile goes under it.'); if (d.vin) x.push('A vineyard: 3 more for a finished priory beside it.'); if (d.shp) x.push('Three sheep: 3 more when the flock is driven home.'); if (d.sign) x.push('A sign: you name town, road or field.'); }
    if (d.gar) x.push('A herb garden.');
    if (d.trv) x.push('A group of travellers beside the road.');
    if (d.whl) x.push(`Wheel mark ${d.whl}.`);
    if (d.hall) x.push('The festival hall.');
    if (d.lily) x.push('One of the two churches with the lily.');
    if (d.arc) x.push('The arcade.');
    if (d.yr) x.push(`Fair of 20${d.yr}. No rule of its own.`);
    if (!x.length) x.push(d.F.length ? 'Open field.' : 'A start board or special square.');
    const y = [];
    if (y0.length) y.push(...y0); else if (d.mon) y.push(...rules('priory', 0, 1));
    if (d.gar) y.push(...rules('priory', 2, 3));
    if (d.R.length) y.push(...rules('score', 0, 1));
    if (d.C.length) y.push(...rules('score', 1, 2));
    if (!y.length) y.push(...rules('farm', 0, 1));
    if (d.set === 'wy') { if (d.vol) y.push(...rules('wyrm', 0, 1)); if (d.wyr) y.push(...rules('wyrm', 1)); if (d.lady != null) y.push(...rules('lady', 0, 1)); if (d.gate) y.push(...rules('lady', 1, 2)); }
    return { n: d.n, ty: d.set === 'mp' ? 'Printed on the sheet' : d.half ? 'Half tile' : d.c ? 'Land tile' : 'Start board square', pic: d.set === 'cp' ? `<svg viewBox="0 0 100 100" aria-hidden="true">${tileSVG(i, { town: 1 })}</svg>` : tileSvg(i, 0), x: x.join(' '), y };
  }
  const card = id => id[0] === 't' ? tileCard(+id.slice(2)) : TOK[id]();
  Object.assign(RULE, {
    river: () => R(['river', 0, 5]), r2: () => R(['river', 4]), ic: () => R(['taverns']), tb: () => R(['merchants']), kr: () => R(['crown']), tw: () => R(['towers']), ab: () => R(['abbey', 1]), sp: () => R(['bridge'], ['keep'], ['bazaar']),
    hi: () => R(['shepherd'], ['hills']), ci: () => R(['circus'], ['acrobats']), sg: () => R(['small1', 0, 2]), sk: () => R(['small1', 0, 2]), sh: () => R(['small1', 2, 4]), fe: () => R(['small1', 5]), cz: () => R(['small1', 2, 5]), tl: () => R(['toll']), px: () => R(['arcade']), fa: () => [], cs: () => R(['small2', 0, 1]), c2: () => R(['small2', 0, 2]),
    go: () => R(['small3', 0, 3]), fl: () => R(['small3', 3]), mg: () => R(['small4', 0, 2]), wr: () => R(['small4', 2]), rb: () => R(['small5']), sc: () => R(['small6']), fr: () => R(['small7']), tr: () => R(['small9']), ri: () => R(['small10']), si: () => R(['small11']), tu: () => R(['small12']),
    lo: () => R(['small13']), mo: () => R(['small14']), m2: () => R(['small14']), pl: () => R(['small16']), wf: () => R(['wheel']), sl: () => R(['fair']), da: () => R(['festival']), be: () => R(['wagers']), hf: () => R(['half', 1, 4]), gh: () => R(['fog', 1, 3]), mp: () => R(['sheet', 1, 5]), cp: () => R(['capital']), fm: () => R(['market']) });
  const SHORT = { base: 'Land, roads, towns, priories and followers.', x1: '12 river tiles start the valley.', x2: 'Taverns, basilicas and a sixth colour.', x3: 'Goods, mason and hog.' };
  const fol = () => R(['follow', 0, 4]);
  // every box: id, name, switch (setup key), printed pieces, groups, words
  const DEF = [
    ['base', 'Base box', 0, 117, () => [tiles(['base']), g('f', 'Followers', figs('meeple', 0, 5, STOCK.fol, fol), 'The box prints 8 of each colour. The eighth only marks the score, which is a number here.'), g('a', 'Abbots', figs('abbot', 0, 5, 1, () => R(['priory', 1, 4])))],
      { p: 'Missing against print: 5 score markers (the eighth follower). The score board, the score tiles and the rule books are not counted: the score stands on each seat and the rules are in How to play.' }],
    ['x1', 'River (first set)', 'river', 12, () => [tiles(['river'])]],
    ['x2', 'Taverns and basilicas', 'ic', 33, () => [tiles(['ic']), g('c', 'Large followers', figs('champ', 0, 6, 1, () => R(['taverns', 2, 3]))), g('f', 'Sixth colour', figs('meeple', 5, 6, STOCK.fol, fol)), g('a', 'Sixth abbot', figs('abbot', 5, 6, 1, () => R(['priory', 1, 4])))],
      { p: 'Missing: the eighth follower of the sixth colour, which only marks the score.' }],
    ['x3', 'Merchants and masons', 'tb', 57, () => { const gd = []; GOODS.forEach(k => { let n = 0; SETS.tb.forEach(i => TT[i].C.forEach(c => { if (c.g === k) n += TT[i].c; })); gd.push(...tok('g:' + k, n, cap(k) + ' token', 'Goods token', () => ico(k), () => R(['merchants', 0, 1]))); });
      return [tiles(['tb']), g('g', 'Goods tokens', gd), g('m', 'Masons', figs('mason', 0, 6, 1, () => R(['merchants', 1, 2]))), g('h', 'Hogs', figs('hog', 0, 6, 1, () => R(['merchants', 2, 3])))]; }, { p: 'Missing: the cloth draw bag. The computer stack does its job.' }],
    ['x4', 'Crown and outlaw', 'kr', 7, () => [tiles(['kr']), g('o', 'Markers', [...tok('o:crown', 1, 'Crown', 'Marker', 'crown', () => R(['crown', 0, 1])), ...tok('o:outlaw', 1, 'Outlaw', 'Marker', 'outlaw', () => R(['crown', 1]))])]],
    ['x5', 'The walled capital', 'cp', 13, () => [tiles(['cp'], 'They lie together as the start of the map.'), g('o', 'Figures', tok('o:overseer', 1, 'Overseer', 'Figure', 'overseer', () => R(['capital'])))]],
    ['x6', 'Besieged towns', 'sg', 4, () => [tiles(['sg'])]],
    ['x7', 'The wyrm and the lady', 'wy', 32, () => [tiles(['wy']), g('o', 'Figures', [...tok('o:wyrm', 1, 'Wyrm', 'Figure', 'wyrm', () => R(['wyrm'])), ...tok('o:sprite', 1, 'Sprite', 'Figure', 'sprite', () => R(['lady', 2, 3]))])]],
    ['x8', 'River (second set)', 'r2', 12, () => [tiles(['r2'])]],
    ['x9', 'Watch keeps and hostages', 'tw', 49, () => [tiles(['tw']), g('o', 'Tower floors', tok('o:floor', FLOORS[PNAMES.length] * PNAMES.length, 'Tower floor', 'Piece', 'tower', () => R(['towers'], ['prisoners'])))], { p: 'Missing: the tower that hands out tiles. The tile pile at the top of the screen does its job.' }],
    ['x10', 'Magazine river set', 'r3', 12, () => [tiles(['r3'])]],
    ['x11', 'Abbeys and reeves', 'ab', 36, () => [tiles(['ab']), g('b', 'Abbey tiles', [].concat(...PNAMES.map((c, i) => tok('b:' + i, 1, c + ' abbey', 'Abbey tile', () => tileSvg(ABX, 0), () => R(['abbey', 1, 3]))))),
      g('r', 'Reeves', figs('reeve', 0, 6, 1, () => R(['abbey', 3]))), g('c', 'Carts', figs('cart', 0, 6, 1, () => R(['cart']))), g('y', 'Granaries', figs('granary', 0, 6, 1, () => R(['granary'])))]],
    ['x12', 'Shrines and heretics', 'sh', 5, () => [tiles(['sh'])]],
    ['x13', 'Shrines, sieges and blank tiles', 'cz', 12, () => [tiles(['cz', 'sh', 'sg'], 'Nine of the ten are the tiles of Shrines and Besieged towns, drawn again by another publisher: this switch turns both on and adds the tenth.')], { p: 'Missing: 2 blank tiles to draw on. They have no use on a screen.' }],
    ['x14', 'The fair and the sling', 'sl', 38, () => [tiles(['sl']), g('o', 'Throwing tokens', [].concat(...Object.keys(FAIR_KIND_TXT).map(k => [].concat(...PNAMES.map((c, i) => tok(`k:${k}:${i}`, 1, `${c} token: ${FAIR_KIND_TXT[k].split(':')[0].toLowerCase()}`, 'Throwing token', () => `<span style="color:${PCOL[i]}">${ico('meeple')}</span>`, FAIR_KIND_TXT[k])))))),
      g('s', 'Sling and board', [...tok('o:sling', 1, 'Sling', 'Piece', 'sling', () => R(['fair'])), ...tok('o:mboard', 1, 'Measuring board', 'Board', 'tent', () => R(['fair', 1, 2]))])]],
    ['x15', 'Wheel of luck', 'wf', 74, () => [tiles(['wf']), g('o', 'Wheel and hog', [...tok('o:wheel', 1, 'The wheel', 'Start board, 4 by 4 squares', 'wheel', () => R(['wheel'])), ...tok('o:whog', 1, 'The hog', 'Marker', 'wheel', () => R(['wheel', 0, 1]))])], { p: 'A game of its own in print: its 72 tiles take the place of the base tiles.' }],
    ['x16', 'Underpasses', 'tu', 16, () => [tiles(['tu']), g('o', 'Tokens', [].concat(...PNAMES.map((c, i) => tok('u:' + i, 2, c + ' underpass token', 'Token', () => `<span style="color:${PCOL[i]}">${xpSvg('tunnel')}</span>`, () => R(['small12'])))))]],
    ['x17', 'Spans, keeps and market auctions', 'sp', 36, () => [tiles(['sp']), g('k', 'Keeps', tok('o:keep', 2 * PNAMES.length, 'Keep', 'Piece', 'keep', () => R(['keep']))), g('b', 'Bridges', tok('o:bridge', 2 * PNAMES.length, 'Bridge', 'Piece', 'bridge', () => R(['bridge'])))]],
    ['x18', 'Field signs (first set)', 'cs', 6, () => [tiles(['cs'])]],
    ['x19', 'The fever', 'pl', 30, () => [tiles(['pl']), g('o', 'Outbreak markers', tok('o:rat', SETS.pl.reduce((a, i) => a + TT[i].c, 0), 'Outbreak marker', 'Token', 'rat', () => R(['small16']))), g('f', 'Flea markers', tok('o:flea', STOCK.fleas, 'Flea marker', 'Token', 'flea', () => R(['small16'])))]],
    ['x20', 'The arcade', 'px', 1, () => [tiles(['px'])]],
    ['x21', 'Jubilee festival', 'fe', 10, () => [tiles(['fe'])]],
    ['x22', 'The shadow helper', 'ph', 6, () => [g('f', 'Shadow figures', figs('shadow', 0, 6, 1, () => R(['small2', 2, 3])))]],
    ['x23', 'The schoolhouse', 'sc', 3, () => [tiles(['sc']), g('o', 'Figures', tok('o:teacher', 1, 'Teacher', 'Figure', 'teacher', () => R(['small6'])))]],
    ['x24', 'Gliders', 'fl', 10, () => [tiles(['fl']), g('o', 'Die', tok('o:die', 1, 'Flight die: 1, 1, 2, 2, 3, 3', 'Die', 'glider', () => R(['small3', 3])))], { p: 'The field sign tile that lay in this small box is one of the six of More field signs, which is a box of its own here.' }],
    ['x25', 'Royal messengers', 'ms', 15, () => [g('t', 'Message tiles', [].concat(...STOCK.msgs.map(k => tok('n:' + k, 1, 'Message: ' + MSG_SHORT[k], 'Message tile', 'letter', MSG_SAY[k])))), g('f', 'Messenger figures', [].concat(...PNAMES.map((c, i) => tok('e:' + i, 1, c + ' messenger', 'Second score marker', () => pcHtml('meeple', i), () => R(['small8'])))))], { p: 'Not finished yet: the game picks which of your two score markers moves. The field sign tile that lay in this small box is one of the six of More field signs, which is a box of its own here.' }],
    ['x26', 'River crossings by ferry', 'fr', 17, () => [tiles(['fr']), g('o', 'Ferries', tok('o:ferry', STOCK.ferries, 'Ferry', 'Piece', 'ferry', () => R(['small7'])))], { p: 'The field sign tile that lay in this small box is one of the six of More field signs, which is a box of its own here.' }],
    ['x27', 'Buried silver-and-gold', 'go', 26, () => [tiles(['go']), g('o', 'Gold bars', tok('o:gold', STOCK.gold, 'Gold bar', 'Piece', 'gold', () => R(['small3', 0, 3]))), g('v', 'Value table', tok('o:value', 1, 'Value table', 'Tile', 'gold', () => R(['small3', 2, 3])))], { p: 'The field sign tile that lay in this small box is one of the six of More field signs, which is a box of its own here.' }],
    ['x28', 'The two spellcasters', 'mg', 11, () => [tiles(['mg']), g('o', 'Figures', [].concat(...Object.keys(MAGN).map(k => tok('o:' + k, 1, cap(MAGN[k]), 'Figure', MAGN[k], () => R(['small4', 0, 2])))))], { p: 'The field sign tile that lay in this small box is one of the six of More field signs, which is a box of its own here.' }],
    ['x29', 'Toll thieves', 'rb', 15, () => [tiles(['rb']), g('f', 'Robbers', [].concat(...PNAMES.map((c, i) => tok('r:' + i, 1, c + ' robber', 'Figure', () => `<span style="color:${PCOL[i]}">${xpSvg('robber')}</span>`, () => R(['small5'])))))], { p: 'The field sign tile that lay in this small box is one of the six of More field signs, which is a box of its own here.' }],
    ['x30', 'Field signs (second set)', 'c2', 6, () => [tiles(['c2'])]],
    ['x31', 'Compass roses', 'wr', 6, () => [tiles(['wr'])]],
    ['x32', 'Little buildings', 'lb', 18, () => [g('o', 'Buildings', [].concat(...[['h', 'House', 'house'], ['t', 'Tower', 'minitower'], ['s', 'Shed', 'shed']].map(([k, n, p]) => tok('l:' + k, STOCK.houses / 3, n, 'Building token', p, () => R(['small2', 3])))))]],
    ['x33', 'Camped armies', 'sk', 6, () => [tiles(['sk'])]],
    ['x34', 'Hills, flocks and vineyards', 'hi', 42, () => { const n = {}; SHEEP_BAG.forEach(v => n[v] = (n[v] || 0) + 1);
      return [tiles(['hi']), g('s', 'Flock tokens', [].concat(...Object.keys(n).map(v => tok('s:' + v, n[v], +v ? v + ' sheep' : 'Wolf', 'Flock token', +v ? 'sheep' : 'wolf', () => R(['shepherd']))))), g('f', 'Shepherds', figs('shepherd', 0, 6, 1, () => R(['shepherd'])))]; }, { p: 'The cloth bag for the flock tokens is not counted: the computer draws.' }],
    ['x35', 'Famous monasteries (first set)', 'mo', 6, () => [tiles(['mo'])]],
    ['x36', 'Famous monasteries (second set)', 'm2', 6, () => [tiles(['m2'])]],
    ['x37', 'Half tiles', 'hf', 24, () => [tiles(['hf'])]],
    ['x38', 'City festival', 'da', 3, () => [tiles(['da'])]],
    ['x39', 'Fair tiles, one a year', 'fa', 10, () => [tiles(['fa'])]],
    ['x40', 'Lookout towers', 'lo', 12, () => [tiles(['lo'])]],
    ['x41', 'The big tent', 'ci', 43, () => { const n = {}; STOCK.animals.forEach(v => n[v] = (n[v] || 0) + 1);
      return [tiles(['ci']), g('a', 'Animal tokens', [].concat(...Object.keys(n).map(v => tok('a:' + v, n[v], 'Animal worth ' + v, 'Animal token', 'circus', () => R(['circus']))))), g('o', 'Tent', tok('o:tent', 1, 'Tent', 'Piece', 'tent', () => R(['circus']))), g('f', 'Showmasters', figs('showmaster', 0, 6, 1, () => R(['showmaster'])))]; }],
    ['x42', 'The market city', 'fm', 4, () => [g('t', 'Double tiles', ['w', 'm', 'b', 't'].map((q, i) => tok('o:mk' + q, 1, 'Double tile: ' + ['wagon makers', 'mint', 'book binders', 'tanners'][i], 'Double tile, start of the map', () => `<svg viewBox="0 0 200 100" aria-hidden="true">${['a', 'd'].map((z, x) => `<g transform="translate(${x * 100} 0)">${tileSVG(TT.findIndex(d => d.id === 'FM_' + q + z), { town: 1, ill: ILLS['FM_' + q + z] })}</g>`).join('')}<g transform="translate(168 30) scale(.8)">${MKTBLD[['wagon', 'mint', 'binder', 'tanner'][i]]}</g></svg>`, () => [['Trade', Object.values(MKTTXT)[i]]].concat(R(['market'])))).flat())]],
    ['x43', 'Orchards', 'tr', 30, () => [tiles(['tr']), g('o', 'Fruit tokens', [].concat(...[1, 2, 3, 4, 5, 6].map(f => [].concat(...STOCK.fruit.map(v => tok(`q:${f}:${v}`, 1, `${['Blue','Orange','Red','Black','Green','Yellow'][f-1]} fruit, worth ${v}`, 'Fruit token', 'fruit' + f, () => R(['small9'])))))))]],
    ['x44', 'Toll houses', 'tl', 16, () => [tiles(['tl']), g('o', 'Toll houses', [].concat(...PNAMES.map((c, i) => tok('o:tl' + i, 1, c + ' toll house, 1 and 2', 'Piece', () => `<span style="--c:${PCOL[i]}">${xpSvg('toll')}</span>`, () => R(['toll'])))))]],
    ['x45', 'Country maps', 'mp', 265, () => MAPS.slice(0, 10).map((M, i) => { const n = q => 't:' + TT.findIndex(d => d.id === q), y = q => (TT.find(d => d.id === q[0]).fy || 0), sq = M.grid.join('');
      const G1 = g('m' + (i + 1), M.nm, tok('o:sheet' + i, 1, `Map ${i + 1}: ${M.nm}`, 'Map sheet', () => mapSheet(M), () => [['Map', MAPSAY(M)]]).concat(M.town.map(([q]) => n(q)), M.link.filter(q => !y(q)).map(([q]) => n(q)),
        M.link.filter(q => y(q) % 2).map(([q]) => n(q)), tok('o:sight', (sq.match(/H/g) || []).length, 'Sight', 'Printed on the sheet', () => xpSvg('sheet'), () => R(['chips2', 4, 6])), tok('o:cart', (sq.match(/k/g) || []).length, 'Cart square', 'Printed on the sheet', () => xpSvg('mapchip'), () => R(['chips2', 6, 9])))); if (!i) G1.note = R(['sheet']).map(r => r[1]).join(' '); return G1; }), { p: 'Ten sheets, one switch: choose the map and one of the three village rules on the Extras page. The eleventh map there, Coast to Coast, is maps 7 and 6 side by side.' }],
    ['x45c', 'Map markers', 'mk', 30, () => [g('c', 'Markers', [].concat(...[0, 1, 2].map(c => [].concat(...[1, 2].map(v => tok(`mk:${c}:${v}`, MKV.filter(q => q === v).length, `${cap(MKC[c])} marker worth ${v}`, 'Marker', () => mkChip(c, v), () => R(['chips'])))))))], { p: 'They need a country map and play differently on each. The rule of each map is in How to play.' }],
    ['x46', 'Peasant risings', 'ri', 12, () => [tiles(['ri'])]],
    ['x47', 'Gift cards', 'gi', 25, () => [g('c', 'Cards', [].concat(...GIFTK.map(k => tok('w:' + k, STOCK.gifts, GIFT_NAME[k], 'Gift card', 'giftbox', GIFT_TXT[k]))))]],
    ['x48', 'Way markers', 'si', 12, () => [tiles(['si'])]],
    ['x49', 'Wagers', 'be', 46, () => [tiles(['be']), g('c', 'Chips', [].concat(...CHIPS.map((c, j) => [].concat(...PNAMES.map((nm, i) => tok(`z:${j}:${i}`, 1, `${nm} chip ${c.n.join(' or ')}${c.plus ? ' or more' : ''}`, 'Betting chip', () => `<span style="color:${PCOL[i]}">${xpSvg('chip').replace(/>4<\/text>/, '>' + c.n.join('/') + (c.plus ? '+' : '') + '</text>')}</span>`, () => R(['wagers'])))))))]],
    ['x50', 'Fog and ghosts', 'gh', 110, () => [g('t', 'Tiles', SETS.gh.filter(i => TT[i].c).map(i => 't:' + i)),
      g('s', 'Start tile', tok('o:ruin', 1, 'The ruin', 'Large start tile, four squares', () => `<svg viewBox="0 0 200 200" aria-hidden="true">${[['00', 0, 0], ['10', 100, 0], ['01', 0, 100], ['11', 100, 100]].map(([q, x, y]) => `<g transform="translate(${x} ${y})">${tileSVG(TT.findIndex(d => d.id === 'GH_' + q))}</g>`).join('')}</svg>`, () => R(['fog', 0, 1]))),
      g('f', 'Guards', figs('guard', 0, 6, STOCK.gh[1] + STOCK.gh[2], () => R(['fog', 0, 1], ['fog', 3, 4]))), g('g', 'Ghosts', tok('o:ghost', STOCK.gh[3], 'Ghost', 'Figure', 'ghost', () => R(['fog', 2, 5]))),
      g('h', 'Together against the fog', tok('o:hound1', 1, 'First hound', 'Piece', 'hound', () => R(['together2', 1, 3])).concat(tok('o:hound2', 1, 'Second hound', 'Piece', 'hound', () => R(['together2', 1, 3])), tok('o:goal', 1, 'Goal', 'Piece', 'flag', () => R(['together', 0, 1])), tok('o:levels', 1, 'Level board', 'Six levels', 'sheet', () => COLV.slice(1).map((l, i) => ['Level ' + (i + 1), `${l.g} ghosts, ${l.t.join(', ')} points${i ? i > 1 ? ', three piles' : '' : ', no graveyards or castles'}`]))))], { p: 'Two games in one box: each for himself (the switch), or everybody together in six levels (choose a level on the Extras page).' }],
    ['x51', 'Other promo tiles and regional sets', 0, 0, () => [], { say: 'Not in the game yet', p: 'Small promos after 2014. No open, complete list exists, so they cannot be counted.' }]];
  const desc = (id, k) => SHORT[id] || ((XPBOX.find(q => q.k === k) || {}).t || { r2: 'A river that forks.' }[k] || (id === 'x13' ? 'Repeats of two other boxes.' : 'Not in the game.'));
  const boxes = DEF.map(([b, n, k, book, groups, o]) => Object.assign({ b, n, d: desc(b, k), k: k ? [k] : null, book, what: 'tiles and pieces', inL: b === 'base' ? 'always in' : 'missing', inT: b === 'base' ? 'always on the table' : 'not in the game', groups: () => groups().filter(q => q.ids.length) }, o || {}));
  boxes.sort((a, b) => !!a.say - !!b.say);   // the boxes we do not have stand at the end
  const bulk = () => window.event && window.event.target.closest && window.event.target.closest('[data-bpall]');
  const title = () => !!$('#modal .card[aria-label="Start"]');
  return GXBOX({ boxes, card, get: k => !!UI.setup[k],
    put: (k, v) => { if (v && bulk() && !XDONE.includes(k)) return; UI.setup[k] = v; startPick(UI.setup, k); },   // "All expansions" = the Extras page's "All extras": boxes with their own start stay as they are
    save: setupSave, title, render: () => { if (title()) showStart(); }, play: () => { const p = $('#modal [data-a=play]'); if (p) p.click(); } });
})();
