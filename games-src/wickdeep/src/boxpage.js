// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: the base box and the two extra adventures =====================
// book = the printed number of pieces (coverage.json; rows that count the same things twice are left out: opening cards, kinds of items, story of the 25 adventures).
// Every id below comes from the game's own tables, so the count is a real count. The game has no box switches.
const BXP = (() => {
  const E = window.WD, RANGE = n => [...Array(n).keys()], times = (id, n) => RANGE(n).map(() => id), cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const KINDS = () => Object.keys(D.MON).filter(k => !D.MON[k].of), VARS = () => Object.keys(D.MON).filter(k => D.MON[k].of);
  const PUBB = () => D.PUB_LIST.filter(s => s.boss).map(s => s.boss), BOSSES = () => Object.keys(D.BOSS).filter(k => k !== 'matron');
  const CARDS = h => D.HERO[h].cards.map(c => 'c:' + c[0]);
  // foe decks of the box: one per action deck in use (some kinds share one), plus the three decks of the first rooms
  const DECKS = () => { const seen = [], out = []; KINDS().map(k => D.MON[k].deck).concat(BOSSES().map(b => D.BOSS[b].deck), 'bandit1', 'acolyte1', 'spider1').forEach(k => { if (seen.indexOf(D.MDECK[k]) < 0) { seen.push(D.MDECK[k]); out.push(k); } }); return out; };
  const deck = k => D.MDECK[k].map((c, i) => 'd:' + k + ':' + i);
  // modifier cards: five plain decks (four heroes and the foes), the blessings and curses the rules allow, the class cards the perks bring
  const MODS = () => { const ids = []; RANGE(D.HERO_ORDER.length + 1).forEach(() => E.baseAmd().forEach(c => ids.push('m:' + c.v)));
    const supply = (kind, side) => { const G0 = { rs: 1, mamd: { draw: [] }, figs: [{ amd: { draw: [] } }] }; let n = 0; while (E.addTmp(G0, side ? G0.figs[0].amd : G0.mamd, kind)) n++; return n; };
    return ids.concat(times('t:bless', supply('bless')), times('t:curse', supply('curse') + supply('curse', 1))); };
  const CLASSC = () => [].concat(...D.HERO_ORDER.map(h => [].concat(...D.HERO[h].perks.map((p, i) => [].concat(...(p.fx.add || []).map((c, j) => times('n:' + h + ':' + D.HERO[h].perks.findIndex(q => q.text === p.text) + ':' + j, c.n)))))));
  const obj = s => [].concat(...Object.keys(s.legend).filter(k => s.legend[k].obj).map(k => times('o:' + s.pub + ':' + k, s.map.join('').split(k).length - 1)));
  // printed plans name every foe by its space: the same list per room, counted from the map (a = first room)
  const PER = {}, foesOf = s => Object.keys(s.foes).length ? s.foes : PER[s.id] || (PER[s.id] = perRoom(s));
  function perRoom(s) {
    const rooms = {}, out = {};
    [2, 3, 4].forEach((n, i) => { const G = E.newScenario(s.id, D.HERO_ORDER.slice(0, n).map(cls => ({ cls, lvl: 1 })), { seed: 1 }); G.place.forEach(p => { if (!p.L.m) return; const r = String.fromCharCode(97 + G.hex[p.k].room), k = (rooms[r] = rooms[r] || {}), c = (k[p.L.m] = k[p.L.m] || [[0, 0], [0, 0], [0, 0]]); c[i][p.elite ? 1 : 0]++; }); });
    Object.keys(rooms).sort().forEach(r => { out[r] = Object.keys(rooms[r]).map(m => m + ' ' + rooms[r][m].map(c => [c[0] && c[0] + 'n', c[1] && c[1] + 'e'].filter(Boolean).join('+') || '0').join(' / ')).join('; '); });
    return out;
  }
  const ROOMS = () => [].concat(...D.PUB_LIST.map(s => [].concat(...Object.keys(foesOf(s)).map(r => String(foesOf(s)[r]).split(';').map((x, i) => 'r:' + s.pub + ':' + r + ':' + i)))));
  const SPOTS = () => [].concat(...D.PUB_LIST.map(s => Object.keys(s.legend).filter(k => s.legend[k].lot).map(k => 's:' + s.pub + ':' + s.legend[k].lot)));
  const G0 = (k, l, ids, o) => Object.assign({ k, l, ids }, o || {});
  const BASE = () => [
    G0('h', 'Heroes', D.HERO_ORDER.map(h => 'h:' + h)),
    ...D.HERO_ORDER.map(h => G0('c' + h, D.HERO[h].n + ' cards', CARDS(h))),
    G0('pm', 'Modifier cards', MODS()), G0('pc', 'Class modifier cards', CLASSC()),
    G0('i', 'Item cards', [].concat(...D.ITEM.map(x => times('i:' + x.id, x.cnt)))),
    G0('q', 'Secret goals', D.GOAL.map(x => 'q:' + x.id)),
    G0('e', 'Town events', D.PUB_EVENTS.map(x => 'e:' + x.id)),
    G0('a', 'Adventures', D.PUB_LIST.map(s => 'a:' + s.pub)),
    G0('f', 'Foe sheets', KINDS().map(k => 'f:' + k)), G0('B', 'Boss sheets', BOSSES().map(k => 'B:' + k)),
    G0('v', 'Foe variants', VARS().map(k => 'f:' + k).concat('B:matron')),
    G0('d', 'Foe ability cards', [].concat(...DECKS().map(deck))),
    G0('g', 'Foe figures', [].concat(...KINDS().map(k => times('g:' + k, D.MON[k].cnt))).concat(BOSSES().map(k => 'G:' + k))),
    G0('r', 'Foes of every room', ROOMS()), G0('o', 'Things to break', [].concat(...D.PUB_LIST.map(obj))),
    G0('t', 'Numbered chests', Object.keys(D.CHEST).filter(k => Object.keys(D.CHEST[k]).length).map(k => 't:' + k)),
    G0('s', 'Search spots', SPOTS()), G0('M', 'Maps', D.PUB_LIST.map(s => 'M:' + s.pub)), G0('C', 'City map board', ['C:city']),
    G0('el', 'Elements', Object.keys(D.EL_NAME).map(k => 'l:' + k)), G0('k', 'Conditions', Object.keys(D.COND_NAME).map(k => 'k:' + k)),
    G0('xd', 'Decks of the archer and the first room (not counted)', deck('banditB').concat(deck('bandit0')), { extra: 1 })
  ];
  // ---------- pictures: the game's own ----------
  const img = u => u ? '<img alt="" src="' + u + '">' : '';
  const tile = t => img((window.WD_DK || {})[String(t || '').replace('dk:', '').replace('!open', '')]);
  const foePic = k => tile(D.BOSS[k] ? D.BOSS[k].tile : D.MON[k].tile), fname = k => (D.BOSS[k] || D.MON[k]).n;
  const FILL = { '#': '#3a3040', ' ': '#141018', '.': '#8d8070', S: '#7fc46a', D: '#e8a33c', L: '#a0582a', X: '#f2d36b', o: '#4b4256', '^': '#d0533c', ':': '#6b5c4a', '~': '#3fa7a0', $: '#f2c94c' };
  function mapPic(s) {
    const w = Math.max(...s.map.map(r => r.length)), h = s.map.length; let o = '';
    s.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === ' ' || c === '#') return; o += `<rect x="${x}" y="${y}" width=".92" height=".92" fill="${FILL[c] || (s.legend[c] ? '#c58a5a' : '#8d8070')}"/>`; }));
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Map of ${esc(s.n)}">${o}</svg>`;
  }
  // ---------- words ----------
  const acts = t => E.parse(t).map(a => { const x = actText(a, true); return x.txt || x.tag; }).filter(Boolean).join(', ');
  const modName = v => v === 'x2' ? '×2' : v === 'null' ? 'Miss' : (v >= 0 ? '+' : '−') + Math.abs(v);
  const modWords = c => [c.c && 'gives ' + D.COND_NAME[c.c], c.push && 'pushes ' + c.push, c.e && 'calls ' + [].concat(c.e).map(e => D.EL_NAME[e]).join(' and '), c.shd && 'shields you for ' + c.shd, c.fh && 'heals a friend for ' + c.fh, c.near && 'hurts every foe next to you for ' + c.near, c.roll && 'then draw another card'].filter(Boolean).join(', ');
  const item = id => D.ITEM_BY[id].n;
  const fxWords = f => [f.share && (f.share > 0 ? 'the party gets ' + f.share + ' gold' : 'the party pays ' + -f.share + ' gold'), f.each && (f.each > 0 ? 'each hero gets ' + f.each + ' gold' : 'each hero pays ' + -f.each + ' gold'), f.xp && f.xp + ' XP for each hero', f.item && 'one hero gets ' + item(f.item),
    f.next && 'every hero starts the next adventure with: ' + Object.keys(f.next).map(k => ({ bless: 'a Bless', curse: 'a Curse', dmg: f.next[k] + ' damage' }[k] || D.COND_NAME[k] || k)).join(', '), f.one && 'one hero of your choice is singled out', f.others && 'the others share gold', f.open && 'opens adventure ' + (f.open - 300), f.again && 'draw another event', f.off && 'shop discount until the next adventure', f.swing && 'every hero turns a luck card for Attack 3'].filter(Boolean).join('; ') || 'nothing happens';
  const foeLine = x => { const p = x.trim().split(/\s+/), k = p[0], rest = p.slice(1).join('').split('/'); return [k, rest.map((v, i) => (i + 2) + ' heroes: ' + (v === '0' ? 'none' : v.replace(/(\d+)n/, '$1 normal').replace(/(\d+)e/, '$1 elite').replace('+', ' and '))).join('. ') + '.']; };
  const scen = n => D.PUB_LIST[n - 1], advName = s => 'Adventure ' + s.pub + ': ' + s.n;
  const stats = (k, L, el) => { const s = D.monStats(k, L, el), t = D.statTraits(s); return 'HP ' + s.hp + ', move ' + s.mv + ', attack ' + s.atk + (t.length ? ', ' + t.join(', ') : ''); };
  function card(id) {
    const p = id.split(':'), t = p[0], k = p[1];
    if (t === 'h') { const h = D.HERO[k]; return { n: h.n, ty: 'Hero, hand of ' + h.hand + ' cards', pic: img(heroPortrait(k)), x: h.blurb + ' ' + h.role + '.', y: [['Hit points, levels 1 to 9', h.hp.join(', ')]] }; }
    if (t === 'c') { const c = D.CARD[k], P = (window.WD_CARDPICK || {})[k]; return { n: c.n, ty: D.HERO[c.hero].n + ', level ' + c.lvl + ', initiative ' + c.i, pic: img(P && WD_CA[P.img]), y: [['Top', halfWords(c.top)], ['Bottom', halfWords(c.bot)]] }; }
    if (t === 'm') { const v = isNaN(+k) ? k : +k; return { n: 'Modifier ' + modName(v), ty: 'Plain modifier deck', big: modName(v), x: v === 'x2' ? 'Doubles the attack. The deck is shuffled at the end of the round.' : v === 'null' ? 'The attack does nothing. The deck is shuffled at the end of the round.' : 'Changes the attack by ' + modName(v) + '.' }; }
    if (t === 't' && (k === 'bless' || k === 'curse')) return { n: D.COND_NAME[k === 'bless' ? 'bls' : 'crs'], ty: 'Card shuffled into a modifier deck', big: k === 'bless' ? '×2' : 'Miss', x: (k === 'bless' ? 'Doubles one attack' : 'One attack does nothing') + ', then leaves the deck.' };
    if (t === 'n') { const c = D.HERO[k].perks[+p[2]].fx.add[+p[3]]; return { n: modName(c.v) + ' of the ' + D.HERO[k].n, ty: 'Class modifier card', big: modName(c.v), x: cap('adds ' + modName(c.v) + (modWords(c) ? ', ' + modWords(c) : '') + '.'), y: [['Comes with the perk', D.HERO[k].perks[+p[2]].text]] }; }
    if (t === 'i') { const i = D.ITEM_BY[k]; return { n: i.n, ty: 'Item, ' + i.slot + ', ' + i.cost + ' gold, ' + { spent: 'back after a long rest', lost: 'once per adventure', always: 'always works' }[i.use], pic: artImg('item', k), x: i.text + '.' }; }
    if (t === 'q') { const g = D.GOAL_BY[k]; return { n: g.n, ty: 'Secret goal, ' + g.c + ' check', x: g.text + '.' }; }
    if (t === 'e') { const e = D.PUB_EVENT_BY[k]; return { n: e.n, ty: 'Town event', x: e.text, y: [e.a, e.b].map(o => [o.t, o.say + ' (' + cap(fxWords(o.fx || {})) + '.)']) }; }
    if (t === 'a') { const s = scen(+k); return { n: advName(s), ty: s.kind + ', ' + s.place, pic: s.boss ? foePic(s.boss) : Object.keys(foesOf(s)).length ? foePic(foeLine(String(Object.values(foesOf(s))[0]).split(';')[0])[0]) : mapPic(s), x: s.intro.join(' '), y: [['Goal', s.goal.text]].concat(s.note ? [['Special rules', s.note]] : [], [['After a win', s.outro.join(' ')]]) }; }
    if (t === 'f') { const m = D.MON[k]; return { n: m.n, ty: m.of ? 'Variant of the ' + D.MON[m.of].n : 'Foe sheet, levels 0 to 7', pic: foePic(k), x: m.tip, y: RANGE(8).map(L => ['Level ' + L, stats(k, L) + '. Elite: ' + stats(k, L, true) + '.']) }; }
    if (t === 'B') { const b = D.BOSS[k], at = (v, L) => Array.isArray(v) ? v[L] : v; return { n: b.n, ty: k === 'matron' ? 'Variant for one adventure' : 'Boss sheet, levels 0 to 7', pic: foePic(k), x: b.tip + (b.imm.length ? ' Immune: ' + condWords(b.imm) + '.' : ''), y: (b.sp || []).map((s, i) => ['Special ' + (i + 1), s.text]).concat(RANGE(8).map(L => ['Level ' + L, 'HP ' + at(b.hp, L) + ' per hero, move ' + at(b.mv, L) + ', attack ' + String(at(b.atk, L)).replace('C', 'heroes')])) }; }
    if (t === 'd') { const c = D.MDECK[k][+p[2]], base = k.replace(/\d$/, ''), who = k === 'boss' ? 'Bosses' : k === 'hush' ? 'Hush and Bell Bat' : k === 'ghoul' ? 'Chain Ghoul and Rat Mother' : D.MON[base] ? D.MON[base].n : fname(k);
      return { n: who + ', card ' + (+p[2] + 1), ty: 'Foe ability card, initiative ' + c.i + (/1$/.test(k) ? ', first rooms' : ''), pic: k === 'boss' ? foePic('engine') : foePic(D.MON[base] ? base : k), x: cap(acts(c.a)) + '.' + (c.sh ? ' The deck is shuffled at the end of the round.' : '') }; }
    if (t === 'g' || t === 'G') { const n = t === 'g' ? D.MON[k].cnt : 1; return { n: fname(k) + ' figure', ty: 'Foe figure', pic: foePic(k), x: 'At most ' + n + ' can stand on the board at once.' }; }
    if (t === 'r') { const s = scen(+k), line = foeLine(String(foesOf(s)[p[2]]).split(';')[+p[3]]); return { n: fname(line[0]), ty: advName(s) + ', room ' + p[2].toUpperCase(), pic: foePic(line[0]), x: line[1] }; }
    if (t === 'o') { const s = scen(+k), o = s.legend[p[2]].obj, hp = typeof o.hp === 'function' ? [1, 3, 5].map(L => 'level ' + L + ': ' + [2, 3, 4].map(C => o.hp(L, C)).join(' / ')).join('; ') : String(o.hp); return { n: o.n, ty: advName(s), pic: tile('boulderitem'), x: 'Break it. Hit points for 2 / 3 / 4 heroes, ' + hp + '.' }; }
    if (t === 't') { const c = D.CHEST[k]; return { n: 'Chest ' + k, ty: 'Numbered chest', pic: tile(TILE.chest), x: cap([c.gold && c.gold + ' gold', c.xp && c.xp + ' XP', c.item && 'the item ' + item(c.item), c.check && c.check + ' check', c.coins && c.coins + ' coins', c.dmg && 'a trap: ' + c.dmg + ' damage', c.cond && D.COND_NAME[c.cond]].filter(Boolean).join(', ')) + '.' }; }
    if (t === 's') { const s = scen(+k), id = p[2]; let out = 'Nothing of use.';
      (s.rules || []).forEach(r => { try { if (!r.if || !r.do || !r.if({ looked: x => x === id })) return; r.do({ good: () => { out = 'One of the lost crates.'; }, item: i => { out = 'You find the item ' + item(i) + '.'; }, place: x => { const l = foeLine(x); out = 'Not a crate: ' + fname(l[0]) + ' comes out. ' + l[1]; } }); } catch (e) {} });
      return { n: 'Search spot ' + id, ty: advName(s), pic: tile('boulderitem'), x: out }; }
    if (t === 'M') { const s = scen(+k), n = c => s.map.join('').split(c).length - 1; return { n: 'Map: ' + s.n, ty: advName(s) + (s.printed ? ', floor plan as printed' : ', floor plan of our own'), pic: mapPic(s), x: 'Doors ' + (n('D') + n('L')) + ', obstacles ' + n('o') + ', traps ' + n('^') + ', rubble ' + n(':') + ', coins ' + n('$') + '.' }; }
    if (t === 'C') return { n: 'The road through Wickdeep', ty: 'City map board', pic: img((window.WD_MAP || {}).parchment), x: 'Stops: ' + D.PUB_LIST.map(s => s.pub + ' ' + s.n).join(', ') + '.' };
    if (t === 'l') return { n: D.EL_NAME[k], ty: 'Element', pic: artImg('el', k) || '<svg viewBox="0 0 24 24" fill="none" stroke="' + ELC[k] + '" stroke-width="2">' + EL_SVG[k] + '</svg>', x: 'Strong in the round after it is called, then weak, then gone. A card can use it up for a bonus.' };
    return { n: D.COND_NAME[k], ty: 'Condition', pic: artImg('cond', k), x: D.COND_TIP[k] };
  }
  const extra = (b, year) => ({ b, n: 'Extra adventure of ' + year, d: 'One more adventure on a map of the base box.', book: 1, say: 'missing: 0 of 1 adventure', inL: 'missing', inT: 'not in the game', groups: () => [], p: 'It was only sold as a file to the backers of a fundraiser. No public source shows its foes and rules, so it is missing here.' });
  const plans = () => { const own = D.PUB_LIST.filter(s => !s.printed).map(s => s.pub); return own.length ? 'Floor plans as printed: ' + (25 - own.length) + ' of 25. Still our own: adventures ' + own.join(', ') + '.' : 'All 25 floor plans are as printed.'; };
  const boxes = [{ b: 'base', n: 'Base box', d: 'Four heroes, their cards, every foe, item, event and the 25 adventures.', book: 899, what: 'cards and pieces', groups: () => BASE().filter(g => g.ids.length),
    p: 'Missing: the 12 printed reference and warning cards. The rules window and the locked cards do their work. All 144 ability cards are in: each hero has one card at level 5. ' + plans() + ' The names and the story are our own.' }, extra('x1', 2021), extra('x2', 2023)];
  return GXBOX({ boxes, card, get: () => false, put() {}, save() {}, title: () => !$('start').hidden, render() {}, play: () => { const b = $('#playbtn0'); if (b) b.click(); } });
})();
