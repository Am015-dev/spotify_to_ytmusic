// Every tile and card of the game against content/*.json (facts of the printed pieces). node content-test.js
const { W, eq, sc, done, play } = require('./test-kit.js'), box = n => require('./content/' + n + '.json').cards;
const L = { M: 'peak', F: 'forest', P: 'meadow', W: 'marsh', R: 'river' }, N = { b: 'bear', e: 'elk', s: 'salmon', h: 'hawk', f: 'fox' };
// the six edges of a tile read CLOCKWISE on the table (E, SE, SW, W, NW, NE), as the smallest of its turns
const least = a => a.map((x, i) => a.slice(i).concat(a.slice(0, i)).join()).sort()[0];
const ours = t => [least([0, 5, 4, 3, 2, 1].map(i => W.edgeT(W.cell(t, 0), i))), t.a.slice().sort().join(), !!t.key].join(' ');
const printed = code => { const m = /^([MFPWR]+)(4?)([beshf]+)(\*?)$/.exec(code), l = [...m[1]].map(c => L[c]), one = new Set(l).size === 1;
  const edges = one ? Array(6).fill(l[0]) : l.length === 3 ? [0, 0, 1, 1, 2, 2].map(i => l[i]) : (m[2] ? [0, 0, 0, 0, 1, 1] : [0, 0, 0, 1, 1, 1]).map(i => l[i]);
  return [least(edges), [...m[3]].map(c => N[c]).sort().join(), !!m[4]].join(' '); };
// box x3: the 45 tiles, one for one
const codes = box('x3').filter(c => c.kind === 'tile').map(c => c.code);
eq(codes.length, 45, '45 codes'); eq(W.TILES2.map(ours).sort(), codes.map(printed).sort(), 'the 45 tiles of the big box');
// the 85 base tiles: content/base.json records that they were compared one for one with data.js; counts here
eq([W.TILES.length, W.TILES.filter(t => t.key).length], [box('base')[0].copies - 0, 25], 'base tiles'); eq(W.TILES.length + W.TILES2.length, 130, '130 tiles');
// starting triads of both boxes (base: photos of 27 Dec; big box: content/x3.json). Code, then how the lower two lie
const BASE = 'MMb/FWhef/RPsb FFe/MRheb/WPfs RRs/PFseb/MWfh WWh/RFseh/PMbf PPf/WRshf/FMbe'.split(' ').map(s => s.split('/').map((c, i) => c + (i ? '' : '*')));
const BIG = box('x3').find(c => c.key === 'starting triads').text.split(': ')[1].split('. Match')[0].split('; ').map(s => s.split('/'));
const lie = (c, r) => { const m = /^([MFPWR]{2})/.exec(c); return [0, 1, 2, 3, 4, 5].map(i => W.edgeT({ t: [L[m[1][0]], L[m[1][1]]], rot: r }, i)).join(); };
const set = (a, b, name) => { eq(a.length, 5, name); b.forEach(s => { const g = a.find(x => x[0].t[0] === L[s[0][0]] && x[0].a[0] === N[/[beshf]/.exec(s[0])[0]]); eq(!!g, true, name + ' top ' + s[0]); if (g) [1, 2].forEach(i => eq([g[i].a.slice().sort().join(), [0, 1, 2, 3, 4, 5].map(e => W.edgeT(W.cell(g[i], g[i].r), e)).join()], [[...s[i].replace(/^[MFPWR]+/, '')].map(c => N[c]).sort().join(), lie(s[i], i === 1 ? 1 : 0)], name + ' ' + s.join('/') + ' ' + i)); }); };
set(W.STARTERS, BASE, 'base triads'); set(W.STARTERS2, BIG, 'big box triads');
// every card of the content files
for (const b of ['x1', 'x2']) for (const c of box(b)) { const m = /(bear|elk|salmon|hawk|fox) ([PT])/.exec(c.key); eq(!!W.CARDSX[m[1]][m[2]], true, c.key); }
W.TER.forEach(t => [...'ABCDEFGHIJKL'].forEach(k => { const c = box('x3').find(x => x.key === t + ' ' + k), i = W.wayInfo(t, k); eq(!!c && !!i, true, 'waymark ' + t + ' ' + k);
  if ('ABCD'.includes(k)) eq(i.ani.slice().sort(), W.ANI.filter(a => c.text.includes(a)).sort(), 'waymark animals ' + t + ' ' + k); }));
// far cards: on offer = the printed ones of content/x4.json plus P1 of peak, forest, river (from earlier photos)
const far = []; W.TER.forEach(t => ['P1', 'P2', 'P3'].forEach(k => { if (W.wayInfo(t, k) && W.wayOffered(t, k)) far.push(t + ' ' + k); }));
eq(far.sort(), box('x4').map(c => c.key).concat('peak P1', 'river P1', 'forest P1').sort(), 'far cards on offer');
for (let s = 0; s < 40; s++) { const G = W.newGame({ np: 4, seed: s, x: { way: 1, far: 1 }, ai: Array(4).fill('normal') }); W.TER.forEach(t => G.way.cards[t].forEach(k => { if (!W.wayOffered(t, k)) eq(k, 'offered', 'removed card ' + t); })); }
// elk P: one position, and the table
eq([sc('0,0e 1,0e 3,0e 4,0e 0,3e 0,4e', 'elk', 'P'), sc('0,0e 1,0e 2,0e', 'elk', 'P')], [12, 5], 'elk P: two pairs one way, the third lies across; an elk is in one pair');
eq([1, 2, 3, 4, 5].map(k => sc(Array.from({ length: k }, (_, i) => '0,' + 3 * i + 'e 1,' + 3 * i + 'e').join(' '), 'elk', 'P')), [5, 12, 20, 29, 29], 'elk P table');
// 20 computer games with the big box
let one3 = 0; for (let s = 0; s < 20; s++) { const np = 1 + s % 6, G = play(W.newGame({ np, seed: 100 + s, x: { tiles: 1, way: s % 2, far: s % 4 === 3 ? 1 : 0, cards: 1, promo: 1 }, cards: 'mix', ai: Array(np).fill('normal') }));
  G.seats.forEach(x => Object.values(x.env).forEach(y => { if (y.t.length === 1 && !y.key && y.a.length === 3) one3++; })); }
eq(one3 > 0, true, 'one-land three-animal tiles were laid: ' + one3);
done('content-test');
