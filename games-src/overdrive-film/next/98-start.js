/* START (28 Dec, owner's laptop: 15.4 s until the menu, and he waits again at 80 %). The game built one surface program, asked "done?" (which blocks everything until it is), then the next.
   Now: all of them are handed to the browser at once, it builds them side by side on its own threads, we look now and then without blocking, and only then go through the list as before. ?side=0 = as before */
const SIDE = window.SIDE = { n: 0, ms: 0, runs: 0 };
if (!LATE.on && new URLSearchParams(location.search).get('side') !== '0') LKG_step = (f => function (cam, bud) {
  const q = LKG.q; if (!q || q.sideDone) return f.apply(this, arguments);
  const R = renderer, P = R.info.programs, t0 = performance.now(); if (q.sideAt === undefined) { q.sideAt = LKG.i; q.side0 = t0; q.sideP = P.length; }
  if (q.sideAt < q.length) { const rt = R.getRenderTarget(), a = R.getActiveCubeFace(), b = R.getActiveMipmapLevel(); R.setRenderTarget(composer.readBuffer);
    try { while (q.sideAt < q.length && performance.now() - t0 < Math.max(bud, 24)) { const o = q[q.sideAt++]; if (typeof o === 'function') continue; const v = o.visible; o.visible = true; try { R.compile(o, cam, o.userData.lkp ? LKG.es || (LKG.es = new THREE.Scene()) : LKG.ts); } catch (e) { } finally { o.visible = v; } } } finally { R.setRenderTarget(rt, a, b); } return false; }
  if (t0 - q.side0 < 20000 && P.some(p => !p.isReady())) return false;
  q.sideDone = 1; SIDE.runs++; SIDE.n += P.length - q.sideP; SIDE.ms += t0 - q.side0; return f.apply(this, arguments); })(LKG_step);
/* the menu: its first picture asked for about 60 programs one after the other, each one a stop (10.6 s in one piece on the owner's laptop). Now trial pictures come first: the game does everything for a picture,
   but nothing is drawn, only the programs it would need are handed out; when all are built, side by side, the real pictures begin */
if (new URLSearchParams(location.search).get('side') !== '0') frame = (f => { let t0 = 0, ok = 0, tries = 0, quiet = false; const ids = () => new Set(renderer.info.programs.map(p => p.id));
  const trial = LATE.on ? now => { const n = renderer.info.programs.length; LATE.trial++; try { f(now); } finally { LATE.trial--; } return renderer.info.programs.length > n; } : now => { const had = ids(), cr = composer.render, own = Object.prototype.hasOwnProperty.call(composer, 'render'); composer.render = () => { try { P2_compile(scene, camera); if (LKG.on) { const Q = [], R = renderer, rt = R.getRenderTarget(); LKG_passQ(Q); R.setRenderTarget(composer.readBuffer); for (const o of Q) if (typeof o !== 'function') R.compile(o, camera, LKG.es || (LKG.es = new THREE.Scene())); R.setRenderTarget(rt); } } catch (e) { console.warn('trial picture', e.message); } };
    try { f(now); } finally { if (own) composer.render = cr; else delete composer.render; } return renderer.info.programs.some(p => !had.has(p.id)); };
  return function (now) { if (ok) return f(now); if (!t0) t0 = performance.now(); const late = performance.now() - t0 > 15000;
    if (!late && renderer.info.programs.some(p => !p.isReady())) return requestAnimationFrame(frame);
    if (!late && !quiet && tries++ < 4) { quiet = !trial(now); return; }   // ALWAYS return: f has asked for the next picture itself; going on here started a second loop, every picture came twice, the car hardly moved (28 Dec)
    ok = 1; SIDE.menu = Math.round(performance.now() - t0); const had = ids(), a = performance.now(); try { return f(now); } finally { SIDE.first = Math.round(performance.now() - a); SIDE.late = renderer.info.programs.filter(p => !had.has(p.id)).map(p => p.type.replace('Material', '') + ':' + p.name + '#' + p.id); } }; })(frame);
