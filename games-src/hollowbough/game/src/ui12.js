// ===================== part 12: the tutorial (shell/gx-tutor.js): a staged short game that teaches every rule by doing it once =====================
// The staged game: you and Bramble, one fixed deal (seed 4242), a city that already holds three red buildings; you play Winter, Spring, Summer and Autumn; Bramble plays the same year on shared places and passes in Autumn.
// Bramble is scripted (tutAi) so each rule appears on cue. Nothing of it is saved, scored or counted. Each step spotlights one thing; only that thing answers;
// the step moves on only when the game reports that exact tap (GXT.act from onTarget).
const TUT_GAME = 'hollowbough', TUT_SEED = 4242;
function tutOn() { return typeof GXT !== 'undefined' && GXT.active() && !!(UI.cfg && UI.cfg.tutorial); }
function tutBtn(cls) { return typeof GXT === 'undefined' ? '' : GXT.menuHTML({ game: TUT_GAME, first: firstTime(), cls: cls, launch: tutStart }); }
function tutNode(cls) { const w = document.createElement('div'); w.innerHTML = tutBtn(cls); return w.firstChild; }
function firstTime() { try { return !localStorage.getItem('hb_played'); } catch (e) { return true; } }
function tutDone() { return typeof GXT !== 'undefined' && GXT.isDone(TUT_GAME); }
// ---------------------------------------------------------------- the staged deal (cards are taken out of wherever they are, so all 128 stay accounted for)
function tutTake(g, key, avoid) {
  for (let id = 0; id < HB.NCARDS; id++) {
    if (HB.cardKey(id) !== key || (avoid && avoid.includes(id))) continue;
    for (const pool of [g.deck, g.discard, g.limbo]) { const i = pool.indexOf(id); if (i >= 0) { pool.splice(i, 1); return id; } }
    const mi = g.meadow.indexOf(id); if (mi >= 0) { g.meadow[mi] = -1; HB._.withG(g, () => HB._.refill()); return id; }
    for (const p of g.players) { const hi = p.hand.indexOf(id); if (hi >= 0) { p.hand.splice(hi, 1); return id; } }
  }
  throw new Error('tutorial: no free ' + key);
}
function tutStage(g) {
  const p = g.players[0], out = [];
  while (p.hand.length) g.discard.push(p.hand.pop());
  for (const k of ['flintpit', 'kindling_raft', 'amber_still', 'bramble_allotment', 'goodwife_vole']) { const id = tutTake(g, k, out); p.hand.push(id); out.push(id); }
  for (const k of ['lantern_rest', 'dovecote_depot', 'spyglass_perch']) { const id = tutTake(g, k, out); HB._.withG(g, () => HB._.placeInCity(0, id)); out.push(id); }
  // Bramble starts with a small city of her own too, so the demo ends close (you just ahead), not 22 to 1
  for (const k of ['stonecrown_keep', 'bramble_allotment', 'flintpit', 'kindling_raft', 'master_lathwright']) { const id = tutTake(g, k, out); HB._.withG(g, () => HB._.placeInCity(1, id)); out.push(id); }
  const toad = tutTake(g, 'reedpunt_toad', out); const old = g.meadow[2]; if (old >= 0) g.discard.push(old); g.meadow[2] = toad; out.push(toad);
  const bard = tutTake(g, 'ballad_finch', out); const o5 = g.meadow[5]; if (o5 >= 0) g.discard.push(o5); g.meadow[5] = bard; TUT_BARD = bard;   // bought at the Inn in Summer
  { const mk = D.specialEvents.findIndex(e => e.key === 'sev_resident_minstrel'), j = g.sev.findIndex(e => e.k === mk); if (j > 0) g.sev[j].k = g.sev[0].k; g.sev[0].k = mk; }   // Inn + that card = this special event
  g.forest = [6, 1, 5];   // Bumper Bramble, Foragers Crossing, Mixed Glade
  g.nolog = false;
}
const tutId = k => { const h = G && G.players[0].hand.find(id => HB.cardKey(id) === k); return h == null ? -1 : h; };
const tutToad = () => G.meadow.find(id => id >= 0 && HB.cardKey(id) === 'reedpunt_toad');
let TUT_BARD = -1; const tutBard = () => TUT_BARD;
const tutInn = () => { const e = G && G.players[0].city.find(c => HB.cardKey(c.id) === 'lantern_rest'); return e ? e.id : -1; };
// a pending choice of mine: the index of the first option that passes f, and its button
const myQ = kind => !!G && !!G.q && G.q.who === 0 && (!kind || G.q.kind === kind) && !UI.cards.length && !UI.animBusy;
const qIdx = f => (G && G.q ? G.q.opts.findIndex(f) : -1);
const qEl = f => () => { const i = qIdx(f); return i < 0 ? null : tgEl('q:' + i)(); };
const qTap = f => ({ type: 'tap', match: a => { const m = /^q:(\d+)$/.exec(a.tg || ''); return !!m && !!G.q && !!G.q.opts[+m[1]] && !!f(G.q.opts[+m[1]]); } });
const tutRoad = () => (UI.sel && UI.sel.ms ? UI.sel.ms.findIndex(m => m.type === 'worker' && m.k === 'journey' && D.journey[m.i].points === 2) : -1);
const isDone = o => o.card === undefined && o.res === undefined;
// ---------------------------------------------------------------- Bramble is scripted: the same spots every time, then she passes
(function () {
  const o = HB.AI.choose;
  HB.AI.choose = function (g, seat, level) {
    if (UI.cfg && UI.cfg.coached && UI.coachEnd && g === G && seat === 1) { const ps = HB.moves(g, 1).find(m => m.type === 'pass'); if (ps) return ps; }
    if (UI.cfg && UI.cfg.tutorial && !UI.cfg.coached && g === G && seat === 1) {
      // FIXED13: Bramble plays the whole year legally (passing is only allowed in Autumn): Winter as scripted, then only shared basic places
      // (never blocks a place the lesson needs), Prepare when her workers are out, no Summer meadow cards (the lesson's cards stay), Pass in Autumn
      const p = g.players[1], mv = HB.moves(g, 1);
      const basic = k => mv.find(m => m.type === 'worker' && m.k === 'basic' && D.basic[m.i].key === k);
      if (g.q) { const st = mv.find(m => m.type === 'choose' && /^Stop/.test(m.label || '')); if (st) return st; return o.apply(this, arguments); }
      if (p.season === 0) { const w = [() => basic('basic_pebble_bank'), () => basic('basic_kindling_glen')][p.dep.length]; const m = w && w(); if (m) return m; }
      else { const order = p.season === 1 ? ['basic_gossip_glade', 'basic_amber_weep', 'basic_kindling_glen'] : ['basic_amber_weep', 'basic_kindling_glen', 'basic_berry_patch'];
        for (let k = 0; k < order.length; k++) { const m = basic(order[(p.dep.length + k) % order.length]); if (m) return m; } }
      const pr = mv.find(m => m.type === 'prepare') || mv.find(m => m.type === 'pass'); if (pr) return pr;
    }
    return o.apply(this, arguments);
  };
})();
// ---------------------------------------------------------------- where each step points
const tgEl = tg => () => { const e = UI.tgEls && UI.tgEls[tg]; return e && e.isConnected && e.getBoundingClientRect().width ? e : null; };
const tq = sel => () => { const e = document.querySelector(sel); return e && e.getBoundingClientRect().width ? e : null; };
function tutUnion(sel) { return () => { const l = Array.from(document.querySelectorAll(sel)).map(e => e.getBoundingClientRect()).filter(r => r.width); if (!l.length) return null;
  const a = Math.min(...l.map(r => r.left)), b = Math.min(...l.map(r => r.top)), c = Math.max(...l.map(r => r.right)), d = Math.max(...l.map(r => r.bottom)); return { left: a, top: b, width: c - a, height: d - b }; }; }
