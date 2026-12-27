// Fireside Rings: finger and mouse. Sideways on my side = the disc moves along the start line; back = pull and let go; forward = flick. input.js turns the points into a shot.
const FRI = (() => {
  const E = FireEngine, I = FireInput, st = document.getElementById('stage'); let on = null, g = null;   // on: { G(), a, r, move(a), aim(shot, pull, to), shoot(shot), no(why) }
  const pt = e => { const p = FRT.pick(e.clientX, e.clientY); return { x: p.x, y: p.y, t: e.timeStamp, sx: e.clientX, sy: e.clientY }; };
  const px = () => { const a = FRT.at(-16, -E.B.START), b = FRT.at(16, -E.B.START); return Math.max(.2, (b.x - a.x) / 32); };   // px for a mm at my disc
  function down(e) {
    FRS.wake(); FRT.stir(); if (e.button > 0 || g) return; if (!on) { FRP.hurry(); return; }
    const p = pt(e), k = px(); I.IN.PULL = 190 / k; I.IN.DEAD = 14 / k; I.IN.GAIN = Math.min(1.4, .62 / Math.max(.45, k) * (e.pointerType === 'mouse' ? .9 : 1)); g = { id: e.pointerId, a: p, pts: [p], how: null };
    try { st.setPointerCapture(e.pointerId); } catch (x) { }
    const d = Math.atan2(p.x, -p.y) * 180 / Math.PI, r = Math.hypot(p.x, p.y), mine = FRT.at(Math.sin(on.a * Math.PI / 180) * on.r, -Math.cos(on.a * Math.PI / 180) * on.r), near = Math.hypot(p.sx - mine.x, p.sy - mine.y) < 46;
    g.near = near; g.line = !near && Math.abs(r - E.B.START) < 26 && Math.abs(d) < 60 && p.y < 0; g.board = !near && !g.line && r < E.B.START - 26; e.preventDefault();
  }
  function moved(e) {
    if (!g || e.pointerId !== g.id) return; const p = pt(e); g.pts.push(p); if (g.pts.length > 80) g.pts.shift(); const G = on && on.G(); if (!G) return;
    if (!g.how) { const dx = p.sx - g.a.sx, dy = p.sy - g.a.sy; if (Math.hypot(dx, dy) < 9) return; const w = on.a * Math.PI / 180, mx = p.x - g.a.x, my = p.y - g.a.y, back = mx * Math.sin(w) - my * Math.cos(w), along = mx * Math.cos(w) + my * Math.sin(w); g.how = g.board ? 'no' : Math.abs(along) > 1.5 * Math.abs(back) ? 'slide' : back < 0 ? 'flick' : 'pull'; /* seen from where the disc lies, not from the screen's edge */ g.a0 = on.a; if (g.how === 'no') on.no('board'); }
    if (g.how === 'slide') { const a = Math.asin(Math.max(-1, Math.min(1, (p.x - g.a.x) / E.B.START + Math.sin(g.a0 * Math.PI / 180)))) * 180 / Math.PI; on.move(a); }
    if (g.how === 'pull') { const s = I.dragBack(G, on.a, g.a, p); g.shot = s && Math.abs(s.dir) < 88 ? s : null; const k = px(), m = FRT.at(Math.sin(on.a * Math.PI / 180) * on.r, -Math.cos(on.a * Math.PI / 180) * on.r, 5); on.aim(g.shot, Math.min(1, Math.max(0, (Math.hypot(p.sx - g.a.sx, p.sy - g.a.sy) - 14) / 176)), { x: m.x + p.sx - g.a.sx, y: m.y + p.sy - g.a.sy }); }
  }
  function up(e) {
    if (!g || e.pointerId !== g.id) return; const h = g, G = on && on.G(); g = null; if (!G) return; const p = pt(e); h.pts.push(p);
    if (e.type === 'pointercancel') return on.aim(null);
    if (h.how === 'pull') { on.aim(null); return h.shot ? on.shoot(h.shot, 'pull') : on.no('short'); }
    if (h.how === 'flick') { const s = I.flick(G, on.a, h.pts); return s ? on.shoot(s, 'flick') : on.no('slow'); }
    if (h.how === 'slide') return on.move(on.a, true);
    if (!h.how) { if (h.line) on.move(Math.atan2(p.x, -p.y) * 180 / Math.PI, true); else on.no(h.near ? 'tap' : h.board ? 'board' : 'away', p); }
  }
  st.addEventListener('pointerdown', down); st.addEventListener('pointermove', moved); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  for (const t of ['touchstart', 'touchmove']) st.addEventListener(t, e => e.preventDefault(), { passive: false });   // no scrolling, no zoom while flicking
  for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  // Without a mouse: arrows left and right move the disc, up and down set the force, , and . the direction, Enter shoots.
  let K = null;
  document.addEventListener('keydown', e => {
    if (!on || GX.open || (window.GXR && GXR.isOpen()) || e.target.closest && e.target.closest('button,input,a')) return; const G = on.G(), k = e.key; if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ',', '.', 'Enter', 'Escape'].includes(k)) return; e.preventDefault(); K = K && K.on === on ? K : { on, dir: 0, f: .4, up: false };
    if (k === 'Escape') { K = null; return on.aim(null); } if (k === 'ArrowLeft' || k === 'ArrowRight') on.move(on.a + (k === 'ArrowLeft' ? -2 : 2), true);
    if (k === ',') K.dir -= 1; if (k === '.') K.dir += 1; if (k === 'ArrowUp') K.f = Math.min(1, K.f + .02); if (k === 'ArrowDown') K.f = Math.max(.02, K.f - .02);
    const s = { a: on.a, dir: K.dir, v: Math.min(E.B.VMAX, I.force(K.f)) }; if (k === 'Enter') { K = null; on.aim(null); return on.shoot(s, 'keys'); }
    const p = E.start(G, Object.assign({}, s, { r: on.r })), q = Math.hypot(p.vx, p.vy) || 1; on.aim(s, K.f, FRT.at(p.x - p.vx / q * 150 * K.f, p.y - p.vy / q * 150 * K.f, 5));
  });
  return { on: o => { on = o; g = null; }, off: () => { on = null; g = null; } };
})();
