// Test of the shared 3D look decision (games-src/shell/gx-look3d.js) in plain node, no dependency.
//   node games-src/shell/test/gx-look3d-test.js   prints PASS/FAIL lines, exit 1 on a fail.
// The browser is faked: window, document, localStorage, requestAnimationFrame, performance, Date and timers on a stepped clock.
const vm = require('vm'), fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'gx-look3d.js'), 'utf8');
const DAY = 864e5, T0 = 1e12, GL_RENDERER = 7937, GL_UNMASKED = 37446;

function env(o) {
  o = o || {};
  var t = 0, seq = 0, timers = [], scripts = [], listeners = {}, store = o.store || {}, errors = [], glCalls = [], lost = 0;
  var E = { store: store, scripts: scripts, errors: errors, glCalls: glCalls, gl: o.gl === undefined ? { renderer: 'ANGLE (Vendor, GPU)' } : o.gl, gap: 16, busy: null, lostCount: function () { return lost; } };
  function fire(name) { (listeners[name] || []).forEach(function (f) { f({}); }); }
  var doc = {
    readyState: o.readyState || 'complete', hidden: false,
    head: { appendChild: function (s) { scripts.push(s); return s; } },
    createElement: function (tag) {
      if (tag !== 'canvas') return {};
      return { getContext: function (type, opts) {
        glCalls.push({ type: type, opts: opts });
        if (E.gl === 'throw') throw new Error('no context');
        if (!E.gl) return null;
        var g = E.gl;
        return {
          RENDERER: GL_RENDERER,
          getExtension: function (n) {
            if (n === 'WEBGL_debug_renderer_info') return g.debug === false ? null : { UNMASKED_RENDERER_WEBGL: GL_UNMASKED };
            if (n === 'WEBGL_lose_context') return { loseContext: function () { lost++; } };
            return null;
          },
          getParameter: function () { return g.renderer; }
        };
      } };
    },
    addEventListener: function (n, f) { (listeners[n] = listeners[n] || []).push(f); }
  };
  E.doc = doc; E.fire = fire;
  var ctx = {
    document: doc,
    location: { search: o.search || '' },
    localStorage: {
      getItem: function (k) { if (o.storageThrows) throw new Error('denied'); return k in store ? store[k] : null; },
      setItem: function (k, v) { if (o.storageThrows) throw new Error('denied'); store[k] = String(v); }
    },
    performance: { now: function () { return t; } },
    Date: { now: function () { return T0 + t; } },
    requestAnimationFrame: function (cb) { return ctx.setTimeout(cb, E.gap); },
    setTimeout: function (fn, ms) { var id = ++seq; timers.push({ at: t + (ms || 0), id: id, fn: fn }); return id; },
    clearTimeout: function (id) { timers = timers.filter(function (x) { return x.id !== id; }); },
    addEventListener: function (n, f) { (listeners[n] = listeners[n] || []).push(f); },
    console: console
  };
  ctx.window = ctx;
  E.ctx = vm.createContext(ctx);
  E.advance = function (ms) {
    var end = t + ms;
    for (;;) {
      var best = -1;
      for (var i = 0; i < timers.length; i++) if (timers[i].at <= end && (best < 0 || timers[i].at < timers[best].at || (timers[i].at === timers[best].at && timers[i].id < timers[best].id))) best = i;
      if (best < 0) break;
      var x = timers.splice(best, 1)[0]; t = Math.max(t, x.at);
      try { x.fn(); } catch (e) { errors.push(String(e && e.stack || e)); }
    }
    t = end;
  };
  E.load = function () { vm.runInContext(SRC, E.ctx, { filename: 'gx-look3d.js' }); return E.ctx.GXL3; };
  E.frames = function (n, gap) { for (var k = 0; k < n; k++) { E.gap = gap; E.ctx.GXL3.frame(); E.advance(gap); } };
  E.now = function () { return t; };
  return E;
}

function opts(over) {
  var c = { id: 'g1', on: true, src: 'models/look3d.js', when: null, ready: null, flat: null, log: [] };
  c.ready = function () { c.log.push('ready'); };
  c.flat = function (w) { c.log.push('flat:' + w); };
  for (var k in over) c[k] = over[k];
  return c;
}
// start and bring the file to 'ready' (script appended after the title, then its onload)

