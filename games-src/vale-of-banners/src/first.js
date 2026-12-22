/* Vale of Banners first game (playbook chapter 2; design: DESIGN-TURN.md): three short seasons of ONE real game against an easy neighbour, then the
   full game. A stage only decides which tiles lie in the stalls and which rules are on the table; the rules themselves are engine.js. Pure part: VB.FIRST. */
(function (V) {
  var KINDS = {   /* what may lie in the stalls, per stage; bld lists the buildings by key */
    1: { t: ['bld', 'mine'], bld: ['inn', 'mint', 'tower'] },
    2: { t: ['bld', 'mine', 'castle'], bld: ['inn', 'mint', 'tower', 'hall', 'carp', 'chapel'] },
    3: { t: ['bld', 'mine', 'castle', 'ship', 'pas'], bld: ['inn', 'mint', 'tower', 'hall', 'carp', 'chapel', 'mkt', 'store'] }
  };
  var LAST = 3, ROUNDS = 3, MUST = { 1: ['bld', 'mine'], 2: ['castle', 'mine'], 3: ['ship', 'pas'] };
  function key() {   /* the first field: the smallest one that touches the castle, so two dice can close it */
    var home = V.CELLS[V.HOME], best = null;
    home.nb.forEach(function (c) { var r = V.REGIONS[V.CELLS[c].reg]; if (V.CELLS[c].col === 'castle') return; if (!best || r.cells.length < V.REGIONS[best.reg].cells.length) best = V.CELLS[c]; });
    return best;
  }
  function kinds(stage) { var k = KINDS[Math.min(LAST, stage)], t = k.t.slice(), first = key().col; if (t.indexOf(first) < 0) t.push(first); return { t: t, bld: k.bld }; }
  function fits(t, stage) { var k = kinds(stage); return k.t.indexOf(t.t) >= 0 && (t.t !== 'bld' || k.bld.indexOf(t.k) >= 0); }
  function deal(G, stage) {   /* the stalls of this season again, only with tiles this stage knows; the others go back to their bags */
    var pool = [], n = V.depotSize(G), d, k;
    for (d = 1; d <= 6; d++) G.depots[d].forEach(function (t) { if (t) G.bag[t.t].unshift(t); });
    Object.keys(G.bag).forEach(function (c) { var keep = []; G.bag[c].forEach(function (t) { (fits(t, stage) ? pool : keep).push(t); }); G.bag[c] = keep; });
    for (k = pool.length - 1; k > 0; k--) { var j = Math.floor(V.rnd(G) * (k + 1)), x = pool[k]; pool[k] = pool[j]; pool[j] = x; }
    var put = [], pull = function (f) { for (var i = pool.length - 1; i >= 0; i--) if (f(pool[i])) return put.push(pool.splice(i, 1)[0]); };
    (MUST[stage] || []).concat(MUST[stage] || []).forEach(function (c) { pull(function (t) { return t.t === c; }); });   /* two of every new kind, whatever the shuffle says */
    while (put.length < 6 * n && pool.length) put.push(pool.pop());
    for (d = 1; d <= 6; d++) { G.depots[d] = []; for (k = 0; k < n; k++) G.depots[d].push(put.splice(Math.floor(V.rnd(G) * put.length), 1)[0] || null); }
    pool.forEach(function (t) { G.bag[t.t].push(t); });
  }
  function newGame(seed, rival) {
    var G = V.newGame({ n: 2, seed: seed, phases: LAST, rounds: ROUNDS, noBlack: true, seats: [{ name: 'You', human: true }, { name: rival || 'Tobin', ai: 'easy' }] });
    var a = G.P[0], c = key(); a.arr = 99; G.order = [0, 1]; G.ti = 0;
    G.P.forEach(function (p) { p.workers = 0; p.silver = 0; });
    open(G, 1);
    /* the first roll: one die reaches the stall with the tile, the other the space it belongs on */
    var from = c.num % 6 + 1, there = null; a.dice = [from, c.num];
    for (var d = 1; d <= 6; d++) G.depots[d].forEach(function (t, k) { if (t && t.t === c.col && !there) there = [d, k]; });
    if (there) { var x = G.depots[there[0]][there[1]]; G.depots[there[0]][there[1]] = G.depots[from][0]; G.depots[from][0] = x; }
    return G;
  }
  function lead(G, t) {   /* my first roll of a stage reaches what is new: a stall with that tile, and a space for it (stage 3: my crates) */
    var a = G.P[0], from = 0, to = V.placeTargets(a, { t: t }, 0)[0];
    for (var d = 1; d <= 6 && !from; d++) if (G.depots[d].some(function (x) { return x && x.t === t; })) from = d;
    if (from) a.dice = [from, t === 'ship' ? 3 : to == null ? a.dice[1] : V.CELLS[to].num];
  }
  function open(G, stage) {   /* a stage begins: its tiles, and the goods from stage 3 on. Safe to call twice */
    if (G.stage === stage) return G; G.stage = stage; deal(G, stage);
    if (stage < 3) { G.P.forEach(function (p) { p.goods = {}; }); for (var d = 1; d <= 6; d++) G.goodsAt[d] = []; G.rg = [0, 0, 0, 0, 0]; }
    else { G.P.forEach(function (p) { [3, 3, 5].forEach(function (g) { p.goods[g] = (p.goods[g] || 0) + 1; }); }); if (!G.goodsAt[G.white].length) G.goodsAt[G.white].push(G.gbag.pop()); }
    if (stage === 2) { G.P.forEach(function (p) { p.workers += 2; }); lead(G, 'castle'); }
    if (stage === 3) lead(G, 'ship');
    return G;
  }
  function allowed(G, stage, m, M) {   /* stage 1 knows no workers: hiring is only there for a die that fits nothing */
    if (stage > 1) return true; if (m.w) return false;
    return m.k !== 'workers' || !M.some(function (x) { return x.die === m.die && !x.w && x.k !== 'workers'; });
  }
  function moves(G, stage) { var M = V.validMoves(G); return M.filter(function (m) { return allowed(G, stage, m, M); }); }
  function rival(G, stage) { return V.aiMove(G, 'easy', function (m, M) { return allowed(G, stage, m, M); }); }
  function playOut(G, stage) {   /* "I know this": the engine plays the rest of the stage for both */
    var n = 0; while (!G.over && G.phase < stage && n++ < 400) { var m = rival(G, stage); if (!m || !V.performMove(G, m).ok) break; }
    return G;
  }
  V.FIRST = { LAST: LAST, ROUNDS: ROUNDS, key: key, kinds: kinds, newGame: newGame, open: open, moves: moves, rival: rival, playOut: playOut };
})(VB);
if (typeof module !== 'undefined') module.exports = VB;

