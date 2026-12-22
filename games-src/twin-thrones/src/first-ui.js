// Twin Thrones staged first game on the table: stages, one line of help, price reasons, undo, resume (design: FIRST-GAME.md). ui.js calls these hooks while U.first is set. (FLAG: none)
var TT_FG = (function () {
  var UI = TT_UI, U = UI.U, E = UI.E, BY = UI.BY, $ = UI.$, F = TT.FIRST, KEY = 'tt_first';
  var COLW = { blue: 'blue cards', green: 'green cards', yellow: 'yellow cards', coins: 'coins', mil: 'the war pawn', token: 'science bonuses', guild: 'guilds', wonder: 'wonders' };
  var NEXT = { 1: 'goods. Some cards pay for later cards.', 2: 'war and science, two more ways to win. Each city gets 7 coins.' };
  function st() { return U.first.stage; }
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.players && s.stage >= 1 && s.stage <= 4 ? s : null; } catch (e) { return null; } }
  function done() { try { return localStorage.getItem('tt_first_done') === '1'; } catch (e) { return false; } }
  function begin(stage, G, told, n, said) { U.first = { stage: stage, told: told || {}, n: n || 0, undo: [], said: said || {} }; U.firstKeep = true; U.firstG = G; UI.newGame('cpu'); }
  function start() { begin(1, F.newGame(Date.now() & 0x7fffffff)); }
  function resume() { var s = saved(); if (!s) { start(); return; } try { begin(s.stage, s.G, s.told, s.n, s.said); } catch (e) { console.error(e); store(KEY, null); start(); } }
  function full() { begin(4, null, U.first.told); }
  function save(G) { store(KEY, JSON.stringify({ stage: st(), told: U.first.told, n: U.first.n, said: U.first.said, G: G })); }
  function finished() { store('tt_first_done', '1'); store(KEY, null); }

  // ---- moves: before mine the table is remembered for Undo
  function legal(G) { return st() < 4 ? F.moves(G, st()) : E.validMoves(G); }
  function rival(G, rng) { return st() < 4 ? F.rival(G, st(), rng) : null; }
  function before(G) {
    var f = U.first; f.undo.push({ G: E.clone(G), told: E.clone(f.told), said: E.clone(f.said), n: f.n });
    if (f.now) f.told[f.now] = 1; f.now = null; f.sel = null; f.n++;
  }
  function canUndo() { return !!(U.first && U.first.undo.length && (UI.canAct() || U.rest)); }
  function undo() {
    if (!canUndo()) return; var f = U.first, u = f.undo.pop(); f.told = u.told; f.n = u.n; f.said = u.said; f.now = null;
    UI.reset(); U.G = u.G; U.logs.push('You took your last move back'); UI.render(); UI.after();
  }

  // ---- the one line of help: a rule once, when it first matters
  function cardOf(G, test) { var c = E.available(G).filter(function (x) { return test(BY[x.id]); })[0]; return c ? '#c' + c.i : null; }
  function due(G) {
    var f = U.first, t = f.told, s = f.stage, own = function (k, text, sel) { return t[k] ? null : { k: k, text: text, sel: sel }; };
    if (G.phase === 'draft') return own('draft', 'Pick a wonder. You can build it later for a big reward.');
    if (s === 1) {
      if (!f.n) return own('take', 'Take any glowing card. Blue cards give the points to win.', cardOf(G, function (c) { return c.col === 'blue'; }));
      if (legal(G).some(function (m) { return m.t === 'discard'; })) return own('broke', 'You cannot pay for any card, so sell one for ' + E.discardGain(G, 0) + ' coins.');
      return own('coins', 'Coins count too: every 3 coins are worth 1 point.', '#coins0');
    }
    if (s === 2) return own('goods', 'Brown cards make goods. Own wood and you never pay for it.', cardOf(G, function (c) { return c.prod && c.prod.wood; })) || own('sell', 'Selling pays ' + E.discardGain(G, 0) + ' coins, and your rival loses that card.');
    if (s === 3) return own('war', 'Red cards push the pawn toward your rival. Nine steps win.', '#mil') || own('sci', 'Six different green symbols win at once. Pairs earn a bonus.', cardOf(G, function (c) { return c.sci; }));
    var link = cardOf(G, function (c) { return E.buildInfo(G, 0, c).chain; });
    return own('wonder', "Any card can go under a wonder. You pay the wonder's price.", '#s0 .wrow') || (link && own('link', 'Free: a card you own links to this one.', link));
  }
  function line() {
    var G = U.G, f = U.first;
    if (G.pend.length) return G.mil ? 'You are behind in war, so you choose who starts.' : 'You took the last card, so you choose who starts.';
    var d = due(G); f.now = d ? d.k : null; f.sel = d ? d.sel : null;
    if (d) return d.text;
    if (U.hintShow) return 'The star marks a good card.';
    return G.phase === 'draft' ? 'Pick a wonder.' : reason(G);
  }
  function reason(G) {   // kept per turn, so the line never changes while I think
    var f = U.first, key = f.stage + ':' + f.n; if (f.said[key]) return f.said[key].text;
    var past = Object.keys(f.said).filter(function (k) { return k.indexOf(f.stage + ':') === 0; }).map(function (k) { return f.said[k]; });
    return (f.said[key] = F.reason(G, f.stage, past[past.length - 1], past.map(function (x) { return x.text; }))).text;
  }
  function ring() {
    document.querySelectorAll('.ruled').forEach(function (e) { e.classList.remove('ruled'); });
    var e = U.first && U.first.sel && UI.canAct() && document.querySelector(U.first.sel); if (e) e.classList.add('ruled');
    var h = $('hintbtn'); if (h) h.hidden = !!U.first;   // help comes by itself here: the line, and the star after 8 idle seconds
    var b = $('fgundo'); if (b) { b.hidden = !U.first; b.disabled = !canUndo(); }
  }

  // ---- what a card costs me, and why
  function why(G, c) {
    var bi = E.buildInfo(G, 0, c), have = G.players[0].coins, cost = Object.keys(c.cost).filter(function (r) { return r !== 'coin'; });
    if (bi.chain) return 'Free: a card you own links to it.';
    if (!bi.coins) return cost.length && st() > 1 ? 'Free: your city makes the ' + cost.join(' and ') + '.' : 'Free.';
    if (!bi.ok) return 'You need ' + bi.coins + (bi.coins === 1 ? ' coin' : ' coins') + ', you have ' + have + '.';
    if (st() === 1 || !bi.trade) return 'You pay ' + bi.coins + ' of your ' + have + (have === 1 ? ' coin' : ' coins') + '.';
    if (E.choiceProd(G, 0).length || cost.length > 2) return 'You pay ' + bi.coins + ' coins for what you lack.';
    var fp = E.fixedProd(G, 0), rp = E.fixedProd(G, 1), lack = cost.map(function (r) { return { r: r, n: c.cost[r] - (fp[r] || 0) }; }).filter(function (x) { return x.n > 0; });
    if (lack.length > 1) return 'You lack ' + lack.map(function (x) { return x.n + ' ' + x.r; }).join(', ') + ': pay ' + bi.coins + ' coins.';
    var u = E.unitPrice(G, 0, lack[0].r), each = u + (u === 1 ? ' coin' : ' coins') + (lack[0].n > 1 ? ' each' : '');
    return 'You lack ' + lack[0].n + ' ' + lack[0].r + ': ' + each + (u > 2 && rp[lack[0].r] ? ', as your rival makes it.' : '.');
  }

  // ---- the end of a stage, in words
  function verdict(G) {
    var a = E.score(G, 0), b = E.score(G, 1), w = G.over ? G.winner : a.total > b.total ? 0 : a.total < b.total ? 1 : -1, me = w === 0, x = me ? a : b, y = me ? b : a;
    if (G.reason === 'military') return me ? 'You won by war: the pawn reached the end.' : 'Your rival won by war: the pawn reached your city.';
    if (G.reason === 'science') return (me ? 'You' : 'Your rival') + ' won with six science symbols.';
    if (w < 0) return 'It is level at ' + a.total + ' points.';
    if (G.reason === 'tiebreak') return 'Level at ' + a.total + ' points. ' + (me ? 'You have' : 'Your rival has') + ' more blue points and wins.';
    var k = Object.keys(COLW).sort(function (i, j) { return (x[j] - y[j]) - (x[i] - y[i]); })[0], n = E.count(G, w, k), g = x[k] - y[k];
    var r = k === 'mil' ? 'the war pawn (+' + g + ')' : (n > 0 && k !== 'coins' ? n + ' ' + (n === 1 ? COLW[k].replace(/s$/, '') : COLW[k]) : COLW[k]) + ' (+' + g + ')';
    return (me ? 'You ' : 'Your rival ') + (G.over ? 'win' + (me ? '' : 's') : 'lead' + (me ? '' : 's')) + ' ' + x.total + ' to ' + y.total + ', because of ' + r + '.';
  }
  function windowHtml(G, skipped) {
    var s = st(), last = s === 3;
    var body = last ? '<p>This game is over. Stage 4 is a new full game with wonders. Both cities start empty.</p>' : '<p>Next: ' + NEXT[s] + '</p>' + (s === 2 ? '<p>Stage 3 ends this game. Stage 4 is a new full game with empty cities: play it or stop there.</p>' : '');
    var btn = last ? '<button class="btn" data-first-next="1">Play the full game</button><button class="btn alt" data-first-stop="1">Stop here</button>' : '<button class="btn" data-first-next="1">Go on</button>' + (s < 3 ? '<button class="btn alt" data-first-skip="1">I know this</button>' : '');
    return '<div id="fgend" role="dialog" aria-label="Stage ' + s + ' done"><h3>Stage ' + s + ' of 4 done</h3>' + (skipped ? '<p>Both cities were played on for you.</p>' : '') + '<p><b>' + verdict(G) + '</b></p>' + body + btn + '</div>';
  }
  // true = the stage is over and its window is up; the old, empty table stays until "Go on"
  function stageEnd(skipped) {
    var G = U.G, s = st(); if (s > 3 || !(G.over || G.age > s)) return false;
    U.disp = null; U.flips = null; U.sel = null; U.busy = true; U.hold = 'stage'; U.first.undo = []; U.first.sel = null; U.lastRival = []; U.marks = [];
    UI.cities(); UI.dock(); $('pyr').innerHTML = windowHtml(G, skipped); save(G); return true;
  }
  function next() {
    if (st() === 3) { full(); return; }
    var G = U.G, f = U.first; f.stage++; f.n = 0; F.open(G, st());
    U.hold = null; U.busy = false; UI.render(); UI.after();
  }
  function know() {   // "I know this": the real engine plays the rest of the stage for both sides; stage 3 ends in its own window too
    if (st() > 3) return; UI.reset(); var G = U.G; F.open(G, st()); F.playOut(G, st());
    UI.render(); stageEnd(true);
  }
  function click(q) {   // true = handled
    if (q('[data-first-go]')) { resume(); return true; }
    if (!U.first) return false;
    if (q('#fgundo')) { undo(); return true; }
    if (q('[data-know]')) { know(); return true; }
    if (q('[data-first-next]')) { next(); return true; }
    if (q('[data-first-stop]')) { UI.showStart(); return true; }   // the save stays: the title offers it again
    if (q('[data-first-skip]')) { var f = U.first; f.stage++; f.n = 0; F.open(U.G, st()); know(); return true; }
    return false;
  }
  if (typeof TT_TEST !== 'undefined') TT_TEST.first = function (stage, seed) {
    var G = F.newGame(seed == null ? 5 : seed); for (var s = 1; s < Math.min(stage, 4); s++) { F.playOut(G, s); F.open(G, s + 1); }
    begin(stage, stage < 4 ? G : null);
  };
  return { start: start, saved: saved, done: done, save: save, finished: finished, legal: legal, rival: rival, before: before, line: line, ring: ring, comment: F.comment, why: why, stageEnd: stageEnd, click: click };
})();