var fails = 0;
function test(name, fn) {
  try { var bad = fn(); if (bad) { fails++; console.log('FAIL ' + name + ' - ' + bad); } else console.log('PASS ' + name); }
  catch (e) { fails++; console.log('FAIL ' + name + ' - threw ' + (e && e.message || e)); }
}
function eq(a, b, what) { return a === b ? null : (what || 'value') + ' is ' + JSON.stringify(a) + ', want ' + JSON.stringify(b); }
function all() { var r = []; for (var i = 0; i < arguments.length; i++) if (arguments[i]) r.push(arguments[i]); return r.length ? r.join('; ') : null; }

// ---- reasons for staying flat at once ----
test('?look=flat: why asked, false, no file, o.flat not called', function () {
  var e = env({ search: '?look=flat' }), o = opts(), G = e.load(), r = G.start(o); e.advance(20000);
  return all(eq(r, false, 'start'), eq(G.why, 'asked', 'why'), eq(G.state, 'flat', 'state'), eq(e.scripts.length, 0, 'scripts'), eq(o.log.length, 0, 'o.flat calls'));
});
test('?look=flat wins over on:false', function () {
  var e = env({ search: '?look=flat' }), G = e.load(); G.start(opts({ on: false }));
  return eq(G.why, 'asked', 'why');
});
test('o.on false: why off, false, no file', function () {
  var e = env(), o = opts({ on: false }), G = e.load(), r = G.start(o); e.advance(20000);
  return all(eq(r, false, 'start'), eq(G.why, 'off', 'why'), eq(G.state, 'flat', 'state'), eq(e.scripts.length, 0, 'scripts'), eq(o.log.length, 0, 'o.flat calls'));
});
test('?look=3d with o.on false still tries 3D', function () {
  var e = env({ search: '?look=3d' }), G = e.load(), r = G.start(opts({ on: false })); e.advance(250);
  return all(eq(r, true, 'start'), eq(e.scripts.length, 1, 'scripts'));
});
test('remembered slow 6 days ago: flat, why slow before', function () {
  var store = {}, e = env({ store: store }), st; store['gx_flat3_g1'] = String(T0 - 6 * DAY); st = e.load();
  var o = opts(), r = st.start(o); e.advance(20000);
  return all(eq(r, false, 'start'), eq(st.why, 'slow before', 'why'), eq(st.state, 'flat', 'state'), eq(e.scripts.length, 0, 'scripts'), eq(o.log.length, 0, 'o.flat calls'));
});
test('remembered slow 8 days ago: 3D is tried again', function () {
  var store = {}, e = env({ store: store }); store['gx_flat3_g1'] = String(T0 - 8 * DAY);
  var G = e.load(), r = G.start(opts()); e.advance(250);
  return all(eq(r, true, 'start'), eq(G.state, 'loading', 'state'), eq(e.scripts.length, 1, 'scripts'));
});
test('memory is per game id', function () {
  var store = {}, e = env({ store: store }); store['gx_flat3_other'] = String(T0);
  var G = e.load(), r = G.start(opts());
  return eq(r, true, 'start');
});
test('?look=3d ignores memory', function () {
  var store = {}, e = env({ search: '?look=3d', store: store }); store['gx_flat3_g1'] = String(T0);
  var G = e.load(), r = G.start(opts()); e.advance(250);
  return all(eq(r, true, 'start'), eq(G.why, '', 'why'), eq(e.scripts.length, 1, 'scripts'));
});
test('storage that throws is ignored, 3D is tried', function () {
  var e = env({ storageThrows: true }), G = e.load(), r = G.start(opts()); e.advance(250);
  return all(eq(r, true, 'start'), eq(e.scripts.length, 1, 'scripts'), eq(e.errors.length, 0, 'errors'));
});

