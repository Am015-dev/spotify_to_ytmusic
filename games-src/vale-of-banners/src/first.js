/* Vale of Banners first game (playbook chapter 2; design: DESIGN-TURN.md): one whole real game for two against the easy neighbour, five seasons of five
   rounds, every tile, crate, worker and the back lane from the first second. Seasons 1 to 3 explain it bit by bit. Pure part: VB.FIRST. */
(function (V) {
  var LAST = 3;   /* the last season that explains something */
  function key() {   /* the first field: the smallest one that touches the castle, so two dice can close it */
    var home = V.CELLS[V.HOME], best = null;
    home.nb.forEach(function (c) { var r = V.REGIONS[V.CELLS[c].reg]; if (V.CELLS[c].col === 'castle') return; if (!best || r.cells.length < V.REGIONS[best.reg].cells.length) best = V.CELLS[c]; });
    return best;
  }
  function newGame(seed, rival) {
    var G = V.newGame({ n: 2, seed: seed, seats: [{ name: 'You', human: true }, { name: rival || 'Tobin', ai: 'easy' }] });
    var a = G.P[0], b = G.P[1], c = key(), d, from = 0, w = [a.workers, b.workers].sort(); a.arr = 99; b.arr = Math.min(b.arr, 98); G.order = [0, 1]; G.ti = 0;
    a.workers = w[0]; b.workers = w[1];   /* I begin, so I have the first player's worker */
    /* the first roll is kind: one die reaches a stall with the tile, the other the space it belongs on */
    for (d = 1; d <= 6 && !from; d++) if (G.depots[d].some(function (t) { return t && t.t === c.col; })) from = d;
    a.dice = [from || c.num % 6 + 1, c.num]; return G;
  }
  function rival(G) { return V.aiMove(G, 'easy'); }
  V.FIRST = { LAST: LAST, key: key, newGame: newGame, rival: rival };
})(VB);
if (typeof module !== 'undefined') module.exports = VB;

