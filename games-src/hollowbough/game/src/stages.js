// ===================== the first game in four stages, on the page: chip, cards, the one line, its own save, the result (rules and deal: first.js) =====================
const FG = (() => {
  const F = HB.FIRST, KEY = 'hb_first4', NAME = [0, 'First card', 'Meadow', 'Spring', 'Summer'];
  const on = () => !!(G && G.fg), st = () => G.fg.stage, me = () => G.players[0], rv = () => G.players[1].name, pt = n => n + (n === 1 ? ' point' : ' points');
  const idOf = k => { for (let i = 0; i < HB.NCARDS; i++) if (HB.cardKey(i) === k) return i; }, nm = k => cname(idOf(k)), short = k => nm(k).split(' ').pop(), base = k => D.basic.findIndex(b => b.key === k);
  const inHand = k => me().hand.find(id => HB.cardKey(id) === k), inMead = k => G.meadow.find(id => id >= 0 && HB.cardKey(id) === k);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
  const done = () => get(KEY + '_done') === '1';
  const saved = () => { try { const s = JSON.parse(get(KEY)); return s && s.G && s.G.fg && s.G.phase !== 'over' ? s.G : null; } catch (e) { return null; } };
  const mine = () => on() && G.phase !== 'over' && HB.actor(G) === 0;
  let wait = false;   // a stage is over: its card is on the way, the table holds still

  // ---- start, go on, the full game
  function start() { UI.camp = null; UI.seed = F.SEED; newGame('first', { np: 2, level: 'easy' }); save(); open(); }
  function go() { const g = saved(); if (!g) return start(); UI.camp = null; UI.pvTab = null; rivalClear(); loadState({ G: g, mode: 'first', cfg: { mode: 'first', np: 2, level: 'easy' } }); if (mine() && !G.q && F.over(G)) end(); else open(); schedule(); }
  function full() { UI.cards = []; newGame('vs', { np: 2, level: 'easy', boxes: {} }); }
  function to(s) { G.fg = { stage: s, s0: F.snap(G), told: G.fg.told, prod: null }; save(); }
  function skip(n) { UI.cards = []; to(Math.min(4, st() + n)); open(); }

  // ---- the two cards of a stage
  const allot = () => F.has(G, 'bramble_allotment');
  function news(s) {
    const r = rv();
    return s === 1 ? ['Build a woodland city. Every card in it gives points. Most points win.', 'A turn is one thing: send a worker for goods, or build one card.', 'Goods pay for cards: twigs, resin, pebbles, berries.']
      : s === 2 ? ['The meadow has 8 cards. You and ' + r + ' can both build them.', 'Some critters live in a building. If you have it, they move in free.', 'Workers all out? Prepare: they come home and the next season starts.']
      : s === 3 ? ['Each new season brings more workers.', 'Green cards pay you again in Spring and in Autumn.', 'Goals: with 3 blue cards, say, send a worker there for 3 points. Only the first player gets it.']
      : (me().season < 1 ? ['Play on to the end of Summer on your own.'] : []).concat(['Summer: one more worker, and you take up to 2 meadow cards into your hand.', 'Out of moves? Pass. When both have passed, points are counted.', 'This first game ends after Summer. The full game goes on to Autumn.']);
  }
  function aim(s) {
    return s === 1 ? 'build the ' + nm('bramble_allotment') + '. It costs ' + costText(cdef(idOf('bramble_allotment')).cost) + '.'
      : s === 2 ? (allot() && inMead('goodwife_vole') != null ? 'let the ' + nm('goodwife_vole') + ' move in, then Prepare for Spring.' : 'build one more card, then Prepare for Spring.')
      : s === 3 ? 'send all your workers and build as much as you can. Blue cards lead to a goal.' : 'more points than ' + rv() + '.';
  }
  const ul = l => h('ul', l.map(t => h('li', t))), alt = (label, n) => ({ label, a: 'fgskip', cls: 'alt', at: { 'data-n': n } });
  function open() {
    const s = st(), pic = [0, 'bramble_allotment', 'goodwife_vole', 'chronicle_owl'][s];
    UI.cards = []; pushCard({ kind: 'stage', title: 'Stage ' + s + ' of 4: ' + NAME[s], body: () => h('div', pic ? h('div.fgpic', cardEl(idOf(pic), 92)) : null, ul(news(s)), h('p.fgaim', h('b', 'Your goal: '), aim(s))),
      buttons: [{ label: 'Start', a: 'cont' }].concat(s < 4 ? [alt('I know this', 1)] : []) });
  }
  const lead = () => { const a = F.points(G, 0), b = F.points(G, 1); return a === b ? 'Level at ' + pt(a) + '.' : a > b ? 'You lead ' + a + ' to ' + b + '.' : rv() + ' leads ' + b + ' to ' + a + '.'; };
  function did(s) {
    const p = me(), s0 = G.fg.s0, nw = p.city.filter(e => !s0.city.includes(e.id)), o = [], g = F.goal(G);
    if (nw.length) o.push('You built ' + nw.map(e => cname(e.id) + ' (' + pt(cdef(e.id).pts) + ')').join(', ') + '.'); else o.push('No new card this time. You still can: cards are your points.');
    if (s === 1 && nw.some(e => HB.cardKey(e.id) === 'bramble_allotment')) o.push('It gave 1 berry at once. Green cards pay again in Spring.');
    if (s === 2) { if (allot() && p.city.some(e => e.occ)) o.push('A critter moved into its building free.'); const got = G.fg.prod && costText(G.fg.prod); o.push('You have ' + p.workers + ' workers now.' + (got ? ' Your green cards gave ' + got + '.' : '')); }
    const won = G.bev.filter(e => e.o === 0).map(e => D.basicEvents[e.k]); if (s === 3) won.forEach(e => o.push('You claimed ' + e.name + ': ' + pt(e.pts) + '.'));
    if (s === 3 && g) o.push((won.length ? 'Next goal: ' : 'Nearest goal: ') + g.e.name + '. You have ' + g.n + ' of ' + g.need + ' ' + g.colour + ' cards.');
    return o;
  }
  function end() {
    const s = st(); snd('season', { vol: .5 });
    UI.cards = []; pushCard({ kind: 'stagedone', title: 'Stage ' + s + ' done', body: () => h('div', ul(did(s)), h('p.fglead', lead()), h('p', 'Next: ', h('b', 'Stage ' + (s + 1) + ' of 4: ' + NAME[s + 1]))),
      buttons: [{ label: 'Go on', a: 'cont' }].concat(s < 3 ? [alt('I know this: skip stage ' + (s + 1), 2)] : []), onDone: () => { to(s + 1); open(); } });
  }
  // at the start of my turn: over? then its card comes when the rival's move has been seen
  function check() {
    if (!mine() || UI.cards.length || G.q || UI.hold || !F.over(G)) return false;
    if (wait) return true; const g = G; wait = true; clearTimeout(UI.tm);
    setTimeout(() => { wait = false; if (G !== g || !UI.started || UI.cards.length) return; if (F.over(G)) end(); else schedule(); }, ANIM ? 1100 : 0); return true;
  }

  // ---- the one line: a rule when it first matters, with its reason; the thing itself ringed. ring / lit = elements
  const once = k => { const t = G.fg.told; if (t[k] == null) t[k] = G.turn; return t[k] === G.turn; };
  const tab = () => pvTall() ? UI.pvTab || 'places' : null, T = tg => UI.tgEls && UI.tgEls[tg], tabEl = k => document.querySelector('#bd .pv-tab[data-v="' + k + '"]');
  const cards = f => [...document.querySelectorAll('#bd .hc,#bd .mc')].filter(e => e.dataset.id && f(+e.dataset.id));
  function due() {
    if (!mine() || UI.cards.length || wait) return null;
    const p = me(), s = st(), mm = myMoves(), W = availW(p), say = (t, ring, lit) => ({ t, ring, lit }), can = mm.filter(m => m.type === 'play'), wk = mm.filter(m => m.type === 'worker'), prep = mm.some(m => m.type === 'prepare');
    if (G.q) { const n = qLeft(G.q); return s === 4 && G.q.kind === 'meadow' && /^Summer/.test(G.q.title) ? say('Take a card you can pay for later: ' + n + ' left.') : null; }
    if (UI.sel) return UI.sel.ms.some(m => m.how === 'occupy') ? say('Choose the free way: the building is the home.') : say(UI.sel.ms[0].type === 'play' ? 'Choose how to pay for this card.' : 'Choose one of these.');
    if (s === 1) {
      const al = inHand('bramble_allotment'), name = short('bramble_allotment'), tw = 'w:basic:' + base('basic_twig_heap'), el = al != null && document.querySelector('#bd .hc[data-id="' + al + '"]');
      if (al != null) {
        if (can.some(m => m.card === al)) return say('You can pay the ' + name + ' now. Tap it to build.', T('p:hand:' + al));
        if (p.res.twig < 2 && wk.some(m => tgOf(m) === tw)) return say('Send a worker to ' + D.basic[base('basic_twig_heap')].name + ': 3 twigs for your ' + name + '.', T(tw), [el]);
        if (p.res.twig >= 2 && !p.res.resin && W > 0) return say('The ' + name + ' still needs 1 resin. Which place gives it?', null, wk.filter(m => m.k === 'basic' ? D.basic[m.i].gain.resin : m.k === 'forest' && /resin/.test(D.forest[G.forest[m.i]].text)).map(m => T(tgOf(m))).concat(el));
      }
      return say(can.length ? 'A lit card is one you can pay. Tap to build.' : 'Send a worker for goods your cards need.');
    }
    const g = F.goal(G), claim = s > 2 && wk.find(m => m.k === 'event');
    if (claim) { const ev = tileInfo(claim.e === 'b' ? 'bev' : 'sev', claim.i); return tab() && tab() !== 'goals' ? say('Tap Goals: you can claim one now.', tabEl('goals')) : say('You can claim ' + ev.name + '. Send a worker there.', T(tgOf(claim))); }
    if (s === 2) {
      const v = can.find(m => m.how === 'occupy' && m.from === 'meadow'), hv = can.find(m => m.how === 'occupy');
      if (v && tab() && tab() !== 'meadow') return say('Tap Meadow: these cards are for both of you.', tabEl('meadow'));
      if (v || hv) { const m = v || hv; return say(cname(m.card).split(' ')[0] + ' lives in your ' + cname(m.via).split(' ').pop() + ', so this card is free.', T(tgOf(m))); }
    }
    if (s === 3 && p.season >= 1) {
      if (once('taken')) return say('Grey places are taken. Shared ones stay open.', null, [...document.querySelectorAll('#bd .tile.taken')]);
      if (g && g.n < g.need && once('goal')) return say(g.need + ' ' + g.colour + ' cards win a goal of ' + g.e.pts + ' points. You have ' + g.n + '.', null, cards(id => cdef(id).color === g.colour).concat(document.querySelector('#bd .tile[data-k="bev"][data-i="' + g.i + '"]')));
    }
    const nxt = p.season < 2 ? (s === 4 || p.season < 1 ? 'Prepare for ' + SEASN[p.season + 1] : 'Prepare to end Spring') : 'Pass';
    if (W > 0) return say(can.length ? 'Send a worker, or build a lit card.' : 'Send a worker for goods your cards need.');
    if (can.length) return say(p.season < 2 ? 'Build a lit card, or press ' + nxt + '.' : 'Build your lit cards, then press Pass.');
    if (p.season === 1 && s === 4 && prep) return say('Press Prepare: in Summer you take 2 meadow cards.', T('prep'));
    if (prep) return say('All workers are out. Press Prepare: they come home.', T('prep'));
    return p.season >= 2 ? say('Nothing left to do. Press Pass, then we count.', T('pass')) : null;
  }
  // after each drawing of the order line, and when another tab is opened
  function mark() {
    const box = $('#barprompt'); let c = $('#stageC'); document.querySelectorAll('.fgpoint,.fglit').forEach(e => e.classList.remove('fgpoint', 'fglit'));
    if (!on() || !UI.started) { if (c) c.remove(); delete document.body.dataset.first; return; }
    document.body.dataset.first = st(); if (!c && box) box.prepend(c = h('button#stageC', { type: 'button', 'data-a': 'fgcard', title: 'What this stage is about' })); if (c) c.textContent = 'Stage ' + st() + ' of 4: ' + NAME[st()];
    const rl = $('#rline'); if (rl && isPh() && rl.scrollHeight > rl.clientHeight + 2) rl.textContent = rl.textContent.split(':')[0].replace(/\.?$/, '.');   // too long for the two lines: what the rival did, without what it brought
    const d = due(); if (!d) return; if (d.ring) d.ring.classList.add('fgpoint'); (d.lit || []).forEach(e => e && e.classList.add('fglit'));
  }
  const line = () => { const d = due(); return d ? d.t : ''; };

  // ---- a touch on what cannot be used now: one line of what it is
  function what(tg) {
    const m = /^x:w:(\w+)(?::(\d+))?$/.exec(tg), c = /^x:c(\d+)$/.exec(tg);
    if (c) return cname(+c[1]) + ': ' + pt(cdef(+c[1]).pts) + '. It stays in your city.'; if (!m) return '';
    const k = m[1], i = +m[2];
    if (k === 'journey') return 'The Long Road opens in Autumn, in the full game.';
    if (k === 'bev' || k === 'sev') { const e = (k === 'bev' ? G.bev : G.sev)[i]; if (e.o !== -1 && e.o != null) return 'This goal is claimed already.'; if (st() < 3) return 'Goals pay for cards of one colour. Stage 3 explains it.'; if (k === 'sev') return 'This goal needs two named cards in your city.';
      const d = D.basicEvents[e.k], col = Object.keys(d.need)[0], n = F.count(G, F.COLOUR[col]); return d.name + ' needs ' + d.need[col] + ' ' + F.COLOUR[col] + ' cards. You have ' + n + (n >= d.need[col] ? ', but no worker left.' : '.'); }
    if (workersAt(k, i).length && !tileInfo(k, i).shared) return 'Taken: this place holds one worker.'; return '';
  }
  // before a tap counts: true = it is answered here
  function tap(tg) {
    if (!mine()) return false; if (wait) return true; if (G.q || UI.cards.length) return false;
    if (tg === 'pass' && me().season < 2) { toast('Pass ends your whole game. First send a worker, build or Prepare.'); return true; }
    if (tg === 'pass' && myMoves().length === 1) UI.passArm = Date.now();   // nothing else is left: one tap is enough
    if (tg === 'prep' && (st() === 1 || st() === 3 && me().season === 1)) { end(); return true; }
    return false;
  }

  // ---- the end: every point explained, row by row
  function result() {
    GX.undo.clear(); GX.recap.clear(); kitResult(); put(KEY, null); put(KEY + '_done', '1');
    const ov = G.over, a = ov.scores[0], b = ov.scores[1], rows = [['Cards in city', 'cards', 'the points printed on them'], ['Bonuses', 'bonus', 'extra points some cards give at the end'], ['Point tokens', 'tokens', 'from places and cards'], ['Goals', 'events', 'claimed before the other player'], ['Total', 'total', '']];
    const body = () => { const t = h('table.vs.ovt.fgt', h('tr', h('th', ''), h('th', 'You'), h('th', rv()))); rows.forEach(([n, f, w]) => { if (f === 'total' || a[f] || b[f]) t.appendChild(h('tr' + (f === 'total' ? '.tot' : ''), h('td', n, w ? h('small', w) : null), h('td', a[f]), h('td', b[f]))); });
      return h('div', t, h('p', 'Most points win. In the full game Autumn comes too: two more workers, and green cards pay again.')); };
    UI.cards.push({ kind: 'over', title: ov.tie ? 'A tie at ' + pt(a.total) : ov.winner === 0 ? 'You win, ' + a.total + ' to ' + b.total : rv() + ' wins, ' + b.total + ' to ' + a.total, sub: 'You know the game now', body, buttons: [{ label: 'Play the full game', a: 'fgfull' }, { label: 'Look at the board', a: 'cont', cls: 'alt' }, { label: 'Main menu', a: 'menu', cls: 'alt' }] });
    render();
  }
  function button() {   // on the title
    const g = saved(); return h('button.sbtn' + (g || !done() ? '.big' : ''), { 'data-a': 'fgo', type: 'button' }, h('b', g ? 'Go on: first game, stage ' + g.fg.stage + ' of 4' : 'First game: learn in 4 stages'), h('span', 'One real game, explained as you play'));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, hit = () => { e.stopPropagation(); e.preventDefault(); snd('click', { vol: .4 }); };
    if (a === 'fgo') { hit(); go(); } else if (a === 'fgfull' || a === 'again' && on()) { hit(); full(); }
    else if (a === 'fgskip') { hit(); skip(+b.dataset.n); } else if (a === 'fgcard') { hit(); if (mine() && !wait && !UI.animBusy && !UI.cards.length) open(); }
    else if (a === 'noprep' && on() && me().season === 2) { hit(); toast('This first game ends after Summer. The full game has Autumn too.'); }
  }, true);

  return { on, done, saved, button, check, line, mark, what, tap, result, KEY, put, busy: () => wait };
})();
// ---- hooks: each does nothing unless the first game is on the table
(function () { const o = schedule; schedule = function () { if (FG.check()) return; return o.apply(this, arguments); }; })();
(function () { const o = promptText; promptText = function () { return (FG.on() && FG.line()) || o.apply(this, arguments); }; })();
(function () { const o = renderPrompt; renderPrompt = function () { const r = o.apply(this, arguments); FG.mark(); return r; }; })();
(function () { const o = pvSetTab; pvSetTab = function (v, quiet) { const r = o.apply(this, arguments); if (!quiet && FG.on()) renderPrompt(); return r; }; })();
(function () { const o = deadSay; deadSay = function (tg) { const t = FG.on() && !G.q && FG.what(tg); if (t) { toast(t); return; } return o.apply(this, arguments); }; })();
(function () { const o = onTarget; onTarget = function (tg) { if (FG.on() && FG.tap(tg)) return; const r = o.apply(this, arguments); if (FG.on() && G.players[0].passed) UI.skipRival = true; return r; }; })();   // after my pass the rival's rest plays fast
(function () { const o = movesFor; movesFor = function (s) { const l = o.apply(this, arguments); return FG.on() && s === 0 && G.players[0].season >= 2 ? l.filter(m => m.type !== 'prepare') : l; }; })();
(function () { const o = queueOver; queueOver = function () { return FG.on() ? FG.result() : o.apply(this, arguments); }; })();
(function () { const o = save; save = function () { if (!FG.on()) return o.apply(this, arguments); if (G.phase !== 'over') FG.put(FG.KEY, JSON.stringify({ G })); }; })();
(function () { const o = doUndo; doUndo = function () { if (FG.on() && (UI.animBusy || FG.busy() || UI.cards.length)) return; return o.apply(this, arguments); }; })();
(function () { const o = hlpNudge; hlpNudge = function () { if (FG.on() && document.querySelector('.fgpoint')) return; return o.apply(this, arguments); }; })();
(function () { const o = HB.apply; HB.apply = function (g, m) { const pre = g.fg && m && m.type === 'prepare' && g.cur === 0 ? Object.assign({}, g.players[0].res) : null, r = o.apply(this, arguments); if (pre) { const d = {}; for (const k of HB.RES) if (g.players[0].res[k] > pre[k]) d[k] = g.players[0].res[k] - pre[k]; g.fg.prod = Object.keys(d).length ? d : null; } return r; }; })();
(function () { const o = HB.AI.choose; HB.AI.choose = function (g, seat) { const m = o.apply(this, arguments); if (!g.fg || g !== G) return m; return seat === 1 ? HB.FIRST.rival(g, m) : m && m.type === 'prepare' && g.players[0].season >= 2 ? HB.moves(g, 0).find(x => x.type === 'pass') : m; }; })();