// a fanned hand card: only its visible strip (the next card overlaps its right side), so the tap lands on that card
function tutHandRect(tg, id) { const e = UI.tgEls && UI.tgEls[tg]; if (!e || !e.isConnected) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; let right = r.right;
  const nx = e.nextElementSibling; if (nx && nx.classList.contains('sc')) { const q = nx.getBoundingClientRect(); if (q.left > r.left + 6) right = Math.min(right, q.left); }
  const w = Math.max(24, right - r.left), cx = r.left + w / 2, cy = r.top + r.height / 2; return { left: cx - w * .45, top: cy - r.height * .4, width: w * .9, height: r.height * .8 }; }
const tutIdle = () => !!G && UI.started && !UI.cards.length && !UI.animBusy && !UI.sel && !UI.cityOpen && !G.q && G.phase !== 'over';
const myTurn = () => tutIdle() && HB.actor(G) === 0;
const tapIs = tg => ({ type: 'tap', match: a => a.tg === (typeof tg === 'function' ? tg() : tg) });
const sc0 = () => (G.over && G.over.scores[0]) || {};
const cardTitle = k => UI.cards.length && UI.cards[0].kind === k ? UI.cards[0].title : '';
const tsay = (id, ...a) => { const v = HBS.steps[id].say; return typeof v === 'function' ? v(...a) : v; };
const tchip = id => (HBS.steps[id].ch ? 'Ch ' + HBS.steps[id].ch + ' · ' : '');
// Hazel's reaction after the action (a chip over the board, ~2.3 s; the next step waits for it: one thing at a time)
function tutReact(txt, ms) {
  if (!txt) return; let e = document.getElementById('hbsay');
  if (!e) { e = document.createElement('div'); e.id = 'hbsay'; e.setAttribute('role', 'status'); e.setAttribute('data-help', ''); document.body.appendChild(e); }
  e.innerHTML = '<span class="pt" style="background:' + HBS.guide.color + '">' + HBS.guide.emoji + '</span><span class="tx"><b>' + HBS.guide.name + '</b> ' + txt + '</span>';
  e.classList.add('on'); UI.reactUntil = Date.now() + (ms || 2300); clearTimeout(UI.reactTm); UI.reactTm = setTimeout(() => e.classList.remove('on'), ms || 2300);
}
function tutSteps() {
  const S = HBS.steps, L = [
    { id: 'goal', title: S.goal.title, say: tsay('goal'), target: tq('#bd .chips'), wait: null, ready: myTurn },
    { id: 'places', title: S.places.title, say: tsay('places'), target: tutUnion('#bd .tile.t-basic, #bd .tile.t-forest'), wait: null, ready: myTurn },
    { id: 'twig', title: S.twig.title, say: tsay('twig'), target: tgEl('w:basic:4'), wait: tapIs('w:basic:4'), ready: () => myTurn() && !!tgEl('w:basic:4')() },
    { id: 'stock', title: S.stock.title, say: () => tsay('stock', G.players[0].res.twig), target: tq('#bd .resrow'), wait: null,
      ready: () => !!G && G.players[0].dep.length === 1 && !UI.cards.length },
    { id: 'rival', title: S.rival.title, say: () => tsay('rival', pname(1)), target: () => { const e = document.querySelector('#bd .tile[data-k="basic"][data-i="3"]'); return e && e.getBoundingClientRect().width ? e : null; }, wait: null,
      ready: () => G.players[1].dep.length === 1 && myTurn() },
    { id: 'resin', title: S.resin.title, say: tsay('resin'), target: tgEl('w:basic:6'), wait: tapIs('w:basic:6'), ready: () => myTurn() && !!tgEl('w:basic:6')() },
    { id: 'hand', title: S.hand.title, say: tsay('hand'), target: tq('#bd .strip.hand'), wait: null, ready: () => myTurn() && !!tgEl('p:hand:' + tutId('bramble_allotment'))() },
    { id: 'build', title: S.build.title, say: tsay('build'), target: () => tutHandRect('p:hand:' + tutId('bramble_allotment')), wait: tapIs(() => 'p:hand:' + tutId('bramble_allotment')),
      ready: () => myTurn() && !!tgEl('p:hand:' + tutId('bramble_allotment'))() },
    { id: 'city', title: S.city.title, say: () => tsay('city', HB.cityCount(G, 0)), target: tq('#bd .strip.city'), wait: null,
      ready: () => !!G && G.players[0].city.some(e => HB.cardKey(e.id) === 'bramble_allotment') && !UI.cards.length },
    { id: 'prep', title: S.prep.title, say: tsay('prep'), target: tgEl('prep'), wait: tapIs('prep'),
      ready: () => myTurn() && !!tgEl('prep')() },
    { id: 'spring', title: S.spring.title, say: () => tsay('spring', G.players[0].workers, G.players[0].res.berry), target: tq('#bd .resrow'), wait: null,
      ready: () => !!G && G.players[0].season === 1 && !UI.cards.length },
    { id: 'berry', title: S.berry.title, say: tsay('berry'), target: tgEl('w:basic:0'), wait: tapIs('w:basic:0'), ready: () => myTurn() && !!tgEl('w:basic:0')() },
    { id: 'toad', title: S.toad.title, say: tsay('toad'), target: () => { const id = tutToad(); return id == null ? null : tgEl('p:meadow:' + id)(); },
      wait: { type: 'tap', match: a => /^p:meadow:/.test(a.tg || '') && HB.cardKey(+a.tg.split(':')[2]) === 'reedpunt_toad' }, ready: () => myTurn() && tutToad() != null && !!tgEl('p:meadow:' + tutToad())() },
    { id: 'free', title: S.free.title, say: tsay('free'), target: () => tutHandRect('p:hand:' + tutId('goodwife_vole')), wait: tapIs(() => 'p:hand:' + tutId('goodwife_vole')),
      ready: () => myTurn() && !!tgEl('p:hand:' + tutId('goodwife_vole'))() },
    { id: 'event', title: S.event.title, say: tsay('event'), target: tgEl('w:bev:1'), wait: tapIs('w:bev:1'),
      ready: () => myTurn() && !!tgEl('w:bev:1')() },
    { id: 'forest', title: S.forest.title, say: tsay('forest'), target: tgEl('w:forest:0'), wait: tapIs('w:forest:0'), ready: () => myTurn() && !!tgEl('w:forest:0')() },
    { id: 'prep2', title: S.prep2.title, say: tsay('prep2'), target: tgEl('prep'), wait: tapIs('prep'), ready: () => myTurn() && G.players[0].season === 1 && !!tgEl('prep')() },
    { id: 'summer', title: S.summer.title, say: tsay('summer'), target: qEl(o => o.card !== undefined && o.card !== tutBard()), wait: { type: 'tap', times: 2, match: a => /^q:/.test(a.tg || '') && qTap(o => o.card !== undefined && o.card !== tutBard()).match(a) },
      ready: () => !!G && !!G.q && HB.actor(G) === 0 && !UI.cards.length && !UI.animBusy && !!tq('#bd [data-t^="q:"]')() },
    { id: 'lantern_rest', title: S.lantern_rest.title, say: tsay('lantern_rest'), target: () => tgEl('d:' + tutInn())(), wait: tapIs(() => 'd:' + tutInn()),
      ready: () => myTurn() && G.players[0].season === 2 && !!tgEl('d:' + tutInn())() },
    { id: 'innbuy', title: S.innbuy.title, say: () => tsay('innbuy', cname(tutBard())), target: qEl(o => o.card === tutBard()), wait: qTap(o => o.card === tutBard()),
      ready: () => myQ('lantern_rest') && !!qEl(o => o.card === tutBard())() },
    { id: 'ballad_finch', title: S.ballad_finch.title, say: tsay('ballad_finch'), target: qEl(isDone), wait: qTap(isDone), ready: () => myQ('discard') && !!qEl(isDone)() },
    { id: 'special', title: S.special.title, say: () => tsay('special', cname(tutInn()), cname(tutBard())), target: tgEl('w:sev:0'), wait: tapIs('w:sev:0'), ready: () => myTurn() && !!tgEl('w:sev:0')() },
    { id: 'stack', title: S.stack.title, say: tsay('stack'), target: qEl((o, i) => i === 0), wait: qTap(o => o === G.q.opts[0]), ready: () => myQ('stack') && !!qEl((o, i) => i === 0)() },
    { id: 'haven', title: S.haven.title, say: tsay('haven'), target: tgEl('w:haven'), wait: tapIs('w:haven'), ready: () => myTurn() && !!tgEl('w:haven')() },
    { id: 'havenq', title: S.havenq.title, say: tsay('havenq'), target: qEl(o => o.card !== undefined), wait: Object.assign(qTap(o => o.card !== undefined), { times: 2 }),
      ready: () => myQ('discard') && !!qEl(o => o.card !== undefined)() },
    { id: 'havendone', title: S.havendone.title, say: tsay('havendone'), target: qEl(isDone), wait: qTap(isDone), ready: () => myQ('discard') && !!qEl(isDone)() },
    { id: 'havenres', title: S.havenres.title, say: tsay('havenres'), target: qEl(o => o.res === 'berry'), wait: qTap(o => o.res !== undefined),
      ready: () => myQ('resource') && !!qEl(o => o.res === 'berry')() },
    { id: 'gossip', title: S.gossip.title, say: tsay('gossip'), target: tgEl('w:basic:5'), wait: tapIs('w:basic:5'), ready: () => myTurn() && !!tgEl('w:basic:5')() },
    { id: 'prep3', title: S.prep3.title, say: tsay('prep3'), target: tgEl('prep'), wait: tapIs('prep'),
      ready: () => { const ok = myTurn() && G.players[0].season === 2 && !!tgEl('prep')(); if (ok) UI.tutRes = Object.assign({}, G.players[0].res); return ok; } },
    { id: 'autumn', title: S.autumn.title, say: () => { const p = G.players[0], b = UI.tutRes || p.res, got = HB.RES.filter(r => p.res[r] > b[r]).map(r => (p.res[r] - b[r]) + ' ' + rname(r, p.res[r] - b[r]));
        return tsay('autumn', p.workers, got.length ? got.join(', ') : 'nothing'); }, target: tq('#bd .resrow'), wait: null, ready: () => myTurn() && G.players[0].season === 3 },
    { id: 'journey', title: S.journey.title, say: tsay('journey'), target: tgEl('w:journey'), wait: tapIs('w:journey'), ready: () => myTurn() && !!tgEl('w:journey')() },
    { id: 'road', title: S.road.title, say: tsay('road'), sel: true, target: () => tutRoad() < 0 ? null : tgEl('o:' + tutRoad())(), wait: tapIs(() => 'o:' + tutRoad()),
      ready: () => !!G && !!UI.sel && tutRoad() >= 0 && !!tgEl('o:' + tutRoad())() },
    { id: 'journeyq', title: S.journeyq.title, say: () => tsay('journeyq', (G.q && G.q.opts[0] && G.q.opts[0].d && G.q.opts[0].d.max) || 2), target: qEl(o => o.card !== undefined),
      wait: Object.assign(qTap(o => o.card !== undefined), { times: 2 }), ready: () => myQ('discard') && !!qEl(o => o.card !== undefined)() },
    { id: 'pass', title: S.pass.title, say: tsay('pass'), target: tgEl('pass'), wait: { type: 'tap', times: 2, match: a => a.tg === 'pass' },
      ready: () => myTurn() && !!tgEl('pass')() },
    { id: 'score', title: S.score.title, say: () => tsay('score', sc0(), pname(1), G.over.scores[1].total), target: tq('#pc table.vs'), wait: null,
      hold: c => c.kind === 'over-score', ready: () => !!cardTitle('over-score') && !!document.querySelector('#pc:not([hidden]) table.vs') },
    { id: 'bonus', title: S.bonus.title, say: tsay('bonus'), target: tq('#pc table.vs'), wait: null,
      hold: c => c.kind === 'over-score', onNext: () => { UI._tutIn = 1; try { nextCard(); } finally { UI._tutIn = 0; } },
      ready: () => !!cardTitle('over-score') && !!document.querySelector('#pc:not([hidden]) table.vs') },
    { id: 'end', title: S.end.title, say: () => tsay('end', G.over.winner === 0, G.over.scores[0].total, G.over.scores[1].total),
      target: tq('#pc:not([hidden]) > :first-child'), wait: null, hold: c => c.kind === 'over', ready: () => !!cardTitle('over') && !!tq('#pc:not([hidden])')() }
  ];
  // reaction beat after each action, and the next step waits until it has been read
  L.forEach(st => {
    const r = HBS.steps[st.id].react, rd = st.ready; UI.tutLog = UI.tutLog || [];
    const tab = { twig: 'places', places: 'places', resin: 'places', rival: 'places', berry: 'places', forest: 'places', toad: 'meadow', event: 'goals', city: 'city', summer: 'meadow', haven: 'places', journey: 'goals', lantern_rest: 'city', innbuy: 'meadow', special: 'goals', gossip: 'places' }[st.id];
    if (st.id === 'goal') st.avoid = () => ['#bd .resrow', '#bd .pv-tabs', '#bd .strip.hand'].map(q => document.querySelector(q)).filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.width);   // step 1 talks about the score chips: keep goods, tabs and hand clear
    if (tab) st.avoid = () => { const pn = document.querySelector('#bd .pv-panel.on'); return pn ? [pn.getBoundingClientRect()] : null; };   // the bubble keeps the board it talks about visible
    st.onEnter = () => { UI.tutLog.push(st.id); UI.tutTab = tab || null; if (tab) { UI.pvTab = tab; try { pvSetTab(tab, true); } catch (e) { } } };
    st.ready = () => { if (tab && G && UI.pvTab !== tab && HB.actor(G) === 0 && !UI.cards.length) { UI.pvTab = tab; try { pvSetTab(tab, true); } catch (e) { } }
      try { const el = st.target && st.target(); if (el && typeof pvScrollTo === 'function') pvScrollTo(el); const row = el && el.closest && el.closest('.hscroll'); if (row) { const r = el.getBoundingClientRect(), q = row.getBoundingClientRect(); if (r.left < q.left - 1 || r.right > q.right + 1) { row.scrollLeft += r.left - q.left - (q.width - r.width) / 2; UI.pvMx = row.scrollLeft; } } } catch (e) { }   // the target is never half off screen
      return (!UI.reactUntil || Date.now() >= UI.reactUntil) && (!rd || rd()); };
  });
  return L;
}
// a "look" step: tap the real thing on the board to learn it; the tap teaches, it does not move a worker
function tutLook(id, target, isIt) {
  const S = HBS.steps;
  return { id, title: S[id].title, say: tsay(id), target, look: isIt, wait: tapIs('look:' + id), ready: () => myTurn() && !!target() };
}
// ---------------------------------------------------------------- the kit hooks
function tutHold(c) { if (typeof GXT === 'undefined' || !GXT.active()) return false; const st = GXT.current(); return !!(st && st.hold && st.hold(c)); }
function storyOpen() { if (typeof GXC !== 'undefined') campOpen(); }   // the old prologue tour is gone: waiting for it locked the story for every new visitor (Lessons stand in the map's header)
function tutStart(o) {
  const pro = !!(o && o.prologue);
  try { GX.close(); } catch (e) { } closePop(); UI.camp = null; UI.reactUntil = 0; UI.tutTab = null; UI.tutLog = []; UI.coachDone = {}; UI.coachUntil = 0; UI.coachT0 = Date.now(); UI.coachPro = pro; UI.coachActs = 0; UI.coachKey = 0; UI.coachEnd = 0; UI.coachSnap = null; UI.fbLog = []; UI.fbQ = []; UI.seed = TUT_SEED; window.GXCOACH = { running: true, explained: [], done: false };
  newGame('tutorial');
  // Learn to play: one step at a time. Each step names the exact thing to tap, glows it, and waits for that tap.
  if (typeof GXT !== 'undefined') GXT.start({ game: TUT_GAME, steps: tutSteps(), endTitle: 'You know the rules', endText: HBS.end.text,
    endButtons: pro && window.CAMPAIGN && window.CAMPAIGN.chapters ? [{ id: 'chapter', label: 'Start the journey' }] : null,
    onDone: o => { tutLeave(); const c = o && o.choice; if (c === 'play') { newGame('vs'); return; } if (c === 'chapter' || c === 'story') { const f = window.CAMPAIGN && window.CAMPAIGN.chapters && window.CAMPAIGN.chapters[0]; if (c === 'chapter' && f && typeof GXC !== 'undefined') GXC.play(f.id); else campOpen(); } else showStart(); },
    onExit: () => { tutLeave(); showStart(); } });
}
// leave the staged game: nothing of it is saved, and the board goes quiet behind the menu
function tutLeave() { clearTimeout(UI.tm); clearTimeout(UI.tr); UI.started = false; UI.cards = []; UI.sel = null; UI.cfg = null; G = null; fxClear(); try { GXH.hide(); } catch (e) { } try { const f = $('#finger'); if (f) f.hidden = true; } catch (e) { }
  const bd = $('#bd'); if (bd) bd.innerHTML = ''; try { GX.undo.clear(); } catch (e) { } }
