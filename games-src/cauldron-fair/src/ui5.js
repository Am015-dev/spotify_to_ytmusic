// ===================== part 5: drawers (scores, log, cards, rules, menu), start screens, events, phone mode, boot =====================
// W471: log lines read as short sentences (12 words or fewer). The engine's text is kept; only how it is shown changes.
function logShort(t) {
  t = t.replace(/^(.+?) (turns?) up the fortune card "([^"]+)": (.*)$/, (a, w, v, n, x) => w + ' ' + v + ' up "' + n + '". ' + x)
    .replace(/^(.+?) (is|are) behind the leader on points \((\d+) rat tails?\), so the rat stone gives a head start of (\d+) spaces?\.$/, (a, w, v, n, k) => w + ' ' + v + ' behind by ' + n + ' rat tail' + (n === '1' ? '' : 's') + '. Head start: ' + k + ' space' + (k === '1' ? '' : 's') + '.')
    .replace(/^Books: (.*)\.$/, (a, x) => 'Books: ' + x.replace(/ \d+(,|$)/g, '$1') + '.');
  const out = []; for (let sen of t.split(/(?<=[.!?])\s+/)) {
    let guard = 0; while (sen.split(/\s+/).length > 12 && guard++ < 4) { const w = sen.split(/\s+/), mid = Math.floor(w.length / 2); let best = -1; for (let k = 3; k < w.length - 3; k++) if (/[,:;]$/.test(w[k]) && (best < 0 || Math.abs(k - mid) < Math.abs(best - mid))) best = k; if (best < 0) break; out.push(w.slice(0, best + 1).join(' ').replace(/[,:;]$/, '.')); const r = w.slice(best + 1).join(' '); sen = r.charAt(0).toUpperCase() + r.slice(1); }
    out.push(sen);
  }
  return out.join(' ');
}
function logHTML() { const e = h('div.logl'); for (let i = G.log.length - 1; i >= Math.max(0, G.log.length - 160); i--) e.appendChild(h('div.ll', h('span.lt', 'D' + G.log[i].round), ' ' + logShort(youText(G.log[i].t)))); return e; }
// the card reference: every chip, book, fortune card, the track
function buildRef() {
  const root = h('div.rules');
  const sec = (t, open, ...k) => { const d = h('details.refsec', open ? { open: true } : {}, h('summary', t)); k.forEach(x => d.appendChild(x)); root.appendChild(d); return d; };
  const a2 = boxShown('aunts'), a3 = boxShown('still'), box = CF.supplyOf({ opts: { aunts: a2, still: a3 } }), table = !!G && $('#start').hidden;
  const supply = [['W', 'W1', 'W2', 'W3'], ['O', 'O1'].concat(a2 ? ['O6'] : []), ['G', 'G1', 'G2', 'G4'], ['B', 'B1', 'B2', 'B4'], ['R', 'R1', 'R2', 'R4'], ['Y', 'Y1', 'Y2', 'Y4'], ['P', 'P1'], ['K', 'K1']].concat(a2 || a3 ? [['T', 'T1']] : []);
  const t1 = h('table.reft'); t1.appendChild(h('tr', h('th', 'Chip'), h('th', 'In the box'), h('th', 'Where it comes from')));
  for (const row of supply) { const c = row[0]; t1.appendChild(h('tr', h('td', h('span.cb', chipN(c + (D.COLORS[c].vals[0]), 26), D.COLORS[c].name)), h('td', row.slice(1).map(k => k.slice(1) + ': ' + box[k]).join(' · ')), h('td', c === 'W' ? 'Start bag: four 1s, two 2s, one 3. Plus a white 1 on day 6' : c === 'O' ? 'Shop, bonus die' : (c === 'Y' ? 'Shop from day 2' : c === 'P' ? 'Shop from day 3' : 'Shop')))); }
  sec('Reading the cauldron', true, h('ul', ...[ 'The big number on a space is its coins for the shop.', 'The star is points. Tap any space to see all it pays.', 'Score a space with a ruby and you take a ruby.', 'The dotted path runs from the droplet out to the spoon.', 'The gold ring is the space you score if you stop now.'].map(x => h('li', x))));
  sec('Chips and how many exist (' + Object.values(box).reduce((a, n) => a + n, 0) + ')', true, h('p.sm', 'You start with 4 white 1, 2 white 2, 1 white 3, 1 Marrow, 1 Mossback. Sold-out kinds cannot be bought.'), t1);
  const bk = h('div'); const sets = table ? G.sets : { G: 1, B: 1, R: 1, Y: 1, P: 1, T: a2 ? 1 : 3 };
  const bookRow = (c, set, active) => { const b = c === 'O' ? D.BOOKS.O[a2 ? 1 : 0] : c === 'K' ? D.BOOKS.K[set > 4 ? set : 0] : D.BOOKS[c][set]; const pr = b.price.map((x, i) => (c === 'O' ? [1, 6] : [1, 2, 4])[i] + ': ' + x).join(' · '); return h('div.rcard', chipN(c + '1', 40), h('div.rt', h('b', D.COLORS[c].name + (c === 'O' || c === 'T' || (c === 'K' && !(set > 4)) ? '' : ' · ' + D.SET_NAMES[set]) + ' — ' + b.title + (active ? ' (in this game)' : '')), h('div.sm', 'Costs ' + pr + ' coins'), h('div', b.text))); };
  bk.appendChild(h('p.sm', 'The books of this game' + (table ? '' : ' (set 1 shown)') + ':')); ['O', 'K', 'G', 'B', 'R', 'Y', 'P'].concat(a2 || a3 ? ['T'] : []).forEach(c => bk.appendChild(bookRow(c, sets[c] || 1, true)));
  sec('Ingredient books in this game', true, bk);
  for (let s = 1; s <= 4; s++) { const d = h('div'); ['G', 'B', 'R', 'Y', 'P'].forEach(c => d.appendChild(bookRow(c, s, table && sets[c] === s))); sec(D.SET_NAMES[s] + ': all five books', false, d); }
  if (a2) for (let s = 5; s <= 6; s++) { const d = h('div'); ['G', 'B', 'R', 'Y', 'P', 'K'].forEach(c => d.appendChild(bookRow(c, s, G && sets[c] === s))); sec('Hedge Aunts, set ' + (s) + ': six books', false, d); }
  if (a2) { const d = h('div'); [1, 2].forEach(s => d.appendChild(bookRow('T', s, X2ON() && sets.T === s))); AK.forEach(k => Object.keys(D.X2.aunts[k]).forEach(n => { const a = D.X2.aunts[k][n]; d.appendChild(h('div.rcard', h('span', { html: auntSVG(k, 44) }), h('div.rt', h('b', a.name + ' (' + AKN[k] + ')' + (X2ON() && G.aunts[k] === +n ? ' (in this game)' : '')), h('div', a.text)))); })); sec('Hedge Aunts: the Moonbell and the 12 aunts', false, h('p.sm', 'This box adds 151 chips: ' + Object.keys(D.X2.supply).map(k => keyName(k) + ' ×' + D.X2.supply[k]).join(', ') + '.'), d); }
  if (a3) { const d = h('div'), X3F = D.X3.fortune.filter(f => !f.both || a2); D.X3.patients.forEach(x => d.appendChild(h('div.rcard', h('span', { html: patSVG(x.id, 44) }), h('div.rt', h('b', x.name + (X3ON() && G.patients.indexOf(x.id) >= 0 ? ' (in this game)' : '')), h('div', x.text), h('div.sm', x.glass.map((g, n) => n && g ? n + ': ' + CF.glassLine(x.id, n) : '').filter(Boolean).join(' · ')))))); [3, 4, 5, 6].forEach(s => d.appendChild(bookRow('T', s, X3ON() && sets.T === s))); X3F.forEach(c => d.appendChild(h('div.rcard', h('span.rfort.' + c.kind, fortImg(c, 'rfimg'), h('i', c.kind === 'blue' ? 'DAY' : 'NOW')), h('div.rt', h('b', c.name), h('div', c.text))))); sec('Night Distillers: 8 patients, 4 Moonbell books, ' + X3F.length + ' cards', false, h('p.sm', 'This box adds 30 Moonbells.'), d); }
  const fc = h('div'); D.FORTUNE.forEach(c => fc.appendChild(h('div.rcard', h('span.rfort.' + c.kind, fortImg(c, 'rfimg'), h('i', c.kind === 'blue' ? 'DAY' : 'NOW')), h('div.rt', h('b', c.name + ' (1)'), h('div', c.text)))));
  sec('Fortune cards (24: 11 blue, 13 purple)', false, h('p.sm', 'Blue cards last the whole day. Purple cards happen at once. Yellow or purple options need that stall open. ', h('a', { href: 'cards.html', target: '_blank', rel: 'noopener' }, 'See all 24 fortune paintings')), fc);
  const tt = h('table.reft'); tt.appendChild(h('tr', h('th', 'Space'), h('th', 'Coins'), h('th', 'VP'), h('th', 'Ruby')));
  for (let i = 1; i < D.TRACK_LEN; i++) tt.appendChild(h('tr', h('td', i === D.SPOON ? '53 (spoon)' : i), h('td', D.COINS[i]), h('td', D.VP[i]), h('td', D.RUBY[i] ? '◆' : '')));
  sec('The cauldron spiral (spaces 1 to 53)', false, h('p.sm', 'Chips sit on spaces 1 to 52. You score the space after your last chip. Past 52, the chip stays on 52 and you score the spoon.'), tt);
  const dg = h('div.rcard', h('div.rt', h('b', 'The bonus die (6 faces)'), h('div', D.DIE.map(f => D.DIE_TEXT[f]).join(', ') + '.'), h('div.sm', 'The safe cauldron with the most coins rolls it.')));
  sec('Bonus die and rat tails', false, dg, h('div.rcard', h('div.rt', h('b', 'Rat tails'), h('div', 'Rat tails are the marks on the score track. Count the marks between your points and the leader\'s. From day 2, your rat stone starts that many spaces further on, and Rat Bounty pays 1 point per tail.'))));
  return root;
}
function renderScores() {
  const b = $('#scorebody'); if (!b || !G) return; b.innerHTML = '';
  const order = G.players.slice().sort((a, c) => c.vp - a.vp);
  const mx = Math.max(20, ...G.players.map(p => p.vp));
  const t = h('table.reft'); t.appendChild(h('tr', h('th', 'Cauldron'), h('th', 'VP'), h('th', 'Rubies'), h('th', 'Droplet'), h('th', 'Flask'), h('th', 'Bag')));
  for (const p of order) t.appendChild(h('tr', h('td', h('span.nm', { style: 'display:flex;align-items:center;gap:6px' }, h('span', { html: avHTML(p.seat, 26) }), isMine(p.seat) ? 'You' : p.name)), h('td', h('b', p.vp)), h('td', p.rubies), h('td', p.droplet), h('td', p.flask ? 'full' : 'empty'), h('td', bagN(p))));
  b.appendChild(t);
  b.appendChild(h('h3', 'Score track'));
  for (const p of order) { const w = Math.min(100, 100 * p.vp / mx); b.appendChild(h('div', { style: 'display:flex;align-items:center;gap:8px;margin:5px 0' }, h('span', { style: 'width:62px;font-weight:800;font-size:13px' }, p.name), h('div', { style: 'flex:1;height:16px;border-radius:8px;background:#e9dcc0;overflow:hidden' }, h('i', { style: 'display:block;height:100%;border-radius:8px;width:' + w + '%;background:' + pcol(p.seat) })), h('b', p.vp))); }
  const ro = G.rep ? G.rep.round : 0; const days = []; for (let r = 1; r <= LASTD(); r++) if (G.hist.some(x => x.round === r)) days.push(r);
  if (days.length) { b.appendChild(h('h3', 'Each day')); const dt = h('table.reft'); const hr = h('tr', h('th', 'Cauldron')); days.forEach(r => hr.appendChild(h('th', 'D' + r))); dt.appendChild(hr); for (const p of G.players) { const rw = h('tr', h('td', p.name)); days.forEach(r => { const x = G.hist.find(y => y.round === r && y.seat === p.seat); rw.appendChild(h('td', x ? (x.boom ? '✖ ' : '') + '+' + x.gain : '')); }); dt.appendChild(rw); } b.appendChild(h('div', { style: 'overflow-x:auto' }, dt)); b.appendChild(h('p.sm', '✖ = the cauldron exploded that day.')); }
}
function renderDrawers() {
  if (!GX.open || !G) return;
  if (GX.open === 'logd') { const b = $('#logbody'); b.innerHTML = ''; b.appendChild(logHTML()); }
  if (GX.open === 'scored') renderScores();
  if (GX.open === 'setd') renderMenu();
  if (GX.open === 'refd') { const b = $('#refbody'); const k = [G && G.seed, $('#start').hidden, boxShown('aunts'), boxShown('still')].join(); if (b && b.dataset.k !== k) { b.dataset.k = k; b.innerHTML = ''; b.appendChild(buildRef()); } }
}
function renderMenu() { GX.short('setd', $('#setbody'), () => [['Rules', () => GX.show('rulesd')], ['Boxes and cards', () => BXP.open()]].concat([['Lessons', 'lessonsOpen:1']], typeof NET !== 'undefined' && NET.on ? [] : [['New game', 'menu']]), renderPrefs); }
document.documentElement.classList.add('gx-plain');   // plain reading windows (shell.css), also before the menu was opened once
function renderPrefs() {
  const b = $('#setbody'); b.innerHTML = '';
  const online = typeof NET !== 'undefined' && NET.on;
  const row = (l, ...k) => b.appendChild(h('div.mrow', h('div.lbl', l), h('div.mbt', k)));
  const tog = (name, on, label) => h('button.btn' + (on ? '' : '.alt'), { 'data-a': name, type: 'button', 'aria-pressed': on ? 'true' : 'false' }, label + ': ' + (on ? 'On' : 'Off'));
  if (isPh()) row('Look up', h('button.btn', { 'data-gx': 'scored', type: 'button' }, 'Scores'), h('button.btn', { 'data-gx': 'rulesd', type: 'button' }, 'Rules'));   // W471: on a phone these live in the Menu, not the top bar
  if (online) row('Online', h('button.btn', { 'data-a': 'netopen', type: 'button' }, 'Lobby'), h('button.btn.alt', { 'data-a': 'netleave', type: 'button' }, isHost() ? 'Close the room' : 'Leave the room'));
  else row('Game', h('button.btn.alt', { 'data-a': 'save', type: 'button' }, 'Save'), h('button.btn.alt' + (hasSave() ? '' : '.dis'), { 'data-a': 'loadsave', type: 'button', disabled: hasSave() ? null : true }, 'Load'));
  if (!online) row('Computer speed', ...[['Fast', 150], ['Normal', 650], ['Slow', 1300]].map(([n, v]) => h('button.btn' + (AIDELAY === v ? '' : '.alt'), { 'data-a': 'speed', 'data-v': v, type: 'button' }, n)));
  if (typeof hlpInit === 'function') { hlpInit(); if (typeof GXH !== 'undefined') { const w = h('div'); w.innerHTML = GXH.settingsHTML({ rowClass: 'mrow', btnClass: 'btn' }); while (w.firstChild) b.appendChild(w.firstChild); } }
  row('Sound', tog('sound', UI.prefs.sound, 'Sound effects'), tog('music', UI.prefs.music, 'Music'), h('button.btn.alt', { 'data-a': 'musicopen', type: 'button' }, 'Choose music'));
  { const gp = typeof gfxPref === 'function' ? gfxPref() : 'auto'; row('Graphics' + (typeof PX !== 'undefined' && PX.on ? (gp === 'auto' ? ' (now ' + PX.q + ')' : '') : ' (simple view)'), ...[['auto', 'Auto'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']].map(([v, n]) => h('button.btn' + (gp === v ? '' : '.alt'), { 'data-a': 'gfx', 'data-v': v, type: 'button', 'aria-pressed': gp === v ? 'true' : 'false' }, n))); }
  let sp = ''; try { sp = window.PerfHUD && PerfHUD.buttonsHTML ? PerfHUD.buttonsHTML('btn alt') : ''; } catch (e) { }
  row('Info', h('button.btn.alt', { 'data-a': 'drawer', 'data-v': 'logd', type: 'button' }, 'Log'), h('button.btn.alt', { 'data-a': 'drawer', 'data-v': 'refd', type: 'button' }, 'Chips and cards'), h('span.tinyc', { html: sp }));
  b.appendChild(h('p.sm', 'Cauldron Fair is an original game.'));
  b.appendChild(h('p.menunote#menunote', { role: 'status' }, UI.menuNote || ''));
}
function menuNote(t) { UI.menuNote = t; const n = $('#menunote'); if (n) n.textContent = t; say(t); }   // the toast sits behind an open window, so Save / Load answer inside it
// ---------- start screens: painted title -> setup (character cards) / online ----------
const SETCHOICES = [[1, 'Beginner set', 'Easiest to learn. Best for a first game.'], [2, 'Set 2', 'Safe harbour, side pockets, double steps.'], [3, 'Set 3', 'Lucky sevens, pod pushers, roomier pots.'], [4, 'Set 4', 'Ruby treasure, upgrades, stretching roots.'], ['random', 'Random mix', 'Every colour gets a random set 1 to 4.']];
// a box never chosen: off for a newcomer (nothing explained yet), on for somebody who has played
function boxPref(v) { return v === 0 || (v == null && !UI.prefs.played) ? 0 : 1; }
// the table's options. Every finished box starts on for everybody once (prefs aunts2, still2, rack1; the old keys are ignored); a later "off" is kept.
function optObj() { const o = UI.opt = UI.opt || Object.assign({}, DEF, { aunts: boxPref(UI.prefs.aunts2), still: boxPref(UI.prefs.still2), rack: UI.prefs.rack1 === 2 ? 2 : boxPref(UI.prefs.rack1) }, { seats: DEF.seats.slice(), lvBy: Object.assign({}, DEF.lvBy) }); o.np = o.seats.length + 1; return o; }
const extrasOn = o => [o.aunts ? 'Hedge Aunts' : null, o.still ? 'Night Distillers' : null, o.rack ? (+o.rack === 2 ? 'Exchange Rack (buying side)' : 'Exchange Rack') : null].filter(Boolean);
const extrasLine = o => { const on = extrasOn(o); return on.length ? 'With ' + plural(on.length, 'extra') + ': ' + nameList(on) : 'Base box only'; };
// 'base': the base box only. 'all': every box on
function setExtras(o, mode) { const on = mode === 'base' ? 0 : 1; setAunts(o, on); setStill(o, on); setRack(o, on); }
const XDESC = { aunts: 'More books, aunts, bowls, a fifth maker.', still: 'Patients, essence and new fortune cards.', rack: 'A second droplet. It turns your chips into points.' };
function xRow(k, name, note, sw) { return h('div.xrow', h('div.xtx', h('b', name), note ? h('span.xnote', note) : null, h('p.xdesc', XDESC[k])), h('div.setpick', sw)); }
function setNp(n) { const o = optObj(), want = Math.max(1, Math.min(o.aunts ? 4 : 3, n - 1)); const st = o.seats.slice().filter(c => c !== o.me); while (st.length > want) st.pop(); for (let c = 0; c < 5 && st.length < want; c++) if (c !== o.me && st.indexOf(c) < 0) st.push(c); o.seats = st; o.np = st.length + 1; }
function toggleChar(c) { const o = optObj(); if (c === o.me) return; const st = o.seats.slice(), i = st.indexOf(c); if (i >= 0) { if (st.length > 1) st.splice(i, 1); else { say('At least one other player joins you.'); return; } } else { if (st.length >= (o.aunts ? 4 : 3)) st.shift(); st.push(c); } o.seats = st; o.np = st.length + 1; }
function setMe(c) { const o = optObj(); if (c === o.me) return; o.me = c; o.seats = o.seats.filter(x => x !== c); for (let k = 0; k < 5 && o.seats.length < Math.max(1, o.np - 1); k++) if (k !== c && o.seats.indexOf(k) < 0) o.seats.push(k); o.np = o.seats.length + 1; }
function logoSVG() { return '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="9" fill="#2a8a80" stroke="#fff6dc" stroke-width="1.6"/><ellipse cx="12" cy="8.5" rx="8" ry="3" fill="#5fc6a8" stroke="#fff6dc" stroke-width="1.2"/><circle cx="9" cy="14.5" r="1.8" fill="#fff6dc"/><circle cx="14.5" cy="16.5" r="1.3" fill="#fff6dc"/><circle cx="15" cy="5.5" r="1.4" fill="#fff6dc" opacity=".8"/></svg>'; }
function tableLine(o) { const nm = o.seats.map(c => PN[c]); return 'You (' + PN[o.me] + ') + ' + nameList(nm) + ' · ' + o.np + ' makers'; }
function renderStart() {
  const s = $('#start'); s.hidden = false; s.innerHTML = '';
  const rs = $('#rs'); if (rs && !UI.rsOpen) { rs.hidden = true; }
  if (typeof NET !== 'undefined' && NET.on) { s.dataset.v = 'net'; netStartScreen(s); return; }
  if (!UI.sv) UI.sv = UI.onl ? 'online' : 'title';
  s.dataset.v = UI.sv;
  if (UI.sv === 'title') { s.appendChild(titleEl()); return; }
  if (KIT.ART.title) s.appendChild(h('img.ttl-bg.dim', { src: KIT.ART.title, alt: '' }));
  if (UI.sv === 'online') { s.appendChild(onlineEl()); return; }
  s.appendChild(setupEl());
}
// tall phone: the painted portrait title (media/title-phone.webp); the landscape art stays the fallback
function ttlSrc(land) { try { return matchMedia('(max-aspect-ratio:4/5)').matches ? 'media/title-phone.webp' : land; } catch (e) { return land; } }
function ttlImg(land) { const im = h('img.ttl-bg', { src: ttlSrc(land), alt: '' }); im.addEventListener('error', () => { if (im.src.indexOf('title-phone') > -1) im.src = land; }); return im; }
function tubeChips(o) { return [[0, 'Plain'], [1, 'With test tubes']].map(([v, n]) => h('button.chipb' + (!!o.tubes === !!v ? '.on' : ''), { 'data-a': 'opt', 'data-k': 'tubes', 'data-v': v, type: 'button', 'aria-pressed': !!o.tubes === !!v ? 'true' : 'false' }, n)); }
function titleEl() {
  const bg = KIT.ART.title ? ttlImg(KIT.ART.title) : h('div.ttl-bg.ttl-plain');
  const sv = hasSave();
  return h('div.ttl', bg, h('div.ttl-in',
    h('div', h('h1.logo', h('span.ic', { html: logoSVG() }), h('span', 'Cauldron Fair')), h('p.tag', 'Brew bold. Stop wise.')),
    h('div.tbtns',
      firstTime() ? tutNode('tbtn go') : null,   // W471: on a first visit Learn to play is the one big primary button
      sv ? h('button.tbtn.go', { 'data-a': 'loadsave', type: 'button' }, h('b', 'Continue'), h('span', 'your fair goes on')) : null,
      h('button.tbtn' + (firstTime() || sv ? '' : '.go'), { 'data-a': 'start', 'data-m': 'vs', type: 'button' }, h('b', 'Play'), h('span', 'against the computer makers · ' + (extrasOn(optObj()).length ? 'with ' + nameList(extrasOn(optObj())) : 'base box only'))),
      h('div.tsegs', h('div.tseg', h('span.lbl', 'Table for'), npChoices(optObj()).map(v => h('button.chipb' + (optObj().np === v ? '.on' : ''), { 'data-a': 'opt', 'data-k': 'np', 'data-v': v, type: 'button', 'aria-pressed': optObj().np === v ? 'true' : 'false' }, String(v)))),
      (() => { const o = optObj(), cur = o.seats.every(c => (o.lvBy[c] || TEMPER[c]) === o.lvBy[o.seats[0]]) ? o.lvBy[o.seats[0]] : ''; return h('div.tseg', h('span.lbl', 'Rivals'), ['easy', 'normal', 'hard'].map(v => h('button.chipb' + (cur === v ? '.on' : ''), { 'data-a': 'lvall', 'data-v': v, type: 'button', 'aria-pressed': cur === v ? 'true' : 'false', 'aria-label': 'Computer makers play ' + v }, v))); })()),
      h('div.tsegs', h('div.tseg', h('span.lbl', 'Pots'), tubeChips(optObj())), h('div.tseg', h('button.tsb.tbx', { 'data-bx-open': '1', type: 'button' }, 'Boxes and cards'))),
      h('div.tsec',
        firstTime() ? null : h('button.tsb', { 'data-lessons-open': '1', type: 'button' }, 'Lessons'),   // never lost after the first visit
        h('button.tsb', { 'data-a': 'play', type: 'button' }, firstTime() ? 'More options' : 'Options'),
        h('button.tsb', { 'data-a': 'story', type: 'button' }, 'Journey: ' + campLine()),
        h('button.tsb', { 'data-a': 'online', type: 'button' }, 'Online')))));
}
function charCard(c, o) {
  const ch = D.CHARS[c], me = c === o.me, on = me || o.seats.indexOf(c) >= 0, lv = (o.lvBy && o.lvBy[c]) || TEMPER[c];
  const card = h('article.dcard' + (on ? '.on' : ''), { 'aria-label': ch.name + (me ? ', you' : on ? ', at the table' : ', not at the table') }); card.style.setProperty('--dc', ch.css);
  card.append(h('div.dtop', h('div.dimg', { html: avHTML(c, 120).replace(/chefOf/, '') }), h('h3', ch.name, h('small', ch.title + (me ? ' · you' : on ? ' · ' + lv : '')))),
    h('div.dtx', h('p.story', ch.story), h('p.enjoy', ch.like),
      h('div.drow', me ? h('span.sm', 'You play this maker.') : h('button.chipb' + (on ? '.on' : ''), { 'data-a': 'seatchar', 'data-c': c, type: 'button', 'aria-pressed': on ? 'true' : 'false' }, on ? 'At the table ✓' : 'Invite'),
        !me && on ? h('span.lvs', ['easy', 'normal', 'hard'].map(v => h('button.chipb' + (lv === v ? '.on' : ''), { 'data-a': 'lv', 'data-c': c, 'data-v': v, type: 'button', 'aria-pressed': lv === v ? 'true' : 'false', 'aria-label': ch.name + ' plays ' + v }, v))) : null,
        !me ? h('button.chipb', { 'data-a': 'setme', 'data-c': c, type: 'button', 'aria-label': 'I want to play ' + ch.name }, 'Be ' + ch.name) : null)));
  return card;
}
function setupEl() {
  const o = optObj(), ph = isPh(), open = !!UI.cfgOpen;
  const head = h('div.shead', h('button.px.sback', { 'data-a': 'title', type: 'button', 'aria-label': 'Back to the title' }, '‹'), h('h2', 'Who brews at the fair?'));
  const sum = h('div.ssum', h('div.sfaces', [o.me].concat(o.seats).map(c => h('span', { html: avHTML(c, 64) }))), h('span.sline', tableLine(o) + ' · ' + setChoice(o)[1] + boxNames(o)), h('button.btn.alt', { 'data-a': 'cfgopen', type: 'button', 'aria-expanded': open ? 'true' : 'false' }, 'Configure'));
  // one line on top, then the two presets: what is on, and the switch for every extra
  const top = h('div.xtop', h('p.xline', extrasLine(o)), h('div.setpick', [['base', 'Base box only', !extrasOn(o).length], ['all', 'All extras', extrasOn(o).length === 3]].map(([k, n, on]) => h('button.chipb' + (on ? '.on' : ''), { 'data-a': 'opt', 'data-k': k === 'base' ? 'xbase' : 'xall', type: 'button', 'aria-pressed': on ? 'true' : 'false' }, n))));
  const cfg = h('div.cfg#cfg', { hidden: ph && !open ? true : null, role: ph ? 'dialog' : null, 'aria-label': ph ? 'Configure the table' : null },
    ph ? h('div.cfghead', h('b', 'Configure the table')) : null,
    h('div.seg', h('span.lbl', 'Table for'), npChoices(optObj()).map(v => h('button.chipb' + (o.np === v ? '.on' : ''), { 'data-a': 'opt', 'data-k': 'np', 'data-v': v, type: 'button', 'aria-pressed': o.np === v ? 'true' : 'false' }, v))),
    h('div.seg', h('span.lbl', 'Ingredient books'), h('div.setpick', setChoices(o).map(([v, n]) => h('button.chipb' + (o.sets === v ? '.on' : ''), { 'data-a': 'opt', 'data-k': 'sets', 'data-v': v, type: 'button', 'aria-pressed': o.sets === v ? 'true' : 'false' }, n)))),
    h('p.sm', setChoice(o)[2]), o.sets === 'own' ? ownEl(o) : null,
    h('div.seg', h('span.lbl', 'Pots'), h('div.setpick', tubeChips(o))),
    h('p.sm', o.tubes ? 'A second droplet and 12 rewards: rubies, points and chips. For players who know the game.' : 'The plain side, best for a first game.'),
    xRow('aunts', 'Hedge Aunts', null, auntChips(o)),
    xRow('still', 'Night Distillers', null, stillChips(o)),
    xRow('rack', 'Exchange Rack', o.tubes ? 'Off: the test tubes use the droplet' : null, rackChips(o)),
    h('div.dgrid', (o.aunts ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]).map(c => charCard(c, o))),
    ph ? h('div.cfgfoot', h('button.btn.go', { 'data-a': 'cfgclose', type: 'button' }, 'Done')) : null);
  const bStart = h('button.sbtn.big', { 'data-start': 'vs', 'data-a': 'start', 'data-m': 'vs', type: 'button' }, h('b', 'Start the fair'), h('span', 'You against ' + nameList(o.seats.map(c => PN[c]))));
  const bGuide = tutNode('sbtn');
  const go = h('div.sgo', [bStart],
    h('div.sgrid3', bGuide,
      h('button.sbtn', { 'data-start': 'hot', 'data-a': 'start', 'data-m': 'hot', type: 'button' }, h('b', 'Hot-seat'), h('span', o.np + ' people, one device')),
      h('button.sbtn', { 'data-start': 'ai', 'data-a': 'start', 'data-m': 'ai', type: 'button' }, h('b', 'Watch'), h('span', 'the makers play'))));
  return h('div.setup.scard', head, top, ph ? sum : h('p.ssub', 'Pick who is at the fair and choose a book set. Every maker has a temper; change their level if you like.'), cfg, go);
}
function onlineEl() {
  return h('div.setup.scard.onlv', h('div.shead', h('button.px.sback', { 'data-a': 'title', type: 'button', 'aria-label': 'Back to the title' }, '‹'), h('h2', 'Play online')),
    h('p.ssub', 'Host a fair and send friends the code or the link. Every browser connects directly; nobody sees your bag. Everybody brews at the same time. Empty seats go to the computer makers.'),
    h('details.online#onl', { open: true }, h('summary', 'Free, peer to peer'), h('div#netblock', netInner())));
}
function showStart() { try { GX.close(); } catch (e) { } UI.sv = 'title'; UI.cfgOpen = false; const pc = $('#pc'); if (pc) { pc.hidden = true; pc.innerHTML = ''; } closeRS(true); Object.keys(UI.tm).forEach(k => clearTimeout(UI.tm[k])); UI.tm = {}; renderStart(); }
// ---------- events ----------
// G6 fix: a tap on Start day answers at once (pressed look + 'Starting…'), so nobody taps it twice while the day report gets ready
function pressFb(t) { try { if (t.classList.contains('busy')) return; t.classList.add('busy'); t.setAttribute('aria-busy', 'true'); const b = t.querySelector('b') || t; const was = b.textContent; b.textContent = was.replace(/^Start day/, 'Starting day'); setTimeout(() => { if (t.isConnected && t.classList.contains('busy')) { t.classList.remove('busy'); t.removeAttribute('aria-busy'); b.textContent = was; } }, 2500); } catch (e) { } }
// one press is one gesture. A sheet that opens while a finger is down (or a moment after it lifted) must not take that press's
// trailing click, but any NEW press counts at once (same idea as the shell tutor's sameGesture).
const TAP = { id: 0, down: 0, upAt: 0 };
addEventListener('pointerdown', () => { TAP.id++; TAP.down++; }, true);
addEventListener('pointerup', () => { if (TAP.down > 0) TAP.down--; TAP.upAt = Date.now(); }, true);
addEventListener('pointercancel', () => { if (TAP.down > 0) TAP.down--; TAP.upAt = Date.now(); }, true);
addEventListener('keydown', e => { if (!e.repeat) TAP.id++; }, true);
function tapMark() { return { id: TAP.id, live: TAP.id > 0 && (TAP.down > 0 || Date.now() - TAP.upAt < 150) }; }
function openedUnder(mk) { return !!(mk && typeof mk === 'object' && mk.live && mk.id === TAP.id); }
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-a],[data-start]');
  if (!t) { if (ev.target.closest('#cwrap,#caul') && G && G.phase === 'brew' && UI.autoF) { UI.fastAI = true; render(); return; }
    if (ev.target.closest('#cwrap,#caul') && G && UI.started && !UI.rsOpen && !potTap(ev)) { const b = document.querySelector('button.bagb:not([disabled])'); if (b) b.click(); } return; }   // a tap on a chip or a space says what it is; a tap on the open potion pulls a chip
  const a = t.dataset.a, d = t.dataset;
  if (typeof netClick === 'function' && netClick(a, t)) return;
  if (d.start && !a) { newGame(d.start); return; }
  switch (a) {
    case 'mv': {
      const v = viewSeat(); if (openedUnder(UI.qT) && t.closest('#qbox')) break;   // only the trailing click of the press that opened a choice is ignored; a new tap always counts
      if (openedUnder(UI.advAt) && t.closest('#acts')) break;
      if (BF.pulling) { if (t.classList.contains('bagb')) BF.fast = true; break; }   // during the pull: a tap on the bag hurries it, nothing else counts
      const m = (UI.legal[v] || [])[+d.i];
      if (m) {
        if (m.t === 'flask') { const pl = G.players[v], wc = pl.pot.filter(c => c.c === 'W').length; if (wc <= 1 && UI.flaskArm !== pl.ver) { UI.flaskArm = pl.ver; UI.instrNote = { ver: pl.ver, text: 'Only one white chip. Tap the flask again to use it.' }; render(); try { instrBar(); } catch (e) { } document.querySelectorAll('.flb').forEach(fb => { fb.classList.add('armed'); fb.setAttribute('aria-label', 'Tap again to use the flask'); }); break; } }
        if (m.t === 'ratset' || m.t === 'draw') UI.ratOpen = false;
        if (m.t === 'draw') UI.drawT = Date.now();
        if (!tutAct({ what: 'mv', m })) break;      // the staged tutorial: only the asked move goes through (after every guard above, so the kit never moves on for a tap the game ignores)
        if (UI.tip && !UI.tip.modal && (m.t === 'draw' || m.t === 'stop')) { UI.tip = null; UI.tipMark = { round: G.round, log: G.logN }; renderTip(); }
        if (m.t === 'draw' && !UI.prefs.drew) { UI.prefs.drew = true; savePrefs(); }
        if (m.t === 'stop' && !UI.prefs.stopped) { UI.prefs.stopped = true; savePrefs(); }
        if (m.t === 'draw') { bfPull(m, v); break; }
        act(m, v);
      }
      break;
    }
    case 'hotgo': if (G && G.rep) { UI.hotShared = G.rep.round; closeRS(true); updateHolder(); checkReport(); render(); } break;
    case 'legx': UI.prefs.legendOff = true; savePrefs(); renderLegend(); break;
    case 'blgx': UI.prefs.blgSeen = true; savePrefs(); renderBlg(); break;
    case 'tipmore': UI.tipOpen = !UI.tipOpen; renderTip(); break;
    case 'fort': t.classList.toggle('open'); break;
    case 'fortchip': lpShow(t); break;
    case 'tubes': if (G.opts.rackShop) { say('The rack: whenever you shop, you may also buy points. Each costs the number at your glass.'); break; } if (G.opts.rack) { say('The rack: at the end, all your chip numbers are divided by your glass. Those are extra points.'); break; } say('Test tubes: any droplet step may go here instead of the pot. You get what the next glass shows, at once.'); break;
    case 'hurry': UI.fastAI = true; render(); break;
    case 'ratopen': if (!tutAct({ what: 'ratopen' })) break; UI.ratOpen = !UI.ratOpen; render(); break;
    case 'focus': UI.focus = +d.seat; UI.potSig = ''; render(); break;
    case 'rscont': if (!tutAct({ what: 'rscont' })) break; repContinue(); break;
    case 'shopinfo': UI.shopPick = d.k; UI.shopInfo = null; snd('click'); renderReport(); break;
    case 'shopsel': if (!tutAct({ what: 'shopsel', k: d.k })) break; UI.shopInfo = null; UI.shopPick = d.k; shopToggle(d.k); break;
    case 'shopbuy': if (t.classList.contains('busy')) break; if (!(UI.shopSel || []).length && !UI.shopVp && UI.noBuyWarn !== G.round && !tutOn() && document.querySelector('#rs .tok.tglow')) { UI.noBuyWarn = G.round; UI.shopInfo = null; renderReport(); break; } if (!tutAct({ what: 'shopbuy' })) break; pressFb(t); shopBuy(); break;
    case 'rubysel': if (!tutAct({ what: 'rubysel', k: d.k })) break; UI.shopInfo = d.ri || null; rubySelect(d.k); break;
    case 'rubygo': if (t.classList.contains('busy')) break; if (!tutAct({ what: 'rubygo' })) break; pressFb(t); rubyGo(); break;
    case 'shopclear': UI.shopSel = []; renderReport(); break;
    case 'shopvp': UI.shopVp = !UI.shopVp; snd('coin'); renderReport(); break;
    case 'take': takeDevice(); break;
    case 'tipok': tipOk(); break;
    case 'tipoff': UI.coach.level = 'off'; tipOk(); savePrefs(); break;
    case 'again': { const m = UI.mode, c = UI.cfg || {}; closeRS(true); UI.overShown = false; newGame(m === 'net' ? 'vs' : m, c); break; }
    case 'look': closeRS(true); UI.overShown = true; render(); break;
    case 'story': storyOpen(); break;
    case 'campfin': closeRS(true); campFinish(); break;
    case 'campgoal': campGoalToast(); break;
    case 'play': UI.sv = 'setup'; renderStart(); break;
    case 'online': UI.sv = 'online'; UI.onl = true; renderStart(); break;
    case 'title': UI.sv = 'title'; UI.cfgOpen = false; renderStart(); break;
    case 'cfgopen': UI.cfgOpen = true; renderStart(); break;
    case 'cfgclose': UI.cfgOpen = false; renderStart(); break;
    case 'seatchar': toggleChar(+d.c); renderStart(); break;
    case 'setme': setMe(+d.c); renderStart(); break;
    case 'gfx': setGfx && setGfx(d.v); renderMenu(); break;
    case 'menu': showStart(); break;
    case 'start': newGame(d.m, optObj()); break;   // W471: Play is always a clean game; Learn to play is the coached one
    case 'opt': { const o = optObj(); if (d.k === 'np') setNp(+d.v); else if (d.k === 'tubes') { o.tubes = +d.v; if (o.tubes && o.rack) { o.rack = 0; say('The rack is off: the test tubes use the same droplet.'); } } else if (d.k === 'rack') setRack(o, +d.v); else if (d.k === 'aunts') setAunts(o, +d.v); else if (d.k === 'still') setStill(o, +d.v); else if (d.k === 'xbase') setExtras(o, 'base'); else if (d.k === 'xall') setExtras(o, 'all'); else if (d.k === 'sets') o.sets = isNaN(+d.v) ? d.v : +d.v; renderStart(); break; }
    case 'ownset': { const o = optObj(); o.own = Object.assign(ownSets(o), { [d.c]: +d.v }); renderStart(); break; }
    case 'aunts': auntSheet(); break;
    case 'patient': patientSheet(); break;
    case 'lostopen': UI.lostOpen = !UI.lostOpen; render(); break;
    case 'lvall': { const o = optObj(); o.lvBy = Object.assign({}, o.lvBy); [0, 1, 2, 3].forEach(c => { if (c !== o.me) o.lvBy[c] = d.v; }); renderStart(); break; }
    case 'lv': { const o = optObj(); o.lvBy = Object.assign({}, o.lvBy); o.lvBy[+d.c] = d.v; renderStart(); break; }
    case 'rules': GX.show('rulesd'); break;
    case 'drawer': GX.show(d.v); break;
    case 'musicopen': try { GX.close(); } catch (x) { } renderMusic(); GX.show('musicd'); break;
    case 'mpick': musicPick(d.s, d.c); renderMusic(); break;
    case 'mall': { const on = MLOOPS.every(k => MUS.pick[k] === 'all'); MLOOPS.forEach(k => musicPick(k, on ? MDEF[k] : 'all')); renderMusic(); break; }
    case 'mprev': musicPreview(d.s); renderMusic(); break;
    case 'mprevx': musicPreviewStop(); renderMusic(); break;
    case 'mmus': UI.prefs.music = UI.prefs.music === false; savePrefs(); try { if (window.GA) GA.setMusic(UI.prefs.music); } catch (x) { } MUS.want = null; sndMusic(); renderMusic(); break;
    case 'save': menuNote(save() ? 'Game saved.' : 'Could not save.'); break;
    case 'loadsave': UI.menuNote = ''; if (!loadSave()) menuNote('No saved game.'); break;
    case 'speed': AIDELAY = +d.v; savePrefs(); renderMenu(); break;
    case 'sound': UI.prefs.sound = !UI.prefs.sound; savePrefs(); try { if (window.GA) GA.setSfx(UI.prefs.sound); } catch (e) { } renderMenu(); break;
    case 'music': UI.prefs.music = !UI.prefs.music; savePrefs(); try { if (window.GA) GA.setMusic(UI.prefs.music); } catch (e) { } sndMusic(); renderMenu(); break;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (UI.rsMode === 'final' && UI.overShown) closeRS(true); else if (UI.rsMode === 'report' && G && G.phase !== 'eval') repContinue(); } });
