// ===================== part 5: game flow (new game, turn driver, AI, one-card-at-a-time queue, save/load) =====================
const SAVEKEY = 'hb_save1';
function toast(t) { const e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(UI.tt); UI.tt = setTimeout(() => e.classList.remove('on'), 4000 + 100 * String(t).split(/\s+/).length); }   // readable: 4 s + 1 s per 10 words
function turnBanner(txt, rv) { if (!hintsActive()) return; { const say = document.getElementById('hbsay'); if (say && say.classList.contains('on')) return; }   // one message at a time
  const e = document.getElementById('hbturn') || (() => { const d = document.createElement('div'); d.id = 'hbturn'; d.setAttribute('role', 'status'); document.body.appendChild(d); return d; })();
  e.textContent = txt; e.classList.toggle('rv', !!rv); e.classList.add('on'); clearTimeout(UI.tbt); UI.tbt = setTimeout(() => e.classList.remove('on'), 1100); }
function setSeed(n) { UI.seed = n >>> 0; }
function setAiSeed(n) { UI.aiSeed = n; }
const DEF = { np: 2, level: 'normal', solo: 1 };
const runNext = (year, won) => won && year < 3 ? year + 1 : 1;
function newGame(mode, o) {
  mode = mode || 'vs'; o = Object.assign({}, UI.opt || DEF, o || {});
  const cfg = { mode, np: o.np || 2, level: o.level || 'normal', solo: o.solo || 1, names: o.names };
  if (mode === 'solo' && o.spider) { cfg.spider = o.spider; o.solo = cfg.solo = 1; }   // the spider in place of the bear
  if ((mode === 'vs' || mode === 'hot') && o.spider && !o.camp) { cfg.spider = o.spider; cfg.np = 2; }   // two players and the spider
  if (mode === 'solo' && o.solo === 'run') { cfg.run = o.run || 1; cfg.solo = cfg.run; }   // three years in a row, a harder rival each year; a lost year starts the run again
  if (mode === 'tutorial') { cfg.tutorial = true; cfg.coached = false; }   // Learn: the step-by-step coach (GXT), one exact target at a time
  else { try { localStorage.setItem('hb_played', '1'); } catch (e) { } }
  let players, solo = null;
  if (mode === 'solo') { players = [{ name: 'You', ai: null }]; solo = { difficulty: cfg.solo, harder: (cfg.solov = o.solov || '').split(',').filter(Boolean) }; }
  else if (mode === 'tutorial') { players = [{ name: 'You', ai: null }, { name: PNAMES[0], ai: 'easy' }]; }
  else if (mode === 'guided') { players = [{ name: 'You', ai: null }, { name: PNAMES[0], ai: 'normal' }]; }   // the first real game: the default (gentle builder) rival, never the random one
  else if (mode === 'hot') { players = []; for (let i = 0; i < cfg.np; i++) players.push({ name: (cfg.names && cfg.names[i]) || (i > 3 ? PNAMES[i] : 'Player ' + (i + 1)), ai: i > 3 ? cfg.level : null }); }
  else if (mode === 'net') { players = o.players; }
  else if (mode === 'ai') { players = []; for (let i = 0; i < cfg.np; i++) players.push({ name: PNAMES[i], ai: cfg.level }); if (cfg.np < 2) players.push({ name: PNAMES[1], ai: cfg.level }); }
  else { players = [{ name: 'You', ai: null }]; for (let i = 1; i < cfg.np; i++) players.push({ name: PNAMES[i - 1], ai: (o.levels && o.levels[i - 1]) || cfg.level }); }
  if (o.camp && mode === 'vs') { const cn = o.camp.names || []; players.forEach((p, i) => { if (i > 0 && cn[i - 1]) p.name = cn[i - 1]; }); }
  if (!o.camp && ['vs', 'solo', 'hot', 'ai'].includes(mode)) cfg.boxes = o.boxes || (/[?&]scn=/.test(location.search) ? {} : boxesOn());   // add-on boxes: never in the story, the lessons or the guided first game
  if (players.length > 4 && cfg.boxes) cfg.boxes = HB.crowdBoxes(cfg.boxes, players.length);   // 5 and 6 seats belong to the jubilee box
  if (cfg.spider) cfg.boxes = HB.SPIDER.with(cfg.spider, cfg.boxes);
  G = HB.newGame({ players, solo, seed: UI.seed != null ? UI.seed : undefined, boxes: cfg.boxes, spider: cfg.spider });
  if (o.camp) campTwist(o.camp);
  if (mode === 'tutorial') tutStage(G);
  if (mode === 'first') HB.FIRST.setup(G, PNAMES[1]);   // the first game in four stages (first.js, stages.js)
  UI.seed = null;
  rivalClear(); UI.snap = null; UI.pvBack = null; UI.pvTab = null; UI.skipRival = false; UI.mode = mode; UI.cfg = cfg; UI.cards = []; UI.after = []; UI.rec = null; UI.recKey = ''; UI.pop = null; UI.sel = null; UI.fingerSeen = false; UI.passArm = 0; UI.over = null; UI.overShown = false; UI.lastAi = ''; UI.started = true; UI.focus = 0;
  UI.holder = hotSeat() ? -1 : -1;
  UI.coach = { level: UI.coach && UI.coach.level || 'full', seen: {} };
  UI.coachOn = false;
  if (mode === 'guided' && typeof hlpInit === 'function') { hlpInit(); if (typeof GXH !== 'undefined') { GXH.reset(); GXH.setEnabled(true); } }   // the guided game: every first-time bubble on
  const st = $('#start'); if (st) st.hidden = true;
  closePop(); fxClear(); try { GX.close(); } catch (e) { }
  kitNewGame();
  render(); schedule();
  if (mode !== 'tutorial' && mode !== 'first' && mode !== 'ai' && mode !== 'net' && !/[?&]scn=/.test(location.search) && !UI.noGoal && !o.camp) goalCard();   // Play: a one-card Goal before turn 1
  return G;
}
function kitNewGame() { GX.undo.clear(); recapSeats(); UI.t0 = Date.now(); UI.resultDone = false; UI.earned = null; }
// seats from first to last: the real winner (goals, then goods left, break a tie) always leads
const overOrder = ov => G.players.map((p, i) => i).sort((a, b) => (b === ov.winner) - (a === ov.winner) || ov.scores[b].total - ov.scores[a].total || ov.scores[b].left - ov.scores[a].left);
// the result breakdown: one column per player, winner first, one row per way to score (zero rows left out)
function overTable(ov) {
  const ord = overOrder(ov);
  let of = s => ov.scores[s]; if (G.grim) { const g = ov.grim, i = ord.findIndex(s => ov.scores[s].total <= g.total), x = { cards: g.cardPts, tokens: g.tokens, events: g.basic + g.special, journey: g.journey, boxes: g.more, total: g.total }; ord.splice(i < 0 ? ord.length : i, 0, 'G'); of = s => s === 'G' ? x : ov.scores[s]; }   // the spider has a column of her own
  const top = k => k === 0 || (ov.tie && ord[0] !== 'G' && ord[k] !== 'G' && ['total', 'evCount', 'left'].every(f => of(ord[k])[f] === of(ord[0])[f]));
  const t = h('table.vs.ovt' + (ord.length > 4 ? '.crowd' : '')); t.appendChild(h('tr', h('th', ''), ord.map((s, k) => h('th' + (top(k) ? '.win' : ''), pawn(s, 20), ' ' + (s === 'G' ? SPQ.short : G.players[s].name)))));
  [['Cards in city', 'cards'], ['Purple bonuses', 'bonus'], ['Point tokens', 'tokens'], ['Goals', 'events'], ['Journey', 'journey'], ['Extra boxes', 'boxes']].forEach(([k, f]) => { if (ord.some(s => of(s)[f])) t.appendChild(h('tr', h('td', k), ord.map((s, i) => h('td' + (top(i) ? '.win' : ''), of(s)[f] || 0)))); });
  t.appendChild(h('tr.tot', h('td', 'Total'), ord.map((s, i) => h('td' + (top(i) ? '.win' : ''), h('b', of(s).total)))));
  if (ov.tie) t.appendChild(h('tr', h('td', 'Goods left (tie-break)'), ord.map(s => h('td', of(s).left || 0))));
  return t;
}
function render() {
  if (!G || !UI.started) return;
  spLine();
  { const v = viewSeat(); if (v >= 0) GX.recap.view(v); }
  try { if (window.PerfHUD) PerfHUD.wake(); } catch (e) { }
  UI.mmc = null; renderBoard(); renderCard(); renderDrawers();
  if (NET.on) netRenderHook();
  if (typeof hlpAfter === 'function') hlpAfter();
}
// ---- one-card-at-a-time queue
function pushCard(c) { UI.cards.push(c); closePop(); render(); }
function renderCard() {
  const pc = $('#pc'); if (!pc) return;
  if (!UI.cards.length) { pc.hidden = true; pc.innerHTML = ''; pc.removeAttribute('data-card'); return; }
  const c = UI.cards[0]; pc.hidden = false; pc.innerHTML = ''; pc.setAttribute('data-card', c.kind);
  pc.appendChild(h('div.ph-head', h('div.ph-t', h('b', c.title), c.sub ? h('span', c.sub) : null)));
  const body = h('div.ph-body'); const b = typeof c.body === 'function' ? c.body() : c.body; add(body, b);
  const btns = h('div.cbtns');
  (c.buttons || [{ label: 'Continue', a: 'cont' }]).forEach(x => btns.appendChild(h('button.btn.go' + (x.cls ? '.' + x.cls : ''), Object.assign({ 'data-a': x.a, type: 'button' }, x.at || {}), x.label)));
  body.appendChild(btns); pc.appendChild(body);
  try { fitNames(pc); } catch (e) { }   // G8: names fit
}
function nextCard() { const c = UI.cards.shift(); if (c && c.onDone) c.onDone(); render(); schedule(); }
function takeDevice() { const c = UI.cards.shift(); UI.holder = c && c.seat != null ? c.seat : HB.actor(G); render(); schedule(); }
// ---- driver
function schedule() {
  clearTimeout(UI.tm); clearTimeout(UI.tr); UI.tm = 0;
  if (UI.hold && UI.hold.g !== G) rivalClear();
  if (!G || !UI.started || UI.hold || (window.GXR && GXR.isOpen()) || (UI.cards.length && !NET.on)) return;
  if (G.phase === 'over') { if (!UI.overShown) { UI.overShown = true; queueOver(); const w = G.over; snd(G.grim ? (w.win && hbWon() ? 'fanfare' : 'lose') : 'fanfare', { duck: true }); sndMusic(); } return; }
  const a = HB.actor(G), p = G.players[a], hs = humans();
  if (!p.ai) UI.skipRival = false;
  if (p.ai) { if (!UI.aiRun0) UI.aiRun0 = Date.now(); if (!isClient()) UI.tm = setTimeout(aiStep, ANIM && !aiHurry() ? Math.round(AIDELAY * .4) : 30); return; }
  UI.aiRun0 = 0;
  if (hotSeat() && UI.holder !== a) {
    UI.holder = -1; closePop(); render();
    pushCard({ kind: 'pass', seat: a, title: 'Pass the device to ' + p.name, sub: 'Hidden information', body: h('div', spOn() && spSince().map(t => h('p.spsince', t)), h('p', 'Your hand stays hidden until you tap.')), buttons: [{ label: "I am " + p.name, a: 'take' }] });
    return;
  }
  if (UI.turnSnd !== G.turn + ':' + a && (!NET.on || a === viewSeat())) { UI.turnSnd = G.turn + ':' + a; if (ANIM && !(UI.cfg && UI.cfg.tutorial) && UI.bannerFor !== 'h:' + a + ':' + G.turn) { UI.bannerFor = 'h:' + a + ':' + G.turn; turnBanner(hotSeat() ? p.name + "'s turn" : HBS.turn.you); } snd('turn', { vol: .6 }); GX.buzz(15); }
  // the hint waits for flying cards / points to land (a turn often starts mid-animation; it used to be dropped then, so the finger never showed)
  if (!UI.noRec) { let tries = 0; const tick = () => { if (!G || G.phase === 'over') return; if ((UI.animBusy || UI.cards.length) && tries++ < 40) { UI.tr = setTimeout(tick, 150); return; }
    const had = UI.rec, f = $('#finger'); computeRec(); if (UI.rec !== had || (UI.rec && f && f.hidden)) placeFinger(); }; UI.tr = setTimeout(tick, 40); }
}
function aiHurry() { return !!(UI.aiRun0 && Date.now() - UI.aiRun0 > 1500 && !(UI.cfg && UI.cfg.tutorial)); }
function aiStep() {
  UI.tm = 0; if (isClient() || !G || G.phase === 'over' || (UI.cards.length && !NET.on)) return;
  const a = HB.actor(G); if (a < 0) return; const p = G.players[a]; if (!p.ai) { schedule(); return; }
  let m;
  try { m = HB.AI.choose(G, a); } catch (e) { m = HB.moves(G, a)[0]; console.error('AI error', e); }
  const tok = UI.animTok = (UI.animTok || 0) + 1;
  const go = src => { if (tok !== UI.animTok) return; UI.animBusy = false; UI.aiCap = ''; render(); aiApply(m, a, src); };
  if (!ANIM || UI.skipRival) { go(null); return; }
  // R10: a rival run (several steps in a row, e.g. Autumn prepare + triggers, or the whole rest of the year after you finish)
  // never keeps you waiting more than ~3 s: after 1.5 s the remaining steps play at once, without the caption / fly beat
  if (aiHurry()) { UI.animBusy = false; UI.aiCap = ''; go(null); return; }
  // one thing at a time: banner (first rival step of a turn run), caption saying what the rival is about to do, a beat, then the move flies
  if (UI.bannerFor !== a + ':' + G.turn) { UI.bannerFor = a + ':' + G.turn; if (!(UI.cfg && UI.cfg.tutorial)) turnBanner(HBS.turn.rival(p.name), true); }
  UI.animBusy = true; UI.aiCap = isPh() ? p.name + ' is playing' : p.name + ': ' + String(m.label || 'plays').split(' - ')[0].replace(/^[^:]*:\s*/, ''); render();
  UI.tm = setTimeout(() => { if (tok !== UI.animTok) return; aiFly(m, a, go); }, Math.round(AIDELAY * .9));
}
// the computer's move: a worker flies to its place, a card flies to its city (about 0.6 s), then the move happens
function aiFly(m, a, done) {
  if (PV_ON) return pvBeforeFly(m, () => aiFlyGo(m, a, done));
  aiFlyGo(m, a, done);
}
function aiFlyGo(m, a, done) {
  const chip = seatRect(a); if (!chip || !UI.lay) { done(null); return; }
  let from = chip, to = null, node = null, src = chip;
  if (m.type === 'worker' && m.k !== 'dest') {
    const kind = m.k === 'event' ? (m.e === 'b' ? 'bev' : 'sev') : m.k;
    to = UI.tiles[kind + ':' + (m.k === 'haven' || m.k === 'journey' ? 0 : m.i)]; node = pawn(a, 28); src = to;
  } else if (m.type === 'play') {
    const mr = m.from === 'meadow' ? UI.cr['m' + m.card] : null;
    from = mr || { x: UI.lay.W / 2 - 24, y: UI.lay.H * .55, w: 48, h: 64 }; to = chip; node = cardEl(m.card, 48); src = mr || chip;
  }
  if (!to || !node || !from) { done(src); return; }
  fxFly(node, from, to, Math.max(140, Math.min(600, Math.round(AIDELAY * .9))), () => done(src));
}
// Play view part of aiFly: the rival's move plays out on its own panel (Places / Meadow), then go() flies it
function pvBeforeFly(m, go0) {
  if (!pvTall()) { pvRects(); return go0(); }
  const want = m.type === 'worker' && m.k !== 'dest' ? 'places' : m.type === 'play' && m.from === 'meadow' ? 'meadow' : null, tok = UI.animTok;
  const go = () => {
    if (tok !== UI.animTok) return;
    if (want) {
      if (!UI.pvBack) UI.pvBack = UI.pvTab;
      pvSetTab(want, true);
      if (m.type === 'play') hscrollTo($('#bd .mc[data-id="' + m.card + '"]'));
      else { const k = m.k === 'event' ? (m.e === 'b' ? 'bev' : 'sev') : m.k; const t = $('#bd .tile[data-k="' + k + '"]' + (m.k === 'haven' || m.k === 'journey' ? '' : '[data-i="' + m.i + '"]')); if (t) hscrollTo(t); }
    }
    pvRects(); go0();
  };
  const wait = UI.pvCityAt ? Math.max(0, 1100 - (Date.now() - UI.pvCityAt)) : 0;
  if (wait) setTimeout(go, wait); else go();
}
function aiApply(m, a, src) {
  const n0 = G.logN, pre = sndPre(), fpre = fxPre(a);
  if (!UI.snap || UI.snap.g !== G || UI.snap.a !== a) UI.snap = rivalSnap(a);
  let r = HB.apply(G, m);
  if (r.ok) sndPost(pre, m, a);
  if (!r.ok) { const ms = HB.moves(G, a); m = ms[0]; r = HB.apply(G, m); }
  const ls = logSince(n0); UI.lastAi = ls.length ? ls[0].replace(/^[^ ]+ /, '') : '';
  GX.recap.push(ls, a);
  // one whole action = one line; a power's follow-up choices belong to it
  if (!(G.q && G.q.who === a)) { const s = UI.snap; UI.snap = null;
    const L = { g: G, a, t: rivalLine(s, a, m), m: s.m || m }, nx = G.phase === 'over' ? null : G.players[HB.actor(G)];
    if (rivalWaits() && nx && nx.ai) { UI.hold = L; UI.rline = null; UI.aiRun0 = 0; } else { if (ANIM && !NET.on && !watching()) UI.rline = L; rivalBack(700); } }   // my turn next: nothing to tap away, the line stays until I act
  else UI.snap.m = UI.snap.m || m;
  afterMove();
  try { fxPost(fpre, m, src); fxLand(m, a, src, seatRect(a)); } catch (e) { console.error(e); }
}
// ---- the rival's move, said in one line, held until a tap
function rivalWaits() { return !!ANIM && AIDELAY >= 600 && !NET.on && !UI.skipRival && !watching(); }
function rivalSnap(a) { const p = G.players[a]; return { g: G, a, res: Object.assign({}, p.res), hand: p.hand.length, pts: p.pts, city: p.city.map(e => e.id), m: null }; }
function rivalLine(s, a, m0) {
  const p = G.players[a], m = s.m || m0, got = [];
  for (const k of RESK) { const d = p.res[k] - s.res[k]; if (d > 0) got.push('+' + d + ' ' + rname(k, d)); }
  const dc = p.hand.length - s.hand; if (dc > 0) got.push('+' + dc + (dc > 1 ? ' cards' : ' card'));
  if (p.pts > s.pts) got.push('+' + (p.pts - s.pts) + (p.pts - s.pts > 1 ? ' points' : ' point'));
  const built = p.city.find(e => !s.city.includes(e.id));
  let did;
  if (m.type === 'prepare') did = 'prepares for ' + SEASN[p.season];
  else if (m.type === 'pass') did = 'passes and stops';
  else if (m.type === 'play') did = 'builds ' + cname(m.card);
  else if (m.type === 'worker') { const k = m.k, where = k === 'basic' ? D.basic[m.i].name : k === 'forest' ? D.forest[G.forest[m.i]].name : k === 'haven' ? 'Barter Burrow' : k === 'journey' ? 'the Long Road' : k === 'dest' ? cname(m.c) : 'an event'; did = 'takes ' + where; }
  else if (m.box && HB.BOX[m.box].did) did = HB.BOX[m.box].did;
  else did = built ? 'builds ' + cname(built.id) : 'uses a power';
  const words = (p.name + ' ' + did).split(' ').length, tail = [];
  for (const g of got) { if (words + tail.join(' ').split(' ').filter(Boolean).length + g.split(' ').length > 12) break; tail.push(g); }
  return p.name + ' ' + did + (tail.length ? ': ' + tail.join(', ') : '') + '.';
}
function rivalBack(ms) { const me = G && G.players[Math.max(0, viewSeat())]; if (!me) return; const t = homeTab(); if (t === UI.pvTab && !UI.pvBack) return;   // my turn opens where its order points: the places while I have a worker, else the meadow
  UI.pvBack = null; const g = G, by = UI.tabTap; setTimeout(() => { if (G === g && by === UI.tabTap) pvSetTab(t); }, ms || 0); }   // a tab the player tapped meanwhile stays