// ---- the normal path and the flat reasons after start ----
test('normal path: waits 250 ms, polls when(), then file, then ready', function () {
  var e = env(), ready = 0, when = false, o = opts({ when: function () { return when; }, ready: function () { ready++; } }), G = e.load();
  var r = G.start(o); e.advance(249);
  var noFile = e.scripts.length === 0;
  e.advance(200); when = true; e.advance(40 * 3);
  var s = e.scripts[0]; var a = all(eq(r, true, 'start'), eq(noFile, true, 'file before 250'), eq(e.scripts.length, 1, 'scripts'), eq(G.state, 'loading', 'state before onload'));
  if (a) return a;
  s.onload();
  return all(eq(G.state, 'ready', 'state'), eq(ready, 1, 'ready calls'), eq(s.src, 'models/look3d.js', 'src'), eq(s.async, true, 'async'));
});
test('waits for the load event when the page is still loading', function () {
  var e = env({ readyState: 'loading' }), G = e.load(); G.start(opts()); e.advance(10000);
  var none = e.scripts.length === 0;
  e.fire('load'); e.advance(250);
  return all(eq(none, true, 'file before load'), eq(e.scripts.length, 1, 'scripts after load'));
});
test('no WebGL (null context): flat no webgl, no file', function () {
  var e = env({ gl: null }), o = opts(), G = e.load(); G.start(o); e.advance(250);
  return all(eq(G.state, 'flat', 'state'), eq(G.why, 'no webgl', 'why'), eq(e.scripts.length, 0, 'scripts'), eq(o.log.join(), 'flat:no webgl', 'o.flat'));
});
test('WebGL throws: flat no webgl', function () {
  var e = env({ gl: 'throw' }), G = e.load(); G.start(opts()); e.advance(250);
  return all(eq(G.why, 'no webgl', 'why'), eq(e.scripts.length, 0, 'scripts'));
});
test('software renderer (SwiftShader): flat software, context released', function () {
  var e = env({ gl: { renderer: 'Google SwiftShader Device' } }), o = opts(), G = e.load(); G.start(o); e.advance(250);
  return all(eq(G.why, 'software', 'why'), eq(e.scripts.length, 0, 'scripts'), eq(e.lostCount(), 1, 'released context'), eq(o.log.join(), 'flat:software', 'o.flat'));
});
test('software renderer found by RENDERER when debug info is missing', function () {
  var e = env({ gl: { renderer: 'llvmpipe (LLVM 15)', debug: false } }), G = e.load(); G.start(opts()); e.advance(250);
  return eq(G.why, 'software', 'why');
});
test('?look=3d: software renderer is not refused; the GL asks for no caveat check', function () {
  var e = env({ search: '?look=3d', gl: { renderer: 'Google SwiftShader' } }), G = e.load(); G.start(opts()); e.advance(250);
  return all(eq(e.scripts.length, 1, 'scripts'), eq(e.glCalls[0].opts.failIfMajorPerformanceCaveat, false, 'caveat flag'));
});
test('normal machine asks failIfMajorPerformanceCaveat true', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250);
  return all(eq(e.glCalls[0].type, 'webgl2', 'type'), eq(e.glCalls[0].opts.failIfMajorPerformanceCaveat, true, 'caveat flag'), eq(e.lostCount(), 1, 'released'));
});
test('file missing (onerror): flat missing', function () {
  var e = env(), o = opts(), G = e.load(); G.start(o); e.advance(250); e.scripts[0].onerror();
  return all(eq(G.state, 'flat', 'state'), eq(G.why, 'missing', 'why'), eq(o.log.join(), 'flat:missing', 'o.flat'));
});
test('file late (6 s): flat late, and may() false when it arrives after', function () {
  var e = env(), o = opts(), G = e.load(); G.start(o); e.advance(250);
  var s = e.scripts[0]; e.advance(5999);
  var still = G.state;
  e.advance(1);
  var may = G.may(); s.onload();
  return all(eq(still, 'loading', 'state at 5999'), eq(G.why, 'late', 'why'), eq(G.state, 'flat', 'state'), eq(may, false, 'may'), eq(o.log.join(), 'flat:late', 'o.flat'));
});
test('?look=3d allows 60 s for a late file', function () {
  var e = env({ search: '?look=3d' }), G = e.load(); G.start(opts()); e.advance(250);
  e.advance(5999); var a = G.state;
  e.advance(54001);
  return all(eq(a, 'loading', 'state at 6 s'), eq(G.why, 'late', 'why at 60 s'));
});
test('timer is cleared by onload: no late after ready', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload(); e.advance(60000);
  return eq(G.state, 'ready', 'state');
});
test('may() true while loading and while ready', function () {
  var e = env(), G = e.load(); G.start(opts()); var a = G.may(); e.advance(250); e.scripts[0].onload();
  return all(eq(a, true, 'may loading'), eq(G.may(), true, 'may ready'));
});
test('lost() mid game: flat, why lost, stop not called', function () {
  var e = env(), o = opts(), G = e.load(); G.start(o); e.advance(250); e.scripts[0].onload();
  var stopped = 0; G.run(function () { stopped++; }, function () { return false; });
  G.lost();
  e.advance(5000);
  return all(eq(G.state, 'flat', 'state'), eq(G.why, 'lost', 'why'), eq(G.may(), false, 'may'), eq(stopped, 0, 'stop calls'));
});