/* ---- the page: stages, the line of help, resume, "I know this" (ui.js calls FG while UI.first is set) ---- */
var FG = (function () {
  if (typeof document === 'undefined') return null;
  var F = VB.FIRST, KEY = 'vob_first2';
  var NEW = {
    2: [VB.colWord('castle') + 's and workers.', 'A ' + VB.colWord('castle') + ' gives you a free die the moment you build it.', 'A worker turns a die one up or one down.'],
    3: ['crates, ' + VB.colWord('ship') + 's, animals and the back lane.', 'A die sells all your crates of its number at once.', 'Silver buys one tile a turn in the back lane, without a die.', 'A ' + VB.colWord('ship') + ' loads a whole stall. Animals of one kind count again together.']
  };
  function st() { return UI.first.stage; }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.P && s.stage >= 1 && s.stage <= F.LAST ? s : null; } catch (e) { return null; } }
  function done() { try { return localStorage.getItem(KEY + '_done') === '1'; } catch (e) { return false; } }
  function save() { if (UI.first && st() <= F.LAST && !G.over) put(KEY, JSON.stringify({ stage: st(), told: UI.first.told, quiet: UI.first.quiet, G: G })); }
  function begin(s) { startGame({ n: 2, mode: 'first', G: s.G, first: { stage: s.stage, told: s.told || {}, quiet: s.quiet }, ai: 'easy' }); }
  function start() { begin({ stage: 1, G: F.newGame(Date.now() & 0x7fffffff, VSTORY.rival.name.split(' ')[0]) }); }
  function resume() { var s = saved(); if (s) begin(s); else start(); }
  function full() { put(KEY, null); put(KEY + '_done', '1'); UI.lastOpts = { n: 2, ai: 'gentle', names: { 1: VSTORY.rival.name.split(' ')[0] } }; startGame(Object.assign({ told: true }, UI.lastOpts)); }
  /* a rule is said once, when it first matters; {k, t, el}: el = the one thing pointed at, lit = all the things that give points */
  function due() {
    var f = UI.first, t = f.told, p = me(), top = pend(), h = UI.die, hand = typeof h === 'number', say = function (k, text, el, lit) { return t[k] ? null : { k: k, t: text, el: el, lit: lit }; };
    if (f.quiet) return null;
    if (top && top.t === 'castle') return say('castle', 'A free die! Any number: take, build or trade it.', null);
    if (top && top.t === 'ship') return say('ship', 'Your ' + VB.colWord('ship') + ' loads one stall. You also play earlier now.', null);
    if (top) return null;
    if (st() === 1) {
      var c = F.key(), stored = p.store.some(function (x) { return x.t === c.col; });
      if (!t.take && !p.store.length) return hand ? { k: null, t: 'Everything your ' + effDie(h) + ' can do is lit. Take a tile.', el: null } : say('aim', 'Most points win. Full fields pay most, and early pays more.', null, '#es .ftag,.seas.now,.och[data-seat="0"],.ptab,.plan .fld');
      if (!t.build && stored && VB.placeTargets(p, p.store[0], 0).indexOf(c.i) >= 0 && !p.used[1]) return hand ? { k: null, t: 'Touch the lit space. This closes a field: ' + VB.openFields(G, 0).filter(function (x) { return x.id === c.reg; })[0].now + ' points.' } : { k: null, t: 'Now build it: your ' + p.dice[1] + ' fits the space numbered ' + c.num + '.', el: '#die-1' };
      if (p.used[0] && p.used[1]) return say('end', 'Both dice are used. End your turn.', '#endB');
      return hand ? null : say('goal', 'Full fields pay. Early seasons pay more. Take a die.', null);
    }
    if (p.used[0] && p.used[1] || hand && (st() !== 2 || t.worker || !workersLeft())) return null;
    if (st() === 2) return hand ? say('worker', 'A worker changes this die: touch + or \u2212.', '#up-' + h) : say('castleT', 'Look for a ' + VB.colWord('castle') + ': building it gives a free die.', '#mk .tilebtn[data-t="castle"]');
    return (VB.goodsTypes(p).length ? say('sell', 'Crates: your ' + VB.goodsTypes(p).join(' and ') + ' sell them, 2 points each.', '#goods .gbtn') : null) || say('pas', 'Two tiles of the same animal in one meadow score together.', '#mk .tilebtn[data-t="pas"]') || say('shipT', 'A ' + VB.colWord('ship') + ' loads all crates of a stall.', '#mk .tilebtn[data-t="ship"]') ||
      say('back', 'Silver buys one tile a turn here, no die needed.', '#lane') || say('lore', 'Lore tiles bend a rule or pay at the end.', '#mk .tilebtn[data-t="know"]');
  }
  function line() { var d = due(), was = UI.first.now; if (was && was.k && inHand() && (!d || d.k !== was.k)) UI.first.told[was.k] = 1; UI.first.now = d; return d ? d.t : ''; }
  function point() {   /* one ring, on the thing the line talks about */
    var d = UI.first && UI.first.now, e = d && d.el && myTurn() && document.querySelector(d.el); if (e) e.classList.add('vbpoint');
    if (d && d.lit && myTurn()) document.querySelectorAll(d.lit).forEach(function (x) { x.classList.add('vblit'); });
  }
  function after(m) {   /* after my move: what was said counts as told */
    var f = UI.first; if (!f) return; if (f.now && f.now.k) f.told[f.now.k] = 1; if (m.k === 'take') f.told.take = 1; if (m.k === 'place') f.told.build = 1;
  }
  function verdict() {
    var a = G.P[0].vp, b = G.P[1].vp, n = G.seats[1].name, x = srcOf(0), y = srcOf(1), up = a >= b, k = SRC_ORDER.slice().sort(function (i, j) { var d = function (q) { return ((x[q] || 0) - (y[q] || 0)) * (up ? 1 : -1); }; return d(j) - d(i); })[0], diff = Math.abs((x[k] || 0) - (y[k] || 0));
    if (a === b) return 'Level at ' + a + ' points.';
    return (up ? 'You lead ' + a + ' to ' + b : n + ' leads ' + b + ' to ' + a) + (diff ? ', because of ' + SRC_LBL[k] + ' (+' + diff + ').' : '.');
  }
  /* between two seasons: what happened, what is explained next. Resolves when the player goes on */
  function stageEnd() {
    var s = st(), mines = 0; for (var c in G.P[0].estate) if (G.P[0].estate[c].t === 'mine') mines++;
    return new Promise(function (go) {
      var w = h('div.card.stagec', { role: 'dialog', 'aria-label': 'Season ' + s + ' done' }), next = NEW[s + 1];
      w.appendChild(h('h2', { text: 'Season ' + s + ' of ' + G.nPhases + ' done' })); w.appendChild(h('p.big', { text: verdict() }));
      if (mines) w.appendChild(h('p', { text: 'Your ' + (mines > 1 ? mines + ' mines pay ' : 'mine pays ') + mines + ' silver. Mines pay after every season.' }));
      w.appendChild(h('p', {}, [h('b', { text: 'Now explained: ' + next[0] })])); w.appendChild(h('ul', {}, next.slice(1).map(function (t) { return h('li', { text: t }); })));
      var on = function (q) { $('#tv').hidden = true; UI.first.stage = s + 1; UI.first.quiet = q; go(); };
      w.appendChild(h('div.acts', {}, [h('button.btn', { type: 'button', id: 'stageB', text: 'Go on', onclick: function () { on(false); } }), h('button.btn.alt', { type: 'button', text: 'I know this', onclick: function () { on(true); } })]));
      var tv = $('#tv'); tv.innerHTML = ''; tv.appendChild(w); tv.onclick = null; tv.hidden = false;
    });
  }
  function explains() { return UI.first && !UI.first.quiet && UI.first.stage <= F.LAST && G.phase < F.LAST; }
  function know() { UI.first.quiet = true; save(); render(); }   /* only the explaining stops */
  return { start: start, saved: saved, resume: resume, done: done, save: save, full: full, line: line, point: point, after: after, stageEnd: stageEnd, explains: explains, know: know, verdict: verdict, clear: function () { put(KEY, null); put(KEY + '_done', '1'); } };
})();