// ---------- phone mode ----------
function renderLegend() {
  const e = $('#legend'); if (!e) return; const on = G && UI.started && !UI.prefs.legendOff && (G.round <= 2 || UI.mode === 'guided') && G.phase !== 'over';
  e.hidden = !on; if (!on) { e.innerHTML = ''; return; } if (e.dataset.k) return; e.dataset.k = 1;
  e.append(h('span.lg.lgk', 'Spaces:'), h('span.lg', h('span.lgn', '12'), 'coins'), h('span.lg', h('span.lgb', '3'), 'VP'), h('span.lg', h('span', { html: ico('ruby', 16) }), 'ruby'), h('span.lg', 'path \u2192'), h('button.lgx', { 'data-a': 'legx', type: 'button', 'aria-label': 'Hide this key' }, '\u00d7'));
}
function renderBlg() {
  const e = $('#blg'); if (!e) return; const on = false;   // the header buttons carry their names on phones now
  e.hidden = !on; if (!on || e.dataset.k) return; e.dataset.k = 1;
  e.append(h('div', h('b', 'Top buttons, left to right: '), 'Hint, Scores, How to play, Menu.'), h('button.btn.go', { 'data-a': 'blgx', type: 'button' }, 'OK'));
}
function isPh() { return document.documentElement.classList.contains('ph'); }
function applyPhone() {
  const q = /[?&]phone=(\d)/.exec(location.search); const w = innerWidth, hh = innerHeight, short = Math.min(w, hh);
  let ph = short <= 500 || (window.matchMedia && matchMedia('(pointer:coarse)').matches && short <= 600);
  if (q) ph = q[1] === '1';
  const r = document.documentElement.classList, was = r.contains('ph');
  const shortP = ph && w < hh && hh < 600; r.toggle('ph', ph); r.toggle('ph-short', shortP); document.documentElement.style.setProperty('--dockh', (shortP ? 168 : 238) + 'px'); r.toggle('ph-p', ph && w < hh); r.toggle('ph-l', ph && w >= hh);
  document.documentElement.style.setProperty('--rail', Math.max(220, Math.min(292, Math.round(w * .33))) + 'px');
  document.documentElement.style.setProperty('--gx-sheet-h', (ph ? 'var(--dockh)' : '46dvh'));
  placePrompt(); if (was !== ph) { if (G && UI.started) render(); const st = $('#start'); if (st && !st.hidden && !(typeof NET !== 'undefined' && NET.on) && UI.sv === 'setup') renderStart(); }
}
let rzT = 0, rzT2 = 0, rzSig = '';
// One relayout path for window resize, orientationchange, visualViewport and the board's ResizeObserver. Each event used to cancel the
// others' timer, so the observer (which only re-rendered) could cancel applyPhone and leave the portrait layout classes on a landscape screen.
function relayout(force) {
  const bd = $('#board'), sig = innerWidth + 'x' + innerHeight + '|' + (bd ? bd.clientWidth + 'x' + bd.clientHeight : '');
  if (!force && sig === rzSig) return; rzSig = sig;
  applyPhone(); if (G && UI.started) { UI.potSig = ''; render(); if (UI.rsOpen && UI.rsMode === 'report') renderReport(); }
  if (typeof pxResize === 'function') { try { pxResize(true); } catch (e) { } }
}
function onResize() { clearTimeout(rzT); clearTimeout(rzT2); rzT = setTimeout(() => relayout(), 60); rzT2 = setTimeout(() => relayout(), 420); }   // iOS reports the old size for a moment after orientationchange
// ---------- boot ----------
function boot() {
  GX.init({ key: 'cf' });
  GX.drawer('refd', 'Chips, books and cards', h('div#refbody'), true);
  GX.drawer('logd', 'Log', h('div#logbody'));
  GX.drawer('scored', 'Scores and players', h('div#scorebody'));
  GX.drawer('setd', 'Menu', h('div#setbody'));
  extrasBoot();
  GX.onShow = id => { renderDrawers(); };
  loadPrefs(); applyPhone();
  addEventListener('resize', onResize); addEventListener('orientationchange', onResize);
  const bd = $('#board'); if (window.ResizeObserver) new ResizeObserver(() => { if (G && UI.started) onResize(); }).observe(bd);
  if (window.visualViewport) visualViewport.addEventListener('resize', onResize);
  if (window.GXV) GXV.watch(() => relayout(true));   // one debounced relayout for every size change (iOS reports the old size right after a rotation)
  try { if (window.GA) { const A = typeof GA_DATA !== 'undefined' ? GA_DATA : {}; GA.init({ sfx: A.sfx || {}, music: A.music || {}, key: 'cf' }); GA.setSfx(UI.prefs.sound); GA.setMusic(UI.prefs.music); } } catch (e) { }
  if (typeof pxPerfReg === 'function') pxPerfReg();
  if (typeof pxInit === 'function') pxInit().then(ok => { if (ok) { pxPerfReg(); if (G && UI.started) render(); } });
  if (/[?&]seed=(\d+)/.test(location.search)) UI.seed = +RegExp.$1;
  if (typeof netInit === 'function') netInit();
  renderStart();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
