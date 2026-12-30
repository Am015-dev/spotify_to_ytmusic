// Twin Thrones staged first game on the table (texts of the stages: stages.js): windows, one line of help, price reasons, undo, resume (design: FIRST-GAME.md). ui.js calls these hooks while U.first is set. (FLAG: none)
var TT_FG = (function () {
  var UI = TT_UI, U = UI.U, E = UI.E, BY = UI.BY, $ = UI.$, F = TT.FIRST, S = TT_STAGES, KEY = 'tt_first2';
  var COLW = { blue: 'blue cards', green: 'green cards', yellow: 'yellow cards', coins: 'coins', mil: 'the war pawn', token: 'science bonuses', guild: 'guilds', wonder: 'wonders' };
  var AIM = 'Most points win. Nine war steps or six symbols win outright.';
  function st() { return U.first.stage; }
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function saved() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.players && s.stage >= 1 && s.stage <= S.N && !s.G.over ? s : null; } catch (e) { return null; } }
  function done() { try { return localStorage.getItem('tt_first_done') === '1'; } catch (e) { return false; } }
  function begin(stage, G, told, n, said, quiet, opened) { U.first = { opened: opened, stage: stage, told: told || {}, n: n || 0, undo: [], said: said || {}, quiet: quiet }; U.firstKeep = true; U.firstG = G; UI.newGame('cpu'); }
  function start() { begin(1, F.deal(Date.now() & 0x7fffffff)); }
  function resume() { var s = saved(); if (!s) { start(); return; } try { begin(s.stage, s.G, s.told, s.n, s.said, s.quiet, s.opened); } catch (e) { console.error(e); store(KEY, null); start(); } }
  function save(G) { store(KEY, JSON.stringify({ stage: st(), told: U.first.told, n: U.first.n, said: U.first.said, quiet: U.first.quiet, opened: U.first.opened, G: G })); }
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
  function pay(G, t, own) {   // what a card costs me: from the bank, dearer through the rival, cheaper through a yellow card
    if (E.choiceProd(G, 0).length) return null;
    var fp = E.fixedProd(G, 0), up = E.available(G), L = up.map(function (x) { var c = BY[x.id], bi = E.buildInfo(G, 0, c); if (bi.chain || !bi.trade) return null; var r = Object.keys(c.cost).filter(function (k) { return k !== 'coin' && c.cost[k] > (fp[k] || 0); })[0]; return r && { i: x.i, r: r, u: E.unitPrice(G, 0, r) }; }).filter(Boolean);
    var d = L.filter(function (x) { return x.u > 2; })[0], b = L.filter(function (x) { return x.u === 2; })[0], y = up.filter(function (x) { return BY[x.id].price; })[0];
    return d && own('dear', 'Your rival makes ' + d.r + ', so each costs you ' + d.u + ' coins.', '#c' + d.i) || y && own('cheap', BY[y.id].nm + ': ' + BY[y.id].price.join(' and ') + (BY[y.id].price.length > 1 ? ' cost' : ' costs') + ' you only 1 coin now.', '#c' + y.i) || b && own('trade', 'You lack ' + b.r + ': the bank sells each for 2 coins.', '#c' + b.i);
  }
  function due(G) {
    var f = U.first, t = f.told, s = f.stage, own = function (k, text, sel) { return t[k] ? null : { k: k, text: text, sel: sel }; };
    if (f.quiet) return null;
    if (!t.aim) return own('aim', AIM, null);
    var up = E.validMoves(G), link = cardOf(G, function (c) { return E.buildInfo(G, 0, c).chain; }), blue = cardOf(G, function (c) { return c.col === 'blue'; });
    if (!up.some(function (m) { return m.t !== 'discard'; })) { var b = own('broke', 'You cannot pay for any card, so sell one for ' + E.discardGain(G, 0) + ' coins.'); if (b) return b; }
    var r = link && own('link', 'Free: a card you own links to this one.', link) || up.some(function (m) { return m.t === 'wonder'; }) && (own('wonders', 'Your four wonders are big prizes. The coin shows the price.', '#s0 .wrow') || own('wonder', "Any card can go under a wonder. You pay the wonder's price.", '#s0 .wrow'));
    if (r) return r;
    var me = E.sciCounts(G, 0), pr = s >= 2 && G.tokensUp.length && E.available(G).filter(function (x) { var c = BY[x.id]; return c.sci && me[c.sci] === 1 && G.players[0].pairs.indexOf(c.sci) < 0 && E.buildInfo(G, 0, c).ok; })[0];
    r = pr && own('pair', BY[pr.id].nm + ' makes a pair of symbols: you pick a bonus token.', '#c' + pr.i); if (r) return r;
    var br = E.available(G).filter(function (x) { return BY[x.id].col === 'brown' && BY[x.id].prod && !E.fixedProd(G, 0)[Object.keys(BY[x.id].prod)[0]]; })[0], res = br && Object.keys(BY[br.id].prod)[0];
    if (s === 1) r = (br && own('goods', BY[br.id].nm + ' makes ' + res + '. Then ' + res + ' is free for you.', '#c' + br.i)) || (t.goods && (r = pay(G, t, own)) && r.k === 'trade' ? r : null) || own('wonders', 'Your four wonders are big prizes. The coin shows the price.', '#s0 .wrow') || (blue && own('blue', 'Blue cards give the most points.', blue)) || own('sell', 'Selling pays ' + E.discardGain(G, 0) + ' coins, and your rival loses that card.') || own('coins', 'Coins count too: every 3 coins are worth 1 point.', '#coins0');
    if (s === 2) r = own('war', 'Red cards push the pawn toward your rival. Nine steps win.', '#mil') || own('loot', 'Reach a coin mark on the right: your rival loses those coins.', '#mil') || own('sci', 'Six different green symbols win at once. Pairs earn a bonus.', cardOf(G, function (c) { return c.sci; })) || (G.tokensUp.length ? own('bonus', 'Two equal green symbols buy one of these bonus tokens.', ['#bonusp', '#tokrow .tok:not(.gone)']) : null);
    var gd = s === 3 && cardOf(G, function (c) { return c.guild; }); if (gd) r = own('guild', 'Purple guilds count the city that has more, yours or theirs.', gd);
    if (s === 4) r = own('last', 'No more ages: goods cards bring you no points now.', null) || own('score', 'Tap your points above to see where they come from.', '#pts0');
    return r || pay(G, t, own) || (s === 4 || !S.met(G, s) ? own('goal' + s, 'Your goal: ' + S.goal(s), null) : null);
  }
  // what a quiet part is, in one line: a tap on it before its stage
  function tell(k) {
    if (st() !== 1 || U.first.quiet) return null;
    return k === 'mil' ? 'War track: red cards push the pawn. Stage 2 explains it.' : k === 'bonus' ? 'Bonus tokens: two equal green symbols earn one. Stage 2 explains it.' : null;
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
    var f = U.first, b = $('fgundo'), k = $('fgknow'), none = f && !f.quiet && !f.undo.length; b.hidden = !f; b.disabled = !canUndo(); b.classList.toggle('none', !!none); k.hidden = !none || U.hold === 'stage'; label();   // a phone has one place for both
  }

  // "Stage 1 of 4": in the head on a laptop, inside the message box on a phone (css), all the time
  function label() {
    var h = $('fgstage'), x = document.querySelector('#instr .tx'), t = U.first ? S.title(st()) : ''; h.hidden = !t; if (h.textContent !== t) h.textContent = t;
    if (x) { if (t) x.dataset.st = t; else delete x.dataset.st; }
  }

  // ---- what a card costs me, and why
  function wins(G, c) { var x = E.available(G).filter(function (q) { return q.id === c.id; })[0], g; if (!x || !(c.shields || c.sci) || !E.buildInfo(G, 0, c).ok) return false; g = E.clone(G); E.apply(g, { t: 'build', i: x.i }); return !!g.over && g.winner === 0 && /^(military|science)$/.test(g.reason); }
  function why(G, c) {
    if (wins(G, c)) return 'Build it: this wins the game at once.';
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
  // the two windows of a stage. true = one is up and the game waits. Done: the old, empty table stays. Open: on the new table, the free cards in sight
  function stageEnd() {
    var G = U.G, s = st(), end = S.over(G, s); if (G.over || !end && (U.first.opened || U.first.quiet)) return false;
    U.disp = null; U.flips = null; U.sel = null; U.busy = true; U.hold = 'stage'; U.first.undo = []; U.first.now = null; U.first.sel = null; U.lastRival = []; U.marks = [];
    UI.cities(); UI.dock(); UI.instr(0, end ? 'Read the card, then tap Start stage ' + (s + 1) + '.' : 'Read the card, then tap Start.');
    if (end) $('pyr').innerHTML = S.doneHtml(G, s, verdict(G)); else $('pyr').insertAdjacentHTML('beforeend', S.openHtml(G, s));
    save(G); return true;
  }
  function next(quiet) {   // quiet = the stage that comes is not explained
    var f = U.first; if (S.over(U.G, f.stage)) { f.stage++; f.n = 0; f.quiet = !!quiet; f.opened = true; } else { f.opened = true; f.quiet = !!quiet; }   // the done card already told what is new: no second card
    U.hold = null; U.busy = !f.opened && !f.quiet; UI.render(); UI.after();   // busy: no sheet asks who starts behind the opening window
  }
  function know() { if (U.hold === 'stage') next(true); else { U.first.quiet = true; save(U.G); UI.render(); } }   // no more explaining in this stage; the game itself goes on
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
    while ((stage > 3 ? !S.over(G, 3) : G.age < stage) && !G.over) E.apply(G, F.rival(G, G.age, r));
    if (G.pend.length) E.apply(G, { t: 'first', who: 0 });
    begin(stage, G, stage > 1 ? { aim: 1 } : null, 0, null, false, true);
  };
  return { start: start, saved: saved, done: done, save: save, finished: finished, tell: tell, rival: rival, before: before, line: line, ring: ring, comment: F.comment, why: why, row: S.row, stageEnd: stageEnd, click: click };
})();