// ---- slowness ----
test('slow frames: busy wait, stop, remembered for a week', function () {
  var store = {}, e = env({ store: store }), o = opts(), G = e.load(); G.start(o); e.advance(250); e.scripts[0].onload();
  var stopped = 0, busy = true; G.run(function () { stopped++; }, function () { return busy; });
  e.frames(60, 120);
  var mid = { state: G.state, stored: !!store['gx_flat3_g1'], stops: stopped };
  busy = false; e.advance(200);
  return all(eq(mid.state, 'ready', 'state while busy'), eq(mid.stored, true, 'remembered while busy'), eq(mid.stops, 0, 'stop while busy'),
    eq(G.state, 'flat', 'state after busy'), eq(G.why, 'slow', 'why'), eq(stopped, 1, 'stop calls'), eq(o.log.join(), 'ready', 'o.flat not called for slow'));
});
test('slow then next session: flat slow before, no file', function () {
  var store = {}, e = env({ store: store }), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload();
  G.run(function () { }, function () { return false; }); e.frames(60, 120); e.advance(200);
  var e2 = env({ store: store }), G2 = e2.load(), o2 = opts(), r2 = G2.start(o2); e2.advance(5000);
  return all(eq(r2, false, 'start'), eq(G2.why, 'slow before', 'why'), eq(e2.scripts.length, 0, 'scripts'));
});
test('slow frames still stop when busy() throws or is missing', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload();
  var stopped = 0; G.run(function () { stopped++; }, function () { throw new Error('x'); });
  e.frames(60, 120); e.advance(200);
  var e2 = env(), G2 = e2.load(); G2.start(opts()); e2.advance(250); e2.scripts[0].onload();
  var stopped2 = 0; G2.run(function () { stopped2++; }); e2.frames(60, 120); e2.advance(200);
  return all(eq(G.why, 'slow', 'throw why'), eq(stopped, 1, 'throw stop'), eq(G2.why, 'slow', 'missing why'), eq(stopped2, 1, 'missing stop'));
});
test('one hitch of 900 ms does not count as slow', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload();
  G.run(function () { }, function () { return false; });
  e.frames(1, 900); e.frames(200, 16);
  return all(eq(G.state, 'ready', 'state'), eq(e.store['gx_flat3_g1'], undefined, 'remembered'));
});
test('a few slow frames under the limit do not tire', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload();
  G.run(function () { }, function () { return false; });
  e.frames(10, 120); e.frames(100, 16);
  return all(eq(G.state, 'ready', 'state'), eq(e.store['gx_flat3_g1'], undefined, 'remembered'));
});
test('frames with a hidden tab are ignored', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload();
  G.run(function () { }, function () { return false; });
  e.doc.hidden = true; e.frames(100, 120);
  return all(eq(G.state, 'ready', 'state'), eq(e.store['gx_flat3_g1'], undefined, 'remembered'));
});
test('a visibilitychange during a frame drops that sample', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload();
  G.run(function () { }, function () { return false; });
  for (var k = 0; k < 100; k++) { e.gap = 120; G.frame(); e.fire('visibilitychange'); e.advance(120); }
  return all(eq(G.state, 'ready', 'state'), eq(e.store['gx_flat3_g1'], undefined, 'remembered'));
});
test('frame() does nothing with ?look=3d', function () {
  var e = env({ search: '?look=3d' }), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload();
  G.run(function () { }, function () { return false; });
  e.frames(100, 120);
  return all(eq(G.state, 'ready', 'state'), eq(e.store['gx_flat3_g1'], undefined, 'remembered'));
});
test('frame() does nothing before ready', function () {
  var e = env(), G = e.load(); G.start(opts()); G.run(function () { }, function () { return false; });
  e.frames(10, 120); e.advance(250);
  return all(eq(G.state, 'loading', 'state'), eq(e.store['gx_flat3_g1'], undefined, 'remembered'));
});
test('no page errors in the whole run', function () {
  var e = env(), G = e.load(); G.start(opts()); e.advance(250); e.scripts[0].onload(); e.frames(5, 16);
  return eq(e.errors.length, 0, 'errors');
});

if (fails) { console.log(fails + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