function rivalClear() { const e = document.getElementById('rivalhold'); if (e) e.remove(); UI.hold = null; }
function rivalGo(skip) { rivalClear(); UI.skipRival = !!skip; UI.aiRun0 = 0; rivalBack(); render(); schedule(); }
function rivalShow() {
  const H = UI.hold || UI.rline; if (!H || H.g !== G) return;
  const m = H.m; if (m.type === 'worker' && m.k !== 'dest') { const k = m.k === 'event' ? (m.e === 'b' ? 'bev' : 'sev') : m.k; const t = $('#bd .tile[data-k="' + k + '"]' + (m.k === 'haven' || m.k === 'journey' ? '' : '[data-i="' + m.i + '"]')); if (t) t.classList.add('rival-used'); }
  if (!UI.hold || document.getElementById('rivalhold')) return;
  const skip = h('button', { type: 'button' }, 'Skip to my turn');
  const o = h('div#rivalhold', h('div.rh', h('p', H.t), h('button', { type: 'button' }, 'Continue'), skip));
  o.addEventListener('click', e => { e.stopPropagation(); rivalGo(e.target === skip); });
  document.body.appendChild(o);
}
(function () { const o = render; render = function () { const r = o.apply(this, arguments); if (!UI.hold) rivalClear(); rivalShow(); return r; }; })();
function afterMove() { save(); render(); sndMusic(); schedule(); if (NET.on) netPush(); }
function act(m) {
  if (!G || !m) return; const a = HB.actor(G);
  if (isClient()) { netAct(m); return; }
  if (NET.on && a !== NET.mySeat) return;
  const n0 = G.logN, src = UI.fxSrc; UI.fxSrc = null;
  const pre = sndPre(), fpre = fxPre(a), chip0 = seatRect(a);
  if (!G.players[a].ai) GX.undo.snap(m.label || m.type);
  const qk = G.q ? G.q.kind + ':' + G.q.who : '', ackAt = src;
  const r = HB.apply(G, m);
  closePop(); UI.rec = null; if (r.ok) UI.rline = null;
  if (r.ok) sndPost(pre, m, a);
  if (!r.ok) { snd('error'); GX.undo.drop(); toast(r.error || 'That move is not allowed.'); render(); return; }
  GX.undo.check(revealed); GX.recap.mark(a); GX.recap.push(logSince(n0), a);
  UI.lastAi = ''; afterMove();
  try { fxPost(fpre, m, src); fxLand(m, a, src, chip0); } catch (e) { console.error(e); }
  if (qk && G.q && G.q.kind + ':' + G.q.who === qk) qAck(ackAt);   // the same question again: show the tap was taken
}
// a repeated question (clear 3 cards, take 2 resources, spend up to 3) looks unchanged after a pick; a tick where you tapped + the prompt bumps
function qAck(at) { try { const n = qLeft(G.q); if (at) fxFloat(at, null, n > 0 ? '\u2713 ' + n + ' left' : '\u2713'); bump('#prompt'); snd('click', { vol: .5 }); try { navigator.vibrate && navigator.vibrate(10); } catch (e) { } } catch (e) { } }
// ---- end of game: one card per player, then the result
function queueOver() {
  const ov = G.over; if (!ov) return; const bear = G.grim && G.np < 2;   // alone against a rival
  GX.undo.clear(); GX.recap.clear(); kitResult();
  const rows = (sc, name, s) => {
    const l = [['Printed card points', sc.cards], ['Point tokens', sc.tokens], ['Prosperity bonuses', sc.bonus], ['Events', sc.events], ['The Long Road', sc.journey]].concat(sc.boxes ? [['Extra boxes', sc.boxes]] : []);
    const t = h('div.score');
    l.forEach(([k, v]) => t.appendChild(h('div.kv', h('span', k), h('b', v))));
    if (sc.detail && sc.detail.length) t.appendChild(h('p.sm', 'Bonuses: ' + sc.detail.map(d => cname(d.card) + ' +' + d.bonus).join(', ')));
    t.appendChild(h('div.kv.tot', h('span', 'Total'), h('b', sc.total)));
    return t;
  };
  // one result card: who won, both totals side by side, then the breakdown in columns
  if (!bear) UI.cards.push({ kind: 'over-score', title: (() => { const ord = overOrder(ov), w = ord[0], nm = G.players[w].name;
      if (ov.winner < 0) return D.soloName + ' wins with ' + ov.grim.total + ' points';
      if (ov.tie) return 'A tie at ' + ov.scores[w].total + ' points';
      return nm + (nm === 'You' ? ' win, ' : ' wins, ') + (G.np === 2 && !G.grim ? ov.scores[w].total + ' to ' + ov.scores[ord[1]].total : 'with ' + ov.scores[w].total + ' points'); })(),
    sub: ov.winner < 0 ? 'You must have more points than she has' : !ov.tie && ov.scores.some((s, i) => i !== ov.winner && s.total === ov.scores[ov.winner].total) ? 'Level on points: more goals win, then goods left' : 'Final score', body: () => h('div', h('div.seasonrow', h('img.hero-tree', { src: 'models/ever-tree@512.webp', alt: '', draggable: 'false' })), overTable(ov)) });
  if (bear) UI.cards.push({ kind: 'over-score', title: 'Final score: ' + D.soloName, sub: 'Your solo rival', body: () => { const g = ov.grim, t = h('div.score'); [['Cards', g.cardPts], ['Events', g.basic + g.special], ['The Long Road', g.journey], ['Point tokens', g.tokens]].concat(g.gaps ? [['Empty spaces in your city', g.gaps]] : [], g.more ? [['From the extra boxes', g.more]] : []).forEach(([k, v]) => t.appendChild(h('div.kv', h('span', k), h('b', v)))); t.appendChild(h('div.kv.tot', h('span', 'Total'), h('b', g.total))); return t; } });
  const order = G.players.map((p, i) => i).sort((a, b) => ov.scores[b].total - ov.scores[a].total);
  UI.cards.push({
    kind: 'over', title: G.grim && campOn() && campWon() !== !!ov.win ? (ov.win ? 'Ahead, but not far enough' : 'Close enough: goal reached!') : ov.winner < 0 && !bear ? D.soloName + ' wins this time' : bear ? (UI.cfg && UI.cfg.run ? 'Year ' + UI.cfg.run + ' of 3: ' : '') + (ov.win ? 'You beat ' + D.soloName + '!' : D.soloName + ' wins this time') : (ov.tie ? 'A tie at the top' : G.players[ov.winner].name + (G.players[ov.winner].name === 'You' ? ' win!' : ' wins!')), sub: (UI.cfg && UI.cfg.tutorial) || G.grim || ov.tie || campOn() ? 'The game is over' : (G.players[ov.winner].ai ? HBS.quick.lose : HBS.quick.win),
    body: () => { const t = h('div.score'); if (!bear) t.appendChild(overTable(ov)); else order.forEach((s, k) => t.appendChild(h('div.kv' + (k === 0 && !G.grim ? '.tot' : ''), h('span', (k + 1) + '. ', pawn(s, 16), ' ' + G.players[s].name), h('b', ov.scores[s].total + ' pts')))); if (bear) t.appendChild(h('div.kv', h('span', D.soloName), h('b', ov.grim.total + ' pts'))); if (ov.tie) t.appendChild(h('p.sm', 'Still tied after events and leftover resources.')); if (UI.earned && UI.earned.length) t.insertBefore(h('p.achv', '★ New achievement' + (UI.earned.length > 1 ? 's' : '') + ': ' + UI.earned.join(', ')), t.firstChild); return t; },
    buttons: NET.on ? netOverButtons() : campOn() ? [{ label: 'Go on', a: 'campfin' }, { label: 'Look at the board', a: 'cont', cls: 'alt' }] : [{ label: UI.cfg && UI.cfg.run ? (!ov.win ? 'Start again at year 1' : UI.cfg.run < 3 ? 'On to year ' + (UI.cfg.run + 1) : 'A new run') : 'Play again', a: 'again' }, { label: 'Look at the board', a: 'cont', cls: 'alt' }, { label: 'Main menu', a: 'menu', cls: 'alt' }]
  });
  if (!(UI.cfg && UI.cfg.tutorial)) clearSave(); render();
}
// ---- save / load
function save() { try { if (!G || G.phase === 'over' || NET.on || (UI.cfg && UI.cfg.tutorial)) return; localStorage.setItem(SAVEKEY, JSON.stringify({ G, mode: UI.mode, cfg: UI.cfg, coach: UI.coach, coachOn: UI.coachOn, holder: -1, camp: campOn() ? { id: UI.camp.id, easy: !!UI.camp.easy, level: UI.camp.level } : null })); if (!UI.savedFlag) { UI.savedFlag = 1; GNS.saved(GAME_ID, true); } } catch (e) { } }
function clearSave() { try { localStorage.removeItem(SAVEKEY); UI.savedFlag = 0; GNS.saved(GAME_ID, false); } catch (e) { } }
function hasSave() { try { return !!localStorage.getItem(SAVEKEY); } catch (e) { return false; } }
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVEKEY)); if (!s || !s.G) return false;
    if (s.camp && typeof GXC !== 'undefined' && GXC.active !== undefined) { UI.campResume = s; GXC.play(s.camp.id, { easy: s.camp.easy }); return true; }   // a stop of the journey goes on where it was left
    loadState(s); render(); schedule(); return true;
  } catch (e) { return false; }
}
function loadState(s) {
    G = s.G; UI.mode = s.mode; UI.cfg = s.cfg; UI.coach = s.coach || { level: 'full', seen: {} }; UI.coachOn = !!s.coachOn;
    UI.cards = []; UI.after = []; UI.rec = null; UI.recKey = ''; UI.pop = null; UI.overShown = false; UI.started = true; UI.holder = -1; UI.lastAi = ''; UI.focus = 0;
    const st = $('#start'); if (st) st.hidden = true; try { GX.close(); } catch (e) { }
    kitNewGame();
}
