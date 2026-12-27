// ===================== part 9: the day end on the table: tally, market stall, ruby board, short texts, long-press =====================
// The end of a day is a short sequence ON the table, not a report: every cauldron's scoring space lights up in turn, its points fly to the
// maker's chip, rubies drop, the bonus die rolls. Tap anywhere to speed it up. Then the market stall (tap a chip: it flies into your bag)
// or the ruby board (tap the droplet's next space, tap the flask). Nothing here changes the rules: it shows the same engine numbers
// and sends the same moves (act() with CF.moves()).
const STG = { run: false, round: 0, tm: [], iv: [], dirty: false };
const FORT_SHORT = {
  auntguest: 'A visiting aunt helps once, free.', twofold: 'Buy 2: cheaper one twice.', redoffer: 'Ruby, die and rat +3, or red 2.', nosy: 'Your left neighbour gets a favour.',
  rattrade: 'Rat back 2, 4, 6 for a chip.', rubydraw: 'Draw 1: its number in rubies.', rathire: 'Pay rubies: rat moves further.', kindreturn: 'Return your white 3 once.', ratcoin: '1 extra coin per rat tail.',
  bestnose: 'Most essence: roll the die, or flask.',
  lucky7: 'Exactly 7 white: droplet moves one.', spilled: 'If you boom, left rival takes a 2-chip.', doover: 'After chip 5: restart once.', twice: 'Bonus die rolls twice today.',
  thick: 'White limit is 9 today.', marrowfair: 'Orange chips move one extra today.', peek: 'Stop safely: draw 5, place one.', glint: 'Ruby space scores 2 points, even boomed.',
  spring: 'Flasks refill free tonight.', froth: 'First white chip may go back.', spark: 'Ruby space gives one extra ruby.', pick: 'Black chip, any 2-chip, or 3 rubies.',
  slide: 'Droplet moves one space.', swap: 'Trade 1 ruby for a 1-chip.', alms: 'Fewest rubies take 1 ruby.', underdog: 'Fewest points take a green 1.',
  clear: 'Score 4 points, or remove a white 1.', swarm: 'Rat stone moves by your rat tails.', dip: 'Draw 5: lowest gets blue 2.', bribe: 'Rat back 1 to 3 spaces for rubies.',
  bounty: 'Take a 4-chip, or points per tail.', fork: 'Droplet +2, or take a purple chip.', dice: 'Everyone rolls the bonus die once.', haggle: 'Draw 4: swap one for a bigger chip.',
  whiteluck: 'Last chip white: its number in points.', softland: 'Explode today: 2 more essence.', bettertrade: 'After stopping: swap one 2 or 4.', pennyback: 'One spent penny comes back tonight.',
  givetake: 'Pay rubies for a chip, or take 2.', fullbasket: '8 rat tails, 4 die rolls or 3 steps.', smallgift: '2 rat tails or more: roll the die.', strongdrop: 'Droplet back for a 2-chip or 4-chip.'
};
const BOOK_SHORT = {
  O: 'No power. Cheap filler.', K: 'Most black chips: droplet moves, maybe ruby.',
  G: { 1: 'Last two chips green: 1 ruby each.', 2: 'Last-two greens give free chips.', 3: 'White exactly 7: greens push you on.', 4: 'Last-two greens: 1 ruby moves droplet.' },
  B: { 1: 'On landing, peek chips, place one.', 2: 'Keeps your points if you boom.', 3: 'On a ruby space: take 1 ruby.', 4: 'On a ruby space: points equal its number.' },
  R: { 1: 'Slides extra for oranges in your pot.', 2: 'Set aside, add after your last chip.', 3: 'Adds the white chip before it.', 4: 'Later white 1s move 2 spaces.' },
  Y: { 1: 'After a white: put that white back.', 2: 'Next chip moves twice as far.', 3: 'White limit grows to 8 or 9.', 4: 'Each yellow moves extra: 1, 2, 3.' },
  P: { 1: 'After brewing: purples give points, rubies.', 2: 'Hand in purples for chips and rewards.', 3: 'Purples score by how far they sit.', 4: 'Purples upgrade a pot chip.' }
};
function chipShort(key) { const c = key[0], b = BOOK_SHORT[c]; return typeof b === 'string' ? b : (b && G ? b[G.sets[c]] : '') || ''; }
function fortShort(c) { return FORT_SHORT[c.id] || c.text.split(/\s+/).slice(0, 8).join(' '); }
// ---------- long-press: an icon and a few words about the thing under the finger ----------
const LP = { t: 0, fired: 0, el: null, x: 0, y: 0, hide: 0 };
function lpHide() { const b = $('#lpb'); if (b) b.remove(); clearTimeout(LP.hide); }
function lpShow(el) {
  const k = el.dataset.lp || ''; let icon = '', title = '', text = '', full = false;
  if (k.indexOf('chip:') === 0) { const key = k.slice(5); icon = chipHTML(key, 40); title = D.COLORS[key[0]].name; text = chipShort(key); }
  else if (k === 'fort') { const c = fcardOf(G && G.fcard); if (!c) return; icon = '<span class="lpk ' + c.kind + '">' + (c.kind === 'blue' ? 'ALL DAY' : 'NOW') + '</span>'; title = c.name; text = fortShort(c); full = c.text; icon = '<img class="lpimg" src="' + fortSrc(c) + '" alt="" onerror="this.remove()">' + icon; }
  else return;
  if (UI.rsOpen && !el.closest('#rs')) return;   // W471: never on top of the day report
  lpHide(); const b = h('div#lpb', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('span.lpi', { html: icon }), h('div.lpt', h('b', title), h('div', text), full && full !== text ? h('div.lpfull', full) : null));
  document.body.appendChild(b);
  const r = el.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight; let x = r.left + r.width / 2 - bw / 2, y = r.top - bh - 8; if (y < 6) y = r.bottom + 8;
  x = Math.max(8, Math.min(innerWidth - bw - 8, x)); y = Math.max(6, Math.min(innerHeight - bh - 6, y)); b.style.left = x + 'px'; b.style.top = y + 'px';
  LP.src = el;   // W471: stays until the next tap (owner rule: no message leaves before it can be read)
}
// a tap on the board: what is under the finger, in a few words -> true when it said something
function potTap(ev) {
  const cw = $('#cwrap'), p = G.players[focusSeat()]; if (!cw || !p) return false; const at3 = window.POT3D && POT3D.on ? POT3D.at(ev) : null, r = cw.getBoundingClientRect(), k = at3 ? at3.k : Math.min(r.width, r.height) / (2 * KIT.GEO.R);
  const x = (ev.clientX - r.left - r.width / 2) / k, y = (ev.clientY - r.top - r.height / 2) / k; let i = -1, best = .62;
  if (at3) i = at3.i; else KIT.GEO.pts.forEach((q, n) => { const d = Math.hypot(q.x - x, q.y - y); if (d < best) { best = d; i = n; } }); if (i < 0) return false;
  const c = p.pot.find(z => z.pos === i), q = KIT.GEO.pts[i]; let icon = '', title, text;
  if (c) { icon = chipHTML(c.c + c.v, 44); title = keyName(c.c + c.v); text = c.c === 'W' ? 'White chip: adds ' + c.v + ' to the limit of ' + CF.limitOf(G, p) + '.' : chipShort(c.c + c.v); }
  else if (i === p.droplet) { icon = ico('drop', 36); title = 'Droplet'; text = 'Every brew starts here. Rubies push it on.'; }
  else if (i === p.rat && p.rat > p.droplet) { icon = ico('rat', 36); title = 'Rat stone'; text = 'A head start for being behind on points.'; }
  else { title = 'Space ' + D.COINS[i]; text = 'Stop here: ' + plural(D.COINS[i], 'coin') + ', ' + plural(D.VP[i], 'point') + (D.RUBY[i] ? ' and a ruby' : '') + '.'; }
  lpHide(); const b = h('div#lpb', { role: 'status' }, icon ? h('span.lpi', { html: icon }) : null, h('div.lpt', h('b', title), h('div', text))); document.body.appendChild(b);
  const px = at3 ? at3.x : r.left + r.width / 2 + q.x * k, py = at3 ? at3.y : r.top + r.height / 2 + q.y * k, bw = b.offsetWidth, bh = b.offsetHeight;
  b.style.left = Math.max(8, Math.min(innerWidth - bw - 8, px - bw / 2)) + 'px'; b.style.top = (py - k - bh > 60 ? py - k * .8 - bh : py + k * .8) + 'px'; LP.src = cw; snd('click'); return true;
}
(function () {
  const clr = () => { clearTimeout(LP.t); LP.t = 0; };
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest && e.target.closest('[data-lp]'); const inB = e.target.closest && e.target.closest('#lpb'); if (!inB) lpHide();
    clr(); if (!t) return; LP.el = t; LP.x = e.clientX; LP.y = e.clientY;
    LP.t = setTimeout(() => { LP.t = 0; LP.fired = Date.now(); snd('click'); lpShow(t); }, 420);
  }, true);
  document.addEventListener('pointermove', e => { if (LP.t && Math.hypot(e.clientX - LP.x, e.clientY - LP.y) > 12) clr(); }, true);
  ['pointerup', 'pointercancel', 'scroll'].forEach(n => document.addEventListener(n, clr, true));
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('[data-lp]')) e.preventDefault(); }, true);
  document.addEventListener('click', e => { if (LP.fired && Date.now() - LP.fired < 900) { LP.fired = 0; e.stopPropagation(); e.preventDefault(); } }, true);   // the press that opened the bubble is not a tap
})();
// ---------- the numbers one cauldron brings to the end of the day ----------
function stgData(p, R) {
  const r = dayRow(p, R); if (!r) return null; const live = !!r.live, sp = r.space, hh = live ? null : G.hist.find(x => x.round === R.round && x.seat === p.seat) || {};
  const start = dayStart(p.seat, R.round), after = live ? p.vp : (hh.after != null ? hh.after : p.vp), rg = live ? (p.res ? p.rubies - p.res.ru0 : 0) : (hh.rgain || 0);
  return { p, r, live, sp, pot: live ? p.pot.map(c => c.c + c.v) : hh.pot || [], coins: D.COINS[sp] || 0, vp: D.VP[sp] || 0, start, after, gain: after - start, rg: Math.max(0, rg), boom: !!r.boom, prot: !!r.prot, mode: r.mode, die: (r.die || []).slice(), bought: (r.bought || []).slice() };
}
function stgPot(d) {   // the chips this maker pulled today, the same painted chips as on the board, equal ones stacked with a number
  const n = {}; d.pot.forEach(k => { n[k] = (n[k] || 0) + 1; });
  return Object.keys(n).map(k => '<span class="dstk" data-lp="chip:' + k + '">' + chipHTML(k, 40) + (n[k] > 1 ? '<b>×' + n[k] + '</b>' : '') + '</span>').join('');
}
const stgSay = d => (d.boom && !d.prot ? 'Exploded, space\u00a0' : 'Space\u00a0') + D.COINS[d.sp];   // the number printed on the pot
function stgRow(d, v, anim) {
  const p = d.p, me = p.seat === v, q = !anim && me && p.q && p.q.h === 'de' ? p.q : null, lose = d.boom && !d.prot;
  const row = h('div.ds' + (me ? '.me' : '') + (lose ? '.bm' : '') + (anim ? '.pre' : '.lit'), { 'data-seat': p.seat });
  const tot = h('b.tn', anim ? d.start : d.after);
  row.appendChild(h('div.dchip', h('span.dav', { html: avHTML(p.seat, 42) }), h('b.dn', me ? 'You' : p.name), h('span.dtot', { html: ico('vp', 17) }, tot), h('span.drb', { html: ico('ruby', 14) }, h('b', anim && p.rubies >= d.rg ? p.rubies - d.rg : p.rubies))));
  row.appendChild(h('div.dmid', h('b.dsay', q ? 'Boom! Take points or coins?' : stgSay(d)), h('div.dpot', { html: stgPot(d) })));
  const tile = h('div.dtile');
  if (q) {
    const legal = mvList(p.seat); UI.legal[p.seat] = legal; const dec = h('div.dec.dec-de');
    legal.forEach(m => dec.appendChild(h('button.dpick.pickglow' + (m.o === 'vp' ? '.dpv' : '.dpc'), { 'data-a': 'mv', 'data-i': legal.indexOf(m), type: 'button', 'aria-label': m.o === 'vp' ? 'Take ' + q.d.vp + ' points' : 'Shop with ' + q.d.coins + ' coins' }, h('span', { html: ico(m.o === 'vp' ? 'vp' : 'coin', 34) }), h('b', m.o === 'vp' ? '+' + q.d.vp : q.d.coins), h('small.dpl', m.o === 'vp' ? 'Take points' : 'Take coins'))));
    tile.appendChild(dec); try { sugMark(dec, p, q, legal); } catch (e) { }
  } else {
    const dimC = lose && d.mode === 'vp', dimV = lose && d.mode === 'buy';
    tile.appendChild(h('span.dp.dpc' + (dimC ? '.dim' : ''), { html: ico('coin', 22) }, h('b', d.coins), h('em', d.coins === 1 ? 'coin' : 'coins')));
    if (d.vp > 0) tile.appendChild(h('span.dp.dpv' + (dimV ? '.dim' : ''), { html: ico('vp', 22) }, h('b', d.vp), h('em', d.vp === 1 ? 'point' : 'points')));
    if (D.RUBY[d.sp]) tile.appendChild(h('span.dp.dpr', { html: ico('ruby', 22) }, h('b', 1), h('em', 'ruby')));
  }
  row.appendChild(tile);
  const out = h('div.dout');
  if (lose) out.appendChild(h('span.dboom', { html: ico('boom', 30), title: 'Exploded' }));
  else if (d.boom) out.appendChild(h('span.dboom.safe', { html: ico('check', 26), title: 'Boom, but safe' }));
  if (d.die.length) out.appendChild(h('span.ddie' + (anim ? '.pend' : ''), { 'aria-label': 'Bonus die' }, d.die.map(f => h('i', { html: KIT.ICON.die(36, anim ? null : f) })), h('small', 'Bonus')));
  if (d.bought.length && !anim) out.appendChild(h('span.dbag', { html: ico('bag', 20) }, d.bought.slice(0, 2).map(k => chipN(k, 24))));
  row.appendChild(out);
  return row;
}
// ---------- the sequence ----------
function stgAbort() { STG.run = false; STG.hold = 0; STG.tm.forEach(clearTimeout); STG.iv.forEach(clearInterval); STG.tm = []; STG.iv = []; $$('.dfly').forEach(e => e.remove()); }
function stgFinish() {
  if (!STG.run) return; stgAbort(); STG.dirty = false;
  const v = viewSeat(), q = v >= 0 && G.players[v].q, r = STG.round;
  if (q && (q.h === 'shop' || q.h === 'ruby') && G.rep && G.rep.round === r) { STG.hold = r; STG.tm.push(setTimeout(stgRelease, 3600)); }
  renderReport();
  const box = STG.hold === r && document.querySelector('#rs .rsbox'); if (box) box.addEventListener('pointerdown', e => { if (e.isTrusted) setTimeout(stgRelease, 0); });
}
function stgRelease() { if (!STG.hold) return; STG.hold = 0; if (UI.rsOpen && UI.rsMode === 'report') renderReport(); }
function stgFlyTo(fromEl, toEl, html, cls, ms, delay, after) {
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(); const e = h('div.dfly' + (cls ? '.' + cls : ''), { html, 'aria-hidden': 'true' }); document.body.appendChild(e);
  const w = e.offsetWidth, hh = e.offsetHeight, x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - hh / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - hh / 2;
  e.style.left = x0 + 'px'; e.style.top = y0 + 'px'; e.style.opacity = '0';
  try { const an = e.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { transform: 'translate(' + (x1 - x0) * .3 + 'px,' + ((y1 - y0) * .3 - 36) + 'px) scale(1.25)', opacity: 1, offset: .35 }, { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) scale(.8)', opacity: 1 }], { duration: ms, delay: delay || 0, easing: 'ease-in-out', fill: 'both' }); an.onfinish = () => { e.remove(); if (after) after(); }; }
  catch (x) { e.remove(); if (after) after(); }
}
function stgCount(el, from, to, ms) {
  if (from === to) { el.textContent = to; return; } const t0 = Date.now(), n = Math.abs(to - from), iv = setInterval(() => { const u = Math.min(1, (Date.now() - t0) / ms); el.textContent = Math.round(from + (to - from) * u); if (u >= 1) { clearInterval(iv); } }, Math.max(30, Math.round(ms / n)));
  STG.iv.push(iv);
}
function stgPlay(box, ds, R) {
  STG.run = true; STG.round = R.round; STG.tm = []; STG.iv = []; STG.dirty = false;
  const rows = [...box.querySelectorAll('.ds')], n = rows.length, step = Math.max(440, Math.min(2000, AIDELAY * 2)), rest = Math.max(500, step);   // one maker at a time, long enough to read the row (1.3 s at Normal computer speed)
  const at = (ms, fn) => STG.tm.push(setTimeout(() => { if (STG.run && STG.round === R.round) { try { fn(); } catch (e) { console.error(e); } } }, ms));
  const FACES = ['vp1', 'vp2', 'ruby', 'drop', 'orange', 'vp1'];
  let t = 200, last = 0;
  rows.forEach((row, i) => {
    const d = ds[i]; const T0 = t; const tile = row.querySelector('.dtile'), tn = row.querySelector('.tn'), chip = row.querySelector('.dtot'), drb = row.querySelector('.drb');
    at(T0, () => { row.classList.remove('pre'); row.classList.add('lit', 'in'); snd('plop'); });
    let tt = T0 + Math.min(600, step * .5);
    if (d.die.length) {
      const dd = row.querySelector('.ddie');
      at(tt, () => { dd.classList.add('roll'); snd('click'); let k = 0; const iv = setInterval(() => { [...dd.querySelectorAll('i')].forEach((c, j) => { c.innerHTML = KIT.ICON.die(36, FACES[(k + j * 2) % FACES.length]); }); k++; }, 75); STG.iv.push(iv); setTimeout(() => clearInterval(iv), 760); });
      at(tt + 800, () => { dd.classList.remove('roll', 'pend'); [...dd.querySelectorAll('i')].forEach((c, j) => { c.innerHTML = KIT.ICON.die(36, d.die[j]); }); snd('coin'); });
      tt += rest;   // the die rests before its prize flies
    }
    at(tt, () => {
      if (d.gain !== 0 && tile) stgFlyTo(tile, chip, ico('vp', 22) + '<b>' + (d.gain > 0 ? '+' : '') + d.gain + '</b>', 'dfv', 600, 0, () => { chip.classList.add('pop'); snd('coin'); stgCount(tn, d.start, d.after, 320); });
      else tn.textContent = d.after;
      if (d.rg > 0 && tile) for (let k = 0; k < Math.min(3, d.rg); k++) stgFlyTo(tile, drb, ico('ruby', 20), 'dfr', 600, 120 + k * 90, k === 0 ? () => { drb.classList.add('pop'); drb.querySelector('b').textContent = d.p.rubies; snd('ruby'); } : null);
      if (d.boom && !d.prot) row.classList.add('shake');
    });
    last = tt + 700; t += (d.die.length ? step + rest : step);
  });
  at(Math.max(last, t) + 600, () => { stgFinish(); });
}
// ---------- W471: the points race under the day's pots: every maker's total as a bar, today's gain lit, who leads in one line
function stgRace(ds, v, play, R) {
  const top = Math.max(1, ...ds.map(d => d.after));
  const box = h('div.drace', { 'aria-label': 'Points after day ' + R.round });
  // the headline always speaks about the numbers on screen: counted-up totals while the day plays, the new totals once they are in
  const lead = key => { const ord = ds.slice().sort((a, b) => b[key] - a[key]), a = ord[0], b = ord[1]; return { a, tie: !!b && a[key] === b[key], line: !b ? '' : a[key] === b[key] ? 'Level at ' + a[key] + ' points.' : (a.p.seat === v ? 'You lead' : a.p.name + ' leads') + ' by ' + (a[key] - b[key]) + '.' }; };
  const fresh = !play && STG.raced !== R.round, first = lead(play || fresh ? 'start' : 'after');
  const por = h('img.drpor', { alt: '', width: 112, height: 112, draggable: 'false' }); por.onerror = () => por.remove();
  const hl = h('span', play || fresh ? 'Counting…' : first.line);
  const show = L => { const c = D.CHARS[chefOf(L.a.p.seat) % D.CHARS.length]; por.src = campFace(campCast(L.a.p.seat) || c.id); por.style.setProperty('--rc', c.css); por.style.display = L.tie ? 'none' : ''; hl.textContent = L.line; hl.hidden = !L.line; };
  if (play) por.style.display = 'none'; else show(first);
  box.appendChild(h('div.drhero', por, h('div.drhl', h('b', 'Points after day ' + R.round), hl)));
  if (fresh) setTimeout(() => show(lead('after')), 800);
  ds.forEach(d => {
    const me = d.p.seat === v, w0 = Math.max(8, Math.round(100 * d.start / top)), w1 = Math.max(8, Math.round(100 * d.after / top));   // W760: a 0 total still shows a stub, never an empty bar
    const bar = h('span.drbar', h('i.drold', { style: 'width:' + w0 + '%' }), h('i.drnew', { style: '--w0:' + w0 + '%;--w1:' + (play ? w0 : w1) + '%' }));
    const num = h('b.drn', play ? d.start : d.after);
    box.appendChild(h('div.drrow' + (me ? '.me' : ''), h('span.drav', { html: avHTML(d.p.seat, 32) }), h('span.drnm', me ? 'You' : d.p.name), bar, num, h('span.drg' + (d.gain > 0 ? '.up' : ''), d.gain > 0 && !play ? '+' + d.gain : '')));
  });
  if (!play && STG.raced !== R.round) { STG.raced = R.round; setTimeout(() => box.querySelectorAll('.drrow').forEach((r, i) => { const d = ds[i], n = r.querySelector('.drn'); if (n && d.gain) { n.textContent = d.start; stgCount(n, d.start, d.after, 700); } }), 60); box.classList.add('grow'); }
  return box;
}
// ---------- the day end screen ----------
function stgSeats(v) {   // thin chips of every maker (the same chips the points flew into)
  return h('div.dseats', G.players.map(p => h('span.dsc' + (p.seat === v ? '.me' : ''), { html: avHTML(p.seat, 26), title: p.name }, h('span', { html: ico('vp', 15) }), h('b', p.vp))));
}
function stageDecision(me, myq, R, hotPriv) {   // -> { body, kind }
  const legal = mvList(me.seat); UI.legal[me.seat] = legal;
  if (myq.h === 'de' && !hotPriv) return { body: null, kind: 'tally' };      // the two choices sit on your own scoring tile
  if (myq.h === 'shop') { const m = marketEl(me, myq); return { body: m, kind: 'market' }; }
  if (myq.h === 'ruby') { const el = rubyBoard(me); UI.rsFoot = [h('div.shopfoot', h('button.btn.go.confirm', { 'data-a': 'rubygo', type: 'button' }, nextLabel()))]; return { body: el, kind: 'ruby' }; }
  return { body: decisionBox(me, myq), kind: 'sheet' };
}
function stgScreen(R, v, me, myq, hotShared, hotPriv, play) {
  const ds = hotPriv ? [] : G.players.map(p => stgData(p, R)).filter(Boolean);
  const hold = STG.hold === R.round;
  const dec = !!myq && !hotShared && !play && !hold;      // while the sequence plays, and while its totals are read, the choices wait
  UI.rsFoot = null;
  const sd = dec ? stageDecision(me, myq, R, hotPriv) : null, kind = sd ? sd.kind : 'tally';
  const box = h('div.rsbox.fix.stg.stg-' + kind, { role: 'dialog', 'aria-label': 'Day ' + R.round });
  const head = h('div.sthead', h('h2', { html: ico('coin', 24) }, hotPriv ? 'Day ' + R.round + ': ' + me.name : 'Day ' + R.round), kind === 'tally' || kind === 'sheet' ? null : stgSeats(v));
  box.appendChild(head); box.appendChild(h('div#rstip.tipb', { hidden: true }));
  const body = h('div.rsbody'); box.appendChild(body);
  if (kind === 'market' || kind === 'ruby') body.appendChild(sd.body);
  else {
    if (!hotPriv) { const tab = h('div.dtable'); if (dec && myq.h === 'de') tab.appendChild(h('div.dord', 'Take the points, or go shopping.')); (kind === 'sheet' && isPh() ? ds.filter(d => d.p.seat === v) : ds).forEach(d => tab.appendChild(stgRow(d, v, play))); body.appendChild(tab); }
    if (!hotPriv && kind === 'tally' && ds.length) body.appendChild(stgRace(ds, v, play, R));
    if (kind === 'sheet') { const sh = h('div.dsheet'); sh.appendChild(sd.body); body.appendChild(sh); }
    if (hotShared) body.appendChild(h('div.dwait', 'Next: private choices'));
  }
  const foot = h('div.rsfoot');
  const done = G.phase !== 'eval' && !myq && !hotShared;
  const next = G.phase === 'over' ? 'See the final scores' : 'Go on to day ' + G.round;
  if (play || hold) { foot.hidden = true; }
  else if (UI.rsFoot) { UI.rsFoot.forEach(e => foot.appendChild(e)); foot.hidden = !UI.rsFoot.length; }
  else if (hotShared) foot.appendChild(h('div.cbtns', h('button.btn.go', { 'data-a': 'hotgo', type: 'button' }, 'Next: private choices')));
  else {
    const btns = h('div.cbtns', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' });
    const adv = done && UI.advFor === R.round && !hotSeat() && !(typeof NET !== 'undefined' && NET.on);
    const w = G.players.filter(p => p.q && p.seat !== v).map(p => p.name);
    if (myq && !done) { foot.hidden = true; } else btns.appendChild(h('button.btn.go' + (done && !adv ? '' : '.off'), { 'data-a': 'rscont', type: 'button', disabled: done && !adv ? null : true }, adv ? next + '…' : done ? next : (myq ? 'Choose above first' : (w.length ? 'Waiting for ' + w[0] + '…' : 'Counting up…'))));
    foot.appendChild(btns);
  }
  box.appendChild(foot);
  return { box, ds, kind };
}
// ---------- the market stall ----------
// what each stall's chip does, in plain words short enough for a 375px phone (tap a chip for the full text)
const STALL_DO = { none: 'No power, cheapest', black: 'Most moths: drop moves', g1: 'Last two chips: ruby', g2: 'Last two: free chip', g3: 'Whites at 7: go on', g4: 'Last two: buy a drop',
  b1: 'Peek, then pick one', b2: 'Shields next chips', b3: 'On a ruby: +1 ruby', b4: 'On a ruby: points', r1: '+1 after an orange', r2: 'Set aside, add later', r3: 'After a white: jumps', r4: 'White 1s move 2',
  y1: 'Removes a white', y2: 'Next chip moves ×2', y3: 'Whites may reach 8+', y4: 'Moves extra spaces', p1: 'Day-end bonus', p2: 'Trade in for prizes', p3: 'Far along: points', p4: 'Upgrades a chip',
  g5: 'Starts tomorrow\'s pot', g6: 'Last two: roll the die', b5: 'With oranges: points', b6: 'After white 1s: rubies', r5: 'As far as your best red', r6: 'One more chip, laid aside', y5: 'Adds the next chip\'s number', y6: 'Pay a ruby: 3 further', p5: 'A second shopping', p6: 'Scores the next chip', k5: 'Goes left, drop moves', k6: 'Furthest moth: drop moves', t1: 'Moves with your rat', t2: 'Copies the chip before', t3: '1 more essence', t4: 'Moves by your colours', t5: 'A chip may go back', t6: 'Moves by your whites' };
const STALL_DO3 = { none: 'Cheapest', black: 'Moths: drop', g1: 'Late: ruby', g2: 'Late: chip', g3: 'Go on at 7', g4: 'Late: drop', b1: 'Peek, then pick', b2: 'Shields chips', b3: 'On ruby: +1', b4: 'On ruby: points', r1: '+1 after orange', r2: 'Set aside', r3: 'Jumps after white', r4: 'White 1s go 2', y1: 'Removes a white', y2: 'Next chip x2', y3: 'More whites ok', y4: 'Moves extra', p1: 'Day-end bonus', p2: 'Trade for prizes', p3: 'Far: points', p4: 'Upgrades a chip' };   // R28: the 3-column stalls say it in fewer words, never cut by an ellipsis
function marketEl(p, q) {
  const wrap = h('div.mkt'); const coins = q.d.coins, sel = UI.shopSel = (UI.shopSel || []).filter(k => G.supply[k] > 0);
  const cost = sel.reduce((a, k) => a + CF.price(G, k[0], +k.slice(1)), 0);
  wrap.appendChild(h('div.awn', h('span.pur', { html: ico('coin', 30) }, h('b', coins - cost))));
  const stalls = h('div.stalls' + (matchMedia('(orientation:landscape)').matches ? '' : '.tight'));   // R37: portrait is always the tight layout: it never flips under a tap
  for (const c of CF.shopColors(G)) {
    const out = CF.bookOut(G, c), st = h('div.stall.c' + c + (out ? '' : '.locked'), { 'data-lp': 'chip:' + c + D.COLORS[c].vals[0] });
    const bk = CF.bookOf(G, c);
    st.appendChild(h('div.sth', h('b', D.COLORS[c].name), out ? null : h('span.slock', 'day ' + D.BOOK_ROUND[c])));
    st.appendChild(h('div.sdo', h('span.sl', bk ? (STALL_DO[bk.eff] || bk.title) : ''), h('span.ss', bk ? (STALL_DO3[bk.eff] || STALL_DO[bk.eff] || bk.title) : '')));   // what the chip does, in a few words (long-press or tap it for the full text)
    const row = h('div.toks');
    CF.valsOf(G, c).forEach(val => {
      const key = c + val, price = CF.price(G, c, val), left = G.supply[key];
      const on = sel.indexOf(key) >= 0; const others = sel.filter(k => k[0] !== c).reduce((a, k) => a + CF.price(G, k[0], +k.slice(1)), 0);
      const dis = !out || left < 1 || price + others > coins;
      row.appendChild(h('div.tokw', { 'data-lp': 'chip:' + key }, h('button.tok' + (on ? '.on' : '') + (dis && !on ? '.no' : '.tglow') + (UI.shopPick === key ? '.pick' : ''), { 'data-a': 'shopinfo', 'data-k': key, type: 'button', 'aria-pressed': on ? 'true' : 'false', 'aria-label': keyName(key) + ' for ' + price + ' coins' + (left < 1 ? ', sold out' : '') },
        chipN(key, 44), h('span.pc', h('span', { html: ico('coin', 13) }), left < 1 ? '—' : price))));
    });
    st.appendChild(row); stalls.appendChild(st);
  }
  if (!q.d.extra && !(X2ON() && CF.may(G, p, 'g', 4)) && p.rubies >= D.rubySpend && G.round < LASTD()) { rubyPick(p); stalls.insertBefore(rubyBar(p), innerWidth < 1024 && innerHeight > innerWidth ? stalls.children[3] : null); UI.rubyShown = true; } else UI.rubyShown = false;
  const more = h('button.smore', { type: 'button', hidden: true, 'aria-label': 'Scroll down to more stalls' });
  more.addEventListener('click', ev => { ev.stopPropagation(); stalls.scrollBy({ top: stalls.clientHeight * .8, behavior: 'smooth' }); });
  wrap.appendChild(h('div.stw', stalls, more)); stalls.addEventListener('scroll', () => smoreUpd(stalls, more), { passive: true });
  requestAnimationFrame(() => { smoreUpd(stalls, more); stFit(stalls); smoreUpd(stalls, more); });
  // a tap on a chip the scroll edge cuts still buys it, and the stall slides fully into view
  stalls.addEventListener('click', ev => { const b = ev.target.closest('.tok,.rbt'), sx = ev.target.closest('.stall,.rbar'); if ((b && b.classList.contains('tcut')) || (!b && sx && sx.querySelector('.tout'))) { const s = sx; if (s) setTimeout(() => { const ns = s.isConnected ? s : null; if (ns) ns.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 0); } });
  let info, buyB; { const k = UI.shopPick, bk = k ? CF.bookOf(G, k[0]) : null;
    const ri = UI.shopInfo && UI.rubyShown ? RUBY_INFO[UI.shopInfo] : null;
    let ord = q.d.one ? 'Tap one chip to buy it.' : 'Tap a chip. Buy up to 2.', line = q.d.one ? 'One chip for these coins, apart from your shopping.' : q.d.extra ? 'A second stall, apart from your shopping.' : 'Two different colours. A tap shows what a chip does.', buy = null;
    if (ri) { ord = 'Tap a chip, or start the day.'; line = h('span', h('b', ri.split(':')[0] + ':'), ri.slice(ri.indexOf(':') + 1)); }
    else if (bk) {
      const price = CF.price(G, k[0], +k.slice(1)), on = sel.indexOf(k) >= 0, rest = sel.filter(x => x[0] !== k[0]).reduce((a, x) => a + CF.price(G, x[0], +x.slice(1)), 0);
      const why = on ? '' : !CF.bookOut(G, k[0]) ? 'On sale from day ' + D.BOOK_ROUND[k[0]] + '.' : G.supply[k] < 1 ? 'Sold out.' : price + rest > coins ? 'Costs ' + price + ', you have ' + (coins - rest) + '.' : '';
      line = h('span', h('b', keyName(k) + ': '), bk.text);
      ord = why ? why + (stalls.querySelector('.tok.tglow') ? ' Tap a lit chip.' : ' Start the day.') : !on ? 'Buy ' + keyName(k) + ', or tap another.' : sel.length < 2 && !q.d.one ? 'Tap one more chip, or start the day.' : 'Bag packed. Tap ' + nextLabel() + '.';
      buy = why ? null : h('button.btn.go.sbuy', { 'data-a': 'shopsel', 'data-k': k, type: 'button' }, on ? 'Put it back' : 'Buy for ' + price);
    }
    if (UI.noBuyWarn === G.round && !sel.length) { ord = 'Coins do not keep. Buy, or start anyway.'; line = 'You have ' + coins + ' coins and no chip.'; }
    info = h('div.sinfo', h('span.stx', h('b.sord', ord), h('span.sdesc', line))); buyB = buy; }
  const pts = q.d.one ? 0 : CF.rackBuys(G, p, coins - cost);   // rack, second side: leftover coins buy points
  const ptsB = pts ? h('button.btn.alt.svp', { 'data-a': 'shopvp', type: 'button', 'aria-pressed': UI.shopVp ? 'true' : 'false', 'aria-label': (UI.shopVp ? 'Do not buy ' : 'Buy ') + pts + ' points for ' + pts * D.RACK2[p.tube] + ' coins' }, (UI.shopVp ? '\u2713 ' : '+') + pts + (pts > 1 ? ' points' : ' point')) : null;
  const bagArt = KIT.ART.bag ? h('img.sbimg', { src: KIT.ART.bag, alt: '' }) : h('span.sbimg', { html: ico('bag', 56) });
  const bagz = h('div.shopbag', { 'aria-label': 'Your bag' }, bagArt, h('div.sbin', sel.length ? sel.map(k => h('button.sbc', { 'data-a': 'shopsel', 'data-k': k, type: 'button', 'aria-label': 'Take ' + keyName(k) + ' out again' }, chipN(k, 40))) : h('span.sbe', { html: ico('bag', 22) })));
  const foot = h('div.shopfoot', bagz, buyB, ptsB, h('button.btn.go.confirm', { 'data-a': 'shopbuy', type: 'button' }, nextLabel()));
  // the order, the bag and the buttons lie across the middle of the stalls: every chip is near them. Low screens keep them under the stalls
  if (matchMedia('(min-width:1024px) and (min-height:900px),(orientation:portrait) and (min-height:700px)').matches) {
    const n = stalls.children.length, cols = innerWidth >= 1024 ? 3 : 2; stalls.insertBefore(h('div.smid', info, foot), stalls.children[cols * Math.floor(Math.ceil(n / cols) / 2)]); UI.rsFoot = [];
  } else { wrap.appendChild(info); UI.rsFoot = [foot]; }
  try { sugMark(wrap, p, q, []); } catch (e) { }
  return wrap;
}
// R22: when the stalls do not all fit, show whole rows only (the box ends at the bottom of the last row that fits), so no stall
// is half shown at first; the pill below says how many more there are
function stFit(st) {
  if (!st.isConnected) return; st.style.maxHeight = ''; st.classList.remove('c3', 'tight');
  const btn = st.parentElement && st.parentElement.querySelector('.smore'); if (btn) btn.hidden = true;   // the pill takes room: measure without it first
  const fits = () => st.scrollHeight <= st.clientHeight + 2;
  const portrait = !matchMedia('(orientation:landscape)').matches;
  // R37: two columns only (a chip stays >= 44 px wide); portrait is always the tighter rows (so the layout never flips under a tap); the scroll pill only shows if they still do not fit
  if (portrait) st.classList.add('tight');
  if (fits()) return;
  if (btn) btn.hidden = false;
  const top = st.getBoundingClientRect().top, H = st.clientHeight; let best = 0;
  [...st.children].forEach(c => { const b = c.getBoundingClientRect().bottom - top; if (b <= H + 1 && b > best) best = b; });
  if (best > 60) st.style.maxHeight = Math.ceil(best + 2) + 'px';
}
// a rotation or resize refits the open shop (the fitted height was measured for the old size)
addEventListener('resize', () => { const st = document.querySelector('.mkt .stw > .stalls'), mb = st && st.parentElement.querySelector('.smore'); if (!st || !mb) return; const fit = () => { smoreUpd(st, mb); stFit(st); smoreUpd(st, mb); }; fit(); requestAnimationFrame(fit); });   // R37: refit at once (the help finger reads the layout right after a rotation), and once more next frame
// R8: at 375 the stalls scroll; say how many are below and fade the bottom edge
function smoreUpd(st, btn) {
  if (!st.isConnected) return; const b = st.getBoundingClientRect().bottom, n = [...st.children].filter(c => !c.classList.contains('smid') && c.getBoundingClientRect().bottom > b + 6).length;
  st.classList.toggle('more', n > 0); btn.hidden = !n; if (n) btn.textContent = n + ' more stall' + (n > 1 ? 's' : '') + ' \u25BC';
  // R17/R22: a chip cut by the scroll edge (tcut) stays visible and buys on a tap, then its stall slides into view; one whose centre is past the edge
  // (tout) cannot take a tap at its centre, so it is hidden and inert until it scrolls in (a tap on its stall scrolls it in)
  const t = st.getBoundingClientRect().top; st.querySelectorAll('.tok,.rbt').forEach(e => { const r = e.getBoundingClientRect(); const cy = (r.top + r.bottom) / 2; e.classList.toggle('tcut', r.height > 0 && (r.bottom > b + 1 || r.top < t - 1)); const out = r.height > 0 && (cy > b - 4 || cy < t + 4); e.classList.toggle('tout', out); if (out && !e.disabled) { e.disabled = true; e.dataset.cut = '1'; } else if (!out && e.dataset.cut) { e.disabled = false; delete e.dataset.cut; } });
}
// ---------- rubies: tap the droplet's next space, tap the flask ----------
function rubyState(p) {
  const sel = rubyPick(p), mx = Math.floor(p.rubies / CF.rubyCost(p)), opts = rubyOpts(p), has = o => opts.some(x => rubyKey(x) === rubyKey(o));
  const keyFor = (drop, flask) => { let o = { drop, flask: !!flask }; if (!has(o)) o = { drop, flask: false }; return has(o) ? rubyKey(o) : null; };
  const nextDrop = () => { for (const d of [sel.drop + 1, 0]) { const o = { drop: d, flask: sel.flask }; if (has(o) && rubyKey(o) !== rubyKey(sel)) return rubyKey(o); } return null; };
  const flaskKey = () => { if (p.flask) return null; let o = { drop: sel.drop, flask: !sel.flask }; if (has(o)) return rubyKey(o); o = { drop: sel.drop - 1, flask: !sel.flask }; return o.drop >= 0 && has(o) ? rubyKey(o) : null; };
  return { sel, mx, keyFor, nextDrop, flaskKey, cost: (sel.drop + (sel.flask ? 1 : 0)) * CF.rubyCost(p) };
}
function rubyGems(p, cost, compact) {
  if (compact) return h('span.rgems.cmp', { 'aria-label': p.rubies + ' rubies' }, h('i', { html: ico('ruby', 22) }), h('b', '×' + p.rubies), cost ? h('b.rcs', '−' + cost) : null);
  const n = p.rubies, out = h('span.rgems', { 'aria-label': n + ' rubies' }); const show = Math.min(n, 10);
  for (let i = 0; i < show; i++) out.appendChild(h('i' + (i >= n - cost ? '.spent' : ''), { html: ico('ruby', 20) }));
  if (n > show) out.appendChild(h('b', '+' + (n - show)));
  return out;
}
function rubyBar(p) {   // the ruby stall of the market: plain words on each button, a tap explains it in the line below
  const S = rubyState(p), n = D.rubySpend, el = h('div.rbar.rubyp', h('div.rbh', h('b', 'Rubies'), rubyGems(p, S.cost, true)));
  const dk = S.nextDrop(), fk = S.flaskKey(), undoDrop = dk && S.sel.drop && +dk[0] === 0;
  const dropTxt = undoDrop ? 'Drop moved +' + S.sel.drop : 'Move your drop +' + (S.sel.drop + 1), flaskTxt = p.flask ? 'Flask is full' : S.sel.flask ? 'Flask refilled' : 'Refill flask';
  el.appendChild(h('button.rbt.rdrop.rwd' + (S.sel.drop ? '.on' : '') + (dk ? '.tglow' : ''), { 'data-a': 'rubysel', 'data-k': dk || '', 'data-ri': 'drop', type: 'button', disabled: dk ? null : true, 'aria-label': dropTxt + ': ' + n + ' rubies' }, h('span', { html: ico('drop', 24) }), h('span.rwt', h('b', dropTxt), h('em', undoDrop ? 'tap to undo' : n + ' rubies'))));
  el.appendChild(h('button.rbt.rflask.rwd' + (S.sel.flask ? '.on' : '') + (fk ? '.tglow' : ''), { 'data-a': 'rubysel', 'data-k': fk || '', 'data-ri': 'flask', type: 'button', disabled: fk ? null : true, 'aria-label': p.flask ? 'Flask is full' : flaskTxt + ': ' + n + ' rubies' }, h('span', { html: ico('flask', 24, p.flask || S.sel.flask) }), h('span.rwt', h('b', flaskTxt), p.flask ? null : h('em', S.sel.flask ? 'tap to undo' : n + ' rubies'))));
  const best = el.querySelector('[data-k="' + UI.rubyBest + '"]'); if (best) best.classList.add('sug');
  return el;
}
const RUBY_INFO = { drop: 'Move your drop: 2 rubies push your droplet 1 space further. Every brew from now on starts there, so each chip lands further out.',
  flask: 'Refill flask: 2 rubies refill your flask. In the next brew you can put back one white chip you just drew.' };
function rubyBoard(p) {   // the ruby-only screen: a zoomed cauldron, the droplet, its next spaces, the flask
  const S = rubyState(p), pts = KIT.GEO.pts, R = KIT.GEO.R, i0 = p.droplet, i1 = Math.min(D.TRACK_LEN - 1, p.droplet + S.mx);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = i0; i <= i1; i++) { x0 = Math.min(x0, pts[i].x); x1 = Math.max(x1, pts[i].x); y0 = Math.min(y0, pts[i].y); y1 = Math.max(y1, pts[i].y); }
  const sz = Math.max(6, Math.max(x1 - x0, y1 - y0) + 3), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, vx = cx - sz / 2, vy = cy - sz / 2;
  const svg = KIT.potSVG({ pot: [], droplet: p.droplet + S.sel.drop, rat: 0, space: null, boom: false, mini: false, uid: 'rb', label: 'Your cauldron', size: 400 }).replace(/viewBox="[^"]*" width="\d+" height="\d+"/, 'viewBox="' + vx.toFixed(2) + ' ' + vy.toFixed(2) + ' ' + sz.toFixed(2) + ' ' + sz.toFixed(2) + '"');
  const wrap = h('div.rboard'); wrap.appendChild(h('div.rtop', rubyGems(p, S.cost), h('b.rcost', { html: S.cost ? ico('ruby', 20) : '' }, S.cost ? '−' + S.cost : '')));
  const pot = h('div.rpot', { html: svg });
  for (let k = 0; k <= S.mx; k++) {
    const q = pts[p.droplet + k]; if (!q) break; const key = S.keyFor(k, S.sel.flask); if (!key) continue; const here = k === S.sel.drop;
    pot.appendChild(h('button.rtg.tglow' + (here ? '.here' : '') + (key === UI.rubyBest ? '.sug' : ''), { 'data-a': 'rubysel', 'data-k': key, type: 'button', 'aria-pressed': here ? 'true' : 'false', 'aria-label': k ? 'Start ' + k + ' further on' : 'Keep the droplet here', style: 'left:' + ((q.x - vx) / sz * 100).toFixed(2) + '%;top:' + ((q.y - vy) / sz * 100).toFixed(2) + '%;width:' + (1.15 / sz * 100).toFixed(2) + '%;height:' + (1.15 / sz * 100).toFixed(2) + '%' },
      here ? null : h('span.rgh', { html: ico('drop', 26) }), k ? h('i', { html: ico('ruby', 12) }, k * CF.rubyCost(p)) : null));
  }
  wrap.appendChild(pot); wrap.appendChild(h('div.rhelp', 'A drop moves your start further, every day from now. Tap one, the flask, or start.'));   // under the pot: near the drops, the flask and the button
  const fk = S.flaskKey();
  wrap.appendChild(h('div.rside', h('button.rbt.rflask.big' + (S.sel.flask ? '.on' : '') + (fk ? '.tglow' : '') + (fk && fk === UI.rubyBest ? '.sug' : ''), { 'data-a': 'rubysel', 'data-k': fk || '', type: 'button', disabled: fk ? null : true, 'aria-label': p.flask ? 'Flask is full' : 'Refill the flask for ' + plural(CF.rubyCost(p), 'ruby', 'rubies') }, h('span', { html: ico('flask', 54, p.flask || S.sel.flask) }), p.flask ? null : h('i', '−' + D.rubySpend), h('em.rlb', p.flask ? 'Flask full' : S.sel.flask ? 'Refilled' : 'Refill flask')),
    h('span.rdp', { html: ico('drop', 22) }, h('b', p.droplet + S.sel.drop), h('em.rlb', 'Start space'))));
  return wrap;
}