/* the city, the same rule: behind the loading curtain no picture is drawn while programs are being built */
if (!LATE.on && new URLSearchParams(location.search).get('side') !== '0') composer.render = (f => { let last = 0; SIDE.skip = 0; return function () { const e = document.querySelector('#ld2');
  if (LD.busy && e && !e.hidden && !e.classList.contains('out') && !renderer.getScissorTest()) { const n = performance.now(); if (n - last > 400) { try { P2_compile(scene, camera); } catch (x) { } last = performance.now(); } if (renderer.info.programs.some(p => !p.isReady())) { SIDE.skip++; return; } }
  return f.apply(this, arguments); }; })(composer.render);
/* the loader works 12 ms, then waits for the next picture of the screen, some hundred times. While the graphics driver builds programs these pictures come late (owner's laptop: 128 s to the city, no long stop in it).
   Behind the loading curtain it now goes on at once; one real picture every 80 ms keeps the bar moving */
if (new URLSearchParams(location.search).get('pace') !== '0') { const real = window.requestAnimationFrame.bind(window), ch = new MessageChannel(), Q = []; let last = 0; ch.port1.onmessage = () => { const c = Q.shift(); if (c) c(performance.now()); };
  window.requestAnimationFrame = c => { const e = document.querySelector('#ld2'), n = performance.now(); if (LATE.on && LD.busy && e && !e.hidden && !LATE.show && (c !== frame || LKG.arm)) { if (n - last < 100) { Q.push(c); ch.port2.postMessage(0); } else { last = n; setTimeout(() => c(performance.now()), 4); } return 0; }   // the browser paints the bar without being asked
    if (LD.on && c !== frame && e && !e.hidden && n - last < 80) { Q.push(c); ch.port2.postMessage(0); return 0; } if (LD.on && c !== frame) last = n; return real(c); }; }
