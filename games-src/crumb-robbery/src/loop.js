/* The one loop of the page (global LOOP). Everything that moves is a tween in here; the view draws only when something moved.
   Moving: at most 30 pictures a second. At rest: 8, and after half a minute without a touch none. Hidden page: none. */
const LOOP = (() => {
  let L = [], last = 0, drawn = 0, on = false, touched = 0, view = null, dirty = true, n = 0;
  const S = { rate: 1, hurry: 1, pause: false, still: matchMedia('(prefers-reduced-motion: reduce)').matches, get pictures() { return n; }, get busy() { return L.length > 0; } };
  function tick(now) {
    if (document.hidden) { on = false; last = 0; return; }
    const dt = last ? Math.min(120, now - last) : 16; last = now;
    if (L.length) { for (const t of L.slice()) { t.t += S.pause ? 0 : dt * S.rate * S.hurry; const u = Math.min(1, t.t / t.d); if (t.f) t.f(u); if (u >= 1) { L.splice(L.indexOf(t), 1); t.done(); } } dirty = true; }
    const idle = !L.length, live = !S.still && now - touched < 30000, gap = idle ? 125 : 33;
    if (view && now - drawn >= gap - 4 && (dirty || live)) { drawn = now; n++; dirty = false; view.draw(now, idle); }
    if (L.length || live || dirty) requestAnimationFrame(tick); else { on = false; last = 0; }
  }
  const go = () => { if (!on && !document.hidden) { on = true; last = 0; requestAnimationFrame(tick); } };
  S.poke = () => { dirty = true; go(); };
  S.touch = () => { touched = performance.now(); go(); };
  S.view = v => { view = v; S.poke(); };
  S.run = (ms, f) => new Promise(done => { L.push({ t: 0, d: Math.max(1, ms), f, done }); go(); });
  S.wait = ms => S.run(ms);
  S.clear = () => { L = []; };   // a new game: what still moved never ends
  document.addEventListener('visibilitychange', go); addEventListener('pointerdown', S.touch, true); addEventListener('keydown', S.touch, true);
  return S;
})();
