// Fireside Rings: one evening at the table. A scene (first game, shot puzzle) is the same table, directed by another file: scene(o), table(G, said), go().
// engine.js decides every shot; this file only plays it out: whose turn, the shot, what came of it, the count, the end.
const FRP = (() => {
  const E = FireEngine, A = FireAI, B = E.B, W = FRW, $ = s => document.querySelector(s), T = FRT.T, L = FRT.L, KEY = 'fireside-rings-game-v1';
  let G = null, cfg = null, ditch = [[], []], rounds = [], gen = 0, busy = false, said = '', shots = 0, lastA = 0, skip = null, count = 0, prac = null, sc = null, talkT = 0;
  const seatName = i => i === 0 ? 'You' : W.PEOPLE[cfg.who[i - 1]].n, sideOf = i => G.seats[i].side;
  const keyOf = slot => KEY + (slot ? '-' + slot : ''), store = { get: slot => { try { return JSON.parse(localStorage.getItem(keyOf(slot))); } catch (e) { return null; } }, put: v => { try { const k = keyOf(cfg && cfg.slot); v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) { } } };   // slot: the journey keeps its evening beside the quick game
  const save = () => { if (!prac && !sc && G) store.put({ G, cfg, ditch, rounds, said, shots }); };
  let pulls = 0; try { pulls = +localStorage.getItem('fireside-rings-pulls') || 0; } catch (e) { }   // my shots ever made: the hand shows until 3

  // ---- words on the table ----
  function line(big, small) { $('#say').textContent = big || ''; if (small != null) said = small; $('#did').textContent = said; $('#sign').hidden = !(big || said); $('#sign').classList.toggle('mine', busy === 'me'); }
  function no(t) { FRS.play('no'); const s = $('#sign'); $('#say').textContent = t; s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); clearTimeout(no.t); const g = gen, n = shots; no.t = setTimeout(() => { if (g === gen && n === shots && busy === 'me') line(ask()); }, 2600); }
  function pop(t, x, y, cls, z) { const p = FRT.at(x, y, z || 14), e = document.createElement('b'); e.className = 'pop ' + (cls || ''); e.textContent = t; e.style.left = Math.max(70, Math.min(innerWidth - 70, p.x)) + 'px'; e.style.top = p.y + 'px'; $('#pops').appendChild(e); setTimeout(() => e.remove(), GX.reduced() ? 1400 : 1900); return e; }
  function talk(seat, kind) { // one line now and then, never two people at once
    if (prac || seat === 0 || shots - talkT < 5 && kind !== 'start') return; const l = W.PEOPLE[cfg.who[seat - 1]].say[kind]; talkT = shots; const b = $('#talk'); b.textContent = l[Math.floor(Math.random() * l.length)]; b.dataset.seat = seat; b.classList.add('on'); plates(); clearTimeout(talk.t); talk.t = setTimeout(() => b.classList.remove('on'), 3600);
  }
  // ---- plates: whose turn, discs left, 20s, points on the board now ----
  function plates(c) {
    if (!G) return; c = c || (T.items.length ? shown() : E.count(G.discs, G.twenties));
    const left = [0, 0]; G.left.forEach((n, i) => left[sideOf(i)] += n);
    for (const s of [0, 1]) { const p = $('#pl' + s), old = p.dataset.c; p.querySelector('.pt').textContent = c[s]; if (old != null && +old !== c[s]) { p.classList.remove('tick'); void p.offsetWidth; p.classList.add('tick'); } p.dataset.c = c[s]; }
    const turn = busy === 'end' ? -1 : G.turn; document.querySelectorAll('.seat').forEach(e => e.classList.toggle('turn', +e.dataset.seat === turn));
    $('#pl0').classList.toggle('turn', turn >= 0 && sideOf(turn) === 0); $('#pl1').classList.toggle('turn', turn >= 0 && sideOf(turn) === 1);
    const rn = busy === 'end' && rounds.length ? rounds[rounds.length - 1].n : G.round;   // while we count, it is still the old round
    $('#score').innerHTML = prac || sc && sc.plain ? '' : `<span>${G.rules.rounds ? 'Round ' + rn + ' of ' + Math.max(G.rules.rounds, rn) : 'First to ' + G.rules.target}</span><b><i class="r"></i>${G.score[0]} : ${G.score[1]}<i class="b"></i></b>`;
    tags();
  }
  // counted from what lies on the table in this moment, so the number changes when the disc does
  function shown() { const c = [0, 0]; for (const d of T.items) if (d.where === 'bowl') c[d.side] += 20; else if (d.where === 'board') c[d.side] += E.ptsAt(d.x, d.y); return c; }
  function tags() { // the two bowls and the two stacks say their number
    if (!FRT.box()) return; for (const s of [0, 1]) { const b = $('#tb' + s), k = $('#ts' + s), [bx, by] = FRT.BOWLS[s], [sx, sy] = FRT.STACKS[s], n = FRT.inW('bowl', s).length, l = FRT.inW('stack', s).length + (T.items.some(d => d.where === 'me' && d.side === s) ? 1 : 0);
      // the rival's tags stand above their discs: lower edge 6 px over the highest disc (or the place when empty); mine stay below
      const rise = (w, x, y) => { const h = T.items.filter(d => d.where === w && d.side === s).map(d => FRT.at(d.x, d.y + 16, (d.z || 0) + 10).y); return h.length ? Math.min(...h) : FRT.at(x, y, 0).y; };
      const put = (e, x, y, t, w) => { const p = s ? { x: FRT.at(x, y, 0).x, y: rise(w, x, y) - 6 } : FRT.at(x, y - 66, 0), X = Math.round(Math.max(36, Math.min(innerWidth - 36, p.x))), Y = Math.round(p.y); if (e.dataset.t !== t) { e.innerHTML = t; e.dataset.t = t; } e.style.transform = `translate(${X}px,${Y}px) translate(-50%,${s ? '-100%' : '-30%'})`; };
      put(b, bx, by, prac ? '' : `<b>${n}</b> × 20`, 'bowl'); put(k, sx, sy, prac ? '' : `<b>${l}</b> left`, 'stack'); }
    const t = $('#talk'); if (t.dataset.seat) { const f = document.querySelector('.seat[data-seat="' + t.dataset.seat + '"]'); if (f) { const r = f.getBoundingClientRect(); t.style.left = Math.min(innerWidth - 226, Math.max(8, r.left)) + 'px'; t.style.top = r.bottom + 8 + 'px'; } }
  }
  FRT.after = tags;
  function seats() { // the regulars: who is who, and whose colour
    const h = i => { const p = W.PEOPLE[cfg.who[i - 1]]; return `<div class="seat s${sideOf(i)}" data-seat="${i}"><img alt="" src="media/face-${cfg.who[i - 1]}.webp"><span><b>${p.n}</b><small>${G.n === 4 && i === 2 ? 'your partner' : p.job}</small></span></div>`; };
    $('#them').innerHTML = prac ? '' : G.seats.map((s, i) => i ? h(i) : '').join(''); $('#pl1').hidden = $('#pl0').hidden = !!prac; $('#top').classList.toggle('four', G.n === 4);
    if (FRT.view() && FRT.view().people) FRT.view().people(prac ? (FRT.box().wide ? ['jost'] : []) : cfg.who.slice(0, G.n - 1), G.seats.map(s => s.q));
  }

  // ---- a shot, step by step as the engine saw it ----
  function record(shot) {
    const ids = [], F = [], n = 4; let S0 = null;
    const r = E.resolve(G, shot, S => { S0 = S; if (S.n % n) return; F.push(S.b.map(p => [p.x, p.y, p.z, p.st, Math.hypot(p.vx, p.vy)])); }); r.rivals = G.discs.filter(d => d.side !== r.side);
    F.push(S0.b.map(p => [p.x, p.y, p.z, p.st, 0])); S0.b.forEach(p => ids.push(p.id)); return { r, ids, F, dt: n * B.DT, T: (F.length - 1) * n * B.DT };
  }
  const zOf = p => p[3] === 'sunk' ? -B.DEPTH : p[3] === 'out' ? -B.DROP : -p[2];
  function show(R, t) { const f = Math.min(R.F.length - 1, t / R.dt), i = Math.floor(f), k = f - i, a = R.F[i], b = R.F[Math.min(R.F.length - 1, i + 1)]; let v = 0; R.ids.forEach((id, j) => { const d = T.items.find(o => o.id === id && o.where !== 'gone'); if (!d) return; d.x = a[j][0] + (b[j][0] - a[j][0]) * k; d.y = a[j][1] + (b[j][1] - a[j][1]) * k; d.z = zOf(a[j]) + (zOf(b[j]) - zOf(a[j])) * k; v += a[j][3] === 'on' ? a[j][4] : 0; }); return v; }
  async function run(R, speed, from, to, quiet, cam) {
    let t = from || 0, i = R.r.events.findIndex(e => e.t >= t); if (i < 0) i = 1e9; to = to == null ? R.T : to; if (!GX.animMs(1000)) speed = 1e6;
    await FRT.job(dt => { const was = t; t = Math.min(to, t + dt / 1000 * speed); const v = show(R, t); FRS.sliding(quiet || speed < .9 ? 0 : v); FRT.wake();
      for (; i < R.r.events.length && R.r.events[i].t <= t; i++) { const e = R.r.events[i]; if (e.type === 'sunk' && !quiet) { FRS.play('sunk'); GX.buzz(20); if (!R.r.foul) FRS.play('fanfare'); } else if (e.type === 'edge') FRS.play('edge'); else if (e.type === 'knock' || e.type === 'peg' || e.type === 'wall') { FRS.play(e.type, e.v * (speed < .9 ? .5 : 1)); if (e.type === 'knock' && e.v > 700 && !quiet) GX.buzz(8); } }
      if (cam) cam(t, was); return t < to && !(skip && skip.on); });
    show(R, to); FRS.sliding(0); FRT.wake();
  }
  // Which shots deserve a second look: two rival discs off at once, a 20 with a knock, a 20 off somebody else's disc, a hit off a peg that throws a disc out.
  function great(R) {
    const r = R.r, ev = r.events; if (r.foul) return null; const off = r.gone.filter(g => g.side !== r.side).length, tw = r.facts.some(f => f.type === 'twenty' && f.side === r.side), kn = ev.filter(e => e.type === 'knock'), peg = ev.find(e => e.type === 'peg' && e.a === r.id), hit = kn.find(e => e.a === r.id || e.b === r.id);
    if (off >= 2) return ['Two', 'Three', 'Four'][Math.min(2, off - 2)] + ' at once'; if (tw && kn.length) return 'Knock and 20'; if (off && peg && hit && peg.t < hit.t) return 'Off the peg'; return null;
  }
  async function second(R, name) {
    const ev = R.r.events, a = ev.find(e => e.type === 'knock' || e.type === 'peg'), z = ev.filter(e => e.type === 'knock' || e.type === 'sunk' || e.type === 'edge').pop(); if (!a || !z || GX.reduced() || !GX.animMs(1)) return;
    const f = Math.max(0, a.t - .13), to = Math.min(R.T, z.t + .2), i = Math.round(a.t / R.dt), p = R.F[Math.min(i, R.F.length - 1)][R.ids.indexOf(a.a)], lim = 150, d = Math.hypot(p[0], p[1]) || 1, c = Math.min(1, lim / d), Z = { k: 1, x: p[0] * c, y: p[1] * c };
    skip = { on: false }; $('#sign').hidden = true; $('#again').hidden = false; $('#again b').textContent = name; T.zoom = Z; show(R, f); const len = to - f, sp = Math.max(.16, Math.min(.35, len / 2.6));
    const g = gen; await FRT.move(260, k => { Z.k = 1 + .3 * k; }); await run(R, sp, f, to, true); await FRT.wait(260); if (g !== gen) return; show(R, R.T); await FRT.move(skip && skip.on ? 1 : 240, k => { Z.k = 1.3 - .3 * k; }); T.zoom = null; $('#again').hidden = true; skip = null; FRT.wake();
  }
  // What came of it: 20s into the bowls, lost discs into the ditch, each with its reason at the disc.
  async function settle(R, my) {
    const r = R.r, find = id => T.items.find(d => d.id === id);
    for (const f of r.facts.filter(f => f.type === 'twenty')) { const d = find(f.disc); if (!d) continue; pop('20', d.x, d.y, 'big s' + f.side); await FRT.wait(420); const to = FRT.bowlAt(f.side, FRT.inW('bowl', f.side).length); await FRT.fly(d, to, 620, 90); d.where = 'bowl'; d.id = null; FRS.play('bowl'); plates(); }
    const out = r.gone.map(g => ({ g, d: find(g.id) })).filter(o => o.d); let told = 0;
    if (out.length) L.was = out.map(o => ({ x: o.d.x, y: o.d.y }));
    const lying = out.filter(o => o.g.why !== 'over-the-edge'), over = out.filter(o => o.g.why === 'over-the-edge');
    if (over.length) { const mineOff = over.filter(o => o.g.side === 0).length; pop(over.length > 1 ? over.length + ' off the board' : 'Off the board', over[0].d.x, over[0].d.y, mineOff ? 'bad' : 'good', 30); FRT.wake(); await FRT.wait(700); }
    for (const o of over) { const a = FRT.ditchFree(Math.atan2(o.d.y, o.d.x)); o.d.where = 'ditch'; o.d.ang = a; o.d.id = null; ditch[o.g.side].push(a); FRT.fly(o.d, FRT.ditchAt(a), 260, 0); }
    if (lying.length) { plates(); const o = lying[0]; L.lit = lying.map(q => ({ id: q.g.id, c: '#ff7a4a' })); pop(W.WHY[o.g.why](r.side), o.d.x, o.d.y, 'why', 34); FRS.play('no'); told = 1; await FRT.wait(my ? 1250 : 950); L.lit = []; const ps = []; for (const q of lying) { const a = FRT.ditchFree(Math.atan2(q.d.y, q.d.x)); q.d.where = 'ditch'; q.d.ang = a; q.d.id = null; ditch[q.g.side].push(a); ps.push(FRT.fly(q.d, FRT.ditchAt(a), 560, 60)); } await Promise.all(ps); FRS.play('edge'); }
    const me = find(r.id); if (me && me.where !== 'bowl') { me.where = 'board'; const p = E.ptsAt(me.x, me.y); if (!r.foul) pop(String(p), me.x, me.y, 's' + r.side); }
    for (const d of r.discs) { const i = find(d.id); if (i) { i.x = d.x; i.y = d.y; i.z = 0; i.where = 'board'; } }
    plates(); if (told || over.length) await FRT.wait(200);
  }
  async function shoot(shot, seat, how) {
    const my = seat === 0, g = gen, R = record(shot), before = G, res = E.play(G, shot); busy = 'run'; shots++; L.was = null; L.lit = []; L.ring = L.rail = L.aim = L.plan = null; L.gauge = 0; $('#sign').classList.remove('mine'); if (my) $('#say').textContent = '';
    const me = T.items.find(d => d.where === 'me'); if (me) { me.id = R.r.id; me.where = 'board'; }
    const pts = R.r.discs.find(d => d.id === R.r.id), text = W.tell(seatName(seat), R.r, pts ? E.ptsAt(pts.x, pts.y) : 0);
    if (!prac && !sc) { // the evening is saved the moment the disc leaves the finger
      const D = [ditch[0].slice(), ditch[1].slice()]; for (const q of R.r.gone) D[q.side].push(null); store.put({ G: res.G, cfg, ditch: res.events.some(e => e.type === 'round') ? [[], []] : D, rounds: res.events.some(e => e.type === 'round') ? rounds.concat([row(R.r, before)]) : rounds, said: text, shots });
    }
    FRS.play('flick'); await run(R, 1); if (g !== gen) return;
    const s2 = great(R); if (s2) { await second(R, s2); if (g !== gen) return; }
    line('', text); await settle(R, my); if (g !== gen) return;
    if (prac) return prac.after(R, text);
    G = res.G; const rd = res.events.find(e => e.type === 'round'), off = R.r.gone.filter(q => q.side !== R.r.side).length, tw = R.r.facts.some(f => f.type === 'twenty' && f.side === R.r.side);
    if (!my) { if (R.r.foul || tw || off) talk(seat, R.r.foul ? 'bad' : 'good'); } else if (tw || off > 1) talk(G.n === 4 ? 2 : 1, 'praise');
    if (rd) rounds.push(row(R.r, before)); else plates();
    if (sc && sc.after) { const a = await sc.after({ seat, r: R.r, before, G, events: res.events, text }); if (g !== gen || a === 'stop') return; }
    if (rd) return roundEnd(rd);
    save(); plates(); if (!my) await FRT.wait(GX.aiDelay(420)); if (g === gen) step();
  }
  // one row of the count: what lay where
  function row(r, was) { const o = { n: was.round, t: [0, 1].map(s => was.twenties[s] + r.twenties[s]), p: { 15: [0, 0], 10: [0, 0], 5: [0, 0] } }; for (const d of r.discs) o.p[E.ptsAt(d.x, d.y)][d.side]++; o.c = E.count(r.discs, o.t); const h = o.c[0] - o.c[1]; o.won = was.rules.score === 'diff' ? [Math.max(0, h), Math.max(0, -h)] : h ? (h > 0 ? [2, 0] : [0, 2]) : [1, 1]; return o; }

  // ---- turns ----
  const ask = () => prac ? prac.line : sc && sc.ask && sc.ask(G) || W.todo(G);
  function light() { const riv = G.discs.filter(d => d.side === 1); L.lit = [{ id: 'me', c: '#fff0b8' }]; L.ring = null; if (riv.length) riv.forEach(d => L.lit.push({ id: d.id })); else if (G.rules.hide !== 'off') L.ring = true; L.rail = E.maxA(G); }
  function placeFree(a) { const m = E.maxA(G); a = Math.max(-m, Math.min(m, a)); for (const r of [B.START, B.START + 8, B.START + B.DISC]) for (let i = 0; i < 90; i++) { const t = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2); if (Math.abs(t) <= m && !E.check(G, { a: t, dir: 0, v: 900, r })) return { a: t, r }; } return { a: 0, r: B.START + B.DISC }; }
  const onLine = (seat, p) => { const s = E.start(G, { a: p.a, dir: 0, v: 1, r: p.r }, seat); return { x: s.x, y: s.y, z: 0 }; };
  async function myTurn() {
    const g = gen; busy = 'me'; let P = placeFree(lastA); const d = FRT.inW('stack', 0).pop() || { side: 0, x: 306, y: -384, z: 0 }; if (!T.items.includes(d)) T.items.push(d); d.where = 'me'; d.id = 'me'; plates();
    line(ask(), prac ? prac.said : said); await FRT.fly(d, onLine(0, P), 380); if (g !== gen) return; FRS.play('set'); light(); FRT.wake(); if (pulls < 3) ghost(); GX.buzz(10);
    FRI.on({ G: () => G, get a() { return P.a; }, get r() { return P.r; },
      move(a, done) { ghost(false); const m = E.maxA(G), want = a; P = placeFree(a); lastA = P.a; Object.assign(d, onLine(0, P)); L.aim = null; if (Math.abs(want) > m + 9 && done) no('Your side of the line ends here.'); if (done) FRS.play('set'); FRT.wake(); },
      aim(s, pull, to) { ghost(false); if (!s) L.aim = null; else { const q = FireInput.preview(G, Object.assign({ r: P.r }, s)); L.aim = Object.assign(q, { pull, to }); } $('#say').textContent = s ? 'Let go to shoot.' : ask(); FRT.wake(); },
      shoot(s, how) { ghost(false); s = Object.assign({}, s, { a: P.a, r: P.r }); const w = E.check(G, s); if (w) return no('Not from here. Move your disc.'); FRI.off(); lastA = P.a; pulls++; try { localStorage.setItem('fireside-rings-pulls', pulls); } catch (x) { } shoot(s, 0, how); },
      no(w) { no({ short: 'Too short. Pull further back.', slow: 'Too soft. Flick faster, or pull back.', board: 'Not that one. Pull back your red disc.', tap: W.HOW, away: W.HOW }[w] || W.HOW); } });
  }
  // the pull hint: a hand at my disc. It goes at once when the finger goes down, and comes back 1.5 s after the finger lifts with no shot.
  let ghostT = 0, ghostDown = false;
  function ghost(on) {
    const e = $('#ghost'); clearTimeout(ghostT); if (on === false) { e.classList.remove('on'); document.body.classList.remove('pulling'); return; }
    const o = T.items.find(i => i.where === 'me') || { x: 0, y: -B.START }, p = FRT.at(o.x, o.y, 0); e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; e.classList.toggle('left', p.x > innerWidth * .62);   // disc on the right: the pill goes left
    e.classList.add('on'); document.body.classList.add('pulling');
  }
  const stage = $('#stage');
  stage.addEventListener('pointerdown', () => { ghostDown = true; ghost(false); });
  for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, () => { ghostDown = false; const g = gen, n = shots; clearTimeout(ghostT); ghostT = setTimeout(() => { if (g === gen && n === shots && busy === 'me' && !ghostDown && pulls < 3) ghost(); }, 1500); });
  const lookOf = i => ({ seat: i, q: G.seats[i].q, who: cfg.who[i - 1] });
  async function rival() {
    const seat = G.turn, g = gen, nm = seatName(seat); busy = 'them'; skip = null; FRT.hurry(1); line(nm + ' looks for a shot.'); plates(); await FRT.wait(60);
    const m = sc && sc.rival && sc.rival(G) || A.move(G, cfg.level), d = FRT.inW('stack', G.seats[seat].side).pop(), P = { a: m.shot.a, r: m.shot.r }, s0 = E.start(G, { a: m.shot.a, dir: 0, v: 1, r: m.shot.r }), to = { x: s0.x, y: s0.y, z: 0 }; if (g !== gen) return; d.where = 'me'; d.id = 'me';
    const aim = E.start(G, Object.assign({}, m.meant, { r: m.shot.r, v: 1000 })), want = Math.atan2(aim.vy, aim.vx), real = Math.atan2(E.start(G, m.shot).vy, E.start(G, m.shot).vx), hole = Math.atan2(-to.y, -to.x), H = T.hand = Object.assign(lookOf(seat), { x: to.x, y: to.y, ang: hole, pull: 150, o: 0, flick: 0 }, W.PEOPLE[cfg.who[seat - 1]].hand || {});
    FRT.fly(d, to, GX.aiDelay(420)); await FRT.move(GX.aiDelay(460), k => { H.pull = 150 - 130 * k; H.o = Math.min(1, k * 2); }); if (g !== gen) return; FRS.play('set');
    line(W.plan(nm, m.meant, G)); const t = m.meant.target; if (t) L.lit = [{ id: t, c: '#8fc7ff' }]; else L.ring = !G.discs.some(x => x.side !== sideOf(seat)) || null;
    const ux = Math.cos(want), uy = Math.sin(want); L.plan = { x1: to.x, y1: to.y, x2: to.x + ux * 90, y2: to.y + uy * 90, c: '#cfe4ff' };
    let e = ((want - hole + Math.PI * 3) % (Math.PI * 2)) - Math.PI; await FRT.move(GX.aiDelay(900), k => { H.ang = hole + e * Math.min(1, k * 1.6) + Math.sin(k * 16) * .035 * (1 - k); }); await FRT.wait(GX.aiDelay(260)); if (g !== gen) return;
    H.ang = real; await FRT.move(150, k => { H.flick = -k; }); H.flick = 1; L.lit = []; FRT.hurry(1); const s = Object.assign({}, m.shot); const done = shoot(s, seat); FRT.move(420, k => { H.pull = 20 + 190 * k; H.o = 1 - k; }).then(() => { if (T.hand === H) { T.hand = null; FRT.wake(); } }); await done;
  }
  function step() { if (G.over) return; G.turn === 0 ? myTurn() : rival(); }

  // ---- the count of a round, and the end ----
  const cell = (n, w) => n ? `${n} × ${w} <b>${n * w}</b>` : '<i>0</i>';
  function tally(o) { const n = names(); return `<table class="tally"><tr><th></th><th class="s0">${n[0]}</th><th class="s1">${n[1]}</th></tr><tr><td>In the bowl</td>${[0, 1].map(s => `<td>${cell(o.t[s], 20)}</td>`).join('')}</tr>${[15, 10, 5].map(w => `<tr><td>${{ 15: 'Inner circle', 10: 'Middle ring', 5: 'Outer ring' }[w]}</td>${[0, 1].map(s => `<td>${cell(o.p[w][s], w)}</td>`).join('')}</tr>`).join('')}<tr class="sum"><td>On the table</td><td>${o.c[0]}</td><td>${o.c[1]}</td></tr></table>`; }
  const names = () => G.n === 4 ? ['You and ' + seatName(2), seatName(1) + ' and ' + seatName(3)] : ['You', seatName(1)];
  function roundEnd(e) {
    busy = 'end'; const o = rounds[rounds.length - 1], up = e.side, nm = names(); said = ''; line(''); $('#pops').innerHTML = ''; plates(o.c); FRS.play('round'); const last = G.over;
    if (sc && sc.over && sc.over(e, o)) return;
    const pts = o.won[up] === 1 ? '1 point' : o.won[up || 0] + ' points';
    card(`<h2>${up == null ? 'Round ' + e.round + ' is level' : up ? nm[1] + ' take'.concat(G.n === 4 ? '' : 's') + ' round ' + e.round : 'Round ' + e.round + ' is yours'}</h2>${tally(o)}<p class="won">${up == null ? (G.rules.score === 'diff' ? 'Nobody scores.' : 'One point each.') : (up ? nm[1] + (G.n === 4 ? ' score ' : ' scores ') : 'You score ') + pts + (G.rules.score === 'diff' ? ', the difference.' : '.')} <b>${e.score[0]} : ${e.score[1]}</b></p>`, [[last ? 'See the result' : 'Next round', () => last ? end() : fresh()]]);
    if (last) store.put({ G, cfg, ditch, rounds, said: '', shots }); else save();
  }
  function fresh() { ditch = [[], []]; FRT.build(G, ditch); said = seatName(G.turn) + (G.turn ? ' begins this round.' : ' begin this round.'); save(); plates(); step(); }
  function why() { // one sentence: what decided it
    const t = [0, 1].map(s => rounds.reduce((n, o) => n + o.t[s], 0)), p = [0, 1].map(s => rounds.reduce((n, o) => n + o.c[s] - 20 * o.t[s], 0)), w = G.winner, l = 1 - w, a = 20 * (t[w] - t[l]), b = p[w] - p[l], me = w === 0;
    return a >= b ? `The hole decided it: ${t[w]} discs in the bowl against ${t[l]}.` : `The board decided it: ${me ? 'your' : 'their'} discs stayed on, ${p[w]} points against ${p[l]}.`;
  }
  const word = l => typeof l === 'number' ? l < 1.5 ? 'easy' : l < 2.5 ? 'normal' : 'hard' : l;
  function end() {
    if (cfg.done && window[cfg.done]) { store.put(null); return window[cfg.done](G, rounds, why()); }
    busy = 'end'; const w = G.winner === 0, nm = names(); FRS.play(w ? 'win' : 'lose'); store.put(null); try { GNS.result({ game: 'fireside-rings', mode: 'vs', level: word(cfg.level), seats: G.seats.map((s, i) => i ? { name: seatName(i), ai: word(cfg.level) } : { name: 'You', me: true }), winner: G.seats.map((s, i) => s.side === G.winner ? i : -1).filter(i => i >= 0), scores: G.seats.map(s => G.score[s.side]), turns: G.shots }); } catch (e) { }
    const up = { easy: 'fair', fair: 'normal', normal: 'hard' }[cfg.level];
    card(`<h2>${w ? 'You win the evening' : nm[1] + (G.n === 4 ? ' win' : ' wins') + ' the evening'}</h2><div class="final"><img alt="" src="media/face-${cfg.who[0]}.webp"><p><b>${G.score[0]} : ${G.score[1]}</b><span>${why()}</span></p></div><div class="scroll"><table class="tally rows"><tr><th>Round</th><th>20s</th><th>15s</th><th>10s</th><th>5s</th><th>Table</th><th>Points</th></tr>${rounds.map(o => `<tr><td>${o.n}</td><td>${o.t.join(' : ')}</td>${[15, 10, 5].map(k => `<td>${o.p[k].join(' : ')}</td>`).join('')}<td>${o.c.join(' : ')}</td><td><b>${o.won.join(' : ')}</b></td></tr>`).join('')}</table></div><small class="key">Yours stand first, then ${nm[1]}.</small>`, [['Play again', () => start(cfg)], w && up ? ['Play again on ' + W.LEVEL[up], () => start(Object.assign({}, cfg, { level: up }))] : null, ['To the title', () => FRO.title()]].filter(Boolean), 'end');
  }
  function card(html, btns, cls) { const c = $('#card'); c.className = cls || ''; c.innerHTML = `<div class="in">${html}<div class="acts"></div></div>`; btns.forEach(([t, f], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = i ? 'btn' : 'btn go'; b.dataset.law = 'go'; b.onclick = () => { FRS.play('tap'); c.hidden = true; f(); }; c.querySelector('.acts').appendChild(b); }); c.hidden = false; c.querySelector('button').focus({ preventScroll: true }); }

  // ---- begin, go on, leave ----
  function clear() { gen++; FRI.off(); ghost(false); busy = false; skip = null; T.zoom = null; T.hand = null; L.lit = []; L.was = L.ring = L.rail = L.aim = L.plan = null; $('#card').hidden = true; $('#again').hidden = true; $('#talk').classList.remove('on'); $('#pops').innerHTML = ''; $('#practice').hidden = $('#bar').hidden = true; FRS.sliding(0); prac = sc = null; }
  function open() { document.body.classList.add('playing'); FRT.build(G, ditch); seats(); FRT.layout(); plates(); }
  function start(c, seed) {
    clear(); cfg = JSON.parse(JSON.stringify(c)); seed = seed == null ? (Math.random() * 4294967296) >>> 0 : seed; ditch = [[], []]; rounds = []; shots = 0; talkT = -9; lastA = 0; const o = { players: cfg.players, rules: cfg.rules, change: cfg.change, seed };
    G = E.newGame(o); const lot = G.seats[G.lead].side; const go = lead => { if (lead != null) G = E.newGame(Object.assign(o, { lead })); said = (G.turn ? seatName(G.turn) + ' was drawn to begin.' : 'You were drawn to begin.'); open(); save(); const g = gen; talk(1, 'start'); setTimeout(() => { if (g === gen) step(); }, GX.animMs(700)); };
    if (G.n === 4 && lot === 0) { G = E.newGame(Object.assign({}, o, { lead: 0 })); busy = 'end'; open(); line(''); return card(`<h2>Your side begins</h2><p>Who of you shoots first?</p>`, [['I begin', () => go(0)], [W.PEOPLE[cfg.who[1]].n + ' begins', () => go(2)]]); }
    go(G.n === 4 ? G.lead : null);
  }
  function resume(slot) { const s = store.get(slot); if (!s) return false; clear(); ({ G, cfg, ditch, rounds, said, shots } = s); talkT = shots; lastA = 0; open(); if (G.over) end(); else step(); return true; }
  function leave() { clear(); document.body.classList.remove('playing'); G = null; T.items = []; FRT.wake(); }
  // The practice table: my discs only count for me, nobody else shoots. The rules of the shot are the engine's.
  function practise(i) {
    clear(); i = i || 0; const S = FRR.SETS[i]; cfg = { who: ['korbin', 'resi', 'tilo'], level: 'easy', players: 2, rules: 'tour' }; ditch = [[], []]; rounds = []; said = ''; shots = 0; let hits = 0, tries = 0;
    const set = () => { G = E.newGame({ rules: 'tour', seed: 1, lead: 0 }); G.left = [99, 1]; G.discs = S.d.map(([x, y, s], k) => ({ id: k + 1, side: s ? 0 : 1, x, y })); G.nextId = S.d.length + 1; G.turn = 0; }; set();
    prac = { line: S.line, said: '', after(R, text) { tries++; const ok = S.ok(R.r, G); if (ok) hits++; prac.said = text + (R.r.foul ? '' : ' ' + (ok ? S.yes : S.no || '')); count_(); set(); const g = gen; FRT.wait(500).then(() => { if (g !== gen) return; FRT.build(G); T.items = T.items.filter(d => d.where !== 'stack' || d.side === 0 && FRT.inW('stack', 0).indexOf(d) < 6); myTurn(); }); } };
    const count_ = () => { $('#prn').textContent = S.n + (tries ? ': ' + hits + ' of ' + tries : ''); }; count_(); open(); T.items = T.items.filter(d => d.where !== 'stack' || d.side === 0 && FRT.inW('stack', 0).indexOf(d) < 6);
    const p = $('#practice'); p.hidden = false; p.className = ''; p.querySelector('.sets').innerHTML = `<button type="button" class="btn" data-a="onerule">Another rule</button>`; step();
  }
  // ---- scenes: o = { G, cfg, said, plain (no score), ask(G), after(e) -> 'stop', rival(G), over(ev, row) -> true when it shows its own card }. Never saved here.
  function scene(o) { clear(); cfg = o.cfg; rounds = []; shots = 0; talkT = 0; sc = o; table(o.G, o.said); }
  function table(G2, s) { const k = sc, was = L.was; clear(); L.was = was; sc = k; G = G2; ditch = [[], []]; said = s || ''; lastA = 0; open(); line('', said); }
  return { start, resume, leave, scene, table, go: () => step(), card, tally, inScene: () => !!sc, inPractice: () => !!prac, why, practise, pulls: () => pulls, saved: slot => store.get(slot), hurry: () => { if (skip) skip.on = true; else FRT.hurry(4); }, G: () => G, cfg: () => cfg, state: () => ({ busy, jobs: FRT.busy(), shots, rounds, said }), names, plates, seats, shoot: s => { FRI.off(); return shoot(s, 0); } };
})();
