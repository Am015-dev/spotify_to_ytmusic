// ===================== part 14: the first game in four stages: ONE real game of 4 days against the easy maker, base box only =====================
// A stage runs from an evening's shop to the next day's count (stage 1 starts with the first brew), so what I buy goes on into the next stage. The engine is not changed: only
// the length, the four fortune cards and the first chips of days 1 and 2 are arranged. It lives in its own save (cf_first); the saved normal game is never touched.
var FG = (function () {
  const KEY = 'cf_first', N = 4, LASTS = 3;   // LASTS = the last stage that ends with a card (the fourth ends with the final screen)
  const NAME = [0, 'Draw and stop', 'Buy chips', 'Rubies and flask', 'The last day'], CARDS = { days: { 2: 'alms', 3: 'spark', 4: 'glint' } };
  const DEAL = ['W2', 'G1', 'W1', 'O1', 'W2', 'W1', 'W1', 'W3', 'W1'];   // day 1: ends up on a ruby space with whites 6 of 7
  let f = null, hist = [];
  const on = () => !!f && !!G && UI.mode === 'first' && UI.started;
  const me = () => G.players[0], riv = () => G.players[1], pts = n => plural(n, 'point'), low = k => keyName(k).replace(/ \(.*\)/, '');
  const fresh = s => ({ stage: s, open: 0, told: {}, n: {}, dealt: f ? f.dealt : 0 });   // n = what I did in this stage
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  function saved() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 && s.G && s.G.players && s.f && s.f.stage >= 1 && s.f.stage <= N ? s : null; } catch (e) { return null; } }
  const done = () => { try { return localStorage.getItem(KEY + '_done') === '1'; } catch (e) { return false; } };
  const keep = () => { if (f && G) { if (G.phase === 'over') { put(KEY, null); put(KEY + '_done', '1'); } else put(KEY, JSON.stringify({ v: 1, G, f })); } return true; };

  // ---------- the table ----------
  function deal() {
    if (!f || !G || G.phase === 'over' || G.phase === 'eval' || f.dealt === G.round || me().pot.length) return; f.dealt = G.round;
    if (G.round === 1) tutOrder(me(), DEAL);
    else if (G.round === 2) { const b = bought(1); if (b.length) tutOrder(me(), b.length > 1 ? ['W1', b[0], 'W2', b[1]] : ['W1', b[0]]); }   // the new chips come early, so I see what I paid for
  }
  const bought = day => { const x = G.hist.find(e => e.round === day && e.seat === 0); return ((x && x.bought) || []).slice(0, 2); };
  // put a table on the screen: start, resume, undo and skip all come through here
  function show() {
    Object.keys(UI.tm).forEach(k => clearTimeout(UI.tm[k])); clearTimeout(UI.tm0); clearTimeout(BF.repT); clearTimeout(UI.advT); UI.advT = 0; UI.advFor = 0; UI.tm = {}; UI.seq++;
    closeRS(true); card0(); bfEndPull(); BF.fxUntil = 0; $$('.boomfx,.bfchip').forEach(e => e.remove());
    window.G = G; UI.camp = null; UI.mode = 'first'; UI.cfg = Object.assign({}, DEF, { np: 2, aunts: 0, still: 0, rack: 0, tubes: 0 }); UI.started = true; UI.holder = -1; UI.focus = 0; UI.autoF = 0; UI.fastAI = false; UI.evN = G.evN; UI.newsN = G.logN; UI.over = null; UI.overShown = false; UI.potSig = '';
    UI.tip = null; UI.tipq = []; UI.shopSel = []; UI.shopPick = ''; UI.shopInfo = null; UI.rubyFor = ''; UI.rubyAuto = null; UI.noBuyWarn = 0; UI.instrNote = null; RF.n = -1; try { GX.close(); } catch (e) { }
    const st = $('#start'); if (st) st.hidden = true; document.body.dataset.fg = f.stage;
    UI.repSeen = G.rep ? G.rep.round : 0; if (G.phase === 'eval' && me().q) { UI.rsOpen = true; UI.rsMode = 'report'; UI.stgPlay = false; STG.raced = G.rep.round; }
    afterApply(true); tick(); sndMusic();
  }
  function start() {
    f = null; hist = []; f = fresh(1);
    G = CF.newGame({ players: 2, seed: UI.seed != null ? UI.seed : (Date.now() ^ (Math.random() * 1e9)) | 0, names: [PN[DEF.me], PN[DEF.seats[0]]], ai: [null, 'easy'], chars: [DEF.me, DEF.seats[0]], setMode: 1, rule: CARDS, firstCard: 'spring', length: N }); UI.seed = null;
    show();
  }
  function resume() { const s = saved(); if (!s) return start(); G = s.G; f = s.f; hist = []; show(); }
  function full() { put(KEY, null); put(KEY + '_done', '1'); leave(); closeRS(true); newGame('vs', Object.assign({}, optObj(), { np: 2, seats: DEF.seats.slice(), sets: 1, aunts: 0, still: 0, rack: 0, tubes: 0 })); }
  function leave() { f = null; hist = []; delete document.body.dataset.fg; card0(); }

  // ---------- undo: every step of mine in this stage ----------
  function undo() { if (!hist.length || BF.pulling || UI.buying) return; const s = JSON.parse(hist.pop()); G = s.G; f = s.f; show(); }
  const undoBtn = () => h('button.btn.alt.sec.fgundo', { 'data-fg': 'undo', type: 'button', disabled: hist.length ? null : true }, '\u21a9 Undo');

  // ---------- stages ----------
  const reached = s => !!G.rep && G.rep.round >= s && (G.phase !== 'eval' || G.round > s || !!me().q && /^(shop|ruby)$/.test(me().q.h));   // the count of day s is through
  function tick() {   // the only place where cards open: it reads the table, so a resumed game says the same
    if (!on() || $('#goalcard') || G.phase === 'over' || UI.sim) return;
    if (!f.open) return openCard();
    if (f.stage <= LASTS && UI.rsOpen && UI.rsMode === 'report' && !STG.run && !STG.hold && reached(f.stage)) endCard();
  }
  function to(s) { f = fresh(s); hist = []; document.body.dataset.fg = s; }
  function skip() {   // "I know this": the rest of the stage is really played, both makers by the computer
    const s = f.stage; if (s > LASTS) return full();
    for (let i = 0; i < 3000 && !reached(s) && G.phase !== 'over'; i++) {
      deal(); const w = CF.pending(G)[0]; if (w == null) break; const m = CF.AI.choose(G, w, w ? 'easy' : 'normal') || CF.moves(G, w)[0];
      if (!CF.apply(G, w, stripM(m)).ok) CF.apply(G, w, stripM(CF.moves(G, w)[0]));
    }
    const line = did(s)[0]; to(s + 1); f.auto = 'Played for you: ' + line.charAt(0).toLowerCase() + line.slice(1); show();
  }

  // ---------- cards ----------
  const card0 = () => { const e = $('#goalcard'); if (e) e.remove(); };
  function card(cls, title, kids, btns) {   // the class dayc makes schedule() wait while it is read
    card0(); const e = h('div#goalcard.dayc.fgc' + cls, { role: 'dialog', 'aria-label': title }, h('div.gc', h('h3', title), kids, btns.map(b => h('button.gcok' + (b[2] ? '.alt' : ''), { type: 'button', id: b[0] }, b[1]))));
    btns.forEach((b, i) => e.querySelectorAll('.gcok')[i].addEventListener('click', () => { e.remove(); b[3](); })); document.body.appendChild(e); instrBar(); snd('page');
  }
  const chips = ks => ks.map(k => chipHTML(k, 40)).join(''), to_ = '<b>→</b>';
  const PIC = [0, () => chips(['W2', 'G1', 'O1']) + to_ + ico('coin', 38) + ico('vp', 38), () => ico('coin', 38) + to_ + chips(['G2', 'B1', 'R1']) + to_ + ico('bag', 42), () => ico('ruby', 34) + ico('ruby', 34) + to_ + ico('drop', 38) + ico('flask', 38, true), () => ico('coin', 38) + ico('ruby', 38) + to_ + ico('vp', 42)];
  const shopNow = () => !!me().q && me().q.h === 'shop';   // points after an explosion: no shop that night
  const NEWS = s => s === 1 ? ['Most points after the last day wins. This game has 4 days, a full one has 9.', 'Draw chips. Each one moves as many spaces as its number.', 'Stop, and the space after your last chip pays points and coins.', 'More than 7 in white chips explodes the pot: then you get points or coins, not both.'] :
    s === 2 ? ['Coins buy chips. They stay in your bag for all the days to come.', 'More good chips make the white ones rarer, so your pots go further every day.', shopNow() ? 'Coins you do not spend are lost.' : 'You took the points, so there is no shop tonight. Stop in time tomorrow, then you shop.'] :
    s === 3 ? ['2 rubies move your droplet: every pot from now on starts 1 space further.', 'The flask puts back the white chip you just drew. After that it is empty.', '2 rubies fill it again.'] :
    [shopNow() ? 'Tonight is the last shop. Tomorrow’s coins buy nothing.' : 'No shop tonight, and tomorrow’s coins buy nothing.', 'Instead, 5 coins give 1 point, and so do 2 rubies.', 'Tomorrow you and ' + riv().name + ' choose Draw or Stop at the same time.'];
  const GOAL = s => s === 1 ? 'reach a space with a point, then stop.' : s === 2 ? (shopNow() ? 'buy one or two chips, then draw them tomorrow.' : 'stop in time tomorrow, so you can shop.') : s === 3 ? (me().rubies >= D.rubySpend ? 'spend 2 rubies, then go further than yesterday.' : 'stop on a space with a ruby.') : 'have more points than ' + riv().name + ' when the day ends.';
  function openCard() {
    const s = f.stage, go = () => { f.open = 1; keep(); if (UI.rsOpen) renderReport(); render(); schedule(); };
    card('.open', 'Stage ' + s + ' of ' + N + ': ' + NAME[s], [f.auto ? h('p.fgauto', f.auto) : null, h('div.fgpic', { 'aria-hidden': 'true', html: PIC[s]() }), h('ul', NEWS(s).map(t => h('li', t))), h('p.fggoal', h('b', 'Your goal: '), GOAL(s))],
      [['fgGo', f.open ? 'Back to the game' : s === 1 ? 'Start' : 'Go on', 0, go], ['fgSkip', s > LASTS ? 'I know this: play the full game' : 'I know this: skip stage ' + s, 1, skip]]);
  }
  function endCard() {
    const s = f.stage; snd('round');
    const d = at(s), met = s === 1 ? d && !d.boom && d.vp > 0 : s === 2 ? bought(1).length : me().droplet || f.n.fill;
    card('.end', 'Stage ' + s + ' done' + (met ? ': goal reached' : ''), [h('ul', did(s).map(t => h('li', t))), h('p.fgbig', verdict()), h('p', 'Next: ', h('b', 'Stage ' + (s + 1) + ' of ' + N + ': ' + NAME[s + 1]))], [['fgNext', 'Go on', 0, () => { to(s + 1); keep(); render(); openCard(); }]]);
  }
  function verdict() { const a = me().vp, b = riv().vp, n = riv().name; return a === b ? 'Level at ' + pts(a) + '.' : a > b ? 'You lead ' + a + ' to ' + b + '.' : n + ' leads ' + b + ' to ' + a + '.' + (D.ratTails(a, b) ? ' Being behind gives you a head start tomorrow.' : ''); }
  const at = s => stgData(me(), { round: s }), DIET = { vp1: '1 point', vp2: '2 points', ruby: '1 ruby', drop: '1 step for your droplet', orange: 'a Marrow chip' };
  function did(s) {   // what happened, with my numbers
    const d = at(s), o = [], yes = s > 1 ? at(s - 1) : null, n = f && f.stage === s ? f.n : {}; if (!d) return ['the day is over.'];
    if (d.boom) o.push('Your pot exploded. You took the ' + (d.mode === 'vp' ? pts(d.vp) + ', so no shop.' : plural(d.coins, 'coin') + ', so no points.'));
    else o.push('You stopped on space ' + d.coins + ': ' + nameList([pts(d.vp), plural(d.coins, 'coin')].concat(D.RUBY[d.sp] ? '1 ruby' : [])) + '.');
    if (d.die.length) o.push('Best safe pot of the day: the bonus die gave you ' + d.die.map(x => DIET[x]).join(' and ') + '.');
    if (s === 2) { const b = bought(1), got = b.filter(k => d.pot.indexOf(k) >= 0); o.push(!b.length ? 'You bought no chip last night.' : 'You bought ' + nameList(b.map(low)) + (got.length ? ' and drew ' + (got.length > 1 ? 'both' : b.length > 1 ? 'one of them' : 'it') + ' today.' : '. Not drawn today, but still in your bag.')); }
    if (s === 3) o.push(me().droplet ? 'Your droplet is on space ' + me().droplet + ': every pot starts there.' : n.fill ? '2 rubies filled your flask again.' : 'You kept your rubies: 2 are worth 1 point at the end.', n.flask ? 'The flask put a white chip back.' : 'You did not use the flask.');
    if (yes) o.push('Yesterday you reached space ' + yes.coins + ', today ' + d.coins + '.');
    return o;
  }

  // ---------- the one line: a rule when it first matters, with the thing itself ringed ----------
  function due() {
    if (!on() || UI.rsOpen || G.phase !== 'brew') return null; const p = me(), s = f.stage; if (p.st !== 'draw' || p.lock || p.q || focusSeat() !== 0) return null;
    const n = p.pot.length, last = p.pot[n - 1], ws = CF.whiteSum(p), lim = CF.limitOf(G, p), sp = CF.spaceOf(p), r = CF.risk(G, 0), once = (k, t, el, lit) => f.told[k] ? null : { k, t, el, lit }, bag = '#acts .bagb', stop = '#acts .stopb', fl = mvOf(0, 'flask');
    const from = n > 1 ? p.pot[n - 2].pos : Math.max(p.droplet, p.rat), key = last ? last.c + last.v : '';
    if (G.round === N) return !n ? { t: 'Last day! Draw a chip. ' + riv().name + ' draws at the same time.', el: bag } : { t: 'Stop pays ' + pts(D.VP[sp]) + ', ' + Math.floor(D.COINS[sp] / D.endCoinsPerVp) + ' more for ' + plural(D.COINS[sp], 'coin') + (D.RUBY[sp] && G.fcard === 'glint' ? ', 2 for the ruby space.' : '.') };
    return (s === 1 && !n ? { t: 'Tap the bag to draw your first chip.', el: bag } : null)
      || (s === 1 && n === 1 ? { t: 'A ' + last.v + ' moves ' + plural(last.v, 'space') + '. The gold ring after it pays.', el: bag } : null)
      || (s === 2 && n && bought(1).indexOf(key) >= 0 ? once('new', 'Your new ' + low(key) + ' moved you ' + plural(last.pos - from, 'space') + '.', null) : null)
      || (s === 3 && !n && p.droplet ? once('drop', 'Your pot now starts on space ' + p.droplet + '. Draw.', bag) : null)
      || (f.n.flask && !p.flask ? once('empty', 'The flask is empty now. ' + (G.fcard === 'spring' ? 'Today’s card fills it tonight.' : '2 rubies fill it again.'), null) : null)
      || (s >= 3 && fl && ws >= lim - 2 && r.boom ? once('flask', 'Whites ' + ws + ' of ' + lim + '. The flask puts this one back.', '#acts .flb') : null)
      || (n >= 3 && last.c === 'W' ? once('white', 'White chips add up. Over 7: boom, and only points or coins.', null, '#acts .mcells') : null)
      || (n && D.VP[sp] ? once('space', 'The gold ring pays ' + pts(D.VP[sp]) + ' and ' + plural(D.COINS[sp], 'coin') + ' if you stop.', null, stop) : null)
      || (n && D.RUBY[sp] && ws >= lim - 1 ? once('stop', 'A ruby space, and nearly at 7. Stop here?', stop) : null)
      || (n ? { t: r.boom ? r.boom + ' of ' + plural(r.n, 'chip') + ' would explode the pot. Draw or stop?' : 'No chip can explode the pot yet. Draw.' } : null);
  }
  function point() {   // one ring, on the thing the line talks about; the cards and the day's count have none
    $$('.fgpoint,.fglit').forEach(e => e.classList.remove('fgpoint', 'fglit')); if (!on() || $('#goalcard')) return; let d = due(); f.now = d && d.k; if (UI.instrNote) d = null;
    if (!d && UI.rsOpen) d = shopLine() || dropLine(); if (!d) return; const e = d.el && $(d.el); if (e && !e.disabled) e.classList.add('fgpoint'); if (d.lit) $$(d.lit).forEach(x => x.classList.add('fglit'));
  }
  const dropLine = () => me().q && me().q.h === 'ruby' && f.stage >= 3 && f.stage < N && !me().droplet && !rubyPick(me()).drop ? { t: '2 rubies move your droplet 1 space, for good. Tap the lit space.', el: '#rs .rtg:not(.here)' } : null;   // no shop tonight: the rubies alone
  function shopLine() {   // the order line of the stalls, until I touch a chip or a ruby button
    const q = me().q; if (!on() || !q || q.h !== 'shop' || q.d.one || q.d.extra || UI.shopPick || UI.shopInfo || (UI.shopSel || []).length || UI.noBuyWarn === G.round) return null;
    if (f.stage === 3 && UI.rubyShown) return { t: '2 rubies move your droplet for good. Tap it.', sub: 'Or refill the flask. Then buy chips with your ' + q.d.coins + ' coins.', el: '#rs .rbt.rdrop' };
    if (f.stage === N) return { t: 'Last shop: ' + q.d.coins + ' coins, up to two colours.', sub: 'Rubies you keep: 2 are 1 point tomorrow.' };
    return { t: 'You have ' + q.d.coins + ' coins. Tap a chip.', sub: 'Up to two, in different colours. They go into your bag.', el: '#rs .tok.sug' };
  }

  // ---------- the end: every row of points explained ----------
  const ROWS = [['Your pots', 'the points of the space where a pot stopped', /^the scoring space$/], ['Bonus die', 'for the best safe pot of a day', /^bonus die$/], ['Last coins', '5 coins of the last day are 1 point', /coins = 1 point/], ['Last rubies', '2 rubies you kept are 1 point', /rubies at 2 to 1/], ['Cards and chips', 'gifts of fortune cards and chip powers', null]];
  function sources(p) {
    const re = new RegExp('^' + p.name + ' scores (\\d+) points? \\((.*)\\)\\.$'), out = [0, 0, 0, 0, 0];
    G.log.forEach(l => { const m = re.exec(l.t); if (m) { const i = ROWS.findIndex(r => r[2] && r[2].test(m[2])); if (i >= 0) out[i] += +m[1]; } }); out[4] = p.vp - out[0] - out[1] - out[2] - out[3]; return out;
  }
  function final() {
    const body = $('#rs .rsbody'), foot = $('#rs .rsfoot'); if (!body || !foot) return; const a = sources(me()), b = sources(riv()), win = body.querySelector('.win');
    body.innerHTML = ''; if (win) body.appendChild(win);
    body.appendChild(h('p.fgbig', G.winners.length > 1 ? 'A shared win at ' + pts(me().vp) + '.' : me().vp === riv().vp ? 'Level at ' + pts(me().vp) + ': the last pot that went further wins.' : Math.max(me().vp, riv().vp) + ' to ' + Math.min(me().vp, riv().vp) + ': most points after the last day wins.'));
    body.appendChild(h('table.fin-tab.fgtab', h('tr', h('th', 'Where the points came from'), h('th', 'You'), h('th', riv().name)), ROWS.map((r, i) => a[i] || b[i] || i < 4 ? h('tr', h('td', h('b', r[0]), h('small', r[1])), h('td', a[i]), h('td', b[i])) : null), h('tr.w', h('td', h('b', 'Total')), h('td', h('b', me().vp)), h('td', h('b', riv().vp)))));
    body.appendChild(h('div.fgfull', h('b', 'The full game'), h('p', '9 days instead of 4: eight shops to build your bag. Before day 6 everyone gets one more white chip.')));
    foot.innerHTML = ''; foot.appendChild(h('div.cbtns', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, h('button.btn.go', { 'data-fg': 'full', type: 'button' }, 'Play the full game'), h('button.btn.alt', { 'data-fg': 'start', type: 'button' }, 'First game again'), h('button.btn.alt', { 'data-a': 'menu', type: 'button' }, 'Menu')));
  }

  // ---------- title button ----------
  function titleBtn() { const s = saved(); return h('button.tbtn.fgt' + (done() && !s || hasSave() ? '' : '.go'), { 'data-fg': s ? 'resume' : 'start', type: 'button' }, h('b', 'First game: learn in ' + N + ' stages'), h('span', s ? 'go on at stage ' + s.f.stage + ': ' + NAME[s.f.stage] : 'one real game of 4 days, about 8 minutes')); }

  // ---------- where the page asks ----------
  const wrap = (fn, mine) => function () { return on() ? mine.call(this, fn, arguments) : fn.apply(this, arguments); };
  save = wrap(save, () => keep()); clearSave = wrap(clearSave, () => keep());
  tutFix = wrap(tutFix, () => deal());
  hlpAfter = wrap(hlpAfter, () => { hlpInit(); if (typeof GXH !== 'undefined') GXH.phase(null); });   // the stages speak, the first-time bubbles do not; the bulb still answers
  bfGhostTarget = wrap(bfGhostTarget, () => f.open && f.stage === 1 && !me().pot.length && !UI.rsOpen && !$('#goalcard') && !BF.pulling && me().st === 'draw' ? $('#acts .bagb:not(.off)') : null);
  commit = wrap(commit, (fn, a) => {
    const m = a[1]; if (a[0] !== 0) return fn.apply(null, a);
    const was = JSON.stringify({ G, f }), before = f; hist.push(was); if (f.now) f.told[f.now] = 1; if (m.t === 'flask') f.n.flask = 1; if (m.t === 'ruby' && m.flask) f.n.fill = 1;
    const ok = fn.apply(null, a); if (!ok && f === before) hist.pop(); return ok;
  });
  instrInfo = wrap(instrInfo, (fn, a) => { const i = fn.apply(null, a), d = i && !i.rival && due(); return d ? { who: 'YOUR TURN', text: d.t } : i; });
  brewDeck = wrap(brewDeck, (fn, a) => { const d = fn.apply(null, a); let x = d.querySelector('.bextra'); if (!x) d.appendChild(x = h('div.bextra')); x.appendChild(undoBtn()); return d; });
  watchDeck = wrap(watchDeck, (fn, a) => { const d = fn.apply(null, a); d.appendChild(h('div.bextra', undoBtn())); return d; });
  marketEl = wrap(marketEl, (fn, a) => { const w = fn.apply(null, a), l = shopLine(); if (l) { const o = w.querySelector('.sord'), s = w.querySelector('.sdesc'); if (o) o.textContent = l.t; if (s) s.textContent = l.sub; } return w; });
  rubyBoard = wrap(rubyBoard, (fn, a) => { const w = fn.apply(null, a), l = dropLine(), t = w.querySelector('.rhelp'); if (l && t) t.textContent = l.t; return w; });
  stgScreen = wrap(stgScreen, (fn, a) => { const r = fn.apply(null, a), o = r.box.querySelector('.dord'); if (o) { o.textContent = 'Your pot exploded: points or coins, never both.'; o.after(undoBtn()); } const d = G.phase === 'over' && r.box.querySelector('.drace'); if (d) d.appendChild(h('p.fgkept', 'Then the rubies you kept: every 2 are 1 more point.')); return r; });
  renderBar = wrap(renderBar, (fn, a) => {
    fn.apply(null, a); const b = $('#barstat'); if (!b) return; const p = me(); b.innerHTML = '';
    b.append(h('button.fgst', { 'data-fg': 'card', type: 'button', 'aria-label': 'Stage ' + f.stage + ' of ' + N + ': ' + NAME[f.stage] + '. Tap to read it again' }, 'Stage ' + f.stage + ' of ' + N + ': ' + NAME[f.stage]),
      h('span.fgd', { 'data-fg': 'what' }, 'Day ' + G.round + ' of ' + LASTD(), h('span', { html: ico('vp', 17) }), h('b', p.vp), h('span.fgr', h('span', { html: ico('ruby', 16) }), h('b', p.rubies))));
  });
  render = wrap(render, (fn, a) => { fn.apply(null, a); point(); tick(); });
  renderReport = wrap(renderReport, (fn, a) => { fn.apply(null, a); point(); tick(); });
  showFinal = wrap(showFinal, (fn, a) => { fn.apply(null, a); keep(); final(); });
  const ss = showStart; showStart = function () { if (on()) { keep(); leave(); UI.started = false; UI.mode = 'vs'; UI.seq++; } return ss.apply(this, arguments); };
  const ng = newGame; newGame = function () { if (f) leave(); return ng.apply(this, arguments); };
  const ls = loadSave; loadSave = function () { if (f) { keep(); leave(); UI.mode = 'vs'; } return ls.apply(this, arguments); };
  document.addEventListener('click', ev => {
    const t = ev.target.closest && ev.target.closest('[data-fg]');
    if (t && t !== document.body) switch (t.dataset.fg) {
      case 'start': return start();
      case 'resume': return resume();
      case 'full': return full();
      case 'undo': return undo();
      case 'card': if (on() && !BF.pulling && !STG.run && Date.now() >= BF.fxUntil && G.phase !== 'over') openCard(); return;
      case 'what': return say(f.stage < 3 ? 'Star: your points. Red: your rubies, stage 3 explains them.' : 'Star: your points. 2 rubies: a droplet step or a full flask.');
    }
    if (!on() || !ev.target.closest) return; const x = ev.target.closest('#me .st,.meter');
    if (x && !ev.target.closest('.flb')) return say(x.matches('.meter') ? 'White chips in your pot. More than 7 and it explodes.' : x.title + '.');
    if (ev.target.closest('.brow') && !ev.target.closest('button') && me().st === 'draw' && !me().pot.length) say('Draw one chip first. Then you may stop.');   // a disabled Stop lets the touch through (stages.css)
  });
  return { start, resume, full, titleBtn, saved, done, on, sources, get f() { return f; } };
})();