/* ---- the page: stages, the line of help, resume, "I know this" (ui.js calls FG while UI.first is set) ---- */
var FG = (function () {
  if (typeof document === 'undefined') return null;
  var F = VB.FIRST, KEY = 'vob_first';
  var NEW = {
    2: ['the ' + VB.colWord('castle') + ' and the workers.', 'A ' + VB.colWord('castle') + ' gives you a free die the moment you build it.', 'A worker turns a die one up or one down. You both get 2.'],
    3: ['goods, ' + VB.colWord('ship') + 's and animals.', 'A die sells all your crates of its number at once.', 'A ' + VB.colWord('ship') + ' loads a whole stall. Animals of one kind count again together.']
  };
  function st() { return UI.first.stage; }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.P && s.stage >= 1 && s.stage <= F.LAST ? s : null; } catch (e) { return null; } }
  function done() { try { return localStorage.getItem(KEY + '_done') === '1'; } catch (e) { return false; } }
  function save() { if (UI.first && st() <= F.LAST && !G.over) put(KEY, JSON.stringify({ stage: st(), told: UI.first.told, G: G })); }
  function begin(s) { startGame({ n: 2, mode: 'first', G: s.G, first: { stage: s.stage, told: s.told || {} }, ai: 'easy' }); }
  function start() { begin({ stage: 1, G: F.newGame(Date.now() & 0x7fffffff, VSTORY.rival.name.split(' ')[0]) }); }
  function resume() { var s = saved(); if (s) begin(s); else start(); }
  function full() { put(KEY, null); put(KEY + '_done', '1'); UI.lastOpts = { n: 2, ai: 'gentle', names: { 1: VSTORY.rival.name.split(' ')[0] } }; startGame(Object.assign({ told: true }, UI.lastOpts)); }
  /* a rule is said once, when it first matters; {k, t, el}: el = the one thing pointed at */
  function due() {
    var f = UI.first, t = f.told, p = me(), top = pend(), h = UI.die, hand = typeof h === 'number', say = function (k, text, el) { return t[k] ? null : { k: k, t: text, el: el }; };
    var c = F.key(), stored = p.store.some(function (x) { return x.t === c.col; });
    if (st() === 1) {
      if (!t.take && !p.store.length) return hand ? { k: null, t: 'Everything your ' + effDie(h) + ' can do is lit. Touch the ' + tlabel(litTile()) + '.', el: null } : { k: null, t: 'You rolled a ' + rolled(p) + '. Touch your ' + p.dice[0] + '.', el: '#die-0' };
      if (!t.build && stored && VB.placeTargets(p, p.store[0], 0).indexOf(c.i) >= 0 && !p.used[1]) return hand ? { k: null, t: 'Touch the lit space. This closes a field: ' + VB.openFields(G, 0).filter(function (x) { return x.id === c.reg; })[0].now + ' points.' } : { k: null, t: 'Now build it: your ' + p.dice[1] + ' fits the space numbered ' + c.num + '.', el: '#die-1' };
      if (p.used[0] && p.used[1]) return say('end', 'Both dice are used. End your turn.', '#endB');
      return hand ? null : say('goal', 'Full fields pay. Early seasons pay more. Take a die.', null);
    }
    if (top && top.t === 'castle') return say('castle', 'A free die! Any number: take, build or trade it.', null);
    if (p.used[0] && p.used[1] && !(top && top.t === 'ship')) return null;
    if (hand && (st() !== 2 || t.worker)) return null;
    if (st() === 2) return hand ? say('worker', 'A worker changes this die: touch + or \u2212.', '#up-' + h) : say('castleT', 'Look for a ' + VB.colWord('castle') + ': building it gives a free die.', '#mk .tilebtn[data-t="castle"]');
    if (top && top.t === 'ship') return say('ship', 'Your ' + VB.colWord('ship') + ' loads one stall. You also play earlier now.', null);
    return say('sell', 'Crates: your ' + VB.goodsTypes(p).join(' and ') + ' sell them, 2 points each.', '#goods .gbtn') || say('pas', 'Two tiles of the same animal in one meadow score together.', '#mk .tilebtn[data-t="pas"]') || say('shipT', 'A ' + VB.colWord('ship') + ' loads all crates of a stall.', '#mk .tilebtn[data-t="ship"]');
  }
  function litTile() { var m = lit().filter(function (x) { return x.k === 'take'; })[0]; return m ? G.depots[m.v][m.slot] : null; }
  function line() { var d = due(), was = UI.first.now; if (was && was.k && inHand() && (!d || d.k !== was.k)) UI.first.told[was.k] = 1; UI.first.now = d; return d ? d.t : ''; }
  function point() {   /* one ring, on the thing the line talks about */
    var d = UI.first && UI.first.now, e = d && d.el && myTurn() && document.querySelector(d.el); if (e) e.classList.add('vbpoint');
  }
  function after(m) {   /* after my move: what was said counts as told */
    var f = UI.first; if (!f) return; if (f.now && f.now.k) f.told[f.now.k] = 1; if (m.k === 'take') f.told.take = 1; if (m.k === 'place') f.told.build = 1;
  }
  function verdict() {
    var a = G.P[0].vp, b = G.P[1].vp, n = G.seats[1].name, x = srcOf(0), y = srcOf(1), up = a >= b, k = SRC_ORDER.slice().sort(function (i, j) { var d = function (q) { return ((x[q] || 0) - (y[q] || 0)) * (up ? 1 : -1); }; return d(j) - d(i); })[0], diff = Math.abs((x[k] || 0) - (y[k] || 0));
    if (a === b) return 'Level at ' + a + ' points.';
    return (up ? 'You lead ' + a + ' to ' + b : n + ' leads ' + b + ' to ' + a) + (diff ? ', because of ' + SRC_LBL[k] + ' (+' + diff + ').' : '.');
  }
  /* between two stages: what happened, what is new. Resolves when the player goes on */
  function stageEnd() {
    var s = st(), mines = 0; for (var c in G.P[0].estate) if (G.P[0].estate[c].t === 'mine') mines++;
    return new Promise(function (go) {
      var w = h('div.card.stagec', { role: 'dialog', 'aria-label': 'Stage ' + s + ' done' }), next = NEW[s + 1];
      w.appendChild(h('h2', { text: 'Part ' + s + ' of ' + (F.LAST + 1) + ' done' })); w.appendChild(h('p.big', { text: verdict() }));
      if (mines) w.appendChild(h('p', { text: 'Your ' + (mines > 1 ? mines + ' mines pay ' : 'mine pays ') + mines + ' silver. Mines pay after every season.' }));
      w.appendChild(h('p', {}, [h('b', { text: 'New: ' + next[0] })])); w.appendChild(h('ul', {}, next.slice(1).map(function (t) { return h('li', { text: t }); })));
      var on = function (skip) { $('#tv').hidden = true; UI.first.stage = s + 1; F.open(G, s + 1); if (skip) { know(); return; } go(); };
      w.appendChild(h('div.acts', {}, [h('button.btn', { type: 'button', id: 'stageB', text: 'Go on', onclick: function () { on(false); } }), h('button.btn.alt', { type: 'button', text: 'I know this', onclick: function () { on(true); } })]));
      var tv = $('#tv'); tv.innerHTML = ''; tv.appendChild(w); tv.onclick = null; tv.hidden = false;
    });
  }
  function know() {   /* skip: play the rest of this part out, then its end window (or the result) */
    var s = st(); UI.moveSeq++; gateOff(); UI.busy = false; UI.rv = UI.last = null; UI.across = null; F.playOut(G, s); UI.die = UI.sel = null; UI.undo = [];
    if (G.over) { render(); return gameOver(); }
    render(); stageEnd().then(function () { save(); render(); rollTray(); schedule(); });
  }
  return { start: start, saved: saved, resume: resume, done: done, save: save, full: full, line: line, point: point, after: after, stageEnd: stageEnd, know: know, verdict: verdict, clear: function () { put(KEY, null); put(KEY + '_done', '1'); } };
})();
