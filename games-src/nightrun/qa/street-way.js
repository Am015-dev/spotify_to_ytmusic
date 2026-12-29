/* ?street=new: three simple robots over the whole street (STREET-PLAN.md, WAY). RUNS=10 node qa/street-way.js [walk,random,right[,walkjump]] ; GAME_DIR=<test build>. Stepped, no drawing.
   walk = holds fire and right (must fail); random = random presses (must fail); right = the right action at the right foe, 0.2-0.35 s late, misses 1 in 8 (must mostly arrive); walkjump = walk + a jump every 1.2 s (shows what stops a walker behind the barriers).
   right-guard, right-dash, right-bomb, right-knife, right-step = the good robot without that one action on the street (the boss still gets his right answers): is the action needed?
   FIRST=10 starts at the 11th dice, so many runs can be split over several processes.
   SHOTS=<prefix> W=402 H=670 Q='look=new&film=1' N=60 STEP=1 SKIP=0 node qa/street-way.js right : pictures of one run, one every STEP s. */
const L = require('./lib.js'), RUNS = +process.env.RUNS || 10, FIRST = +process.env.FIRST || 0, kinds = (process.argv[2] || 'walk,random,right').split(','), SH = process.env.SHOTS;
const BOT = (kind) => { const no = kind.split('-')[1] || '', F = FOOT, R = Math.random; let k = 0, A = {}, held = {}; const seen = new WeakMap();
  const clr = I => { for (const a of ['l', 'r', 'u', 'd', 'fire', 'jump', 'melee', 'dash', 'bomb', 'guard']) I[a] = 0; };
  const P1 = (I, a) => { I[a] = 1; if (!held[a]) I[a + 'P'] = 1; held[a] = 2; };
  const react = (e, key) => { let o = seen.get(e); if (!o || o.key !== key) { o = { key, t: F.S.time + .2 + R() * .15, go: R() > .125 }; seen.set(e, o); } return o.go && F.S.time >= o.t; };
  F.ctl = (S, I) => { k++; clr(I); const P = S.P, W = S.way || { bar: [] };
    if (kind === 'walk' || kind === 'walkjump') { I.r = 1; I.fire = 1; if (kind === 'walkjump' && k % 72 < 15) { if (k % 72 === 0) I.jumpP = 1; I.jump = 1; } return; }
    if (kind === 'random') { if (k % 15 === 1) { A = {}; const m = ['l', 'r', 'r', 'u', 'd', '', ''][Math.floor(R() * 7)]; if (m) A[m] = 1; for (const a of ['fire', 'jump', 'melee', 'dash', 'bomb', 'guard']) if (R() < .25) A[a] = 2; }
      for (const a in A) { if (A[a] === 2) { I[a + 'P'] = 1; A[a] = 1; } I[a] = 1; } return; }
    for (const a in held) if (held[a]) held[a]--;
    const live = S.E.filter(e => !e.dead && e.seen).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)), e = live[0], d = e ? Math.abs(e.x - P.x) : 1e9, face = q => { P.facing = q.x > P.x ? 1 : -1; };
    const boss = live.find(q => q.boss); if (boss) { face(boss); I.fire = 1; if (boss.state === 'sb_tel' && react(boss, 'b' + boss.tid)) { const a = { swing: 'guard', charge: 'dash', pound: 'jump' }[boss.atk]; const q = seen.get(boss); if (!q.did) { q.did = 1; I[a + 'P'] = 1; } I[a] = 1; } return; }
    if (e) { face(e); I.fire = 1; } if (!live.length || S.win) { I.r = 1; I.fire = 0; }
    const b = W.bar.find(b => b.x > P.x && b.x - P.x < 75); if (b && !live.length) { I.r = 1; if (P.onGround) I.jumpP = 1; I.jump = 1; } if (!P.onGround) I.jump = 1;
    const pk = live.filter(q => q._pack), g = live.find(q => q.id === 'guard'), h = live.find(q => q.id === 'heavy'), gn = live.find(q => q.id === 'gunner'), ru = live.find(q => q.id === 'rusher');
    if (no !== 'step') for (const q of live) if (q.id === 'gunner' && (q.tele > 0 || q.state === 'pop') && react(q, 'p' + (q._n = !q._tl ? (q._n | 0) + 1 : q._n))) { if (!q._tk) { q._tk = 1; const lz = F.ROOM && q._lz != null ? q._lz : q.z; S._to = lz > .5 ? Math.max(0, lz - .3) : Math.min(1, lz + .3); S._tt = S.time + .6; } }
    for (const q of live) if (!(q.tele > 0)) q._tk = 0;
    if (S._tt > S.time) { if (S._to < P.z - .03) I.u = 1; else if (S._to > P.z + .03) I.d = 1; }   // one step aside, then he stays there
    for (const q of live) q._tl = q.tele > 0 || q.state === 'pop';
    if (g && (g.state === 'wind' || g.state === 'bash') && react(g, 'w' + (g._n = g.state === 'wind' && g.sT < .03 ? (g._n | 0) + 1 : g._n | 0))) { face(g); if (no !== 'guard') P1(I, 'guard'); return; }
    if (h && h.state === 'charge' && react(h, 'c' + (h._n = h.sT < .03 ? (h._n | 0) + 1 : h._n | 0)) === true || h && h.state === 'charge' && seen.get(h) && seen.get(h).go && Math.abs(h.x - P.x) < 120) { face(h); if (Math.abs(h.x - P.x) < 150 && no !== 'dash') P1(I, 'dash'); return; }
    if (no !== 'bomb' && pk.length >= 3 && P.bombs > 0 && Math.abs(pk[1].x - P.x) < (F.ROOM ? 340 : 275) && Math.abs(pk[1].x - P.x) > (F.ROOM ? 200 : 130) && !S.bombsL.length && react(pk[0], 'b')) { face(pk[1]); P1(I, 'bomb'); return; }
    const dog = live.find(q => q.id === 'shound'), nj = live.find(q => q.id === 'sninja');
    if (dog && (dog.tele > 0 && dog.tele < .52) && react(dog, 'd' + (dog._n = !dog._tp ? (dog._n | 0) + 1 : dog._n))) { if (!dog._j) { dog._j = 1; I.jumpP = 1; } I.jump = 1; }
    if (nj && nj.tele > 0 && no !== 'step' && react(nj, 'n' + (nj._n = !nj._tp ? (nj._n | 0) + 1 : nj._n)) && !nj._j) { nj._j = 1; S._to = P.z > .5 ? P.z - .35 : P.z + .35; S._tt = S.time + .5; }
    for (const q of [dog, nj]) if (q) { q._tp = q.tele > 0; if (!q._tp && q.state !== 'pounce') q._j = 0; }
    if (no !== 'knife' && ru && Math.abs(ru.x - P.x) < 118 && react(ru, 'k')) { face(ru); P1(I, 'melee'); }
    if (gn && !ru && !g && !h && Math.abs(gn.x - P.x) > 260) I.r = gn.x > P.x ? 1 : 0; }; };
