/* The first game on the page: four visible stages, their cards, the one line, resume, "I know this". Rules and deal: first.js. ui.js calls FG while UI.first is set. */
var FG = (function () {
  var F = VB.FIRST, KEY = 'vob_first4', cw = VB.colWord, up1 = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var NAME = [0, 'Dice and tiles', up1(cw('castle')) + 's and workers', 'Crates and silver', 'Finish the game'], GOAL = [0, 'Close a field', 'Build a ' + cw('castle'), 'Sell, then buy', ''];
  function fst() { return UI.first; }
  function st() { return UI.first ? UI.first.stage : 0; }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.P && s.f && s.f.stage >= 1 && s.f.stage <= F.STAGES ? s : null; } catch (e) { return null; } }
  function done() { try { return localStorage.getItem(KEY + '_done') === '1' || localStorage.getItem('vob_first2_done') === '1'; } catch (e) { return false; } }
  function save() { if (UI.first && !G.over) put(KEY, JSON.stringify({ f: UI.first, G: G })); }
  function clear() { put(KEY, null); put(KEY + '_done', '1'); }
  function rivalName() { return VSTORY.rival.name.split(' ')[0]; }
  function fresh(stage) { return { stage: stage, turns: 0, told: {}, n: {}, now: null }; }   /* n = what I did in this stage */
  function begin(s) {
    startGame({ n: 2, mode: 'first', G: s.G, first: s.f, ai: 'easy' }); var g0 = G;
    (F.over(G, st(), UI.first.turns) ? stageEnd() : openCard()).then(function () { if (G === g0) { render(); schedule(); } });
  }
  function start() { begin({ f: fresh(1), G: F.newGame(Date.now() & 0x7fffffff, rivalName()) }); }
  function resume() { var s = saved(); if (s) begin(s); else start(); }
  function full() { clear(); UI.lastOpts = { n: 2, ai: 'gentle', names: { 1: rivalName() } }; startGame(Object.assign({ told: true }, UI.lastOpts)); }

  /* ---- after a move: what I did, whether the stage is over, and the dice of the next turn ---- */
  function after(m, ev) {
    var f = UI.first, n = f.n, me0 = ev.some(function (e) { return e.p === 0; });
    if (me0) {
      if (/^(take|place|sell|workers|grab)$/.test(m.k)) n.act = (n.act || 0) + 1;
      ev.forEach(function (e) { if (e.p !== 0) return; if (e.e === 'score') { n[e.why] = (n[e.why] || 0) + e.n; if (e.why === 'region') n.fields = (n.fields || 0) + 1; } if (e.e === 'workers' && e.n < 0) n.wk = (n.wk || 0) - e.n; if (e.e === 'sell') n.sold = (n.sold || 0) + e.n; if (e.e === 'place' && e.tile.t === 'castle') { n.keep = 1; f.told.free = 0; } if (e.e === 'place' && e.tile.k === 'inn') n.inn = 1; });
      if (m.k === 'buy') n.buy = (n.buy || 0) + 1;
      if (f.now && f.now.k) f.told[f.now.k] = 1;
      if (m.k === 'end') { f.turns++; if (n.keep && !n.keepAct) n.keepAct = n.act; n.act = 0; }
    }
    if (m.k === 'end' && G.ti === 0 && !G.over) { var o = F.over(G, f.stage, f.turns); F.deal(G, o ? f.stage + 1 : f.stage, o ? 0 : f.turns); }   /* a new round: its dice before anybody sees them */
  }
  function over() { return !!UI.first && F.over(G, st(), UI.first.turns); }
  function to(s) { UI.first = fresh(s); UI.undo = []; UI.die = null; UI.sel = null; UI.bump = {}; UI.note = null; }
  function next(s) { to(s); if (myTurnOpen()) F.deal(G, s, 0); else if (G.P[0].used[0] !== G.P[0].used[1]) UI.first.turns = -1; save(); return openCard(); }
  function myTurnOpen() { return !pend() && !G.P[0].used[0] && !G.P[0].used[1]; }
  function know() { if (UI.busy || tvOpen() || pend()) return pend() && lineSay('First the free action, or skip it.'); var g0 = G; next(st() + 1).then(function () { if (G === g0) { render(); schedule(); } }); }

  /* ---- the one line: a rule when it first matters, the thing itself ringed; what is not said here is the normal line ---- */
  function due() {
    var f = UI.first, t = f.told, p = me(), top = pend(), hd = typeof UI.die === 'number' ? UI.die : null, idle = !inHand(), s = st(), free = [0, 1].filter(function (i) { return !p.used[i]; });
    var say = function (k, x, el, lit) { return { k: k, t: x, el: el, lit: lit }; }, once = function (k, x, el, lit) { return t[k] ? null : say(k, x, el, lit); }, with_ = function (v) { return free.filter(function (i) { return p.dice[i] === v; })[0]; };
    if (s > F.LAST) return idle && G.phase === G.nPhases - 1 && G.round === nRounds() - 1 && free.length === 2 ? once('last', 'Last round: stored tiles give nothing.', '#store') : null;
    if (top && top.t === 'castle') return once('free', 'Free action: any number. Touch anything lit.', '#die-x');
    if (top && top.t === 'ship') return once('load', 'Your ' + cw('ship') + ' loads all crates of one lit stall.', null);
    if (top) return null; var eff = hd != null ? effDie(hd) : 0, i, c, a;
    if (s === 1 && !f.turns) {
      c = F.key(); var k = G.depots[1].findIndex(function (x) { return x && x.k === 'inn'; }), inn = VB.BLD.inn.name; a = with_(1); i = with_(c.num);
      if (!free.length) return say(null, p.regDone[c.reg] ? (f.n.region || 0) + ' points: ' + ((f.n.region || 0) - VB.PHASE_BONUS[G.phase]) + ' for size, ' + VB.PHASE_BONUS[G.phase] + ' for ' + VB.PHASES[G.phase] + '. End turn.' : 'Both dice are used. End your turn.', '#endB');
      if (p.estate[c.i]) return null;
      if (F.stored(p, 'bld')) { if (i == null) return null; if (idle) return say(null, 'Tap your ' + c.num + ': it builds on a space numbered ' + c.num + '.', '#die-' + i, '#ec-' + c.i); return UI.sel != null || eff === c.num ? say(null, 'Touch the ringed ' + c.num + ': this closes the field.', '#ec-' + c.i) : null; }
      if (k < 0 || a == null || i == null) return null;
      return idle ? say(null, 'Tap your 1: it takes a tile from stall 1.', '#die-' + a, '#ec-' + c.i) : eff === 1 ? say(null, 'Take the lit ' + inn + ': it fits your field.', '#mt-1-' + k) : null;
    }
    if (s === 1) return idle && free.length === 2 ? say(null, 'Your turn: one die takes a tile, one builds it.', null, '#dicerow .die') : null;
    if (s === 2) {
      if (f.n.keep) return free.length ? null : say(null, 'A free action from your ' + cw('castle') + '. End your turn.', '#endB');
      var kw = cw('castle'), sp = F.spots(p, { t: 'castle' }); if (!sp.length || !free.length) return null;
      if (!F.stored(p, 'castle')) {
        for (var v = 1; v <= 6; v++) { k = G.depots[v].findIndex(function (x) { return x && x.t === 'castle'; }); if (k < 0) continue; a = with_(v); if (hd != null && eff === v) return say(null, 'Take the ' + kw + ': building it gives a free action.', '#mt-' + v + '-' + k); if (idle && a != null) return say(null, 'Tap your ' + v + ': stall ' + v + ' has a ' + kw + '.', '#die-' + a, '#mt-' + v + '-' + k); }
        return null;
      }
      if (UI.sel != null && hd == null) return null;
      var best = null; (hd != null ? [hd] : free).forEach(function (q) { sp.forEach(function (x) { var d = VB.dist(hd != null ? eff : p.dice[q], x.num); if (!best || d < best.d) best = { d: d, q: q, c: x }; }); }); if (!best || best.d > workersLeft()) return null;
      if (idle) return say(null, best.d ? 'The ' + kw + ' needs a ' + best.c.num + ': a worker turns your ' + p.dice[best.q] + '. Tap it.' : 'The ' + kw + ' space needs a ' + best.c.num + '. Tap your ' + best.c.num + '.', '#die-' + best.q, '#ec-' + best.c.i);
      if (hd == null) return null; if (!best.d) return say(null, 'Build on the lit ' + best.c.num + ': a free action follows.', '#ec-' + best.c.i);
      var plus = VB.dist(eff % 6 + 1, best.c.num) < best.d; return say(null, 'Touch ' + (plus ? '+' : '\u2212') + ': a worker turns your ' + eff + ' into a ' + (plus ? eff % 6 + 1 : (eff + 4) % 6 + 1) + '.', '#' + (plus ? 'up-' : 'dn-') + hd);
    }
    /* stage 3 */
    if (UI.die === 's') return say(null, 'Silver in hand: touch a lit tile in the back lane.', '#lane');
    if (hd != null) {
      if (p.goods[eff] && !f.n.sold) return say(null, 'Touch your ' + VB.GOODS[eff] + ': ' + VB.saleVP(G, p, p.goods[eff]) + ' points and ' + VB.saleSilver(G, p, p.goods[eff]) + ' silver.', '#gd-' + eff);
      var at = function (x) { var j = G.depots[eff].findIndex(function (y) { return y && y.t === x; }); return j < 0 ? '' : '#mt-' + eff + '-' + j; };
      if (at('ship') && !p.pos) return once('ship', 'Take the ' + cw('ship') + ': built, it loads a stall\'s crates.', at('ship'));
      if (at('pas')) { var pr = once('pas', 'Same animals in one meadow score together again.', at('pas')); if (pr) return pr; }
      return at('know') ? once('lore', 'Lore tiles bend a rule or pay at the end.', at('know')) : null;
    }
    if (!idle) return null;
    if (!f.n.sold) { i = free.filter(function (q) { return p.goods[p.dice[q]]; }).sort(function (x, y) { return p.goods[p.dice[y]] - p.goods[p.dice[x]]; })[0]; if (i != null) return say(null, 'Tap your ' + p.dice[i] + ': it sells all your ' + VB.GOODS[p.dice[i]] + '.', '#die-' + i, '#gd-' + p.dice[i]); }
    if (!f.n.buy && canBuy()) return say(null, VB.blackCost(p) + ' silver buys a tile, no die needed. Tap your silver.', '#r-silver', '#lane');
    if (!p.pos && !t.shipT && free.length) { var shp = F.stored(p, 'ship'); if (shp) { var cs = F.spots(p, shp).filter(function (x) { return with_(x.num) != null; })[0]; if (cs) return say(null, 'Tap your ' + cs.num + ': it builds the ' + cw('ship') + '.', '#die-' + with_(cs.num), '#ec-' + cs.i); } else for (v = 1; v <= 6; v++) if (with_(v) != null && G.depots[v].some(function (x) { return x && x.t === 'ship'; })) return once('ship0', 'Tap your ' + v + ': stall ' + v + ' has a ' + cw('ship') + '.', '#die-' + with_(v)); }
    return null;
  }
  function line() { var d = UI.first.now = due(); return d ? d.t : ''; }
  function point() {   /* one ring, on the thing the line talks about */
    var d = UI.first && UI.first.now; if (!d || !myTurn() || UI.note) return; var e = d.el && document.querySelector(d.el); if (e) e.classList.add('vbpoint');
    if (d.lit) document.querySelectorAll(d.lit).forEach(function (x) { x.classList.add('vblit'); });
  }
  /* a thing that is explained later: one line of what it is. '' = explained already, or no first game */
  var LATER = { silver: [3, 'Silver buys tiles in the back lane.'], goods: [3, 'Crates: a die sells them for points.'], workers: [2, 'Workers turn a die one up or down.'], castle: [2, up1(cw('castle')) + ': a free action when you build it.'],
    ship: [3, up1(cw('ship')) + ': loads crates, and you play earlier.'], pas: [3, 'Animals: points for each one, again and again.'], know: [3, 'Lore: bends a rule or pays later.'] };
  function what(k) { var x = LATER[k]; return x && explains() && st() < x[0] && !inHand() ? x[1] + ' Stage ' + x[0] + ' explains it.' : ''; }

  /* ---- the bar over my hand, and on the laptop the list at the side ---- */
  function goalMet() { var n = UI.first.n, s = st(); return s === 1 ? !!n.fields : s === 2 ? !!n.keep : s === 3 ? !!(n.sold && n.buy) : G.P[0].vp > G.P[1].vp; }
  function goalText(s) { return s === 4 ? 'Beat ' + G.seats[1].name : GOAL[s]; }
  function chips(box) {
    box.appendChild(h('span.gchip.rule', { id: 'stageC', text: 'Stage ' + st() + ' of ' + F.STAGES + ': ' + NAME[st()] }));
    var s = st(), ok = s < 4 && goalMet(), more = s === 1 ? 2 - UI.first.turns : 0; box.appendChild(h('span.gchip.main' + (ok ? '.ok' : ''), { id: 'goalC', title: 'Your goal', text: ok ? '\u2713 ' + (more > 0 && VB.actor(G) === 0 ? 'You choose: ' + pl(more, 'turn') : goalText(s)) : '\u25C6 ' + goalText(s) }));
  }
  function side() {
    if (!explains()) return null; var w = h('div.stagel', { id: 'stageL' }, [h('h3', { text: 'Learn in four stages' })]), ol = h('ol', {});
    for (var s = 1; s <= F.STAGES; s++) { var li = h('li' + (s < st() ? '.past' : s === st() ? '.now' : ''), {}, [h('b', { text: NAME[s] })]); if (s === st()) { NEWS(s).forEach(function (t) { li.appendChild(h('p', { text: t })); }); li.appendChild(h('p.goal', { text: 'Goal: ' + goalLong(s) })); } ol.appendChild(li); }
    w.appendChild(ol); return w;
  }

  /* ---- the two cards of a stage ---- */
  function NEWS(s) {
    var c = cw('castle'), b = cw('ship'), p2 = VB.PHASE_BONUS;
    return s === 1 ? ['Your two dice are your two actions.', 'A die takes a tile from the stall of its number, or builds a tile on a space of its number beside your land.', 'A full field gives points. Most points win.'] :
      s === 2 ? ['Build a ' + c + ' and you get a free action at once, with any number.', 'A worker turns a die one up or one down. 6 and 1 are neighbours.', 'A die that fits nothing hires ' + VB.hire(G.P[0]) + ' workers.'] :
      s === 3 ? ['A die sells all crates of its number: ' + Math.max(2, G.n) + ' points each, and 1 silver.', VB.blackCost(G.P[0]) + ' silver buys one tile a turn in the back lane. No die needed.', 'A ' + b + ' loads all crates of a stall. Animals of one kind in one meadow score together again.'] :
      [(G.phase ? VB.PHASES[0] + ' is over: closing' : 'After ' + VB.PHASES[0] + ' closing') + ' a field pays ' + p2[1] + ' extra, not ' + p2[0] + '. Early pays more.', 'Larger fields give more: 1, 3, 6, 10 points for 1, 2, 3, 4 spaces. First to fill all spaces of one colour: +' + VB.COLOUR_BONUS[2][0] + '.', 'At the end: 1 point for each silver, each crate and every two workers. Tiles in storage give nothing.'];
  }
  function goalLong(s) { return s === 1 ? 'close one field. It has 1 space, so it needs 1 tile.' : s === 2 ? 'build a ' + cw('castle') + ' and use its free action.' : s === 3 ? 'sell crates, then buy a tile with the silver.' : 'have more points than ' + G.seats[1].name + ' when ' + VB.PHASES[1] + ' ends. You play alone now.'; }
  function modal(cls, title, kids, btns) {
    return new Promise(function (go) {
      var tv = $('#tv'), g0 = G; tv.innerHTML = ''; tv.onclick = null;
      tv.appendChild(h('div.card.stagec' + cls, { role: 'dialog', 'aria-label': title }, [h('h2', { text: title })].concat(kids, [h('div.acts', {}, btns.map(function (b) { return h('button.btn' + (b[3] || ''), { type: 'button', id: b[0], text: b[1], onclick: function () { if (G !== g0) return; tv.hidden = true; go(b[2]); } }); }))])));
      tv.hidden = false; render(); try { artApply(tv); } catch (e) { }
    });
  }
  function openCard() {
    var s = st(), pic = s === 1 ? G.depots[1].find(function (x) { return x && x.k === 'inn'; }) : s === 2 ? { t: 'castle' } : s === 3 ? { t: 'ship' } : null;
    return modal('.open', 'Stage ' + s + ' of ' + F.STAGES + ': ' + NAME[s], [pic ? h('div.stpic', {}, [hexEl(pic)]) : null, h('ul', {}, NEWS(s).map(function (t) { return h('li', { text: t }); })), h('p.goal', {}, [h('b', { text: 'Your goal: ' }), document.createTextNode(goalLong(s))])].filter(Boolean), [['stageGo', s === 4 ? 'Play on' : 'Start', 0]]);
  }
  function verdict() {
    var a = G.P[0].vp, b = G.P[1].vp, n = G.seats[1].name, x = srcOf(0), y = srcOf(1), up = a >= b, k = SRC_ORDER.slice().sort(function (i, j) { var d = function (q) { return ((x[q] || 0) - (y[q] || 0)) * (up ? 1 : -1); }; return d(j) - d(i); })[0], diff = Math.abs((x[k] || 0) - (y[k] || 0));
    if (a === b) return 'Level at ' + a + ' points.';
    return (up ? 'You lead ' + a + ' to ' + b : n + ' leads ' + b + ' to ' + a) + (diff ? ', because of ' + SRC_LBL[k] + ' (+' + diff + ').' : '.');
  }
  function did(s) {
    var n = UI.first.n, o = [], mines = 0, i, bonus = VB.PHASE_BONUS[0]; for (i in G.P[0].estate) if (G.P[0].estate[i].t === 'mine') mines++;
    if (s === 1) { o.push(n.fields ? 'You closed ' + pl(n.fields, 'field') + ': ' + (n.region - bonus * n.fields) + ' for size + ' + bonus * n.fields + ' for ' + VB.PHASES[0] + ' = ' + n.region + ' points.' : 'No field closed yet. You still can: every full field pays.'); if (n.inn) o.push('Your ' + VB.BLD.inn.name + ' gave 4 workers. Every building does one thing, once.'); }
    if (s === 2) o.push(n.keep ? 'Your ' + cw('castle') + ' gave a free action: ' + (n.keepAct > 2 ? n.keepAct + ' actions' : 'one more action') + ' from two dice.' : 'No ' + cw('castle') + ' yet. You still can: it is always worth a free action.', n.wk ? 'You used ' + pl(n.wk, 'worker') + ' to turn dice.' : 'You used no worker.');
    if (s === 3) { o.push(n.sold ? 'You sold ' + pl(n.sold, 'crate') + ' for ' + n.goods + ' points.' : 'No crates sold yet. You still can: they give points and silver.', n.buy ? 'You bought ' + pl(n.buy, 'tile') + ' with silver.' : 'No tile bought yet. It costs no die.'); if (mines) o.push(VB.PHASES[0] + ' is over: your ' + pl(mines, 'mine') + ' paid ' + mines + ' silver.'); }
    return o;
  }
  /* between two stages: what happened, who leads, what is next; then the next opening card. Resolves when I play on */
  function stageEnd() {
    var s = st(), last = s === F.LAST; sfx('big');
    return modal('.done', 'Stage ' + s + ' done', [h('ul', {}, did(s).map(function (t) { return h('li', { text: t }); })), h('p.big', { text: verdict() }), h('p', {}, [document.createTextNode('Next: '), h('b', { text: 'Stage ' + (s + 1) + ' of ' + F.STAGES + ': ' + NAME[s + 1] })])],
      [['stageB', 'Go on', 1]].concat(last ? [] : [['stageSkip', 'I know this: skip stage ' + (s + 1), 2, '.alt']])).then(function (n) {
      to(s + n); if (n > 1 && VB.actor(G) === 0 && myTurnOpen()) F.deal(G, s + n, 0); save(); return openCard();
    });
  }
  function explains() { return !!UI.first && UI.first.stage <= F.LAST && !G.over; }
  function rival() { return F.rival(G, st()); }
  /* the result, row by row */
  var ROW = { region: 'their size, plus ' + VB.PHASE_BONUS[0] + ' in ' + VB.PHASES[0] + ' or ' + VB.PHASE_BONUS[1] + ' in ' + VB.PHASES[1], colour: 'all spaces of one colour filled', animals: 'every animal in the meadow, each time one of its kind joins', goods: '2 for each crate sold', tower: '4 for each ' + VB.BLD.tower.name, e_silver: '1 for each silver', e_goods: '1 for each crate not sold', e_workers: '1 for every two workers', e_lore: 'lore tiles that pay at the end' };
  function rowWhy(k) { return UI.first && ROW[k] || ''; }
  return { start: start, saved: saved, resume: resume, done: done, save: save, full: full, line: line, point: point, after: after, over: over, stageEnd: stageEnd, explains: explains, know: know, what: what, chips: chips, side: side, rival: rival, rowWhy: rowWhy, clear: clear, STAGES: F.STAGES };
})();
