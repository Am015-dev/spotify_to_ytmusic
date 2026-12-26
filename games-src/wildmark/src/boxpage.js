// ===================== "Boxes and cards" (shell/gx-boxes.js): every tile, card, goal and piece, box by box =====================
// book = the printed number of different tiles and cards (coverage.json). Ids come from the game's own tables. The switches are the set-up's extras (same setting, same save).
const BXP = (() => {
  const W = WM, T = (t, L) => L.map(x => t + ':' + x), rep = (id, n) => Array(n).fill(id), seq = n => Array.from({ length: n }, (_, i) => i + 1);
  const bit = () => ({ base: W.newGame({ np: 1, seed: 1 }), big: W.newGame({ np: 1, seed: 1, x: { tiles: 1 } }) });   // token and acorn numbers as the engine deals them
  let N = null; const nums = () => { if (!N) { const b = bit(); N = { ani: b.base.per, acorn: b.base.acornPool, ani3: b.big.per - b.base.per, acorn3: b.big.acornPool - b.base.acornPool }; if (G) W.use(G); } return N; };
  const tiles = L => ({ keys: T('t', L.filter(t => t.key).map(t => t.id)), rest: T('t', L.filter(t => !t.key).map(t => t.id)) });
  const cards = (list, anis) => [].concat(...(anis || W.ANI).map(a => list.filter(s => s === 'a' || W.CARDSX[a][s]).map(s => 'ac:' + a + ':' + s)));
  const scens = far => T('sc', seq(W.SCEN.length).filter(i => (i > W.SCEN_BASE) === far));
  const ways = (list, lands) => [].concat(...lands.map(t => list.filter(c => W.wayInfo(t, c)).map(c => 'w:' + t + ':' + c)));
  const toks = n => [].concat(...W.ANI.map(a => rep('tk:' + a, n)));
  const G_ = (k, l, ids, o) => Object.assign({ k, l, ids }, o || {});
  const GR = {
    base: () => { const t = tiles(W.TILES), n = nums(); return [G_('key', 'Keystone tiles', t.keys), G_('two', 'Tiles with two lands', t.rest), G_('st', 'Starting triads', T('st', W.STARTERS.map((s, i) => i))),
      G_('ac', 'Animal cards A to D', cards(W.SETS)), G_('sh', 'Cards for all animals', T('sh', Object.keys(W.SHARED))), G_('sc', 'Scenarios', scens(false)), G_('g', 'Season goals', T('g', W.GOALS.map(g => g.id))), G_('lim', 'Rule limits', T('l', W.LIMITS.map(l => l.id))),
      G_('tk', 'Animals and acorns', toks(n.ani).concat(rep('nut', n.acorn)), { extra: 1, note: n.ani + ' of each animal and ' + n.acorn + ' acorns, as the engine deals them.' }),
      G_('paper', 'Trail and score sheet', ['trail', 'sheet'], { extra: 1, note: 'The box has five trails, one per player. Here there is one per device.' })]; },
    x1: () => [G_('ac', 'Animal cards', cards(['P']).filter(id => !/:a$/.test(id)))],
    x2: () => [G_('ac', 'Animal cards', cards(['T']).filter(id => !/:a$/.test(id)))],
    x3: () => { const t = tiles(W.TILES2), n = nums(); return [G_('key', 'Keystone tiles', t.keys), G_('two', 'Other tiles', t.rest), G_('st', 'Starting triads', T('st', W.STARTERS2.map((s, i) => i + W.STARTERS.length))),
      G_('ac', 'Animal cards E, F, G', cards(['E', 'F', 'G']).filter(id => !/:a$/.test(id))), G_('w', 'Waymark cards', ways(W.WAYS, W.TER)), G_('sc', 'Far scenarios', scens(true)), G_('g', 'Goals with waymarks', T('g2', W.GOALS2.map(g => g.id))),
      G_('tk', 'Animals, acorns and pieces', toks(n.ani3).concat(rep('nut', n.acorn3), [].concat(...W.TER.map(l => rep('wp:' + l, 6)))), { extra: 1, note: n.ani3 + ' more of each animal, ' + n.acorn3 + ' more acorns and six waymark pieces for each land.' })]; },
    x4: () => [G_('w', 'Far waymark cards', ways(['P1', 'P2', 'P3'], W.TER))]
  };
  const own = s => s.replace(/(id="|url\(#)(pt-|tc)/g, '$1bx$2');
  const svg = (box, inner) => own('<svg viewBox="' + box + '" aria-hidden="true">' + terrainDefs() + inner + '</svg>');
  const tok = a => own(mkTok(a));
  const LANDS = t => t.t.map(x => W.TER_NAME[x]).join(' and ');
  const FIVE = () => '<span class="bxrow">' + W.ANI.map(tok).join('') + '</span>';
  const all = () => W.TILES.concat(W.TILES2);
  const goalPic = text => { const a = W.ANI.find(x => new RegExp(x === 'fox' ? 'fox' : x, 'i').test(text)); if (a) return tok(a); if (/acorn/i.test(text)) return tok('acorn'); if (/waymark/i.test(text)) return wayIcon('peak'); return /land|edge|keystone|tile/i.test(text) ? own(mkTile(W.TILES[30], 40)) : FIVE(); };
  function card(id) {
    const [t, k, s] = id.split(':');
    if (t === 't') { const x = all()[+k]; return { n: LANDS(x) + (x.key ? ' keystone' : ' tile'), ty: x.key ? 'Keystone tile' : 'Land tile', pic: own(mkTile(x, 40)), x: 'Takes: ' + x.a.map(a => W.ANI_NAME[a]).join(', ') + '.' + (x.key ? ' An animal here earns an acorn.' : '') }; }
    if (t === 'st') { const L = W.STARTERS.concat(W.STARTERS2)[+k], P = [[0, 0], [-1, 1], [0, 1]];
      const inner = L.map((x, i) => { const p = pix(P[i][0] + ',' + P[i][1]); return tileSvg(x, p[0], p[1], SZ - 1, x.r || 0); }).join('');
      return { n: 'Starting triad ' + (+k + 1), ty: 'Three joined tiles, your first land', pic: svg([-SZ * SQ3, -SZ - 2, 2 * SZ * SQ3, SZ * 3.5 + 8].join(' '), inner), y: L.map((x, i) => [['Top', 'Lower left', 'Lower right'][i], LANDS(x) + (x.key ? ' keystone' : '') + ', takes ' + x.a.map(a => W.ANI_NAME[a].toLowerCase()).join(', ') + '.']) }; }
    if (t === 'ac') { const c = W.cardInfo(k, s), art = 'card-' + k + '-' + s;
      return { n: c.title, ty: W.ANI_NAME[k] + ' card ' + s.toUpperCase(), pic: artHas(art) ? '<svg class="bxart" viewBox="28 28 544 548" role="img" aria-label="' + esc(c.title) + '"><image href="' + artUrl(art) + '" width="600" height="840" style="clip-path:inset(3.3% 4.7% 31.4% 4.7%)"/></svg>' : patSvg(k, s).replace('class="pat"', 'class="cpat"'), html: artHas(art) ? own(patSvg(k, s)) : '', x: c.rule, foot: c.pts ? ['Points for 1, 2, 3 and more: ' + c.pts.slice(1).join(', ') + '.'] : [] }; }
    if (t === 'sh') { const c = W.SHARED[k]; return { n: c.title, ty: 'One card for all five animals', pic: own(patSvg('bear', k)), x: c.rule }; }
    if (t === 'sc') { const sc = W.SCEN[+k - 1], x = { env: {}, s: { ani: {}, acorns: 0, total: 0 }, land: {} };
      return { n: W.scenName(+k), ty: 'Scenario', pic: FIVE(), y: [['Goals', sc.goals.map(g => W.scenGoal(g, x).text).join('; ') + '.']].concat([['Animal cards', W.ANI.map((a, i) => W.cardInfo(a, sc.cards[i]).title).join(', ') + '.']], sc.way ? [['Waymark cards', W.TER.map((l, i) => W.TER_NAME[l] + ': ' + sc.way[i].split('/').map(c => W.wayInfo(l, c).title).join(' or ')).join('; ') + '.']] : []) }; }
    if (t === 'g' || t === 'g2') { const g = (t === 'g' ? W.GOALS : W.GOALS2)[+k - 1]; return { n: g.text, ty: t === 'g' ? 'Season goal' : 'Goal with waymarks', pic: goalPic(g.text), x: t === 'g' ? 'Reach it, win against rivals and tick it on your trail.' : 'Reach it in a game with waymarks and tick it on the far trail.' }; }
    if (t === 'l') { const l = W.LIMITS[+k - 1]; return { n: l.title, ty: 'Rule limit ' + l.id, pic: goalPic(l.text), x: l.text }; }
    if (t === 'w') { const c = W.wayInfo(k, s); return { n: c.title, ty: 'Waymark card, ' + W.TER_NAME[k], pic: wayIcon(k), x: c.rule }; }
    if (t === 'tk') return { n: W.ANI_NAME[k], ty: 'Animal token', pic: tok(k), x: 'One on a tile that shows it. It scores by its card.' };
    if (t === 'nut') return { n: 'Acorn', ty: 'Token', pic: tok('acorn'), x: 'Earned on a keystone. Spend it in the market, or keep it for 1 point.' };
    if (t === 'wp') return { n: W.WAY_PIECE[k], ty: 'Waymark piece, ' + W.TER_NAME[k], pic: wayIcon(k), x: 'Set it on a tile of an area of five or more to take a waymark card.' };
    if (t === 'trail') return { n: 'The trail', ty: W.TRAIL[W.TRAIL.length - 1][0] + ' steps, ' + W.TRAIL.length + ' names', pic: tok('acorn'), x: W.TRAIL.map(x => x[0] + ' ' + x[1]).join(', ') + '. With Waymarks a far trail: ' + W.TRAIL2.map(x => x[0] + ' ' + x[1]).join(', ') + '.' };
    return { n: 'Score sheet', ty: 'Filled in by the game', pic: own(mkTile(W.TILES[30], 40)), x: 'Animals by card, each land with its bonus, and your acorns.' };
  }
  const box = (b, n, d, k, book, o) => Object.assign({ b, n, d, k, book, what: 'cards and tiles', groups: () => GR[b]().filter(g => g.ids.length) }, o || {});
  const B = [box('base', 'Base box', 'Land tiles, animals, scoring cards, scenarios and goals.', null, 162),
    box('x1', 'Rare Visitors', 'One more card for four animals.', ['promo'], 5, { print: 'Missing: 1 card, the elk card. Its points are not public.', p: 'The printed rule sheet is not public either; the rules book has our own page. These cards join only a drawn set of cards.' }),
    box('x2', 'Two Strangers', 'One more card for bear and hawk.', ['duo'], 2, { p: 'The box also has a rule card; its text is in the rules book. These cards join only a drawn set of cards.' }),
    box('x3', 'Waymarks', '45 more tiles, waymarks, harder cards and far scenarios.', ['tiles', 'cards', 'way'], 165, { off: ['far'], p: 'No list of the 45 tiles is public: about 30 of the animals on them are our choice. 8 of the 60 waymark cards could not be seen, so their animals follow the pattern of the others.' }),
    box('x4', 'Far Waymarks', 'Up to three more waymark cards for each land. Needs Waymarks.', ['far'], 15, { print: 'Missing: 1 card, one meadow card. It is not public.', p: 'The eight cards P2 and P3 for peak, meadow, marsh and river work like the forest cards: their printed text could not be seen.' })];
  const cfg = () => { const c = UI.setup || (UI.setup = Object.assign({ opp: 1, ai: 'gentle', humans: 1, cards: 'mix', scen: scenNext(), lim: 0, x: {} }, UI.prefs.setup || {})); xStart(c); c.x = c.x || {}; return c; };
  const title = () => !$('#start').hidden;
  return GXBOX({ boxes: B, card, open: '[data-bx-open]', tilesL: 'Tiles', get: k => !!cfg().x[k], put: (k, v) => { const x = cfg().x; x[k] = v ? 1 : 0; if (k === 'far' && v) x.way = x.tiles = 1; if (k === 'tiles' && !v) x.way = 0; },
    save: () => { const c = cfg(); xFix(c); xKeep(c); }, title, render: () => { if (title()) showTitle(); }, play: () => { const b = $('#playB') || $('#goB'); if (b) b.click(); } });
})();
