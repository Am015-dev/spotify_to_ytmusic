// ===================== box x2 on the screen (the Hedge Aunts: pennies, the three aunts, the bowl, chips laid aside, the switch) =====================
const X2ON = () => !!(G && G.opts && G.opts.aunts), AK = ['s', 'b', 'g'], AKN = { s: 'silver', b: 'bronze', g: 'gold' };
const AUNTPIC = { s: ['#6d5aa0', '#dfe4ea', '#8b93a0'], b: ['#a8452f', '#d99a66', '#8a4c24'], g: ['#4f7d3a', '#f6cf5a', '#a8741a'] };   // hat, penny, penny rim
function pennySVG(k, n, size) { const c = AUNTPIC[k]; return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="${c[2]}" stroke="#3a2416" stroke-width="2"/><circle cx="20" cy="19" r="14.500" fill="${c[1]}"/><path d="M9 25Q20 20 31 25Q26 23 24.500 21L20 8L15.500 21Q14 23 9 25z" fill="${c[0]}" stroke="#3a2416" stroke-width="1.800" stroke-linejoin="round"/>${n ? '' : '<path d="M7 33L33 7" stroke="#7a1022" stroke-width="5" stroke-linecap="round"/>'}</svg>`; }
function auntSVG(k, size) {   // a hat, grey hair, a kind face: one figure in the ink-line style of the fair, three hats
  const [hat] = AUNTPIC[k], ink = '#3a2416', hair = { s: '#4b3a34', b: '#b9b2aa', g: '#b4532c' }[k];
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><path d="M14 120Q16 88 60 86Q104 88 106 120z" fill="${KIT.shade(hat, -.12)}" stroke="${ink}" stroke-width="3"/><path d="M60 88L48 120H72z" fill="#f4e6c4" stroke="${ink}" stroke-width="2.500"/><path d="M30 58Q18 92 34 98Q44 86 40 60zM90 58Q102 92 86 98Q76 86 80 60z" fill="${hair}" stroke="${ink}" stroke-width="2.600"/><path d="M60 36C80 36 86 50 85 66C83 84 72 94 60 94C48 94 37 84 35 66C34 50 40 36 60 36z" fill="#f1c9a4" stroke="${ink}" stroke-width="2.800"/><path d="M72 40Q88 52 84 68Q80 88 64 94Q78 78 72 40z" fill="rgba(110,50,30,.16)"/><circle cx="49" cy="64" r="3.600" fill="${ink}"/><circle cx="71" cy="64" r="3.600" fill="${ink}"/><path d="M42 56q7 -4 13 0M65 56q7 -4 13 0" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M60 64q6 8 -1 9M50 79q10 8 20 0" stroke="#7c3a28" stroke-width="2.800" fill="none" stroke-linecap="round"/><circle cx="43" cy="74" r="5" fill="#e8705a" opacity=".35"/><circle cx="77" cy="74" r="5" fill="#e8705a" opacity=".35"/><path d="M8 48Q60 26 112 48Q94 54 60 50Q26 54 8 48zM32 43Q40 22 52 6Q60 -2 74 10L70 18Q82 30 88 43Q60 34 32 43z" fill="${hat}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M34 40Q60 31 86 40L88 45Q60 36 32 45z" fill="${AUNTPIC[k][1]}" stroke="${ink}" stroke-width="2"/></svg>`;
}
Object.assign(QINFO, {
  s1: ['Aunt Mend', () => 'Your pot exploded. Pay the silver penny to undo it?'],
  s4: ['Aunt Hush', p => 'Pay the silver penny: points, shopping and the die?'],
  six: ['Aunt Rummage', () => 'Tap the chips you want, in your order'],
  asidep: ['Laid aside', () => 'Put this chip in your pot now'],
  y6: ['Ruby leap', p => 'You have ' + plural(p.rubies, 'ruby', 'rubies') + '. Pay 1 for 3 more spaces?'],
  g5: ['Early start', (p, d) => 'Pick a chip up to ' + d.max + ' for tomorrow\'s pot'],
  gold: ['The gold aunt', (p, d) => 'Pay the penny? ' + D.X2.aunts.g[d.k].text],
  coins: ['The bronze aunt', (p, d) => d.own ? 'Pay a penny to shop with ' + d.n + ' coins?' : 'You have ' + p.res.coins + ' coins. Pay a penny for ' + d.n + ' more?'],
  polish: ['Aunt Polish', () => 'Swap chips of today\'s pot for bigger ones'],
  again: ['Aunt Again', () => 'Take one of today\'s chips again, free?']
});
['s4', 'g5', 'gold', 'coins', 'polish', 'again'].forEach(k => { EVAL_Q[k] = 1; });
// ---- the three aunts beside the pot: a button with the pennies of the maker you look at
function renderAunts() {
  let e = $('#aunts'); if (!X2ON() || G.phase === 'over') { ['aunts', 'bowl', 'auntsheet'].concat(X3ON() && G.phase !== 'over' ? [] : ['x2act', 'patsheet']).forEach(i => { const x = document.getElementById(i); if (x) x.remove(); }); return; }
  const bd = $('#bd'); if (!bd) return; if (!e) { e = h('button#aunts', { type: 'button', 'data-a': 'aunts' }); bd.appendChild(e); }
  const p = G.players[focusSeat()]; e.innerHTML = ''; e.setAttribute('aria-label', 'The three aunts. Pennies left: ' + (AK.filter(k => p.pen[k]).map(k => AKN[k]).join(', ') || 'none'));
  AK.forEach(k => e.appendChild(h('span', { html: pennySVG(k, p.pen[k], 30) })));
  // the bowl: chips that no longer fit in the pot; and the chips laid aside
  let b = $('#bowl'); const inb = p.pot.filter(c => c.o); if (!inb.length) { if (b) b.remove(); } else { if (!b) { b = h('div#bowl'); bd.appendChild(b); } b.innerHTML = ''; b.append(h('b', 'Bowl'), ...inb.slice(-6).map(c => chipN(c.c + c.v, 24)), h('span', '+' + Math.floor(CF.bowlSum(p) / 2) + ' points')); }
  if (!UI.prefs.auntSeen && !UI.sim && G.phase === 'brew' && viewSeat() >= 0 && !hotSeat() && !$('#goalcard') && !$('#auntsheet') && !UI.rsOpen) { UI.prefs.auntSeen = true; savePrefs(); say('Aunts by your pot: each helps once, for a penny.'); }   // one line, once; no window over the first move
}
function auntSheet() {
  const old = $('#auntsheet'); if (old) { old.remove(); return; }
  const v = viewSeat(), p = G.players[v >= 0 ? v : focusSeat()], legal = v >= 0 ? (UI.legal[v] = mvList(v)) : [];
  const row = k => { const a = D.X2.aunts[k][G.aunts[k]], ms = k === 's' ? legal.filter(m => m.t === 'aunt' && m.n === G.aunts.s) : [];
    return h('div.auntrow' + (p.pen[k] ? '' : '.spent'), h('span.apic', { html: auntSVG(k, 72) }), h('div.atx', h('b', a.name), h('p', a.text), ms.length ? h('div.abtn', ms.map(m => h('button.btn.go', { type: 'button', 'data-a': 'mv', 'data-i': legal.indexOf(m) }, m.label.replace(/^Aunt \w+: /, '').replace(/^./, c => c.toUpperCase())))) : h('small', p.pen[k] ? { s: G.aunts.s === 1 ? 'Asked after an explosion.' : G.aunts.s === 4 ? 'Asked in the evening.' : 'While you brew, before you stop.', b: 'Asked at the shop.', g: 'Asked in the evening.' }[k] : 'Penny spent.')), h('span.apen', { html: pennySVG(k, p.pen[k], 40) })); };
  // today's visiting aunt (card "A Visiting Aunt"): free, once
  const guest = () => { const g = G.guest, a = D.X2.aunts[g.k][g.n], ms = g.k === 's' ? legal.filter(m => m.t === 'aunt' && m.n === g.n) : [];
    return h('div.auntrow' + (p.guest ? '' : '.spent'), h('span.apic', { html: auntSVG(g.k, 72) }), h('div.atx', h('b', 'Visiting today: ' + a.name), h('p', a.text), ms.length ? h('div.abtn', ms.map(m => h('button.btn.go', { type: 'button', 'data-a': 'mv', 'data-i': legal.indexOf(m) }, m.label.replace(/^Aunt \w+: /, '').replace(/^./, c => c.toUpperCase())))) : h('small', p.guest ? 'Free, once today.' : 'Used today.'))); };
  const s = h('div#auntsheet', { role: 'dialog', 'aria-label': 'The three aunts' }, h('div.asbox', h('div.ashead', h('h3', 'Call an aunt, or close'), h('button.asx', { type: 'button', 'data-a': 'aunts', 'aria-label': 'Close' }, '×')), h('p', 'One penny each, one visit each. A penny you keep is 2 points at the end.'), AK.map(row), G.guest ? guest() : null));
  s.addEventListener('pointerdown', e => { if (e.target === s) s.remove(); });  s.addEventListener('click', e => { if (e.target.closest('[data-a=mv]')) setTimeout(() => s.remove(), 0); }); document.body.appendChild(s);
}
addEventListener('keydown', e => { if (e.key === 'Escape') { const s = $('#auntsheet') || (G && !G.pre && $('#patsheet')); if (s) s.remove(); } });
// buttons on the edge of the pot: a chip laid aside, a silver aunt who can come now
function x2Extras() {   // both boxes
  let e = $('#x2act'); const v = viewSeat(), p = v >= 0 ? G.players[v] : null, on = p && G.phase === 'brew' && p.st === 'draw' && !p.q && focusSeat() === v && !(hotSeat() && UI.holder < 0), legal = on ? UI.legal[v] || [] : [];
  const out = (X3ON() && p ? x3Extras(legal, p) : []).concat(legal.filter(m => m.t === 'aside').map(m => { const c = p.aside.find(x => x.i === m.i); return h('button.btn.alt.sec', { 'data-a': 'mv', 'data-i': legal.indexOf(m), type: 'button' }, 'Place', c ? chipN(c.c + c.v, 26) : null); }));
  const am = legal.find(m => m.t === 'aunt'); if (am) out.push(h('button.btn.alt.sec.auntb', { 'data-a': 'aunts', type: 'button' }, h('span', { html: pennySVG('s', 1, 24) }), D.X2.aunts.s[am.n].name));
  if (!out.length) { if (e) e.remove(); return; } if (!e) { e = h('div#x2act'); $('#bd').appendChild(e); } e.innerHTML = ''; out.forEach(b => e.appendChild(b));
}
// ---- the options: the box, its makers, its books
const npChoices = o => o.aunts ? [2, 3, 4, 5] : [2, 3, 4];
const setChoices = o => { const l = SETCHOICES.filter(x => x[0] !== 'random' && x[0] !== 'own'); return (o.aunts ? l.concat([[5, 'Set 5', 'Early starts, borrowed legs, a second stall.'], [6, 'Set 6', 'Dice moss, chips laid aside, ruby leaps.']]) : l).concat([['random', 'Random mix', 'Every colour gets a random book.'], ['own', 'My own mix', 'Pick a book for every colour.']]); };
const setChoice = o => setChoices(o).find(x => x[0] === o.sets) || SETCHOICES[0];
const OWNC = o => ['G', 'B', 'R', 'Y', 'P'].concat(o.aunts ? ['K'] : [], o.aunts || o.still ? ['T'] : []);
const ownList = (o, c) => c === 'T' ? (o.aunts ? [1, 2] : []).concat(o.still ? [3, 4, 5, 6] : []) : c === 'K' ? [0, 5, 6] : o.aunts ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4];
function ownSets(o) { const r = {}; OWNC(o).forEach(c => { const l = ownList(o, c), v = (o.own || {})[c]; r[c] = l.indexOf(v) >= 0 ? v : l[0]; }); return r; }
function ownEl(o) { const r = ownSets(o); return h('div.ownsets', OWNC(o).map(c => h('div.seg', h('span.lbl', chipN(c + '1', 24), D.COLORS[c].name), h('div.setpick', ownList(o, c).map(v => h('button.chipb' + (r[c] === v ? '.on' : ''), { 'data-a': 'ownset', 'data-c': c, 'data-v': v, type: 'button', 'aria-pressed': r[c] === v ? 'true' : 'false', title: D.BOOKS[c][v].title }, D.BOOKS[c][v].title)))))); }
function auntChips(o) { return [[0, 'Off'], [1, 'On']].map(([v, n]) => h('button.chipb' + (!!o.aunts === !!v ? '.on' : ''), { 'data-a': 'opt', 'data-k': 'aunts', 'data-v': v, type: 'button', 'aria-pressed': !!o.aunts === !!v ? 'true' : 'false', 'aria-label': 'The Hedge Aunts ' + n }, n)); }
function setAunts(o, on) {
  o.aunts = on ? 1 : 0; UI.prefs.aunts2 = o.aunts; try { savePrefs(); } catch (e) { }
  if (!on) { if (o.me > 3) o.me = 0; o.seats = o.seats.filter(c => c < 4 && c !== o.me); if (!o.seats.length) o.seats = [o.me ? 0 : 1]; if (o.sets > 4) o.sets = 1; o.np = o.seats.length + 1; }
}