// the first-time offer: tapping Play before ever playing or learning offers the tutorial once
function tutOffer(go) {
  if (typeof GXT === 'undefined' || !firstTime() || tutDone()) return false;
  try { if (localStorage.getItem('hb_offer')) return false; localStorage.setItem('hb_offer', '1'); } catch (e) { return false; }
  const d = document.createElement('div'); d.className = 'gxt-end'; d.setAttribute('data-help', ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'New here?');
  d.innerHTML = '<div class="gxt-endc"><div class="gxt-et">New here?</div><div class="gxt-ex">Learn the rules in 5 minutes by doing them once. Or jump straight in.</div><div class="gxt-eb"><button type="button" class="gxt-b pri" data-offer="learn">Learn in 5 minutes</button><button type="button" class="gxt-b" data-offer="play">Play now</button></div></div>';
  d.addEventListener('click', e => { const b = e.target.closest('[data-offer]'); if (!b) return; d.remove(); if (b.dataset.offer === 'learn') tutStart(); else go(); });
  document.body.appendChild(d); return true;
}
// ---------------------------------------------------------------- the game tells the kit what the player does (before it is applied)
(function () {
  const o = onTarget;
  onTarget = function (tg, el) {
    if (tutOn() && !UI._tutIn) { if (!G || UI.cards.length) return;
      const st = GXT.current(); if (st && st.look) { let hit = false; try { hit = !!st.look(String(tg)); } catch (e) { } GXT.act({ type: 'tap', tg: hit ? 'look:' + st.id : String(tg) }); return; }
      if (!/^x:/.test(tg) && !UI.animBusy && !GXT.act({ type: 'tap', tg })) return; }
    return o.apply(this, arguments);
  };
})();
// a choice chip in the tray (not a board target) still tells the lesson, and only the asked-for one answers
function tutGate(tg, sel) { if (!tutOn() || UI._tutIn) return true; if (sel) { const st = GXT.current(); if (!st || !st.sel) return true; } if (!G || UI.cards.length || UI.animBusy) return false; return !!GXT.act({ type: 'tap', tg: String(tg) }); }
// While a tutorial step is up, only what the step spotlights may glow: places under the dim shield (or anything while the step is waiting
// for Bramble) do not answer a tap, so they must not look tappable. The class is parked as .tgoff and comes back when its turn comes.
function tutGlowSweep() {
  const bd = document.getElementById('bd'); if (!bd) return;
  const els = bd.querySelectorAll('.glow,.tgoff');
  if (!tutOn()) { els.forEach(e => { if (e.classList.contains('tgoff')) { e.classList.remove('tgoff'); e.classList.add('glow'); } }); return; }
  const st = GXT.state() || {}, holes = st.phase === 'show' && st.wait ? (st.holes || []) : [];
  els.forEach(e => {
    const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const lit = holes.some(h => cx >= h.left && cx <= h.left + h.width && cy >= h.top && cy <= h.top + h.height);
    if (lit && e.classList.contains('tgoff')) { e.classList.remove('tgoff'); e.classList.add('glow'); }
    else if (!lit && e.classList.contains('glow')) { e.classList.remove('glow'); e.classList.add('tgoff'); }
  });
}
(function () { const o = render; render = function () { const r = o.apply(this, arguments); try { tutGlowSweep(); } catch (e) { } return r; }; })();
setInterval(() => { try { if (tutOn() || document.querySelector('#bd .tgoff')) tutGlowSweep(); } catch (e) { } }, 120);
(function () { const o = doUndo; doUndo = function () { if (tutOn()) return; return o.apply(this, arguments); }; })();
(function () { const o = nextCard; nextCard = function () { if (tutOn() && !UI._tutIn && UI.cards.length && UI.cards[0].kind !== 'pass') return; return o.apply(this, arguments); }; })();
// ===================== part 14: the coached first game (replaces the forced tap-by-tap tutorial) =====================
// A real game, all legal moves allowed, on a stacked deal (seed 4242, tutStage). Hazel speaks just-in-time: one chip at a time, never blocks input,
// tap it to dismiss. Each rule in COACH is explained the first time it becomes relevant; the rules that never came up are listed on
// "Things you'll meet later" at the end. The final score is walked through with the player's real numbers. Not saved, not counted.
window.GXCOACH = { running: false, explained: [], done: false };   // read by the QA bot's coached mode
const COACH = [
  { id: 'goal', when: () => true, say: () => 'Most points when everyone has passed wins. Start with the 3 twigs place.', later: 'Goal: most points when everyone has passed.' },
  { id: 'places', when: (p, r) => myTurnC() && p.dep.length === 0 && Date.now() - UI.coachT0 > 4000, say: () => 'Each turn, send one worker to one place. Basic places give goods. The forest gives more.', later: 'Each turn: one worker to one place.' },
  { id: 'stock', when: (p) => p.dep.length >= 1, say: p => 'Twigs, resin, pebbles and berries pay for cards. You hold ' + p.res.twig + ' twigs, ' + p.res.resin + ' resin, ' + p.res.pebble + ' pebbles and ' + p.res.berry + ' berries.', later: 'Goods pay for cards.' },
  { id: 'rival', when: (p, r) => r.dep.length >= 1 && p.dep.length >= 1, say: (p, r) => r.name + ' sent a worker. A place without the Shared mark holds one worker. It is closed to you.', later: 'A place without the Shared mark holds one worker.' },
  { id: 'hand', when: (p) => myTurnC() && p.hand.length > 0 && p.dep.length >= 1, say: () => 'Your hand holds plans. Glowing ones are affordable. Pay the price to build. City holds 15, hand holds 8.', later: 'Hand holds 8, city holds 15. Glowing cards are affordable.' },
  { id: 'build', when: (p) => p.city.length > 3, say: () => 'A building! It stays in your city. Green cards pay again in Spring and Autumn.', later: 'Cards stay in your city. Green cards pay in Spring and Autumn.' },
  { id: 'free', when: (p) => !!p.hand.find(id => HB.cardKey(id) === 'goodwife_vole') && p.city.some(e => HB.cardKey(e.id) === 'bramble_allotment') && myTurnC(), say: () => 'The Goodwife fits your Allotment. She moves in free. Play her from your hand.', later: 'A critter moves into its matching building free.' },
  { id: 'meadow', when: (p) => myTurnC() && p.dep.length >= 2 && p.res.berry >= 1, say: () => 'Anyone can buy from the meadow. Critters cost berries. The meadow refills.', later: 'The meadow holds 8 cards for anyone. Critters cost berries.' },
  { id: 'event', when: (p) => myTurnC() && p.season >= 1, say: () => 'Flags are events. Build what one needs, then claim it for three points. Only one player can.', later: 'Events: build what they need, claim first, 3 points.' },
  { id: 'prep', when: (p) => !p.passed && p.season < 3 && p.workers - p.dep.length === 0 && myTurnC(), say: p => 'All workers are out. Prepare: they come home' + (p.season === 0 && G.x && G.x.jubilee ? '' : ' and you gain ' + (p.season === 2 ? 'two more' : 'one more')) + '. ' + (p.season === 1 ? 'Summer: take up to 2 meadow cards.' : 'Green cards pay.'), later: 'Prepare: workers come home. Spring and Autumn: green cards pay. Summer: take up to 2 meadow cards.' },
  { id: 'spring', when: (p) => p.season >= 1, say: p => 'A new season! You have ' + p.workers + ' workers. Summer lets you take meadow cards. Autumn brings two more workers.', later: 'Seasons: Spring +1 worker, Summer +1 (meadow cards), Autumn +2.' },
  { id: 'shared', when: (p) => myTurnC() && p.season >= 1, say: () => 'Shared places take many workers. Rivals share the Berry Patch.', later: 'Shared places take many workers.' },
  { id: 'forest', when: (p) => myTurnC() && p.dep.length >= 2, say: () => G.np >= 4 ? 'The forest pays more goods. Each spot takes two workers, never two of yours.' : 'The forest pays more goods. Each spot holds one worker.', later: 'Forest places pay more.' },
  { id: 'pass', when: (p) => !p.passed && myTurnC() && p.season >= 3 && p.workers - p.dep.length === 0, say: () => 'Autumn is the last season. When you are done, Pass. The game ends when all have passed.', later: 'Pass only in Autumn, after your last Prepare. Unused workers are wasted.' }
];
// rules that need a situation we cannot count on: told at the end
const COACH_TALE = 1e9;   // the first game plays the whole year (R21: ending it after 14 actions left the rival with 4 cards); the cut-off code stays for a future short mode
const COACH_LATER = [
  { id: 'lantern_rest', later: 'The Inn and Post Office are open. You play a rival\'s open card. They get a point.' },
  { id: 'haven', later: 'The Haven turns two discarded cards into one resource.' },
  { id: 'longroad', later: 'The Long Road opens in Autumn only.' },
  { id: 'special', later: 'Each special event needs two named cards in your city.' },
  { id: 'tie', later: 'Ties go to most events, then most leftover goods.' }
];
const myTurnC = () => !!G && UI.started && G.phase !== 'over' && !UI.cards.length && !UI.animBusy && HB.actor(G) === 0;
function coachChip(txt, ms) {
  let e = document.getElementById('hbsay');
  if (!e) { e = document.createElement('div'); e.id = 'hbsay'; e.setAttribute('role', 'status'); e.setAttribute('data-help', ''); document.body.appendChild(e); }
  e.innerHTML = '<span class="pt" style="background:' + HBS.guide.color + '">' + HBS.guide.emoji + '</span><span class="tx"><b>' + HBS.guide.name + '</b> ' + txt + '</span>';
    const words = String(txt).replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length, read = 4000 + 100 * words; ms = Math.max(ms || 0, read);   // readable: 4 s + 1 s per 10 words
    UI.coachShown = Date.now(); UI.coachRead = Date.now() + read; e.classList.add('on'); UI.coachUntil = Date.now() + ms; clearTimeout(UI.coachTm); UI.coachTm = setTimeout(() => { e.classList.remove('on'); }, ms);
}
function coachSay(id, txt, ms) { UI.tutLog = UI.tutLog || []; if (!UI.tutLog.includes(id)) UI.tutLog.push(id); window.GXCOACH.explained = UI.tutLog.slice(); coachChip(txt, ms || 6500); }
// good / poor move feedback: one line, with the reason, after what the player just did (compared with the board before it)
function coachFeedback(p) {
  const tot = q => q.res.twig + q.res.resin + q.res.pebble + q.res.berry, snap = { city: p.city.length, hand: p.hand.length, pts: p.pts, res: tot(p), dep: p.dep.length, passed: !!p.passed, un: p.workers - p.dep.length, season: p.season }, b = UI.coachSnap; UI.coachSnap = snap;
  if (!b || b.season !== snap.season && snap.dep === 0) return null;
  const say = (k, t) => { const L = UI.fbLog = UI.fbLog || []; if (L.filter(x => x === k).length >= 2) return null; L.push(k); return t; };
  if (snap.passed && !b.passed) return snap.un > 0 ? say('poor:pass', 'You passed with ' + snap.un + ' worker' + (snap.un > 1 ? 's' : '') + ' still home. Each was a lost action.') : say('good:pass', 'Good: every worker was used before you passed.');
  if (snap.city > b.city) { const e = p.city[p.city.length - 1], sp = e && spec(e.id); return say('good:build', 'Good: ' + (sp ? sp.name : 'a building') + ' is built' + (sp && sp.points ? ', worth ' + sp.points + ' point' + (sp.points > 1 ? 's' : '') + ' for good.' : (e && HB.cardOf(e.id).color === 'green' ? '. It pays again in Spring and Autumn.' : '.'))); }
  if (snap.pts >= b.pts + 3) return say('good:points', 'Good: +' + (snap.pts - b.pts) + ' points in one move. Events and big cards pay best.');
  const full = G.np > 4 ? 7 : 8; if (snap.hand >= full && b.hand < full) return say('poor:hand', 'Careful: your hand is full at ' + full + '. Extra cards are lost. Play one soon.');
  if (snap.dep > b.dep && snap.res <= b.res && snap.hand <= b.hand && snap.pts <= b.pts) return say('poor:empty', 'That worker gained nothing. Check what glows before you send one.');
  if (snap.res >= b.res + 3 && snap.dep > b.dep) return say('good:goods', 'Good: ' + (snap.res - b.res) + ' goods at once. Goods pay for buildings.');
  return null;
}
function coachTick() {
  if (!UI.cfg || !UI.cfg.coached || !G || !UI.started) return;
  const p = G.players[0], r = G.players[1], now = Date.now(), cd = UI.coachDone = UI.coachDone || {};
  UI.coachT0 = UI.coachT0 || now;
  try {
    // the end: walk through the score with the real numbers, one chip per score card, then the "later" card
    if (G.phase === 'over' && G.over) {
      const t = UI.cards.length ? UI.cards[0] : null, s0 = G.over.scores[0], s1 = G.over.scores[1];
      if (t && t.kind === 'over-score' && !cd.score) { cd.score = 1; cd.rscore = 1; coachSay('score', 'You score ' + s0.total + ' and ' + r.name + ' scores ' + s1.total + '. Card points, tokens and events all count.', 9000); UI.tutLog.push('rscore'); window.GXCOACH.explained = UI.tutLog.slice(); }
      else if (t && t.kind === 'over' && !cd.end) { cd.end = 1; coachSay('end', G.over.winner === 0 ? 'The Oak bows to you, ' + s0.total + ' to ' + s1.total + '. A real game plays all four seasons.' : 'The Oak picks the higher total. A real game plays all four seasons.', 9000); setTimeout(coachLater, 2600); }
      return;
    }
    const ck = p.season * 100 + p.dep.length; if (ck > (UI.coachKey || 0)) { UI.coachActs = (UI.coachActs || 0) + 1; } UI.coachKey = ck;
    if ((UI.coachActs || 0) >= COACH_TALE && !p.passed && !UI.coachEnd && myTurnC()) { UI.coachEnd = 1; coachSay('tale', 'Nice first game! Let us pass here and count points. Real games run longer.', 4500); setTimeout(() => { try { const m = HB.moves(G, 0).find(x => x.type === 'pass'); if (m && G && !G.over) act(m); } catch (e) { console.warn('coach end', e); } }, 2400); return; }
    const fb = coachFeedback(p); if (fb) UI.fbQ = [{ t: fb, at: now }];   // the board snapshot always moves on; only the newest line waits, and only 8 s
    if (now < (UI.coachUntil || 0) + 400) return;   // one chip at a time
    for (const c of COACH) { if (cd[c.id] || !c.when(p, r)) continue; cd[c.id] = 1; coachSay(c.id, c.say(p, r)); UI.fbQ = []; return; }   // a rule to explain beats a move comment
    const q = UI.fbQ && UI.fbQ[0]; if (q && now - q.at < 8000) { UI.fbQ = []; coachChip(q.t, 5000); }
  } catch (e) { console.warn('coach', e); }
}
function coachLater() {
  if (document.querySelector('.hb-later')) return;
  const left = COACH.filter(c => !(UI.coachDone || {})[c.id]).concat(COACH_LATER);
  const d = document.createElement('div'); d.className = 'gxt-end hb-later'; d.setAttribute('data-help', ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Things you will meet later');
  const pro = !!UI.coachPro, first = window.CAMPAIGN && window.CAMPAIGN.chapters && window.CAMPAIGN.chapters[0];
  d.innerHTML = '<div class="gxt-endc" style="max-height:86vh;overflow:auto"><div class="gxt-et">Things you\'ll meet later</div><div class="gxt-ex"><ul style="text-align:left;margin:6px 0 10px 18px;padding:0;font-size:14px;line-height:1.35">' + left.map(c => '<li data-rule="' + c.id + '">' + c.later + '</li>').join('') + '</ul>' + HBS.end.text + '</div><div class="gxt-eb">' + (pro && first ? '<button type="button" class="gxt-b pri" data-later="chapter">Start chapter 1</button><button type="button" class="gxt-b" data-later="menu">Menu</button>' : '<button type="button" class="gxt-b pri" data-later="menu">Done</button>') + '</div></div>';
  d.addEventListener('click', e => { const b = e.target.closest('[data-later]'); if (!b) return; d.remove(); try { GXT.markDone(TUT_GAME); } catch (x) { } const c = b.dataset.later; tutLeave(); if (c === 'chapter' && first && typeof GXC !== 'undefined') GXC.play(first.id); else showStart(); });
  window.GXCOACH.running = false; window.GXCOACH.done = true; window.GXCOACH.later = left.map(c => c.id);
  UI.tutLog = UI.tutLog || []; UI.tutLog.push('later'); UI.laterList = left.map(c => c.id);
  document.body.appendChild(d);
}
// the chip never takes a tap (it must not cover a target); any tap on the board dismisses it after 2.5 s
document.addEventListener('pointerdown', () => { const e = document.getElementById('hbsay'); if (e && e.classList.contains('on') && Date.now() > (UI.coachRead || 0)) { e.classList.remove('on'); UI.coachUntil = 0; } }, true);
(function () { const o = render; render = function () { const r = o.apply(this, arguments); coachTick(); return r; }; })();
setInterval(() => { try { coachTick(); } catch (e) { } }, 800);