(async () => { const g = await L.boot(SH ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), W = +process.env.W || 1280, H = +process.env.H || 720, q = '?nomusic=1&street=new&' + (process.env.Q || 'look=cla');
  const rows = await Promise.all(kinds.map(async kind => { const p = await L.open(g.br, g.base, W, H, q, null, W < 700), out = [];
    const start = seed => p.evaluate(([s, b, kd]) => { if (FOOT.S && !FOOT.S.end) FOOT.stop(); let r = s; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; __mnr.RET.tale = false; FOOT.start('zeil'); FOOT.S.sim = 1; eval('(' + b + ')')(kd); }, [seed, BOT.toString(), kind]);
    if (SH) { await start(4321); await L.sleep(2500); await start(4321); if (process.env.SKIP) await p.evaluate(s => { FOOT.sim(s, 1 / 60); FOOT.S.paused = true; }, +process.env.SKIP);
      for (let i = 0; i < (+process.env.N || 20); i++) { const s = await p.evaluate(st => { const F = FOOT; F.S.paused = false; F.sim(st, 1 / 60); F.S.paused = true; const S = F.S, W = S.way || {}; return [S.time.toFixed(1), Math.round(S.P.x), 'hp' + S.P.hp, W.word || '-', S.E.filter(e => !e.dead).map(e => e.id + ':' + e.state).join(',')].join(' | '); }, +process.env.STEP || 1); console.log(i, s); await L.sleep(60); await p.screenshot({ path: SH + String(i).padStart(2, '0') + '.jpg', type: 'jpeg', quality: 78 }); if (await p.evaluate(() => !!FOOT.S.end)) break; }
      console.log('errors', p.errs.length, p.errs[0] || ''); return null; }
    for (let i = 0; i < RUNS; i++) { await start(4321 + (FIRST + i) * 7919); out.push(await p.evaluate(() => { const S = FOOT.sim(300, 1 / 60) || FOOT.S, W = S.way; return { ok: !!(S.end && S.end.cleared), t: Math.round(S.time), m: Math.round(S.P.maxX), beat: W.next, end: !!S.end, hits: (S.hlog || []).join(' '), log: W.log, hp: S.P.hp }; })); }
    return { kind, out, errs: p.errs }; }));
  for (const r of rows.filter(Boolean)) { const n = r.out.filter(o => o.ok).length, md = a => a.slice().sort((x, y) => x - y)[a.length >> 1]; console.log(`\n${r.kind}: arrived ${n}/${r.out.length}  median time ${md(r.out.map(o => o.t))} s  median place ${Math.round(100 * md(r.out.map(o => o.m)) / 7700)}%  errors ${r.errs.length}`);
    if (process.env.V) for (const o of r.out) console.log('  ', o.ok ? 'ARRIVED' : o.end ? 'down' : 'NOT FINISHED', o.t + ' s', 'x' + o.m, 'beat ' + o.beat, 'hearts ' + o.hp, '|', o.hits, '| open ' + o.log.open + ' block ' + o.log.block + ' stab ' + o.log.stab + ' bomb ' + o.log.bombs, process.env.V > 1 ? JSON.stringify(o.log.t) : ''); }
  await g.close(); process.exit(); })();
