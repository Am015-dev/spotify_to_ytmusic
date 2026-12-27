/* Shared choice of the 3D look for the games, decided once after the title by start().
   The 3D file is fetched only when this says so; until then, and whenever 3D is not right, the flat table stays.
   on: true, false, or 'laptop' (3D only from 1000 px width).
   Flat at once: ?look=flat, the game has 3D off, or a slow machine was remembered within the last 7 days.
   Flat later: no WebGL, a software renderer, a missing or late file, a lost context (lost()), or pictures that stay too slow (frame()).
   ?look=3d tries 3D even where the machine is slow and ignores the memory.
   The lazy 3D file asks may() first, hands over run(stop, busy), and calls frame() after each picture it draws. */
(function () { 'use strict';
  var m = /[?&]look=([^&#]*)/.exec(location.search || ''), Q = m ? m[1] : '';
  var KEY = 'gx_flat3_', WEEK = 7 * 864e5;
  var G = { state: 'idle', why: '', start: start, may: may, run: run, frame: frame, lost: lost };
  var opts = {}, stopFn = null, busyFn = null, timer = 0, open = false, tiring = false, slow = 16, bad = 0, vis = 0;
  window.GXL3 = G;
  document.addEventListener('visibilitychange', function () { vis++; });

  function quiet(why) { G.state = 'flat'; G.why = why; return false; }
  function call(f, a) { try { if (typeof f === 'function') f(a); } catch (e) { } }
  function mem() { try { var t = +localStorage.getItem(KEY + opts.id); return !!t && Date.now() - t < WEEK; } catch (e) { return false; } }

  function start(o) {
    opts = o || {}; G.state = 'idle'; G.why = '';
    if (Q === 'flat') return quiet('asked');
    var on = opts.on === 'laptop' ? innerWidth >= 1000 && innerHeight >= 600 : opts.on;   // 'laptop': the phone keeps the flat table
    if (!on && Q !== '3d') return quiet('off');
    if (Q !== '3d' && mem()) return quiet('slow before');
    G.state = 'loading';
    var go = function () { setTimeout(poll, 250); };
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
    return true;
  }
  function poll() {
    if (G.state !== 'loading') return;
    var ok = false; try { ok = !opts.when || !!opts.when(); } catch (e) { ok = false; }
    if (ok) checkGL(); else setTimeout(poll, 40);
  }
  function checkGL() {
    var c = null, chip = '', x = null;
    try { c = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: Q !== '3d' }); } catch (e) { c = null; }
    if (!c) return flat('no webgl');
    try { var d = c.getExtension('WEBGL_debug_renderer_info'); chip = String(c.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : c.RENDERER)); } catch (e) { chip = ''; }
    try { x = c.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { }
    if (Q !== '3d' && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip)) return flat('software');
    fetch3d();
  }
  function fetch3d() {
    var s = document.createElement('script');
    s.src = opts.src; s.async = true;
    s.onload = function () { clearTimeout(timer); if (G.state === 'loading') { G.state = 'ready'; call(opts.ready); } };
    s.onerror = function () { flat('missing'); };
    timer = setTimeout(function () { flat('late'); }, Q === '3d' ? 60000 : 6000);
    document.head.appendChild(s);
  }
  function flat(why) { if (G.state === 'flat') return; G.state = 'flat'; G.why = why; call(opts.flat, why); }
  function may() { return G.state !== 'flat'; }
  function run(stop, busy) { stopFn = stop; busyFn = busy; }
  function lost() { if (G.state === 'flat') return; G.state = 'flat'; G.why = 'lost'; }

  function frame() {
    if (Q === '3d' || G.state !== 'ready' || open || tiring) return;
    open = true;
    var t0 = performance.now(), v = vis, hid = document.hidden, done = false;
    var end = function () { done = true; open = false; };
    try {
      requestAnimationFrame(function () {
        if (done) return;
        var gap = performance.now() - t0; end();
        if (!hid && !document.hidden && v === vis) sample(gap);
      });
    } catch (e) { end(); return; }
    setTimeout(function () { if (done) return; end(); if (!hid && !document.hidden && v === vis) sample(900); }, 900);   // slower than one picture a second counts too
  }
  function sample(gap) {
    slow = slow * .85 + gap * .15;
    if (slow > 80) bad++; else bad = Math.max(0, bad - 2);
    if (bad > 45) tire();
  }
  function tire() {
    tiring = true;
    try { localStorage.setItem(KEY + opts.id, String(Date.now())); } catch (e) { }
    settle();
  }
  function settle() {
    var b = false;
    try { b = typeof busyFn === 'function' && !!busyFn(); } catch (e) { b = false; }
    if (b) { setTimeout(settle, 200); return; }
    if (G.state !== 'ready') return;
    G.state = 'flat'; G.why = 'slow';
    try { if (typeof stopFn === 'function') stopFn(); } catch (e) { }
  }
})();
