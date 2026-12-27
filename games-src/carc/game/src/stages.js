// ---------- the first game in four stages: one real game on one growing valley (brief: briefs/staged-first-game.md) ----------
// Real rules, real base tiles, one gentle rival. A stage is 8 tiles (4 of mine, 4 of Hob's) and says what is new: roads, towns, priories, fields and the end.
// UI.stg = {s:stage 1..4, n:my turns done in it, card:'open'|'done'|null, told:{key:turn}, ev:[scores], sc0:[my, his points at its start]}. bf.js calls FG while UI.stg is set.
// The deal only changes the ORDER of my own tiles inside a stage, so that the move a stage explains is possible. Texts: TX.
var FG = (function () {
  const KEY = 'rv_first4', N = 4, TURNS = 4, SLICE = 2 * TURNS, TY = { R: 'road', C: 'town', M: 'priory', F: 'field' }, OPENS = { R: 1, C: 2, M: 3, F: 4 };
  // tile ids (index into TT), mine and his in turn; every tile is in the base box often enough
  const DECK = [28, 29, 28, 31, 31, 29, 29, 31, /* towns */ 7, 18, 21, 29, 13, 31, 28, 21, /* priories */ 0, 31, 9, 1, 21, 29, 29, 13, /* fields */ 31, 18, 21, 29, 28, 20, 21, 31];
  const TX = {
    name: [0, 'Roads', 'Towns', 'Priories', 'Fields and the end'], pic: [0, 31, 7, 0, 21],
    goal: [0, 'Finish a road', 'Finish a town', 'Claim a priory', 'Beat Hob'],
    goalLong: [0, 'finish a road with your follower on it.', 'finish a town with your follower in it.', 'put a follower on a priory.', 'have more points than Hob after the last tile.'],
    news: [0,
      ['Most points when the last tile is laid wins.', 'On your turn, lay one tile. Every side must match its neighbour.', 'Then you may put a follower on it. A finished road gives you 1 point a tile.'],
      ['A finished town gives 2 points a tile, and 2 more for each banner.', 'You have 7 followers. They come home when their road or town is finished.', 'A road or town with a follower on it is taken. Nobody can add another.'],
      ['A priory gives 1 point, and 1 for each tile around it. All eight: 9 points.', 'Its follower comes home only when all eight are there.', 'Two claimed towns can join. The player with more followers there gets all the points. If equal, both do.'],
      ['A follower in a field is a farmer. It stays there to the end.', 'At the end it gives 3 points for each finished town beside its field.', 'After the last tile, open roads, towns and priories still give 1 point a tile.']],
    later: { C: 'A town pays double. Stage 2 explains it.', M: 'A priory wants eight neighbours. Stage 3 explains it.', F: 'A farmer stays to the end. Stage 4 explains it.' },
    row: { road: '1 a tile', town: '2 a tile and banner, 1 if open', priory: '1, and 1 a tile around it', field: '3 a finished town beside the field' }
  };
  let undoS = [];
  const st = () => UI.stg, hold = g => pvHolders(g.figs), mineTop = g => hold(g).includes(0);
  const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  function saved() { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && o.G && o.G.v === 1 && !o.G.over && o.st.s >= 1 && o.st.s <= N ? o : null; } catch (e) { return null; } }
  const done = () => { try { return localStorage.getItem(KEY + '_done') === '1'; } catch (e) { return false; } };
  const clear = () => { put(KEY, null); put(KEY + '_done', '1'); };
  function save() { if (!st().boot && G && !G.over) put(KEY, JSON.stringify({ st: st(), G })); }
  const fresh = s => ({ s, n: 0, card: 'open', told: {}, ev: [], sc0: G && G.pl ? G.pl.map(p => p.score) : [0, 0] });

  // ---- what a tile can do for me here: the best spot for one of the taught moves, or null. l = the follower's place on the tile
  function find1(kind, t) {
    let best = null; const ty = kind[0], act = kind.slice(1);
    if (act !== 'close' && G.pl[0].sup.f < 1) return null;
    for (const q of legalPlacements(t)) {
      const pr = probe(t, q.r, q.x, q.y);
      for (const g of pr.groups) {
        if (g.ty !== ty) continue; let v = 0, l = g.segs[0];
        if (act === 'close') { if (!g.done || !mineTop(g)) continue; v = 50 + g.tiles + (g.pen || 0); l = null; }
        else { if (g.figs.length) continue;
          if (ty === 'M') v = 1 + g.nb;
          else if (ty === 'F') { const n = g.cityRoots.filter(r => G.fd[r].done).length + g.localCities.filter(c => { const h = pr.groups[pr.segGroup[segC(t, c)]]; return h && h.done && !h.roots.length; }).length; if (!n) continue; v = 2 * n; }
          else { if (g.done) continue; v = (g.roots.length ? 10 : 2) + 2 * g.tiles + (g.pen || 0) - 4 * g.oe.length; } }
        const n = v; if (ty !== 'M' && pr.groups.some(h => h !== g && h.ty !== 'F' && h.roots.length && hold(h).length && !mineTop(h))) v -= 1;   // rather not one that helps the rival
        if (!best || v > best.v) best = { x: q.x, y: q.y, r: q.r, l, v, n, kind };
      }
    }
    return best;
  }
  const segC = (t, c) => { let n = 0; for (let i = 0; i < TSEG[t].length; i++) if (TSEG[t][i].ty === 'C' && n++ === c) return i; return -1; };
  const met = (s, S) => s === 1 ? S.ev.some(e => e.me && e.ty === 'R') : s === 2 ? S.ev.some(e => e.me && e.ty === 'C') : s === 3 ? !!S.priory : G.pl[0].score > G.pl[1].score;
  const wants = (s, S) => s === 4 ? (S.farmer ? [] : ['Fclaim']) : met(s, S) ? [] : s === 3 ? ['Mclaim'] : s === 1 ? ['Rclose', 'Rclaim'] : ['Cclose', 'Cclaim'];
  function taught(t, s, S) { for (const k of wants(s, S)) { const m = find1(k, t); if (m) return m; } return null; }

  // ---- the deal: my next tile is one of my own tiles of this stage, the one that fits what is being explained (called by drawNext, engine.js)
  function deal() {
    const S = st(); if (!S || UI.sim || !G.cur || S.boot || (G.cur.p + 1) % G.np !== 0) return;
    const over = S.n >= TURNS && S.s < N, s = over ? S.s + 1 : S.s; dealFor(s, over ? fresh(s) : S);
  }
  function dealFor(s, S) {
    const n = G.stack.length - SLICE * (N - s);
    for (const k of wants(s, S)) { let b = null; for (let i = 0; i < n; i += 2) { const m = find1(k, G.stack[i]); if (m && (!b || m.v > b.v)) b = { i, v: m.v }; }
      if (b) { const t = G.stack[0]; G.stack[0] = G.stack[b.i]; G.stack[b.i] = t; return; } }
  }

  // ---- the rival: a plain, legal move that leaves my lesson alone and claims only what has been explained
  function rival(s) {
    const S = st(); if (G.step !== 'place' && G.step !== 'fig') return aiMove(s);
    if (G.step === 'fig') { const m = S.plan; if (m && m.k === G.cur.k && m.fig && isLegal(m.fig, s)) return m.fig; return { act: 'skip' }; }
    const t = G.cur.t, L = [], need = wants(S.s, S), left = G.stack.slice(0, Math.max(0, G.stack.length - SLICE * (N - S.s))).filter((q, i) => i % 2 === 0);
    legalPlacements(t).forEach((q, i) => {
      const pr = probe(t, q.r, q.x, q.y); let v = ((G.turn * 7 + i * 13) % 10) / 10, fig = null, fv = 0;
      for (const g of pr.groups) {
        const own = hold(g).includes(s), me = mineTop(g);
        if (g.ty !== 'F') { if (g.done && own && !me) v += 6 + g.tiles; else if (me && !own) v -= g.done ? 9 : 7; else if (own) v += 2; if (g.done && !g.figs.length && g.roots.length && S.s === 1) v -= 3; }
        if (g.ty === 'C' && S.s < 2 && g.roots.length) v -= 12;   // the town at the start stays open for stage 2
        if (g.figs.length || OPENS[g.ty] > S.s || G.pl[s].sup.f < 3) continue;
        const w = g.ty === 'M' ? 5 : g.ty === 'F' ? (g.cityRoots.some(r => G.fd[r].done) && !G.figs.some(f => f.p === s && G.fd[find(f.s)].ty === 'F') ? 2 : 0) : (g.ty === 'C' ? 3 : 2) + (g.done ? 2 : 0);
        if (w > fv) { fv = w; fig = { act: 'fig', k: 'f', l: g.segs[0] }; }
      }
      if (S.s > 2) { const F = G.figs.find(f => f.p === 0 && G.fd[find(f.s)].ty === 'M'); if (F) { const M = G.fd[find(F.s)]; if (Math.max(Math.abs(M.x - q.x), Math.abs(M.y - q.y)) === 1) v += 2; } }
      L.push({ q, v: v + fv * .8, fig: G.turn % 4 === 0 && fv < 5 ? null : fig });
    });
    L.sort((a, b) => b.v - a.v); let c = L[0];
    if (need.length && left.length) for (const o of L.slice(0, 8)) if (leaves(o, need, left)) { c = o; break; }
    S.plan = { k: key(c.q.x, c.q.y), fig: c.fig }; return { act: 'place', x: c.q.x, y: c.q.y, r: c.q.r };
  }
  // would I still have the move that is being explained, after this one?
  function leaves(o, need, left) {
    const snap = JSON.stringify(G), sim = UI.sim; UI.sim = 1;
    try { place(G.cur.t, o.q.r, o.q.x, o.q.y); if (o.fig) G.figs.push({ p: 1, k: 'f', s: G.tiles[key(o.q.x, o.q.y)].s0 + o.fig.l }); return left.some(t => find1(need[0], t)) || !left.some(t => find1(need[0], t)) && need[1] && left.some(t => find1(need[1], t)); }
    finally { G = JSON.parse(snap); UI.sim = sim; }
  }

  // ---- start, go on, full game, leave
  function start() {
    try { GXC.close(); } catch (e) { } closeMenu(); undoS = []; UI.coach = UI.tut = false;
    beginGame({ np: 2, seats: ['human', 'ai'], lv: ['normal', 'easy'], ex: {}, seed: 7, stack: DECK.slice(), stg: Object.assign(fresh(1), { boot: 1, sc0: [0, 0] }) });
    G.pl[1].nm = STORY.rival.name; delete st().boot; render(); tick();
  }
  function go() {
    const o = saved(); if (!o) return start();
    try { GXC.close(); } catch (e) { } closeMenu(); $('#modal').innerHTML = ''; undoS = []; restore(o); if (!tick()) schedAI();
  }
  function restore(o) { resetUI(); G = fixSave(o.G); UI.stg = o.st; UI.camp = null; UI.lesson = false; render(); refit(false); UI.stepKey = ''; render(); }
  function full() { clear(); UI.stg = null; try { GXT.markDone(TUT_GAME); } catch (e) { } beginGame({ np: 2, seats: ['human', 'ai'], lv: ['normal', 'easy'], names: { 1: STORY.rival.name }, ex: {}, draw: true }); }
  function leave() { UI.stg = null; undoS = []; tutLeave(); }

  // ---- after every settled move: the undo copy, then the cards between two stages. true = a card is up
  function tick() {
    const S = st(); if (!S || S.boot || !G || G.over || !myTurn('place')) return false;
    if (S.n >= TURNS && S.s < N && !S.card) S.card = 'done';
    if (S.card) { save(); if (S.card === 'done') doneCard(); else openCard(); return true; }
    const top = undoS[undoS.length - 1]; if (!top || top.turn !== G.turn) undoS.push({ turn: G.turn, j: JSON.stringify({ st: S, G }) });
    return false;
  }
  const placed = () => { st().n++; };   // my tile is laid: one more turn of this stage
  function claimed(m) { const ty = TSEG[G.cur.t][m.l].ty; if (ty === 'M') st().priory = 1; if (ty === 'F') st().farmer = 1; }
  function fx(f) {
    if (f.t !== 'score') return; const d = f.x, F = G.fd[d.r]; if (!F || !TY[F.ty]) return;
    st().ev.push({ ty: F.ty, n: (F.tiles || []).length, pen: F.pen || 0, pts: d.pts, me: d.win.includes(0), him: d.win.includes(1) });
  }
  function canUndo() { if (!myTurn() || !undoS.length) return false; return G.step === 'fig' || undoS.length > 1; }
  function undo() {
    if (!canUndo()) return; if (G.step === 'place') undoS.pop(); const o = JSON.parse(undoS.pop().j); sfx('click');
    const v = UI.view; resetUI(); G = o.G; UI.stg = o.st; UI.view = v; render(); save(); tick();
  }

  // ---- the one line, and the ring on the thing it talks about
  function due() {
    const S = st(); if (!myTurn() || S.card || UI.why) return null;
    const say = (t, el) => ({ t, el }), once = (k, t, el) => { if (S.told[k] == null) S.told[k] = G.turn; return S.told[k] === G.turn ? say(t, el) : null; };
    if (UI.ask && UI.ask.turn === G.turn && G.step === 'fig') return say(UI.ask.t, null);
    if (G.step === 'place') {
      const ck = G.turn + ':' + S.s; if (UI.fgK !== ck) { UI.fgK = ck; UI.fgM = taught(G.cur.t, S.s, S); if (UI.fgM && G.order.length === 1) { UI.rot = UI.fgM.r; UI.deg = UI.rot * 90; UI.fgRot = 1; } }
      const m = UI.fgM;
      if (m) {
        if (UI.rot !== m.r) return UI.sel ? null : say('Turn your tile: its sides must match the land.', () => $('#hturn'));
        if (UI.sel) return UI.sel.x === m.x && UI.sel.y === m.y ? say('It fits. Place it here.', () => $('#hplace')) : null;
        return say({ Rclaim: 'Lay it on the white square: road meets road.', Rclose: 'Finish your road here: 1 point for each tile.', Cclaim: 'Lay it here: this town becomes yours.', Cclose: 'Finish your town here: 2 points for each tile.',
          Mclaim: 'Lay the priory here: ' + pl(m.n - 2, 'tile') + ' beside it already.', Fclaim: 'Lay it here: this field touches a finished town.' }[m.kind], () => glow(m));
      }
      if (UI.sel) return null;
      const good = r => UI.legal.some(g => g.r === r && prevCalc(g.x, g.y, r).pts > 0);
      if (!good(UI.rot) && UI.rots.some(good)) return say('Turn your tile: turned, it finishes something of yours.', () => $('#hturn'));
      if (S.s === N && S.n === TURNS - 1) return say('Your last tile. Open roads and towns still give 1 a tile.');
      if (S.s === 3 && S.priory) { const q = once('ring', 'Each tile beside your priory gives it 1 more point.'); if (q) return q; }
      if (S.s === 1 && !met(1, S)) return say('Your move: make your road longer, or finish it.');
      return once('free' + S.s, 'Your move: any yellow square. Finish things for points.');
    }
    if (G.step === 'fig') {
      const m = UI.fgM, claim = m && m.l != null && UI.fgK === G.turn + ':' + S.s && G.cur.k === key(m.x, m.y) && G.tiles[G.cur.k].r === m.r && spot(m.l);
      if (claim) return say({ R: 'Tap the road. Your follower makes its points yours.', C: 'Tap the town. Your follower makes its points yours.', M: 'Tap the priory: a follower there scores it.', F: `Tap the field: ${pl(m.n / 2, 'finished town')} beside it, ${m.n / 2 * 3} points so far.` }[m.kind[0]], () => spot(m.l));
      const T = G.tiles[G.cur.k], o = TSEG[T.t].map((q, i) => ({ ty: q.ty, f: figsIn(find(T.s0 + i))[0] })).find(q => (q.ty === 'R' || q.ty === 'C') && q.f);
      if (o) { const q = once(o.f.p ? 'his' : 'mine', (o.f.p ? 'Hob holds this ' + TY[o.ty] : 'This ' + TY[o.ty] + ' is yours already') + '. Claim something else, or Skip.'); if (q) return q; }
      if (S.s < 3) { const q = once('skip', 'Claim something, or Skip and keep your follower.'); if (q) return q; }
    }
    return null;
  }
  const glow = m => document.querySelector(`#world .glow[data-x="${m.x}"][data-y="${m.y}"]`), spot = l => (UI.figs || []).find(b => b.isConnected && b._m.l === l && b._m.k === 'f') || null;
  let now = null;
  function line() { now = due(); return now ? now.t : null; }
  function dress(el) {   // the stage and its goal stand inside the order plate, on every turn
    const S = st(), ok = S.s < N && met(S.s, S); el.insertAdjacentHTML('beforeend', `<span class="stg"><b>Stage ${S.s} of ${N}: ${TX.name[S.s]}</b><i class="${ok ? 'ok' : ''}">${ok ? '✓' : 'Goal:'} ${TX.goal[S.s]}</i></span>`);
    for (const e of document.querySelectorAll('.hintspot')) e.classList.remove('hintspot'); if (!myTurn()) return;
    const p = now && now.el && now.el(), m = UI.fgM; if (p) p.classList.add('hintspot');
    if (p && p.classList.contains('glow') && p.style.visibility === 'hidden' && UI.fgCam !== UI.fgK) setTimeout(() => { if (st() && myTurn('place') && UI.fgM === m && !UI.sel && p.style.visibility === 'hidden') { UI.fgCam = UI.fgK; camSpot(m.x, m.y); } }, 700);   // the square the line talks about comes into view
    for (const b of UI.figs || []) b.classList.toggle('soft', b._m.l != null && G.step === 'fig' && OPENS[TSEG[G.tiles[G.cur.k].t][b._m.l].ty] > S.s);
  }
  // a thing that a later stage explains: the first touch says what it is, the second one uses it
  function ask(m) {
    const S = st(), ty = TSEG[G.tiles[G.cur.k].t][m.l].ty; if (OPENS[ty] <= S.s || UI.ask && UI.ask.l === m.l && UI.ask.turn === G.turn) { UI.ask = null; return false; }
    UI.ask = { l: m.l, turn: G.turn, t: TX.later[ty] + ' Tap again.' }; sfx('click'); renderStatus(); return true;
  }
  function tools() {   // Undo, in the tray
    const h = $('#hand'); let b = $('#hundo'); if (!canUndo()) { if (b) b.remove(); return; }
    if (b) b.remove(); b = document.createElement('button'); b.id = 'hundo'; b.type = 'button'; b.textContent = G.step === 'fig' ? 'Undo' : 'Undo last turn'; b.onclick = undo; h.appendChild(b);
  }

  // ---- the cards
  function card(label, body, btns) {
    UI.ask = null; $('#modal').innerHTML = `<div class="scrim"><div class="card stagec" role="dialog" aria-label="${label}"><h2>${label}</h2>${body}<div class="resbtns">${btns.map((b, i) => `<button type="button" class="btn ${i ? 'alt' : 'big'}" data-fg="${i}">${b[0]}</button>`).join('')}</div></div></div>`;
    const g = G; document.querySelectorAll('#modal [data-fg]').forEach(b => b.onclick = () => { if (G !== g) return; $('#modal').innerHTML = ''; sfx('click'); btns[+b.dataset.fg][1](); });
  }
  const ul = L => '<ul>' + L.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>';
  function play() { st().card = null; UI.stepKey = ''; UI.fgK = null; render(); save(); if (!tick()) schedAI(); }
  function openCard() {
    const s = st().s; card(`Stage ${s} of ${N}: ${TX.name[s]}`, `<div class="stpic">${tileSvg(TX.pic[s], 0)}</div>` + ul(TX.news[s]) + `<p class="goal"><b>Your goal:</b> ${TX.goalLong[s]}</p>`,
      [['Start', play]].concat(s < N ? [['I know this, skip it', skip]] : []));
  }
  // "I know this": the tiles of this stage leave the bag, the valley and the points stay
  function skip() {
    const s = st().s + 1, n = G.stack.length - SLICE * (N - s + 1); G.stack.splice(0, n); undoS = []; UI.stg = fresh(s); dealFor(s, st());
    G.total -= n + 1; G.cur.t = G.stack.shift(); if (!legalPlacements(G.cur.t).length) { const i = G.stack.findIndex(t => legalPlacements(t).length); const t = G.cur.t; G.cur.t = G.stack[i]; G.stack[i] = t; }
    UI.handKey = null; UI.stepKey = ''; render(); save(); openCard();
  }
  function verdict() {
    const a = G.pl[0], b = G.pl[1], d = a.score - b.score; if (!d) return `You both have ${a.score}.`;
    const k = ['road', 'town', 'priory'].sort((x, y) => (d > 0 ? 1 : -1) * ((a.sc[y] - b.sc[y]) - (a.sc[x] - b.sc[x])))[0], w = Math.abs(a.sc[k] - b.sc[k]);
    return (d > 0 ? `You lead ${a.score} to ${b.score}` : `Hob leads ${b.score} to ${a.score}`) + `. The biggest gap so far: ${{ road: 'roads', town: 'towns', priory: 'priories' }[k]} (+${w}).`;
  }
  function doneCard() {
    const S = st(), s = S.s, L = [], say = e => e.ty === 'M' ? `priory: ${pl(e.pts, 'point')}` : `${TY[e.ty]} of ${pl(e.n, 'tile')}${e.pen ? ' and ' + pl(e.pen, 'banner') : ''}: ${pl(e.pts, 'point')}`;
    const mine = S.ev.filter(e => e.me), his = S.ev.filter(e => e.him && !e.me); mine.slice(0, 3).forEach(e => L.push('You finished a ' + say(e) + '.')); if (his.length) L.push('Hob finished a ' + say(his[0]) + '.');
    if (s === 3) L.push(S.priory ? `Your priory has ${priTiles()} of 8 tiles around it.` : 'No priory of yours yet. You still can.');
    else if (!met(s, S)) L.unshift(`No ${s === 1 ? 'road' : 'town'} of yours is finished yet. You still can.`);
    const out = G.pl[0].sup.f; L.push(`You have ${pl(out, 'follower')} in hand.`);
    card(`Stage ${s} done`, ul(L) + `<p class="goal"><b>${esc(verdict())}</b></p><p>Next: <b>Stage ${s + 1} of ${N}: ${TX.name[s + 1]}</b>. The valley stays.</p>`, [['Go on', () => { undoS = []; UI.stg = fresh(s + 1); save(); openCard(); }]]); sfx('goods');
  }
  function priTiles() { let n = 0; for (const f of G.figs) if (f.p === 0) { const F = G.fd[find(f.s)]; if (F.ty === 'M') n = Math.max(n, nbrCount(F.x, F.y) - 1); } return n || 8; }
  // the last tile is laid and the open things are counted on the map (finishUp): the points, row by row
  function end() {
    if (!st() || !G || !G.over) return; clear(); const a = G.pl[0], b = G.pl[1], d = a.score - b.score, v = (p, k) => p.sc[k] + p.end[k];
    const rows = [['road', 'Roads'], ['town', 'Towns'], ['priory', 'Priories'], ['field', 'Farmers']].map(([k, n]) => `<tr><th>${n}<small>${TX.row[k]}</small></th><td>${v(a, k)}</td><td>${v(b, k)}</td></tr>`).join('');
    card(d > 0 ? `You win ${a.score} to ${b.score}` : d < 0 ? `Hob wins ${b.score} to ${a.score}` : `A tie at ${a.score}`, `<p>The last tile is laid, so the game is over.</p><table class="restab"><thead><tr><th></th><th style="--c:${PCOL[0]}"><i></i>You</th><th style="--c:${PCOL[1]}"><i></i>Hob</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><th>Total</th><td>${a.score}</td><td>${b.score}</td></tr></tfoot></table><p>The full game: same rules, 72 tiles, no extras.</p>`,
      [['Play the full game', full], ['Menu', () => showStart()]]);
  }
  // a free square beside a priory of mine
  const besideMine = (x, y) => G.figs.some(f => { if (f.p) return false; const F = G.fd[find(f.s)]; return F.ty === 'M' && Math.max(Math.abs(F.x - x), Math.abs(F.y - y)) === 1; });
  const btn = () => { const o = saved(); return `<button class="btn ${done() && !o ? 'alt' : 'big'}" data-a="first">${o ? `First game: go on with stage ${o.st.s} of ${N}` : 'First game: learn in 4 stages'}</button>`; };
  const practise = () => { closeMenu(); $('#modal').innerHTML = ''; window.__RVL.open(); };
  return { DECK, deal, start, go, saved, done, btn, practise, save, leave, tick, fx, placed, claimed, line, dress, ask, tools, rival, end, undo, taught, besideMine };
})();
