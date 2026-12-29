/* Clockwork Cadets: the game on the table. Turns, partners, playing events one after the other, asking, undo, saving. Rules: engine.js. window.CCTable */
window.CCTable = (function () { 'use strict';
  var E = CC_ENGINE, D = E.D, S = E.see, W = CCWords, P = CCPics, $ = function (s) { return document.querySelector(s); }, Q = new URLSearchParams(location.search), KEY = 'clockwork-1', JOB = { 1: 'Bring the heart to the goal. The others help you.', 2: 'You bring the last glass home. The others hold the gates.', 3: 'You strike the last blows. The others open his shields.', 4: 'You must reach the top row too.', 5: 'All push the heart. The last pad is yours.', 6: 'You break the last heart. Then all go up.', 7: 'You bring the last piece. The others guard the zone.', 8: 'All push the heart. The last stretch is yours.', 9: 'You must reach the top row too.', 10: 'You strike the last blows. The others help.' };
  var U = { g: null, V: null, me: 0, wait: false, ask: null, sel: -1, scrap: false, first: -1, hold: null, back: [], act: null, stage: null, skip: false, hurry: null, run: 0, log: [], news: [], faults: [], reh: null, key: KEY, guide: null, mean: {}, set: { speed: 'normal', sound: true, sand: false, look: '3d' }, play: { mission: 1, level: 'easy', me: 'okko', seats: 3 } };
  var SP = { calm: 1.55, normal: 1, fast: .45, touch: 1 }, fast0 = Q.get('fast') === '1';
  try { Object.assign(U.set, JSON.parse(localStorage.getItem('clockwork-set') || '{}')); Object.assign(U.play, JSON.parse(localStorage.getItem('clockwork-play') || '{}')); } catch (e) { }
  function keepSet() { try { localStorage.setItem('clockwork-set', JSON.stringify(U.set)); localStorage.setItem('clockwork-play', JSON.stringify(U.play)); } catch (e) { } }

  /* ---------- start, save, load ---------- */
  function start(o, key, guide) { U.key = key || KEY; U.guide = guide || null; open(E.newGame(Object.assign({ sand: false, snap: 1 }, o)), []); }   /* the first game, the journey and the practice bring a guide and an own save */
  function moment(x, guide) { U.key = 'none'; U.guide = guide; open(E.load(x, { snap: 1 }), []); }
  function halt() { U.run++; U.wait = false; U.ask = null; CCBoard.marks([]); if (U.hurry) U.hurry(); }
  function begin(o) {
    U.key = KEY; U.guide = null; U.play = Object.assign(U.play, o || {}); keepSet(); var all = ['okko', 'dorrit', 'fenja', 'wexley'], C = [U.play.me].concat(all.filter(function (c) { return c !== U.play.me; })).slice(0, U.play.seats);
    var seed = +(Q.get('seed') || 0) || Math.floor(Math.random() * 1e9) + 1; if (o && o.seed) seed = o.seed; open(E.newGame({ mission: U.play.mission, level: U.play.level, cadets: C, seed: seed, sand: U.set.sand, snap: 1 }), []);
  }
  function open(g, log) { if (U.reh) { U.reh.stop = true; U.reh = null; CCBoard.ghost(null); }   /* left in the middle of Show my line */ U.run++; W.me = U.me = 0; U.g = g; U.V = g.G; U.log = log || []; U.news = []; U.faults = []; clear(); U.back = []; U.act = null; U.stage = null; U.skip = false; U.mean = {}; document.body.classList.add('playing'); CCDock.sheet(null); CCTitle.hide(); CCBoard.me = U.me; CCBoard.still = fast0; U.looked = null; CCBoard.reset(g.G); CCDock.draw(U); CCDock.fit(); keep(); loop(U.run); }
  function keep() { if (window.GXS && GXS.active) return; try { if (U.key === 'none') return; if (!U.g.q) localStorage.removeItem(U.key); else localStorage.setItem(U.key, JSON.stringify({ g: E.save(U.g), log: U.log.slice(-80), play: U.play, guide: U.guide ? U.guide.keep() : undefined })); } catch (e) { } }
  function saved(k) { try { return JSON.parse(localStorage.getItem(k || KEY)); } catch (e) { return null; } }
  function resume(k, guide) { var s = saved(k); if (!s) return false; U.key = k || KEY; U.guide = guide || null; try { if (!k) Object.assign(U.play, s.play); open(E.load(s.g, { snap: 1 }), s.log); return true; } catch (e) { localStorage.removeItem(U.key); return false; } }
  function leave() { U.run++; U.wait = false; if (U.hurry) U.hurry(); document.body.classList.remove('playing'); CCDock.sheet(null); CCBoard.marks([]); CCTitle.show(); }

  /* ---------- time ---------- */
  function rest(ms) { if (fast0 || U.skip || ms <= 0) return Promise.resolve(); return new Promise(function (ok) { var t = setTimeout(done, ms * SP[U.set.speed]); function done() { clearTimeout(t); if (U.freeze) { t = setTimeout(done, 50); return; } U.hurry = null; ok(); }   /* freeze: only the picture test holds the game still */
    U.hurry = done; }); }
  function touch() { return new Promise(function (ok) { U.hurry = function () { U.hurry = null; ok(); }; }); }
  function hurry() { CCBoard.finish(); if (U.hurry) U.hurry(); }

  /* ---------- playing events ---------- */
  var MS = { move: 270, tow: 270, trample: 90, hit: 430, smash: 430, kinghit: 700, turn: 300, shove: 220, hurt: 780, fault: 1700, cover: 750, card: 720, faulty: 750, rune: 1050, num: 900, bump: 650, gate: 650, pick: 900, put: 850, scrap: 700, swap: 700, repair: 800, heart: 900, home: 900, line: 650, plan: 1000, drive: 700, phase: 850, kingcard: 1100, king: 450, kingslot: 1100, unslot: 900, kingmend: 700, shieldrune: 450, slag: 650, boom: 1200, boiler: 900, shield: 800, take: 700, drop: 700, deliver: 1000, catch: 600, worse: 1100, pad: 1000, faster: 900, deal: 700, late: 900, switch: 900, hold: 450, kill: 0, fire: 800, stand: 200 };
  var MOVES = { move: 1, tow: 1, king: 1, turn: 1, switch: 1, stand: 1, slag: 1, trample: 1, hit: 1, smash: 1, take: 1, drop: 1, boom: 1 };
  async function play(L, run) {
    for (var n = 0; n < L.length; n++) {
      if (run !== U.run) return; if (U.skip) { var e0 = L[n], z = U.gone = U.gone || { neu: 0, felled: 0, me: 0, heart: 0 }; if (e0.e === 'new') z.neu++; if (e0.e === 'kill') z.felled += e0.n; if (e0.e === 'hurt' && e0.who === U.me) z.me += e0.n; if (e0.e === 'heart' && e0.n < 0) z.heart -= e0.n; } var e = L[n], ms = MS[e.e] || 0, me = e.who === U.me; if (U.guide && U.guide.event) U.guide.event(e);
      if (e.e === 'beetle' || e.e === 'new' || e.e === 'walkedin') { var seen = {}, k = n; while (k + 1 < L.length && (L[k + 1].e === e.e || e.e === 'beetle' && /^(walkedin|home)$/.test(L[k + 1].e))) { seen[L[k].id] = 1; if (L[k + 1].e === 'beetle' && seen[L[k + 1].id]) break; k++; } var home = L.slice(n, k + 1).filter(function (x) { return x.e === 'home'; }).pop(), cnt = k - n + 1; if (e.e === 'new') say(cnt + (cnt === 1 ? ' new beetle comes.' : ' new beetles come.'), 'beetle'); n = k; await move(L[k], e.e === 'new' ? 620 : 640); if (home) { say(W.why(home, home.G), 'beetle'); note(W.why(home, home.G), home); await pause(900); } continue; }
      if (e.e === 'line') U.act = { who: e.who, slot: -1 }; if (e.e === 'slot' || e.e === 'faulty') U.act = { who: e.who, slot: e.slot }; if (e.e === 'phase') U.act = null;
      if (e.e === 'hurt' && me) U.news.push(e.n); if (e.e === 'fault' && me) U.faults.push({ id: e.id, t: W.why(e, e.G) }); if (e.e === 'phase' && e.p === 'draft') { U.act = null; U.mean = {}; } if (e.e === 'line' && e.who === U.me) { U.news = []; U.faults = []; }
      U.stage = stageOf(e) || (e.e === 'phase' || e.e === 'line' ? null : U.stage); var t = W.why(e, e.G); if (e.e === 'line' && !me && U.mean[e.who]) t = W.name(e.G, e.who) + ': “' + U.mean[e.who] + '”'; if (t) { say(t, e.who === undefined || e.who < 0 || e.who === 'heart' ? (/^king/.test(e.e) || e.why && D.BOSS[e.why] ? 'king' : /beetle|attack|new/.test(e.e + (e.p || '')) ? 'beetle' : null) : e.who); note(t, e); }
      if (me && /^(pick|put|scrap|repair|swap)$/.test(e.e) && e.why !== 'mirror' && !D.DMG[e.why]) { if (e.e === 'pick' && !U.own && !U.skip) { say('The last card is yours: ' + W.card(e.k) + '.', U.me); ms = 1300; } else ms = 260; U.own = 0; } if (window.CCSound) CCSound.event(e, U.V); if (!ms) { U.V = e.G; continue; }
      if (MOVES[e.e]) { await move(e, Math.min(ms, 460)); if (ms > 460) await pause(ms - 460); } else { await move(e, e.e === 'hurt' || e.e === 'kinghit' ? 420 : 0); await pause(ms); }
      if (t && U.set.speed === 'touch' && !fast0 && !U.skip && ms >= 430) { CCDock.more(true); await touch(); CCDock.more(false); }
    }
    U.V = U.g.G; CCBoard.show(U.g.G, { ms: 0 });
  }
  function pause(ms) { return U.set.speed === 'touch' ? Promise.resolve() : rest(ms); }
  async function move(e, ms) { U.V = e.G; CCDock.draw(U); var k = U.skip || fast0 ? 0 : ms * SP[U.set.speed]; if (U.skip || fast0) return; await CCBoard.show(e.G, { ms: k, ev: e }); }
  function stageOf(e) { if (e.e === 'card') return { pic: P.card(e.k, e.lv), t: W.card(e.k), s: (D.CARD[e.k] ? D.CARD[e.k].lv[e.lv - 1] : D.PLAN[e.k].text), who: e.who }; if (e.e === 'fault' || e.e === 'faulty') return { pic: P.dmg(e.id), t: D.DMG[e.id].name, s: D.DMG[e.id].text, who: e.who, bad: 1 }; if (e.e === 'rune') return { pic: P.die({ c: e.c }), t: 'Rune die', s: e.why === 'beetles walk' ? 'The beetles follow this colour.' : e.why === 'new beetles' ? 'New beetles on this colour.' : '', die: 1 }; if (e.e === 'num') return { pic: P.die({ n: e.n }), t: 'Number die', s: '', die: 1 }; if (e.e === 'kingcard') return { pic: P.king(e.k, e.lv), t: W.card(e.k) || 'Small order', s: D.BOSS[e.k] ? D.BOSS[e.k].lv[e.lv - 1] : D.BEMPTY[e.k][0] }; if (e.e === 'kingslot') return { pic: P.king(e.k, e.lv), t: W.card(e.k), s: 'In his line now, level ' + e.lv + '.' }; if (e.e === 'plan') return { pic: P.plan(e.id), t: W.card(e.id), s: D.PLAN[e.id].text }; return null; }
  function say(t, who) { U.say = { t: t, who: who }; CCDock.line(U); }
  var nos = 0; function no(t) { say(t, U.me); $('#line .words').classList.add('no', 'no' + (nos ^= 1)); $('#line .words').classList.remove('no' + (1 - nos)); }   /* the same words twice: the line jerks again, so a press is always answered */
  function note(t, e) { U.log.push([U.V.round, e.who === undefined ? -1 : e.who, t]); if (U.log.length > 400) U.log.shift(); }

  /* ---------- the loop: partners think, I am asked ---------- */
  async function loop(run) {
    while (run === U.run) {
      var q = U.g.q; if (!q) { U.skip = false; return end(); }
      if (q.who === U.me) { if (U.skip) { U.skip = false; CCBoard.show(U.g.G, { ms: 0 }); } return present(run); }
      var was = q;
      U.wait = false; U.ask = null; CCDock.draw(U); await new Promise(function (r) { setTimeout(r, fast0 ? 0 : 30); }); if (run !== U.run) return;
      var a = (U.guide && U.guide.choose || think)(U.g), L = E.answer(U.g, a); if (was.k === 'place' && (!U.g.q || U.g.q.k !== 'place' || U.g.q.who !== was.who)) U.mean[was.who] = CC_AI.plan(U.g, was.who, U.me); keep(); await play(L, run); if (run !== U.run) return; strip(L);
    }
  }
  function think(g) { return CC_AI.choose(g, g.opt.help || g.opt.level, U.me); }
  function strip(L) { L.forEach(function (e) { delete e.G; }); }
  async function act(i) { if (!U.wait || !U.g.q || U.g.q.who !== U.me) return; var run = U.run; U.own = U.g.q.k === 'pick'; clear(); var L = E.answer(U.g, i); keep(); CCDock.draw(U); await play(L, run); strip(L); if (run === U.run) loop(run); }
  function clear() { document.body.classList.remove('sand'); U.wait = false; U.ask = null; U.sel = -1; U.scrap = false; U.first = -1; U.hold = null; U.say = null; clearTimeout(U.clock); CCBoard.plan(null); CCBoard.marks([]); CCBoard.cross([]); }

  /* what I am asked: {line, sub, go: [{t, i | f}], marks, slots: {j: {t, i | f}}} */
  function G_hand() { return U.g.G.hands[U.me] || []; }
  function present(run) {
    var q = U.g.q; U.wait = true; U.say = null; U.V = U.g.G; U.act = q.k === 'place' || q.k === 'pick' ? null : U.act; if (q.k !== 'place') U.back = []; else if (!U.back.length) U.back = [U.g.ans.length]; if (q.k === 'place' || q.k === 'pick') U.stage = null;
    if (q.k === 'place') { var H = q.hand; if (H.length === 1 && !U.g.q.opts.some(function (o) { return o.plan; })) U.sel = 0; }
    if (q.k === 'place' || q.k === 'pick') look(); U.ask = build(q, U.g.G, act); if (U.g.G.round === 1 && /^(start|face|pick)$/.test(q.k) && U.g.opt.level !== 'hard' && JOB[U.g.G.m] && !(q.k === 'pick' && G_hand().length)) U.ask.sub = JOB[U.g.G.m]; if (q.k === 'pick' && U.faults.length) { var names = U.faults.map(function (f) { return W.card(f.id); }).filter(function (v, i, a) { return a.indexOf(v) === i; }), moved = U.faults.some(function (f) { return /^(swap|mirror)/.test(f.id); }); U.ask.sub = 'Last round: ' + names.join(', ') + ' hit your suit.' + (moved ? ' Slots may have moved.' : ''); } else if (q.k === 'pick' && U.news.length) { var n = U.news.reduce(function (a, b) { return a + b; }, 0); U.ask.sub = 'Last round: ' + n + ' damage came, you stopped it.'; } if (q.k === 'pick' && U.gone) { var z = U.gone, zt = [z.neu ? z.neu + ' new beetles' : '', z.felled ? z.felled + ' felled' : '', z.me ? 'you took ' + z.me + ' damage' : '', z.heart ? 'the heart lost ' + z.heart : ''].filter(Boolean).join(', '); if (zt) U.ask.sub = 'Skipped: ' + zt + '.'; } U.gone = null; if (q.k === 'pick' && !U.ask.sub && U.g.G.round === 2) U.ask.sub = 'Your cards stay: the whole line runs again each round.'; if (q.k === 'pick' && !U.ask.sub && G_hand().length) U.ask.sub = 'In your hand: ' + G_hand().map(W.card).join(', ') + '.'; if (q.k === 'pick' && q.timed) { document.body.classList.add('sand'); if (!U.ask.sub) U.ask.sub = 'Sand glass: 40 seconds.'; var t0 = Date.now() + 40000; U.until = t0; if (!U.ask.sub) U.ask.sub = 'Sand glass: 40 seconds.'; document.body.classList.add('sand'); U.clock = setTimeout(function () { if (run === U.run && U.wait) { clear(); var L = E.timeUp(U.g); keep(); play(L, run).then(function () { strip(L); if (run === U.run) loop(run); }); } }, 40000); }
    refresh(); if (q.k === 'plan' || q.k === 'search') CCDock.choose(q, act); if (U.guide && U.guide.turn) U.guide.turn(q);
  }
  var hintAt = '', hintIs = 0; function hint() { var k = U.g.opt.seed + ',' + U.g.ans.length; if (hintAt !== k) { hintAt = k; hintIs = think(U.g); } return hintIs; }   /* round 1 only: the card a partner would take in my place */

  /* ---------- drawn in the yard while I pick and slot: the reach of the touched card, and where the line as it lies now can take me and the heart (every way I may choose) ---------- */
  function ways(G, i) {
    var out = { me: {}, heart: {}, ends: {}, hend: null, lost: {}, fell: {}, far: 0 }, todo = [[]], n = 0, K = function (a, b) { return a.concat(b).join(); };
    while (todo.length && n++ < 40) {
      var a = todo.shift(), R = E.rehearse(G, i), L = R.L, s = G.suits[i], p = [s.r, s.c], f = s.f, h = G.bomb && [G.bomb.r, G.bomb.c], cut = 0; a.forEach(function (x) { R = R.step(x); L = L.concat(R.L); });
      L.forEach(function (e) { var t = e.G.suits[i], b = e.G.bomb; if (t.r !== p[0] || t.c !== p[1]) { out.me[K(p, [t.r, t.c])] = [p, [t.r, t.c]]; p = [t.r, t.c]; } f = t.f; if (h && b && (b.r !== h[0] || b.c !== h[1])) { out.heart[K(h, [b.r, b.c])] = [h, [b.r, b.c]]; h = [b.r, b.c]; } if (/^(hit|trample|smash)$/.test(e.e) && e.r >= 0) out.fell[e.r + ',' + e.c] = [e.r, e.c]; if (e.e === 'heart' && e.n < 0) { cut -= e.n; out.lost[h.join()] = [h, -e.n]; } });
      if (R.q && a.length < 8) { (/^(turn|way|far|tow|face)$/.test(R.q.k) ? R.q.opts : [0]).forEach(function (x, k) { todo.push(a.concat(k)); }); continue; }
      out.ends[p.concat(f).join()] = { r: p[0], c: p[1], f: f, open: R.how === 'dice' || R.how === 'card' };
    }
    out.me = Object.values(out.me); out.heart = Object.values(out.heart); out.ends = Object.values(out.ends); out.lost = Object.values(out.lost); out.fell = Object.values(out.fell); return out;
  }
  function reach(G, i, k) {
    var s = G.suits[i], d = s.f, l = (d + 3) % 4, r = (d + 1) % 4, at = function (L) { return L.reduce(function (p, q) { return [p[0] + E.DR[q], p[1] + E.DC[q]]; }, [s.r, s.c]); }, in_ = function (p) { return S.cell(G, p[0], p[1]) !== ' '; }, free = function (p) { return in_(p) && !S.solid(G, p[0], p[1]); }, A = [[d], [l], [r], [(d + 2) % 4]], X = [[d, l], [d, r], [(d + 2) % 4, l], [(d + 2) % 4, r]], run = function (n) { var o = []; for (var j = 1, p; j <= n && free(p = at(Array(j).fill(d))); j++) o.push(p); return o; }, w = [], h = [];
    if (k === 'lance') w = run(1); if (k === 'tilt') w = run(2); if (k === 'side') w = [[d], [l], [r]].map(at).filter(free); if (k === 'dash') { w = run(1); if (w.length) h = X.slice(0, 2).map(at); }
    if (k === 'fan') h = [[d], [d, d]].map(at); if (k === 'dart' || k === 'sickle') h = A.concat(X).map(at); if (k === 'coil') h = X.map(at); if (k === 'arc') h = [[d], [d, l], [d, r]].map(at);
    if (k === 'saw') for (var p = at([d]); free(p); p = [p[0] + E.DR[d], p[1] + E.DC[d]]) { if (S.suitAt(G, p[0], p[1]) >= 0 || S.bombAt(G, p[0], p[1])) break; h.push(p); if (G.bt[p.join()] || S.bossAt(G, p[0], p[1])) break; }
    return { me: [s.r, s.c, s.f], walk: w, hit: h.filter(function (p) { return in_(p) && S.suitAt(G, p[0], p[1]) < 0 && !S.bombAt(G, p[0], p[1]); }), turn: D.CARD[k].kind === 'turn' };
  }
  function chalkIn(q, G) {   /* what refresh() draws, and one line that says what it is */
    if (!U.wait || U.reh || !q || q.who !== U.me || !/^(pick|place)$/.test(q.k) || G.suits[U.me].r < 0) return null; if (q.k === 'pick' && U.sel >= 0 && q.opts[U.sel]) return { reach: reach(G, U.me, q.opts[U.sel].k) };
    if (!G.suits[U.me].line.some(function (x) { return x.st.length || x.dmg; })) return null; var w = ways(G, U.me); if (q.k === 'place' && (U.sel < 0 || U.hold !== null) && !U.scrap) { var n = w.lost.reduce(function (a, x) { return a + x[1]; }, 0); w.say = !w.me.length ? 'Your line does not walk yet.' : (w.heart.length ? (w.ends.length > 1 ? 'White: ways to choose' : 'White: you') + '. Red: the heart you push' + (n ? ', −' + n : '') + '.' : w.ends.length > 1 ? 'Dotted: ways you can choose from.' : 'Dotted: where your line takes you.') + (w.fell.length && w.ends.length === 1 ? ' Star: a beetle falls.' : ''); } else if (q.k === 'place' && U.sel >= 0 && !U.scrap && w.me.length) w.say = 'Dotted: your line without this card.'; return w;
  }
  function refresh() { var way = U.g.q && chalkIn(U.g.q, U.V); if (way && way.say && U.ask) U.ask.sub = U.ask.warn ? U.ask.warn : U.sel >= 0 && U.ask.sub && U.g.q.k === 'place' ? U.ask.sub : way.say + (innerWidth > 900 && U.ask.sub ? ' ' + U.ask.sub : ''); CCBoard.plan(way); if (U.guide && U.guide.ask && U.ask && !U.reh && U.g.q) U.guide.ask(U.g.q, U.g.G, U.ask, U); CCDock.draw(U); CCBoard.marks(U.ask ? U.ask.marks : []); if (U.ask) CCBoard.see(U.ask.marks.filter(function (m) { return m.kind !== 'way' && m.kind !== 'tile'; }).map(function (m) { return [m.r, m.c]; }), true); }
  /* once a round, as my pick starts: me (and the heart, where both fit) */
  function look() { var G = U.V, k = G.m + ',' + G.round, s = G.suits[U.me]; if (U.looked === k || s.r < 0) return; U.looked = k; CCBoard.see(G.bomb ? [[s.r, s.c], [G.bomb.r, G.bomb.c]] : [[s.r, s.c]], false, true); }

  function build(q, G, act) {   /* act(i) answers; the same for a rehearsal */
    var a = W.ask(q, G), i = q.who, s = G.suits[i], o = q.opts, A = { k: q.k, line: a.line, sub: '', go: a.go.map(function (x) { return { t: x.t, i: x.i }; }), marks: [], slots: {}, act: act }, M = function (f) { o.forEach(function (x, n) { var m = f(x); if (m) { m.i = n; m.kind = m.kind || 'space'; A.marks.push(m); } }); }, way = function (r, c, big) { return function (x) { var d = x.way !== undefined ? x.way : x.face; return { kind: 'way', r: r, c: c, d: d, big: big, t: x.face !== undefined && x.face === s.f ? 'stay' : W.turnOf(s.f, d) }; }; };
    switch (q.k) {
      case 'start': case 'space': M(function (x) { return { r: x.r, c: x.c }; }); break; case 'face': case 'turn': case 'way': M(way(s.r, s.c)); break; case 'kingway': M(way(G.boss.r + .5, G.boss.c + .5, 1)); break;
      case 'kingspace': M(function (x) { return { r: x.r, c: x.c }; }); break; case 'target': M(function (x) { return { kind: 'hit', r: x.hit.r, c: x.hit.c }; }); break;
      case 'far': M(function (x) { var r = s.r + E.DR[s.f] * x.go, c = s.c + E.DC[s.f] * x.go; return S.cell(G, r, c) === ' ' ? null : { kind: 'go', r: r, c: c, t: '' + x.go }; }); o.forEach(function (x, n) { A.go.push({ t: '' + x.go, i: n, small: 1 }); }); break;
      case 'tow': A.sub = 'Towing costs 2 of your ' + q.left + ' steps: both of you move 1.'; M(function (x) { var p = x.alone ? null : x.tow.bomb ? G.bomb : G.suits[x.tow.suit]; return p && { r: p.r, c: p.c }; }); break; case 'origin': M(function (x) { return { r: G.suits[x.suit].r, c: G.suits[x.suit].c }; }); break;
      case 'tile': M(function (x) { return { kind: 'tile', r: x.tile[0] * 6, c: x.tile[1] * 6 }; }); break;
      case 'damage': A.sub = 'A bad order: most cover a slot and run each round until repaired.'; break; case 'copy': case 'cover': o.forEach(function (x, n) { A.slots[x.slot] = { t: 'this', i: n }; }); break; case 'bench': o.forEach(function (x, n) { if (x.bench !== undefined) A.slots[x.bench] = { t: 'scrap', i: n }; }); break;
      case 'repair': o.forEach(function (x, n) { if (x.fix !== undefined) A.slots[x.fix] = { t: 'repair', i: n }; }); break; case 'sort': o.forEach(function (x, n) { A.slots[x.from] = { t: 'to ' + (x.to + 1), i: n }; }); break;
      case 'swap': pairs(A, o.map(function (x, n) { return { p: x.swap, i: n }; }), act); break; case 'colour': A.go = o.map(function (x, n) { return { pic: P.rune(x.c), t: '', i: n, say: 'colour ' + P.RE[x.c] }; }); break;
      case 'order': A.go = o.map(function (x, n) { return { pic: P.king(x.k), t: W.card(x.k), i: n, big: 1 }; }); break; case 'unslot': A.go = o.map(function (x, n) { return { pic: P.king(x.k), t: W.card(x.k), i: n, big: 1 }; }); break;
      case 'slot': o.forEach(function (x, n) { A.slots[x.put] = A.slots[x.put] || { t: W.slotSay(x, G, i), i: n }; }); break; case 'scrapfor': scrapping(A, o, q.k0 || q.k, i, G, act); break;
      case 'pick': if (U.sel < 0 && G.round === 1 && !U.guide && U.g.opt.level !== 'hard') { A.tip = { k: o[hint()].k }; A.line = (G_hand().length ? 'One more card. Try ' : 'Touch a card to see its reach. Try ') + W.card(A.tip.k) + '.'; } else if (U.sel < 0 && G_hand().length) A.line = 'One more: touch a card, then take it.'; if (U.sel >= 0 && o[U.sel]) { var c = D.CARD[o[U.sel].k]; A.line = 'Take ' + c.name + '?'; A.sub = c.lv[0]; A.go = [{ t: 'Take it', i: U.sel, main: 1 }]; } break;
      case 'place': placing(A, q, G, act); break;
    } return A;
  }
  function pairs(A, L, act) { L.forEach(function (x) { x.p.forEach(function (j) { if (U.first < 0) A.slots[j] = { t: 'swap', f: function () { U.first = j; again(); } }; else if (x.p.indexOf(U.first) >= 0 && j !== U.first) A.slots[j] = { t: 'with ' + (U.first + 1), i: x.i }; }); }); if (U.first >= 0) A.slots[U.first] = { t: 'chosen', on: 1, f: function () { U.first = -1; again(); } }; }
  function scrapping(A, o, k, i, G, act) {
    var L = [], fix = 0; o.forEach(function (x, n) { if (x.n !== undefined) n = x.n; if (x.swap) L.push({ p: x.swap, i: n }); else if (x.fix !== undefined) { A.slots[x.fix] = { t: 'repair', i: n }; fix = 1; } else if (x.sys) { A.go.push({ t: 'Repair ' + W.card(x.sys), i: n }); fix = 1; } else if (x.scrap && !A.go.some(function (g) { return g.t === 'Throw away'; })) A.go.push({ t: 'Throw away', i: n }); }); if (L.length) pairs(A, L, act);
    A.line = fix ? 'Touch the damage to repair.' : L.length ? U.first >= 0 ? 'Now touch the slot it changes with.' : 'Touch two slots to swap them.' : 'Nothing to gain: throw the card away?'; }
  function again() { if (!U.wait) return; var q = U.reh ? U.reh.R.q : U.g.q; U.ask = build(q, U.reh ? U.reh.R.G : U.g.G, U.reh ? U.reh.act : act); refresh(); }
  function placing(A, q, G, act) {
    var H = hand(q), k = H[U.sel], i = q.who; if (U.hold !== null) { A.line = 'Lock in your line, or show it first.'; var nh = G.bomb ? Object.keys(G.bt).filter(function (b) { b = b.split(','); return Math.abs(b[0] - G.bomb.r) + Math.abs(b[1] - G.bomb.c) < 3; }).length : 0; if (nh > 1) A.warn = nh + ' beetles stand near the heart. They walk before they bite.'; A.go = [{ t: 'Show my line', f: showLine }, { t: 'Lock in', f: lock, main: 1 }]; return; }
    if (k === undefined) { A.line = q.opts[0].done ? 'Play a plan card, or go on.' : 'Touch a card, then a slot.'; A.sub = G.suits.map(function (x, j) { return j !== i && U.mean[j] ? W.name(G, j) + ': “' + U.mean[j] + '”' : ''; }).filter(Boolean).join(' '); A.go.push({ t: 'Show my line', f: showLine }); return; }
    var L = q.opts.map(function (x, n) { return Object.assign({ n: n }, x); }).filter(function (x) { return x.k === k.k; }); if (U.scrap) { A.go = []; scrapping(A, L.filter(function (x) { return x.scrap; }), k.k, i, G, act); A.go.push({ t: 'Back', f: function () { U.scrap = false; U.first = -1; again(); } }); Object.keys(A.slots).forEach(function (j) { var z = A.slots[j]; if (z.i !== undefined) { var n = z.i; z.i = undefined; z.f = function () { put(n); }; } }); A.go.forEach(function (g) { if (g.i !== undefined) { var n = g.i; g.i = undefined; g.f = function () { put(n); }; } }); return; }
    A.line = 'Touch a slot, or scrap it.'; A.sub = ''; var on = L.filter(function (x) { var t = x.how === 'stack' && S.top(G.suits[i].line[x.put]); return t && t.k !== k.k; })[0]; if (on) A.sub = 'Slot ' + (on.put + 1) + ': ' + W.slotSay(on, G, i) + ', instead of ' + W.card(S.top(G.suits[i].line[on.put]).k) + '.'; L.forEach(function (x) { if (x.put === undefined) return; if (A.slots[x.put]) { A.go.push({ t: 'Under slot ' + (x.put + 1), f: function () { put(x.n); } }); return; } A.slots[x.put] = { t: W.slotSay(x, G, i), how: x.how, f: function () { put(x.n); } }; }); A.scrap = L.some(function (x) { return x.scrap; }); A.go.push({ t: 'Show my line', f: showLine });
  }
  function hand(q) { q = q || U.g.q; var L = (q.hand || []).map(function (k) { return { k: k }; }); (q.opts || []).forEach(function (o) { if (o.plan && !L.some(function (x) { return x.k === o.k; })) L.push({ k: o.k, plan: 1 }); }); return L; }

  /* a card goes into the line: at once when I still have cards, else it is only shown until I lock in */
  function put(n) {
    if (U.guide && U.guide.put) U.guide.put(U.g.q.opts[n], U.g.G);
    var c = E.load(E.save(U.g), { snap: 1 }), L = E.answer(c, n), mine = c.q && c.q.who === U.me && /^(place|now)$/.test(c.q.k);
    if (mine) { U.back.push(U.g.ans.length); var run = U.run; clear(); L = E.answer(U.g, n); keep(); play(L, run).then(function () { strip(L); if (run === U.run) loop(run); }); return; }
    var g = null; for (var j = 0; j < L.length && /^(put|scrap|swap|repair)$/.test(L[j].e) && L[j].who === U.me; j++) g = L[j].G; if (!g) { U.back = []; return act(n); }
    U.hold = n; U.V = g; U.sel = -1; U.scrap = false; U.first = -1; if (window.CCSound) CCSound.play('click'); U.ask = build(U.g.q, g, act); refresh();
  }
  function lock() { var n = U.hold; if (n === null) return; U.hold = null; U.back = []; act(n); }
  function canUndo() { return U.wait && !U.reh && (U.hold !== null || U.g.q && U.g.q.k === 'place' && U.back.length > 1 && !U.g.log.slice().some(function () { return false; }) && clean()); }
  function clean() { var from = U.back[U.back.length - 1], c = E.load({ opt: U.g.opt, ans: U.g.ans.slice(0, from) }); return !U.g.log.slice(c.log.length).some(function (e) { return /^(rune|num|fault|hurt|card|reshuffle)$/.test(e.e); }); }
  function undo() { if (!canUndo()) return; if (U.hold !== null) { U.hold = null; U.sel = -1; U.V = U.g.G; } else { var n = U.back.pop(); U.g = E.load({ opt: U.g.opt, ans: U.g.ans.slice(0, n) }, { snap: 1 }); U.V = U.g.G; U.sel = -1; U.scrap = false; U.first = -1; keep(); } CCBoard.show(U.V, { ms: 0 }); present(U.run); }

  /* ---------- Show my line: a chalk ghost walks it on the board as it stands. No advice. ---------- */
  function showLine() {
    if (!U.wait || U.reh) return; var G = U.V, s = G.suits[U.me], Z = U.reh = { keep: { sel: U.sel, hold: U.hold, scrap: U.scrap }, G: G, path: [[s.r, s.c]], heart: G.bomb ? [[G.bomb.r, G.bomb.c]] : null, hp: G.bomb ? G.bomb.hp : 0, hits: [], R: null, stop: false }; U.sel = -1; U.scrap = false; U.first = -1; CCBoard.plan(null); CCBoard.marks([]);
    if (U.guide && U.guide.shown) U.guide.shown(); Z.act = function (i) { U.ask = null; U.first = -1; CCBoard.marks([]); CCDock.draw(U); walkGhost(Z, Z.R.step(i)); }; CCBoard.ghost({ i: U.me, r: s.r, c: s.c, f: s.f, path: Z.path, heart: Z.heart, hp: Z.hp }); U.ask = null; walkGhost(Z, E.rehearse(G, U.me));
  }
  async function walkGhost(Z, R) {
    Z.R = R; var T = function (ms) { return rest(U.set.speed === 'touch' ? ms : ms); }, me = U.me; for (var n = 0; n < R.L.length; n++) { if (Z.stop) return; var e = R.L[n], s = e.G.suits[me]; if (e.e === 'slot' || e.e === 'faulty') U.act = { who: me, slot: e.slot, chalk: 1 }; if (e.e === 'move' && e.who === me || e.e === 'tow' && e.whom === me) Z.path.push([s.r, s.c]); if (/^(hit|smash|trample|kinghit)$/.test(e.e) && e.r !== undefined) { Z.hits.push([e.r, e.c]); } var hb = e.G.bomb; if (Z.heart && hb) { var last = Z.heart[Z.heart.length - 1]; if (hb.r !== last[0] || hb.c !== last[1]) Z.heart.push([hb.r, hb.c]); Z.hp = hb.hp; }
      var t = W.why(e, e.G); if (t || e.e === 'move' || e.e === 'turn' || e.e === 'heart') { if (t && e.e !== 'line') say(t, me); CCBoard.cross(Z.hits); CCBoard.ghost({ i: me, r: s.r, c: s.c, f: s.f, path: Z.path, heart: Z.heart, hp: Z.hp }); CCDock.draw(U); await rest(e.e === 'move' || e.e === 'turn' ? 330 : e.e === 'card' ? 600 : 420); } }
    if (Z.stop) return; if (R.q) { U.say = null; U.ask = build(R.q, R.G, Z.act); U.ask.go.push({ t: 'Stop', f: stopLine }); refresh(); return; }
    U.act = null; U.say = null; U.ask = { line: R.how === 'dice' ? 'Here a die decides. Go on.' : R.how === 'card' ? 'Here a hidden card comes. Go on.' : R.how === 'end' ? 'Here the mission would end. Go on.' : 'That was your line. Go on.', sub: 'Beetles and partners may still move.', go: [{ t: 'Go on', f: stopLine, main: 1 }], marks: [], slots: {}, act: Z.act }; refresh();
  }
  function stopLine() { var Z = U.reh; if (!Z) return; Z.stop = true; if (U.hurry) U.hurry(); U.reh = null; U.act = null; U.say = null; U.sel = Z.keep.sel; U.hold = Z.keep.hold; U.scrap = Z.keep.scrap; U.first = -1; CCBoard.cross([]); CCBoard.ghost(null); U.ask = build(U.g.q, U.V, act); refresh(); }

  /* ---------- touches ---------- */
  function press(x) { if (!x) return; if (window.CCSound) CCSound.play('click'); if (x.f) return x.f(); if (x.i !== undefined && U.ask) U.ask.act(x.i); }
  function slot(j) { var a = U.ask, x = a && a.slots[j]; if (x) return press(x); if (U.wait && U.g.q.k === 'place' && U.sel >= 0 && U.hold === null) { no(W.slotNo(U.V, U.me, j, null)); setTimeout(function () { if (U.wait && U.ask) { U.say = null; CCDock.line(U); } }, 2200); return; } if (U.wait && U.g.q.k === 'place' && U.sel < 0 && U.hold === null && !U.scrap && hand(U.g.q).length && !U.V.suits[U.me].line[j].st.length && !U.V.suits[U.me].line[j].dmg) { no('Touch a card first, then the slot.'); setTimeout(function () { if (U.wait && U.ask) { U.say = null; CCDock.line(U); } }, 2200); return; } CCDock.slotSheet(U.V, U.me, j); }
  function card(n) { var q = U.g.q; if (!U.wait || U.reh) return; if (window.CCSound) CCSound.play('click'); if (q.k === 'pick') { if (U.sel === n) return act(n); U.sel = n; } else if (q.k === 'place') { if (U.hold !== null) return; var only = (q.hand || []).length === 1 && U.sel === n; if (!only) U.sel = U.sel === n ? -1 : n; U.scrap = false; U.first = -1; } else return; U.say = null; again(); }
  function scrapIt() { if (!U.wait || U.g.q.k !== 'place' || U.sel < 0 || !U.ask.scrap) return; U.scrap = true; U.first = -1; if (window.CCSound) CCSound.play('click'); again(); if (U.ask.line.indexOf('Nothing') === 0) { var t = U.ask.go[0]; if (t) CCDock.draw(U); } }
  function skipOn() { U.skip = true; hurry(); }
  CCBoard.onmark = function (m) { press(m); };
  CCBoard.ontap = function (c) { if (!U.wait) return hurry(); if (c) CCDock.tell(U.V, c[0], c[1]); };

  function end() { U.wait = false; U.act = null; U.stage = null; U.say = { t: W.ended(U.g.G), who: null }; CCDock.draw(U); if (window.CCSound) CCSound.play(U.g.G.over.win ? 'win' : 'lose'); if (U.guide && U.guide.over) U.guide.over(U.g.G); else CCDock.over(U); }
  window.CC = { get g() { return U.g; }, get G() { return U.g && U.g.G; }, get shown() { return U.V; }, get ui() { return U; }, busy: function () { return !U.wait && !!(U.g && U.g.q); }, table: null, board: CCBoard };
  return CC.table = { U: U, JOB: JOB, begin: begin, start: start, moment: moment, halt: halt, think: think, again: again, ways: ways, reach: reach, refresh: refresh, resume: resume, saved: saved, leave: leave, keep: keep, hurry: hurry, skip: skipOn, press: press, slot: slot, card: card, scrap: scrapIt, undo: undo, canUndo: canUndo, hand: hand, keepSet: keepSet, act: act, open: open, Q: Q, stopLine: stopLine };
})();
