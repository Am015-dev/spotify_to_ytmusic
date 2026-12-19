// gx-viewport.js: one debounced relayout for every game. GXV.watch(fn) calls fn(size) when the visible size or safe-area key changes.
// Fed by resize, orientationchange, visualViewport resize, ResizeObserver(documentElement) and pageshow; re-measures at 120 and 420 ms
// (iOS reports the old size for a moment after a rotation). Size comes from a fixed full-screen probe, not innerWidth/innerHeight.
(function () {
  var fns = [], key = '', t1 = 0, t2 = 0, t3 = 0, probe = null;
  function mk() {
    if (probe || !document.body) return probe;
    probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100%;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box;z-index:-1';
    document.body.appendChild(probe); return probe;
  }
  // gx-wide.js root zoom (big PCs only; 1 everywhere else): measure() and fit() answer in layout px, rects come in zoomed px
  function zk() { return parseFloat(document.documentElement.style.zoom) || 1; }
  function measure() {
    var k = zk(), p = mk(), w = innerWidth / k, h = innerHeight / k, s = '';
    if (p) { w = p.offsetWidth / k || w; h = p.offsetHeight || h; var cs = getComputedStyle(p); s = cs.paddingTop + cs.paddingRight + cs.paddingBottom + cs.paddingLeft; }
    return { w: w, h: h, safe: s, key: w + 'x' + h + '|' + s };
  }
  // Keep only the part of each safe-area inset the viewport really reaches (page may sit below the status bar): sets --sat/--sab on <html>.
  function fixInsets(m) {
    var q = m.safe.match(/[\d.]+/g) || [], t = +q[0] || 0, b = +q[2] || 0, long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
    var out = Math.max(0, (innerWidth > innerHeight ? short : long) - innerHeight), st = document.documentElement.style;
    st.setProperty('--sat', Math.max(0, t - out) + 'px'); st.setProperty('--sab', Math.max(0, b - Math.max(0, out - t)) + 'px');
  }
  function run(force) {
    var m = measure(); if (!force && m.key === key) return; key = m.key;
    try { fixInsets(m); } catch (e) { console.error(e); }
    fns.forEach(function (f) { try { f(m); } catch (e) { console.error(e); } });
  }
  function kick() { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); t1 = setTimeout(function () { run(); }, 40); t2 = setTimeout(function () { run(); }, 120); t3 = setTimeout(function () { run(); }, 420); }
  var wired = false;
  function wire() {
    if (wired) return; wired = true;
    addEventListener('resize', kick); addEventListener('orientationchange', kick); addEventListener('pageshow', kick);
    if (window.visualViewport) visualViewport.addEventListener('resize', kick);
    if (window.ResizeObserver) new ResizeObserver(kick).observe(document.documentElement);
  }
  // GXV.fit(o): opt-in board fit. o = {board: el|selector, ratio: w/h of the board art, above?: [selectors] (default ['.gx-bar']),
  // below?: [selectors] (the hand/dock), minW?: .6 (share of the viewport width the board never goes under on phones < 600 px), pad?: 8}.
  // Sizes the board to the largest ratio-true box in the free band between the lowest 'above' and the highest 'below' element: adds class
  // gx-fit and sets --gx-fit-w/--gx-fit-h/--gx-fit-top on it (shell.css .gx-fit uses w/h). Re-runs on every resize. Returns the box.
  function px(sel, edge) { var out = null; (sel || []).forEach(function (s) { var a = document.querySelectorAll(s); for (var i = 0; i < a.length; i++) { var r = a[i].getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; var v = r[edge]; out = out == null ? v : edge === 'bottom' ? Math.max(out, v) : Math.min(out, v); } }); return out; }
  function fit(o) {
    var b = typeof o.board === 'string' ? document.querySelector(o.board) : o.board; if (!b) return null;
    var k = zk(), m = measure(), pad = o.pad == null ? 8 : o.pad, top = (px(o.above || ['.gx-bar'], 'bottom') || 0) / k, bot = px(o.below || [], 'top'); if (bot == null) bot = m.h; else bot /= k;
    var bw = m.w - 2 * pad, bh = Math.max(0, bot - top - 2 * pad), k = o.ratio || 1, w = Math.min(bw, bh * k);
    if (m.w < 600) w = Math.max(w, Math.min(bw, m.w * (o.minW == null ? .6 : o.minW)));
    var h = w / k; b.classList.add('gx-fit'); b.style.setProperty('--gx-fit-w', Math.floor(w) + 'px'); b.style.setProperty('--gx-fit-h', Math.floor(h) + 'px'); b.style.setProperty('--gx-fit-top', Math.round(top + pad) + 'px');
    return { w: Math.floor(w), h: Math.floor(h), top: Math.round(top + pad), band: bh };
  }
  window.GXV = { watch: function (fn) { fns.push(fn); wire(); run(true); return fn; }, now: measure, poke: function () { run(true); },
    fit: function (o) { var last = null; fns.push(function () { last = fit(o); }); wire(); last = fit(o); return last; } };
})();