/* START ORDER, the loader (see 05-start-order.js) */
if (LATE.on) {
  SIDE.skip = 0;
  // whole-scene requests while the city loads: not now. One of them does other work too (the game's own preparation), that one goes through, then the loader's wait for each program is left by the way it has for errors
  let pre = 0; P2_compile = (f => function (sc) { if (pre) { pre = 0; f.apply(this, arguments); throw LATE; } if (sc === scene && (LD.busy || state === 'roam' || SIDE.menu === undefined)) return; return f.apply(this, arguments); })(P2_compile);
  ldPrewarm = (f => async function () { pre = 1; try { return await f.apply(this, arguments); } finally { pre = 0; } })(ldPrewarm);
  LKG_step = () => { for (const o of LKG.q) if (typeof o !== 'function' && !o.userData.lkp) LATE.bg.push(o); LKG.q.length = LKG.i = 0; return true; };
  DREV_pass = () => 0;
  const curtain = () => LD.busy && !$('#ld2').hidden && !$('#ld2').classList.contains('out') && !renderer.getScissorTest();
  let last = 0; composer.render = (f => function () { if (LATE.show || !curtain()) return f.apply(this, arguments); const n = performance.now(); if (LATE.asked && (n - last < 250 || n - last < 1000 && LATE.busy())) { SIDE.skip++; return; }
    const k = renderer.info.programs.length; LATE.trial++; try { f.apply(this, arguments); } finally { LATE.trial--; } LATE.asked = 1; LATE.new = renderer.info.programs.length - k; LATE.tries = (LATE.tries | 0) + 1; last = performance.now(); })(composer.render);
  DREV_hold = async function () { if (!DREV.on || state !== 'roam' || !RO.on) return; const t0 = performance.now(), lo = LD.on, late = () => performance.now() - t0 > 60000, beat = () => new Promise(r => setTimeout(r, 30)); DREV.ran = 1; LD.on = false;
    try { while (LKG.arm && !late()) await beat(); DREV.gateMs = Math.round(performance.now() - t0);
      try { if (TWG.pcw && PC.on && PC_gate()) { PC.rel = 0; PC_step(1); } if (DEST.on) { if (DEST.N !== HUB.nodes) DEST_reset(); DEST_find(0); } } catch (e) { console.warn('late', e); }
      await Promise.race([XC_go(), new Promise(r => setTimeout(r, DREV.xcCap))]); DREV.xcMs = Math.round(performance.now() - t0);
      // trial pictures until one asks for nothing new, then real ones until two in a row miss nothing
      LATE.new = 1; while ((LATE.new || LATE.busy()) && !late()) await beat(); DREV.prewMs = Math.round(performance.now() - t0);
      LATE.show = 1; for (let ok = 0, n = LATE.pics; ok < 2 && !late();) { await beat(); if (LATE.pics !== n) { n = LATE.pics; ok = LATE.now ? 0 : ok + 1; } }
    } finally { LATE.show = 0; LATE.asked = 0; LD.on = lo; DREV.ms = Math.round(performance.now() - t0); DREV.p1 = renderer.info.programs.length; } };
  // the rest: things not seen yet, two programs at a time, once the player has the wheel
  frame = (f => function (now) { const r = f.apply(this, arguments); if (LATE.bg.length && state === 'roam' && !LD.busy && !(LATE.prep && LATE.prep()) && LATE.busy() < 2) { const t = performance.now(), n = renderer.info.programs.length; while (LATE.bg.length && performance.now() - t < 2 && renderer.info.programs.length === n) { const o = LATE.bg.shift(), rt = renderer.getRenderTarget(); renderer.setRenderTarget(composer.readBuffer); try { renderer.compile(o, camera, LKG.ts); } catch (e) { } renderer.setRenderTarget(rt); } } return r; })(frame);
}
/* test pages: where does the start time go on this device (fault box; the plain times are in test-report.js and count for the old look too) */
if (window.__T) { const s = t => (t / 1000).toFixed(1), stops = (a, b) => LKG.lt.filter(l => l[0] >= a && l[0] < b && l[1] > 400).sort((x, y) => y[1] - x[1]).slice(0, 5).sort((x, y) => x[0] - y[0]).map(l => s(l[0]) + 's:' + l[1]).join(' ') || 'none', N = window.__T.note, code = performance.now(); let m = 0;
  const iv = setInterval(() => { if (!booted) return; if (!m) m = performance.now(); if (performance.now() - m < 2500) return; clearInterval(iv); const n = performance.getEntriesByType('navigation')[0] || {}, r = performance.getEntriesByType('resource').filter(e => e.responseEnd < code), k = (window.__bmk || []).filter(b => b[0] < m + 50);
    N.start = `page ${s(n.responseEnd || 0)}, ${r.length} files ${s(Math.max(0, ...r.map(e => e.responseEnd)))}, code read ${s(code)}, ${k.map(b => b[1] + ' ' + s(b[0])).slice(-7).join(', ')}, ready ${s(m)}, programs ${SIDE.menu}, first picture ${SIDE.first} with ${(SIDE.late || []).length} late; stops ${stops(0, m + 2500)}`; }, 100);
  roamLoad = (f => async function () { const t = performance.now(); try { return await f.apply(this, arguments); } finally { const D = DREV, K = (window.__bmk || []).filter(b => b[0] >= t && !/^(hub|xc|frame)/.test(b[1])); N.go = `wait ${D.gateMs}, link ${D.prewMs}, settle ${D.settleMs}, ${renderer.info.programs.length} surfaces${D.hard ? ', limit hit' : ''}; side by side ${SIDE.n} in ${Math.round(SIDE.ms)}, ${SIDE.skip} pictures skipped; ${LATE.st ? `list ${LATE.st.used} of ${LATE.st.list}, ${LATE.st.other} others;` : 'no list;'} stops ${stops(t, 1e12)}`; } })(roamLoad); }
/* test pages: how fast while playing */
if (window.__T) { let n = 0, ms = 0, same = 0, last = -1, t0 = performance.now(); frame = (f => function (now) { const a = performance.now(); try { return f(now); } finally { n++; ms += performance.now() - a; if (now === last) same++; last = now; if (a - t0 > 2000) { window.__T.note.speed = `${(n / (a - t0) * 1000).toFixed(0)} pictures a second, script ${(ms / n).toFixed(1)} ms, ${renderer.info.render.calls} calls, ${SET.q}, drawn at ${Math.round(composer.renderTarget1.width)}x${Math.round(composer.renderTarget1.height)} on ${renderer.domElement.width}x${renderer.domElement.height}${FILM.save ? (matchMedia('(pointer:fine)').matches ? ', saving step ' : ', phone step ') + FILM.save.n + (FILM.save.cap ? ', the phone itself stops at 30' : '') : ''}${same ? ', TWICE ' + same : ''}`; n = ms = same = 0; t0 = a; } } })(frame); }
