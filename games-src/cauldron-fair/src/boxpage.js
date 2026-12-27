// ===================== "Boxes and cards" (shell/gx-boxes.js): every chip, book page, fortune card, aunt, patient and rack glass, box by box =====================
// book = the printed number of different pieces (coverage.json). Ids come from the data tables. Switches are those of the set-up (optObj, saved by setAunts / setStill / setRack).
const BXP = (() => {
  const X2 = D.X2, X3 = D.X3, VALS = [1, 2, 4], SIZE = 88;
  const chips = (box, sup) => Object.keys(sup).map(k => 'c:' + box + ':' + k);
  const books = (cols, from, to) => [].concat(...cols.map(c => Object.keys(D.BOOKS[c]).filter(s => +s >= from && +s <= to).map(s => 'b:' + c + ':' + s)));
  // the black book of sets 1 to 4 is one board with two pages
  const baseBooks = books(['O'], 0, 0).concat('k:2', 'k:3', books(['G', 'B', 'R', 'Y', 'P'], 1, 4));
  const g = (k, l, ids, o) => Object.assign({ k, l, ids }, o || {});
  const GR = {
    base: () => [g('c', 'Chips', chips('base', D.SUPPLY)), g('b', 'Ingredient book pages', baseBooks), g('f', 'Fortune cards', D.FORTUNE.map(c => 'f:' + c.id)),
      g('t', 'Test-tube rewards', D.TUBES.map((r, i) => r && 't:' + i).filter(Boolean), { extra: 1, note: 'The back of the pots: an empty glass, then these 12 prizes.' }),
      g('d', 'Bonus die faces', [...new Set(D.DIE)].map(f => 'd:' + f), { extra: 1, note: 'The die has 6 faces. Only 5 of them are known from public sources, so the 1-point face is there twice here.' }),
      g('m', 'The four makers', D.CHARS.slice(0, 4).map((c, i) => 'm:' + i), { extra: 1 })],
    x1: () => [g('r', 'Glasses, first side: points at the end', D.RACK.map((v, i) => 'r:' + i)), g('r2', 'Glasses, second side: buy points while shopping', D.RACK2.map((v, i) => 'q:' + i))],
    x2: () => [g('c', 'Chips', chips('x2', X2.supply)), g('b', 'Ingredient book pages', books(['O'], 1, 1).concat(books(['G', 'B', 'R', 'Y', 'P', 'K'], 5, 6), books(['T'], 1, 2))),
      g('a', 'Aunt cards', [].concat(...AK.map(k => Object.keys(X2.aunts[k]).map(n => 'a:' + k + ':' + n)))),
      g('n', 'Pennies', AK.map(k => 'n:' + k), { extra: 1 }), g('m', 'The fifth maker', ['m:4'], { extra: 1 })],
    x3: () => [g('c', 'Chips', chips('x3', X3.supply)), g('b', 'Ingredient book pages', books(['T'], 3, 6)), g('p', 'Patients and their glasses', X3.patients.map(x => 'p:' + x.id)),
      g('f', 'Fortune cards', X3.fortune.map(c => 's:' + c.id))]
  };
  const dot = t => t.replace(/\.?$/, '.'), tidy = t => t.charAt(0).toUpperCase() + t.slice(1);
  const chip = (c, v) => KIT.chipSVG(c, v, { size: SIZE });
  const pic = src => `<img class="bxf" loading="lazy" alt="" src="${String(src).replace(/"/g, '&quot;')}">`;
  const glass = n => `<svg viewBox="0 0 60 88" width="60" height="${SIZE}" aria-hidden="true"><path d="M12 4H48M16 4V68Q16 84 30 84Q44 84 44 68V4" fill="#cfeef2" stroke="#3a2416" stroke-width="4" stroke-linecap="round"/><text x="30" y="54" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="24" fill="#3a2416">${n}</text></svg>`;
  const SUPPLY = { base: D.SUPPLY, x2: X2.supply, x3: X3.supply };
  const bookName = (c, s) => c === 'O' ? (+s ? 'with the 6-chip' : 'all sets') : c === 'K' ? 'set ' + s : D.SET_NAMES[s] || 'Moonbell page ' + s;
  function book(c, s) {
    const b = D.BOOKS[c][s], v = c === 'O' ? [1, 6] : VALS, price = b.price.map((x, i) => (b.price.length > 1 ? v[i] + '-chip: ' : '') + x).join(', ');
    return { n: b.title, ty: D.COLORS[c].name + ' book, ' + bookName(c, s), face: chip(c, 1), x: b.text, y: [['Price', price + ' coins']] };
  }
  function card(id) {
    const [t, a, b] = id.split(':');
    if (t === 'c') { const c = b[0], v = +b.slice(1), col = D.COLORS[c], start = a === 'base' && D.START_BAG[b];
      return { n: col.name + (c === 'T' ? '' : ' ' + v), ty: 'Chip, ' + SUPPLY[a][b] + ' in this box', face: chip(c, v), x: col.blurb || (c === 'T' ? 'No number of its own. Its book says how far it moves.' : 'It moves ' + v + (v > 1 ? ' spaces.' : ' space.') + ' Its book page says what else it does.'), y: start ? [['In your bag at the start', String(start)]] : [] }; }
    if (t === 'b') return book(a, b);
    if (t === 'k') { const x = book('K', 0), [two, more] = x.x.split(' Three or four: '), [intro, duel] = two.split(' Two players: '); return Object.assign(x, { ty: x.ty.replace(/, .*/, ', ' + (a === '2' ? 'page for 2 players' : 'page for 3 and 4 players')), x: intro + ' ' + tidy(a === '2' ? duel : more) }); }
    if (t === 'f' || t === 's') { const c = (t === 'f' ? D.FORTUNE : X3.fortune).find(x => x.id === a); return { n: c.name, ty: 'Fortune card, ' + (c.kind === 'blue' ? 'all day' : 'at once'), face: pic(fortSrc(c)), x: c.text, foot: c.both ? ['Only with the Hedge Aunts too: it uses their pennies.'] : [] }; }
    if (t === 'a') { const x = X2.aunts[a][b]; return { n: x.name, ty: 'Aunt card, ' + AKN[a], face: auntSVG(a, SIZE), x: x.text }; }
    if (t === 'n') return { n: tidy(AKN[a]) + ' penny', ty: 'Penny, one for each maker', face: pennySVG(a, 1, SIZE), x: 'It pays one visit of the ' + AKN[a] + ' aunt. Unspent, it is ' + X2.penny + ' points at the end.' };
    if (t === 'p') { const x = CF.PAT[a]; return { n: x.name, ty: 'Patient and glasses', face: patSVG(a, SIZE), x: x.text, y: [['Glasses', dot(x.glass.map((_, n) => n && x.glass[n] ? n + ': ' + CF.glassLine(a, n) : '').filter(Boolean).join('; '))]] }; }
    if (t === 't') { const r = D.TUBES[+a], col = r.match(/^([BKRPY])(\d)$/); return { n: 'Glass ' + a, ty: 'Test-tube reward', face: col ? chip(col[1], +col[2]) : KIT.icon(r === 'ruby' ? 'ruby' : 'vp', SIZE), x: col ? 'You get a ' + D.COLORS[col[1]].name + ' ' + col[2] + '.' : r === 'ruby' ? 'You get 1 ruby.' : 'You get ' + r.slice(2) + (r === 'vp1' ? ' point.' : ' points.') }; }
    if (t === 'd') return { n: tidy(D.DIE_TEXT[a]), ty: 'Bonus die face', face: KIT.icon('die', SIZE, a), x: 'On ' + D.DIE.filter(f => f === a).length + ' of the 6 faces. You get ' + D.DIE_TEXT[a] + '.' };
    if (t === 'r') { const i = +a; return { n: 'Glass ' + D.RACK[i], ty: 'Exchange Rack, glass ' + (i + 1) + ' of 13', face: glass(D.RACK[i]), x: 'End here: add the numbers of all your chips, divide by ' + D.RACK[i] + ', and score that many points, rounded down.' }; }
    if (t === 'q') { const i = +a; return { n: 'Glass ' + D.RACK2[i], ty: 'Exchange Rack, second side, glass ' + (i + 1) + ' of 13', face: glass(D.RACK2[i]), x: 'While you shop, buy points: each one costs ' + D.RACK2[i] + ' coins.' }; }
    const c = D.CHARS[+a]; return { n: c.name, ty: c.title, face: avHTML(+a, SIZE), x: c.story, foot: [c.like] };
  }
  const box = (b, n, d, k, book, what, o) => Object.assign({ b, n, d, k, book, what, groups: () => GR[b]() }, o || {});
  const B = [
    box('base', 'Base box', 'Chips, ingredient books and fortune cards for up to four makers.', null, 65, 'chips, pages and cards', { p: 'Four pots (plain and test-tube side), bags, flasks, droplets, rat stones, score markers and seals, the score track, the day marker, 20 rubies and the bonus die. The 3 spare white chips are only replacements, so they are left out.' }),
    box('x2', 'Hedge Aunts', 'More chips and books, three kinds of aunts, bowls and a fifth maker.', ['aunts'], 47, 'chips, pages and cards', { p: 'The fifth pot with bag, flask and droplets, 5 overflow bowls, 15 pennies and 20 rubies. The printed chip counts add up to 151, the box says 153: two chips are not explained anywhere.' }),
    box('x3', 'Night Distillers', 'Patients, essence, four Moonbell pages and new fortune cards.', ['still'], 33, 'chips, pages and cards', { p: 'Five distilling boards and markers, and 8 patient tokens. The 40 extra white chips only replace worn ones, so they are left out.' }),
    box('x1', 'Exchange Rack', 'A shared rack that turns your chips into points. Not with the test tubes.', ['rack'], 26, 'glasses', { p: 'Each maker puts a second droplet from the base box on the rack.' })
  ];
  return GXBOX({ boxes: B, card, open: '[data-bx-open]', get: k => !!optObj()[k], put: (k, v) => ({ aunts: setAunts, still: setStill, rack: setRack })[k](optObj(), v ? (k === 'rack' && optObj().rack) || 1 : 0), save: savePrefs,
    title: () => !$('#start').hidden, render: () => { if (!$('#start').hidden) renderStart(); }, play: () => newGame('vs', optObj()) });
})();
