// Fireside Rings: what lies on the table (T), how it moves, and the light drawn over it (what may be touched, the aim line). Both looks draw T; no rules here.
const FRT = (() => {
  const E = FireEngine, B = E.B, $ = s => document.querySelector(s);
  const S = { OUT: 403, WALL: B.R + B.DITCH, BOWL: 60, BOWLS: [[-306, -388], [330, 364]], STACKS: [[306, -384], [-330, 364]] };   // mm; near = mine, far = the rival's
  const T = { items: [], hand: null, zoom: null }, L = { lit: [], was: null, ring: null, rail: null, aim: null, gauge: 0, plan: null };          // L: the light
  let V = null, box = null, dirty = true, raf = 0, jobs = [], idleTill = 0, lastIdle = 0, draws = 0, prev = 0; const over = $('#over'), ox = over.getContext('2d');
  const stackAt = (s, i) => { const [x, y] = S.STACKS[s], c = i % 3; return { x: x + [-19, 19, 0][c], y: y + [-11, -11, 22][c] * (s ? -1 : 1), z: Math.floor(i / 3) * B.THICK - 2 }; };
  const bowlAt = (s, i) => { const [x, y] = S.BOWLS[s], a = i * 2.4 + s, r = i % 5 ? 21 : 6; return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, z: 2 + Math.floor(i / 2) * 5 }; };
  const DR = B.R + B.DITCH / 2, ditchAt = a => ({ x: Math.cos(a) * DR, y: Math.sin(a) * DR, z: -B.DROP });
  // a free place in the ditch, as near to a as can be
  function ditchFree(a) { const used = T.items.filter(d => d.where === 'ditch').map(d => d.ang), far = (p, q) => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q))); for (let i = 0; i < 70; i++) { const t = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .047; if (used.every(u => far(u, t) > .094)) return t; } return a; }
  function build(G, ditch) {
    T.items = []; T.hand = null; T.zoom = null; const left = [0, 0]; G.left.forEach((n, i) => left[G.seats[i].side] += n);
    for (const d of G.discs) T.items.push({ id: d.id, side: d.side, x: d.x, y: d.y, z: 0, where: 'board' });
    for (const s of [0, 1]) { for (let i = 0; i < left[s]; i++) T.items.push(Object.assign({ side: s, where: 'stack' }, stackAt(s, i))); for (let i = 0; i < G.twenties[s]; i++) T.items.push(Object.assign({ side: s, where: 'bowl' }, bowlAt(s, i)));
      for (let i = 0; i < G.ditch[s]; i++) { const a = ditch && ditch[s] && ditch[s][i] != null ? ditch[s][i] : (s ? 1 : -1) * Math.PI / 2 + 1 + i * .12, t = ditchFree(a); T.items.push(Object.assign({ side: s, where: 'ditch', ang: t }, ditchAt(t))); } }
    dirty = true;
  }
  const inW = (w, s) => T.items.filter(d => d.where === w && (s == null || d.side === s));
  // ---- the clock: one loop, it stops when nothing moves ----
  function tick(now) {
    raf = 0; const dt = Math.max(0, Math.min(100, now - prev)); prev = now;   // a frame is stamped with its start: it can be a moment BEFORE the request
    for (const j of jobs.slice()) if (!j.f(dt)) { jobs = jobs.filter(k => k !== j); j.ok(); }
    if (V && V.idle && now < idleTill && now - lastIdle > 90 && V.idle(now)) { lastIdle = now; dirty = true; }
    if (dirty && V && box) { dirty = false; V.draw(T); light(); draws++; if (window.GXL3 && !V.flat) GXL3.frame(); }
    if (jobs.length || dirty || (V && V.idle && !V.flat && now < idleTill && !GX.reduced())) go();
  }
  const go = () => { if (!raf) { if (!jobs.length) prev = performance.now(); raf = requestAnimationFrame(tick); } };
  const wake = () => { dirty = true; go(); }, stir = () => { idleTill = performance.now() + 12000; go(); };
  const job = f => new Promise(ok => { jobs.push({ f, ok }); go(); });
  let hurry = 1; const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) * (2 - 2 * t) / 2;
  const move = (ms, f, e) => { ms = GX.animMs(ms); if (ms <= 0) { f(1); wake(); return Promise.resolve(); } let t = 0; return job(dt => { t += dt * hurry; const k = Math.min(1, t / ms); f((e || ease)(k)); dirty = true; return k < 1; }); };
  const wait = ms => { ms *= { slow: 1.4, fast: .5, off: .5 }[GX.pref('anim')] || 1; let t = 0; return job(dt => (t += dt * hurry) < ms); };
  // a disc is carried through the air to p
  const fly = (d, p, ms, high) => { const a = { x: d.x, y: d.y, z: d.z }, h = high == null ? 46 : high; return move(ms, k => { d.x = a.x + (p.x - a.x) * k; d.y = a.y + (p.y - a.y) * k; d.z = a.z + (p.z - a.z) * k + Math.sin(k * Math.PI) * h; }); };

  // ---- the light over the table ----
  const at = (x, y, z) => V.at(x, y, z || 0);
  function poly(pts, w, s, dash) { ox.beginPath(); pts.forEach((p, i) => i ? ox.lineTo(p.x, p.y) : ox.moveTo(p.x, p.y)); ox.lineWidth = w; ox.strokeStyle = s; ox.setLineDash(dash || []); ox.stroke(); ox.setLineDash([]); }
  const circle = (x, y, r, z, a0, a1) => { const o = []; a0 = a0 == null ? 0 : a0; a1 = a1 == null ? Math.PI * 2 : a1; const n = Math.max(12, Math.round((a1 - a0) * 12)); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(at(x + Math.cos(a) * r, y + Math.sin(a) * r, z)); } return o; };
  const glow = (pts, w, c) => { ox.shadowColor = c; ox.shadowBlur = 12; poly(pts, w, c); ox.shadowBlur = 0; };
  function light() {
    const D = Math.min(2, devicePixelRatio || 1); ox.setTransform(D, 0, 0, D, 0, 0); ox.clearRect(0, 0, box.W, box.H); ox.lineCap = 'round'; ox.lineJoin = 'round'; const u = Math.hypot(at(20, -250).x - at(0, -250).x, 0) / 20;
    if (L.ring) { ox.save(); ox.beginPath(); circle(0, 0, B.RING15, 0).forEach((p, i) => i ? ox.lineTo(p.x, p.y) : ox.moveTo(p.x, p.y)); ox.fillStyle = 'rgba(255,214,110,.20)'; ox.fill(); ox.restore(); glow(circle(0, 0, B.RING15, 0), 3, '#ffd75e'); }
    if (L.rail) { const m = L.rail * Math.PI / 180; poly(circle(0, 0, B.START, 0, -Math.PI / 2 - m, -Math.PI / 2 + m), Math.max(4, 7 * u), 'rgba(255,215,94,.38)'); }
    for (const q of L.was || []) poly(circle(q.x, q.y, B.DISC, 0), 2.5, '#ff9d6a', [5, 5]);   // where a shot that did not count had gone
    for (const l of L.lit) { const d = T.items.find(i => i.id === l.id); if (d) glow(circle(d.x, d.y, B.DISC + 4.5, d.z + B.THICK * .6), Math.max(2.5, 4 * u), l.c || '#ffd75e'); }
    for (const p of [L.plan, L.aim]) if (p) { // direction only, always the same length
      const N = 5, c = p.c || '#ffe27a'; for (let i = 0; i < N; i++) { const k = (i + .55) / N, q = at(p.x1 + (p.x2 - p.x1) * k, p.y1 + (p.y2 - p.y1) * k, 6); ox.globalAlpha = 1 - k * .55; ox.fillStyle = '#3a1a0a'; ox.beginPath(); ox.arc(q.x, q.y + 1, (5.2 - i * .4) * Math.max(.8, u * 1.1), 0, 7); ox.fill(); ox.fillStyle = c; ox.beginPath(); ox.arc(q.x, q.y, (4 - i * .4) * Math.max(.8, u * 1.1), 0, 7); ox.fill(); } ox.globalAlpha = 1;
      if (p.pull != null) { const d = at(p.x1, p.y1, 5), f = p.to; ox.globalAlpha = .9; poly([d, f], 5, 'rgba(40,16,6,.55)'); poly([d, f], 2.5, '#ffd75e'); ox.fillStyle = '#ffd75e'; ox.beginPath(); ox.arc(f.x, f.y, 7, 0, 7); ox.fill(); ox.globalAlpha = 1;
        poly(circle(p.x1, p.y1, B.DISC + 13, 5, -Math.PI / 2, Math.PI * 1.5), 6, 'rgba(40,16,6,.5)'); if (p.pull > 0) poly(circle(p.x1, p.y1, B.DISC + 13, 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.pull), 4.5, '#ff9d3c'); } }
    if (FRT.after) FRT.after();
  }
  // ---- the size: board as wide as a phone, all of the board on a laptop ----
  function layout() {
    const W = innerWidth, H = innerHeight, wide = W >= 900 && W > H, b = { W, H, wide };
    if (wide) { b.x0 = W * .2; b.x1 = W * .8; b.y0 = Math.round(H * .235); b.y1 = H - Math.max(104, Math.round(H * .13)); }
    else { b.x0 = 3; b.x1 = W - 3; b.y1 = H - Math.max(142, Math.min(210, Math.round(H * .24))); b.y0 = 142; }
    box = b; const D = Math.min(2, devicePixelRatio || 1); over.width = W * D; over.height = H * D; over.style.width = W + 'px'; over.style.height = H + 'px'; document.documentElement.classList.toggle('wide', wide); document.documentElement.style.setProperty('--by', b.y1 + 'px');
    if (V) V.size(b); wake();
  }
  function look(make) { const v = make(); if (!v) return false; const old = V; V = v; if (box) V.size(box); if (old) old.stop(); document.documentElement.classList.toggle('l3', !v.flat); wake(); return true; }
  return Object.assign({ T, L, build, inW, ditchAt, ditchFree, stackAt, bowlAt, wake, stir, job, move, wait, fly, layout, look, at, hurry: k => { hurry = k; }, pick: (x, y) => V.pick(x, y), view: () => V, box: () => box, draws: () => draws, busy: () => jobs.length > 0 }, S);
})();
