// ===================== box x3 on the screen (the Night Distillers: patients, the distilling board, open chips) =====================
// for the rules and the card list: the boxes of the game on the table; at the title and the set-up those of the next game
const boxShown = k => { const s = $('#start'); return G && s && s.hidden ? !!(k === 'tubes' ? G.opts.tubes : G.opts[k]) : !!optObj()[k]; };
const X3ON = () => !!(G && G.opts && G.opts.still), BOXES = () => X2ON() || X3ON();
const PATC = { jitters: ['#e3c04a', '#8a4c24'], tune: ['#6f4a8f', '#d8b48c'], root: ['#4f7d3a', '#c07030'], kite: ['#c8643c', '#e39a78'], goose: ['#5a7fa8', '#d9542f'], camel: ['#7a9a4a', '#a8432f'], thread: ['#4a6f9a', '#d9a94a'], tooth: ['#8a3a4a', '#b43a24'] };   // coat, hair
// one face, eight complaints: drawn in the ink-line style of the journey people
function patSVG(id, size) {
  const [coat, hair] = PATC[id], ink = '#3a2416', L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || ink}" stroke-width="${w || 2.6}" stroke-linecap="round" stroke-linejoin="round"/>`, F = (d, f, w) => `<path d="${d}" fill="${f}" stroke="${ink}" stroke-width="${w || 2.8}" stroke-linejoin="round"/>`;
  const ears = id === 'kite' ? F('M36 62C8 60 2 26 18 22C34 22 38 44 40 56zM84 62C112 60 118 26 102 22C86 22 82 44 80 56z', '#f0b99a') + F('M33 54C20 48 15 34 21 30C29 32 33 44 35 52zM87 54C100 48 105 34 99 30C91 32 87 44 85 52z', '#e08a78', 1.6) : F('M37 60q-9 -3 -8 6q2 9 10 7zM83 60q9 -3 8 6q-2 9 -10 7z', '#f1c9a4', 2.2);
  const nose = id === 'root' ? F('M58 62Q70 60 104 74Q86 80 58 76z', '#e0822f') + L('M74 66l2 8M86 69l1 7', '#8a4c1a', 2) : L('M60 62q6 9 -1 10', '#7c3a28');
  const eye = id === 'goose' ? '<circle cx="49" cy="58" r="8" fill="#fff" stroke="' + ink + '" stroke-width="2.4"/><circle cx="71" cy="58" r="8" fill="#fff" stroke="' + ink + '" stroke-width="2.4"/><circle cx="49" cy="58" r="2.4" fill="' + ink + '"/><circle cx="71" cy="58" r="2.4" fill="' + ink + '"/>' : id === 'jitters' ? L('M43 56l5 4l-5 4M77 56l-5 4l5 4') : id === 'tune' ? L('M44 59q5 -5 10 0M66 59q5 -5 10 0') : '<circle cx="49" cy="59" r="3.6" fill="' + ink + '"/><circle cx="71" cy="59" r="3.6" fill="' + ink + '"/>';
  const mouth = id === 'tooth' ? F('M47 78Q60 88 73 78Q60 82 47 78z', '#7c2a28', 2) + F('M52 80l3 9l3 -8zM62 81l3 8l3 -9z', '#fff', 1.6) : id === 'jitters' ? L('M50 82l4 -4l4 4l4 -4l4 4l4 -4', '#7c2a28') : id === 'thread' ? '<circle cx="60" cy="81" r="4.4" fill="#7c2a28" stroke="' + ink + '" stroke-width="1.8"/>' : id === 'camel' ? L('M52 83q8 -6 16 0', '#7c2a28') : L('M50 79q10 8 20 0', '#7c2a28');
  const hr = id === 'jitters' ? F('M34 56L20 40L34 40L26 20L42 30L46 10L58 26L72 10L76 30L94 20L86 40L100 42L86 56Q80 38 60 38Q40 38 34 56z', hair) : id === 'tune' ? L('M88 40q8 -14 16 -6v-16M104 18q8 2 8 10', '#6f4a8f', 3.4) + '<circle cx="86" cy="42" r="5" fill="#6f4a8f"/>' : F('M34 58Q30 26 60 24Q90 26 86 58Q82 40 60 40Q38 40 34 58z', hair);
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">${id === 'camel' ? F('M66 92Q74 40 104 62Q118 78 112 120H66z', '#7a9a4a') : ''}${F('M14 120Q18 92 60 90Q102 92 106 120z', coat)}${ears}${F('M60 34C80 34 86 48 85 64C83 84 72 94 60 94C48 94 37 84 35 64C34 48 40 34 60 34z', '#f1c9a4')}${hr}${eye}${nose}${mouth}${id === 'thread' ? L('M28 34q8 -14 20 -8q12 8 2 -14', '#d9542f', 3) + '<path d="M86 12q9 -8 14 2q2 7 -8 11v6" fill="none" stroke="#4a6f9a" stroke-width="4.4" stroke-linecap="round"/><circle cx="92" cy="39" r="2.8" fill="#4a6f9a"/>' : ''}</svg>`;
}
Object.assign(QINFO, {
  patient: ['Your patient', () => 'Pick one patient for the whole game'],
  ess: ['Your essence', (p, d) => 'You reached glass ' + d.max + '. Take that prize or a lower one'],
  kite: ['Kite Ears', p => 'You have ' + p.ess + ' essence. Use it on this white chip?'],
  root: ['Root Nose', p => 'You have ' + p.ess + ' essence. Send it to the ruby space?'],
  camel: ['Camel Back', p => 'A ruby space! You have ' + p.ess + ' essence. Pick one'],
  t5: ['Take-back bell', () => 'Put one coloured chip back in the bag?'],
  nose: ['The Best Nose', () => 'Most essence tonight! Pick your prize'],
  pennyw: ['A Penny\'s Worth', () => 'Pay a penny for any chip?'],
  givetake: ['Give and Get', p => 'You have ' + p.rubies + (p.rubies === 1 ? ' ruby' : ' rubies') + '. Pay for a chip, or take 2'],
  basket: ['Full Basket', () => 'Pick one of the ' + (G.round > 1 ? 'three' : 'two')],
  strong: ['Strong Drop', p => 'Your droplet is on ' + p.droplet + '. Move it back for a chip?'],
  trade: ['Better Trade', () => 'Swap one chip of your pot for good?'],
  penback: ['Penny Back', () => 'Pick the penny that comes back']
});
['ess', 'nose', 'penback'].forEach(k => { EVAL_Q[k] = 1; });
// ---- the distilling board of the maker you look at: 10 glasses, the marker, the prizes
const glassPic = (id, n) => CF.PAT[id].glass[n].split(' ').filter(Boolean).map(x => x === 'rat' ? ico('rat', 17) : x === 'ruby' ? ico('ruby', 17) : x === 'ruby3' ? '<b>3</b>' + ico('ruby', 13) : x === 'flask' ? ico('flask', 17, true) : x === 'drop2' ? '<b>2</b>' + ico('drop', 14) : /^die/.test(x) ? '<b>' + x[3] + '</b>' + ico('die', 15) : /^vp/.test(x) ? '<b>' + x[2] + '</b>' + ico('vp', 13) : /^[OR]1$/.test(x) ? chipHTML(x, 20) : x === 'up2' ? '<b>1›2</b>' : x === 'up4' ? '<b>1›4</b>' : id === 'tooth' ? '<b>' + x.slice(1) + '</b>' + ico('coin', 12) : '<b>' + x.slice(1) + '</b>' + ico('bag', 13)).join('');
function stillEl(p) {
  const seen = p.ess || 0; return h('button.still', { type: 'button', 'data-a': 'patient', 'aria-label': 'Distilling board of ' + p.name + ': ' + CF.PAT[p.pat].name + ', essence ' + seen + ' of 10' },
    h('span.dst-p', { html: patSVG(p.pat, 38) }), h('span.dst-g', D.X3.patients[0].glass.map((x, n) => n ? h('span.dst-c' + (n === seen ? '.here' : n < seen ? '.past' : ''), { html: glassPic(p.pat, n) || '<i></i>' }) : null)));
}
function renderStill() {
  let e = $('#still'); const p = G.players[focusSeat()]; if (!X3ON() || G.phase === 'over' || !p.pat) { if (e) e.remove(); return; }
  if (!e) { e = h('div#still'); ($('#tubes') || $('#me')).after(e); } e.innerHTML = ''; e.appendChild(stillEl(p));
}
// ---- the patients: choose one before day 1; later the same sheet explains them
function patRow(id, btn) { const x = CF.PAT[id]; return h('div.auntrow', h('span.apic', { html: patSVG(id, 72) }), h('div.atx', h('b', x.name), h('p', x.text), btn)); }
function patientSheet(force) {
  const old = $('#patsheet'); if (old) { old.remove(); if (!force) return; }
  const v = viewSeat(), p = v >= 0 ? G.players[v] : null, pick = p && p.q && p.q.h === 'patient', legal = pick ? (UI.legal[v] = mvList(v)) : [];
  const f = G.players[focusSeat()], who = G.players.map(q => q.pat ? (q.seat === v ? 'You' : q.name) + ': ' + CF.PAT[q.pat].name : '').filter(Boolean);
  const s = h('div#patsheet', { role: 'dialog', 'aria-label': pick ? 'Pick your patient' : 'The patient' }, h('div.asbox', h('div.ashead', h('h3', pick ? 'Pick your patient' : CF.PAT[f.pat].name), pick ? null : h('button.asx', { type: 'button', 'data-a': 'patient', 'aria-label': 'Close' }, '×')),
    pick ? null : h('p', 'Essence after the brew: 1 for each colour in the pot, 1 for whites exactly 7, 1 for each neighbour who exploded.'),
    pick ? G.patients.map(id => h('button.auntrow.patpick', { type: 'button', 'data-a': 'mv', 'data-i': legal.findIndex(m => m.o === id), 'aria-label': 'Treat ' + CF.PAT[id].name }, h('span.apic', { html: patSVG(id, 64) }), h('span.atx', h('b', CF.PAT[id].name), h('span', CF.PAT[id].text)))).concat(h('p', 'After each brew you distil essence. Your patient turns it into help.')) : [patRow(f.pat, h('ol.glist', D.X3.patients[0].glass.map((x, n) => n && CF.PAT[f.pat].glass[n] ? h('li' + (n === f.ess ? '.here' : ''), { value: n }, CF.glassLine(f.pat, n).replace(/^./, c => c.toUpperCase())) : null))), h('p', who.join(' · '))]));
  s.addEventListener('click', e => { if (e.target.closest('[data-a=mv]')) setTimeout(() => s.remove(), 0); else if (e.target === s && !pick) s.remove(); });
  document.body.appendChild(s);
}
function patientAsk() { const v = viewSeat(), p = v >= 0 ? G.players[v] : null, need = p && p.q && p.q.h === 'patient' && !(hotSeat() && UI.holder < 0); if (need && !$('#patsheet') && !UI.rsOpen) patientSheet(); }
// ---- chips that lie open, and coloured chips the Lost Thread may put back: on the edge of the pot
function x3Extras(legal, p) {
  const op = legal.filter(m => m.t === 'open'), lost = legal.filter(m => m.t === 'lost'), out = [], cb = (m, k) => h('button.chipmv', { 'data-a': 'mv', 'data-i': legal.indexOf(m), type: 'button', 'aria-label': m.label }, chipN(k, 40));
  if (op.length) out.push(h('div.chiprow', h('b', 'Place'), op.map(m => { const c = p.open.find(x => x.i === m.i); return cb(m, c.c + c.v); })));
  if (lost.length) { out.push(h('button.btn.alt.sec', { type: 'button', 'data-a': 'lostopen', 'aria-expanded': UI.lostOpen ? 'true' : 'false' }, UI.lostOpen ? 'Close' : 'Put a chip back')); if (UI.lostOpen) out.push(h('div.chiprow', lost.map(m => cb(m, m.o)))); }
  return out;
}
function stillChips(o) { return [[0, 'Off'], [1, 'On']].map(([v, n]) => h('button.chipb' + (!!o.still === !!v ? '.on' : ''), { 'data-a': 'opt', 'data-k': 'still', 'data-v': v, type: 'button', 'aria-pressed': !!o.still === !!v ? 'true' : 'false', 'aria-label': 'The Night Distillers ' + n }, n)); }
// the title: both boxes in one line, each a switch of its own
function boxChips(o) { return [['aunts', 'Hedge Aunts'], ['still', 'Distillers'], ['rack', 'Rack']].map(([k, n]) => h('button.chipb' + (o[k] ? '.on' : ''), { 'data-a': 'opt', 'data-k': k, 'data-v': o[k] ? 0 : 1, type: 'button', 'aria-pressed': o[k] ? 'true' : 'false' }, n)); }
function setStill(o, on) { o.still = on ? 1 : 0; UI.prefs.still2 = o.still; try { savePrefs(); } catch (e) { } }
// the Exchange Rack: it shares the second droplet with the test tubes, so one of the two is off
function rackChips(o) { return [[0, 'Off'], [1, 'On']].map(([v, n]) => h('button.chipb' + (!!o.rack === !!v ? '.on' : ''), { 'data-a': 'opt', 'data-k': 'rack', 'data-v': v, type: 'button', 'aria-pressed': !!o.rack === !!v ? 'true' : 'false', 'aria-label': 'The Exchange Rack ' + n }, n)); }
function setRack(o, on) { o.rack = on ? 1 : 0; if (o.rack && o.tubes) { o.tubes = 0; say('The test tubes are off: the rack uses the same droplet.'); } UI.prefs.rack1 = o.rack; try { savePrefs(); } catch (e) { } }
const boxNames = o => (o.aunts ? ' · Hedge Aunts' : '') + (o.still ? ' · Night Distillers' : '') + (o.rack ? ' · Exchange Rack' : '');
