// Twin Thrones staged first game on the table: stages, one line of help, price reasons, undo, resume (design: FIRST-GAME.md). ui.js calls these hooks while U.first is set. (FLAG: none)
var TT_FG = (function () {
  var UI = TT_UI, U = UI.U, E = UI.E, BY = UI.BY, $ = UI.$, F = TT.FIRST, KEY = 'tt_first2';
  var COLW = { blue: 'blue cards', green: 'green cards', yellow: 'yellow cards', coins: 'coins', mil: 'the war pawn', token: 'science bonuses', guild: 'guilds', wonder: 'wonders' };
  var NEXT = { 1: 'war and science, two more ways to win. Wonders cost less with goods you make.', 2: 'the last 20 cards. Purple guild cards pay for whole cities.' };
  var AIM = 'Most points win. Nine war steps or six symbols win outright.';
  function st() { return U.first.stage; }
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.players && s.stage >= 1 && s.stage <= 3 && !s.G.over ? s : null; } catch (e) { return null; } }
  function done() { try { return localStorage.getItem('tt_first_done') === '1'; } catch (e) { return false; } }
  function begin(stage, G, told, n, said, quiet) { U.first = { stage: stage, told: told || {}, n: n || 0, undo: [], said: said || {}, quiet: quiet }; U.firstKeep = true; U.firstG = G; UI.newGame('cpu'); }
  function start() { begin(1, F.newGame(Date.now() & 0x7fffffff)); }
  function resume() { var s = saved(); if (!s) { start(); return; } try { begin(s.stage, s.G, s.told, s.n, s.said, s.quiet); } catch (e) { console.error(e); store(KEY, null); start(); } }
  function save(G) { store(KEY, JSON.stringify({ stage: st(), told: U.first.told, n: U.first.n, said: U.first.said, quiet: U.first.quiet, G: G })); }
  function finished() { store('tt_first_done', '1'); store(KEY, null); }

  // ---- moves: before mine the table is remembered for Undo
  function rival(G, rng) { return F.rival(G, st(), rng); }
  function before(G) {
    var f = U.first; f.undo.push({ G: E.clone(G), told: E.clone(f.told), said: E.clone(f.said), n: f.n });
    if (f.now) f.told[f.now] = 1; f.now = null; f.sel = null; f.n++; f.seen = 0;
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
    if (f.quiet) return null;
    if (!t.aim) return own('aim', AIM, null);
    var up = E.validMoves(G), link = cardOf(G, function (c) { return E.buildInfo(G, 0, c).chain; }), blue = cardOf(G, function (c) { return c.col === 'blue'; });
    if (!up.some(function (m) { return m.t !== 'discard'; })) { var b = own('broke', 'You cannot pay for any card, so sell one for ' + E.discardGain(G, 0) + ' coins.'); if (b) return b; }
    var r = link && own('link', 'Free: a card you own links to this one.', link) || up.some(function (m) { return m.t === 'wonder'; }) && own('wonder', "Any card can go under a wonder. You pay the wonder's price.", '#s0 .wrow');
    if (r) return r;
    var br = E.available(G).filter(function (x) { return BY[x.id].col === 'brown' && BY[x.id].prod; })[0], res = br && Object.keys(BY[br.id].prod)[0];
    if (s === 1) return (br && own('goods', BY[br.id].nm + ' makes ' + res + '. Then ' + res + ' is free for you.', '#c' + br.i)) || (blue && own('blue', 'Blue cards give the most points.', blue)) || own('sell', 'Selling pays ' + E.discardGain(G, 0) + ' coins, and your rival loses that card.') || own('coins', 'Coins count too: every 3 coins are worth 1 point.', '#coins0');
    if (s === 2) return own('war', 'Red cards push the pawn toward your rival. Nine steps win.', '#mil') || own('sci', 'Six different green symbols win at once. Pairs earn a bonus.', cardOf(G, function (c) { return c.sci; }));
    var gd = cardOf(G, function (c) { return c.guild; }); return gd && own('guild', 'Purple guilds count the city that has more, yours or theirs.', gd);
  }
  // what a quiet part is, in one line: a tap on it before its stage
  function tell(k) {
    if (st() !== 1 || U.first.quiet) return null;
    return k === 'mil' ? 'War track: red cards push the pawn. Nine steps win at once.' : k === 'bonus' ? 'Science bonus: two equal green symbols earn you one.' : null;
  }
  function line() {
    var G = U.G, f = U.first;
    if (G.pend.length) return G.mil ? 'You are behind in war, so you choose who starts.' : 'You took the last card, so you choose who starts.';
    var lose = F.danger(G); if (lose) { f.now = null; f.sel = null; return lose; }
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
    document.querySelectorAll('.lit').forEach(function (e) { e.classList.remove('lit'); });
    var sel = U.first && UI.canAct() && U.first.sel;   // one thing: a red ring; the first text names all ways to win: each of them gets a gold one
    if (sel && sel.join) document.querySelectorAll(sel.join()).forEach(function (e) { e.classList.add('lit'); }); else { var e = sel && document.querySelector(sel); if (e) e.classList.add('ruled'); }
    var h = $('hintbtn'); if (h) h.hidden = !!U.first;   // help comes by itself here: the line only; the star never comes by itself
    var f = U.first, b = $('fgundo'), k = $('fgknow'), none = f && !f.quiet && !f.undo.length; b.hidden = !f; b.disabled = !canUndo(); b.classList.toggle('none', !!none); k.hidden = !none || U.hold === 'stage';   // a phone has one place for both
  }

  // ---- what a card costs me, and why
  function why(G, c) {
    var bi = E.buildInfo(G, 0, c), have = G.players[0].coins, cost = Object.keys(c.cost).filter(function (r) { return r !== 'coin'; });
    if (bi.chain) return 'Free: a card you own links to it.';
    if (!bi.coins) return cost.length && !c.guild ? 'Free: your city makes the ' + cost.join(' and ') + '.' : 'Free.';
    if (!bi.ok) return 'You need ' + bi.coins + (bi.coins === 1 ? ' coin' : ' coins') + ', you have ' + have + '.';
    if (c.guild || !bi.trade) return 'You pay ' + bi.coins + ' of your ' + have + (have === 1 ? ' coin' : ' coins') + '.';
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
  function windowHtml(G) {
    return '<div id="fgend" role="dialog" aria-label="Age ' + st() + ' done"><h3>Age ' + st() + ' of 3 done</h3><p><b>' + verdict(G) + '</b></p><p>Next: ' + NEXT[st()] + '</p><button class="btn" data-first-next="1">Go on</button><button class="btn alt" data-know="1">No more tips</button></div>';
  }
  // true = an age is over and its window is up; the old, empty table stays until "Go on"
  function stageEnd() {
    var G = U.G, s = st(); if (G.over || s > 2 || G.age <= s) return false; if (U.first.quiet) { U.first.stage = G.age; U.first.n = 0; return false; }
    U.disp = null; U.flips = null; U.sel = null; U.busy = true; U.hold = 'stage'; U.first.undo = []; U.first.sel = null; U.lastRival = []; U.marks = [];
    UI.cities(); UI.dock(); UI.instr(0, 'Tap Go on for the next age.'); $('pyr').innerHTML = windowHtml(G); save(G); return true;
  }
  function next() { U.first.stage++; U.first.n = 0; U.hold = null; U.busy = false; UI.render(); UI.after(); }
  function know() { U.first.quiet = true; if (U.hold === 'stage') next(); else { save(U.G); UI.render(); } }   // no more explaining; the game itself goes on
  function click(q) {   // true = handled
    if (q('[data-first-go]')) { resume(); return true; }
    if (!U.first) return false;
    if (q('#fgundo')) { undo(); return true; }
    if (q('[data-know]')) { know(); return true; }
    if (q('[data-first-next]')) { next(); return true; }
    return false;
  }
  if (typeof TT_TEST !== 'undefined') TT_TEST.first = function (stage, seed) {
    var G = F.newGame(seed == null ? 5 : seed); var r = function () { return E.rnd(G); };
    while (G.age < stage && !G.over) E.apply(G, F.rival(G, G.age, r));
    if (G.pend.length) E.apply(G, { t: 'first', who: 0 });
    begin(stage, G, stage > 1 ? { aim: 1 } : null);
  };
  return { start: start, saved: saved, done: done, save: save, finished: finished, tell: tell, rival: rival, before: before, line: line, ring: ring, comment: F.comment, why: why, stageEnd: stageEnd, click: click };
})();
