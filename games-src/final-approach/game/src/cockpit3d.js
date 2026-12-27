/* ?look=3d: the landing seen from the cockpit (the normal look, loaded by look3d.js). Drawing only: it reads G and never writes a rule.
   One rule for the camera: the track says how far the runway is, the altitude row how high we are, the axis how far the horizon leans. Everything else is easing.
   render() calls FA3.sync() after every move, onEnd() calls FA3.end(). No WebGL, a lost context or the title screen: everything is released, the painted window is back. */
window.FA3 = (function () { 'use strict'; if (window.GXL3 && !GXL3.may()) return null;
  const L = window.FA_LAND, STEP = 700, NEAR0 = 500, LEAN = 9 * Math.PI / 180, W3 = {}, V = { pos: 1, alt: 0, roll: 0, z: 0, h: 0, spd: 0 };
  let r = null, dead = false, raf = 0, last = 0, drawn = 0, scene, cam, pip, pcam, land, key = '', E = null, sig = '', tw = [], flock = [], own, bits, tags = {}, mats, SZ = { w: 0, h: 0, pr: 0 }, ms = 0, nudge = 0, flash = 0;
  const still = () => !ANIM || pxRM(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = p => p * p * (3 - 2 * p), root = document.documentElement.classList;
  const farZ = pos => { const n = trackOf().sp.length - pos; return NEAR0 + n * STEP + Math.pow(Math.max(0, n - 2), 2) * 200; }, highY = ft => 34 + ft * .083;
  const to = (o, k, v, t, wait, f) => { tw = tw.filter(q => q.o !== o || q.k !== k); if (still()) { o[k] = v; if (f) f(); return; } tw.push({ o, k, a: null, b: v, t: -(wait || 0), d: t, f }); };
  const css = document.createElement('style'); css.textContent = `
.look3d #board,.look3d #bd,.look3d .gx-main,.look3d #pz{overflow:visible!important}.look3d .gx-bar{background:none!important;box-shadow:none!important;pointer-events:none}.look3d .gx-bar>*{pointer-events:auto}.look3d .gx-bar .gx-ibtn{background:rgba(12,24,34,.66)!important;border-color:rgba(255,255,255,.4)!important;color:#fff!important;text-shadow:none!important}.look3d:not(.ph) .gx-bar .gx-ibtn{border:1.5px solid #6f9aa8!important;border-image:none!important;border-radius:10px!important;background:#14303b!important}.look3d:not(.ph) .gx-bar .gx-ibtn span{color:#fff!important;font-weight:800;text-shadow:none!important}.look3d:not(.ph) .gx-bar h1{pointer-events:none;color:#fff;background:#14303b;border:1.5px solid #6f9aa8;border-radius:10px;padding:5px 12px!important}
.look3d #rs:has(.rsbox.win,.rsbox.lose){background:linear-gradient(rgba(8,16,24,0) 25%,rgba(8,16,24,.5))}.look3d .fa-fin.ffend{background:linear-gradient(rgba(8,16,24,0) 25%,rgba(8,16,24,.5));align-items:flex-end}.look3d.ph #rs:has(.rsbox.win,.rsbox.lose) .rsbox{max-height:60%}.look3d.ph .rsbox img.endart{max-height:64px}.look3d:has(#rs:not([hidden]) .rsbox.win) #fx .endb,.look3d:has(#rs:not([hidden]) .rsbox.lose) #fx .endb{display:none}.look3d:not(.ph) #rs:has(.rsbox.win,.rsbox.lose),.look3d:not(.ph) .fa-fin.ffend{justify-content:flex-end;align-items:center;padding-right:48px;background:none}
#w3,#w3s{position:absolute;left:0;pointer-events:none;z-index:0;display:block}#w3s text{font:800 15px Inter,"Alegreya Sans",sans-serif;fill:#fff;paint-order:stroke;stroke:#0c1822;stroke-width:4px;text-anchor:middle}
.look3d #pz .pv,.look3d #pz .appr .tl,.look3d #pz .altw .tl{display:none!important}.look3d #bd.ending #pz{opacity:0;pointer-events:none}
.look3d #pz .w.appr,.look3d #pz .w.altw{background:none!important;border:0!important;box-shadow:none!important}
.look3d #pz .appr .sp{border-left:1px solid rgba(255,255,255,.2);padding-bottom:2px}.look3d #pz .sp .pl{opacity:1!important;visibility:visible!important;background:none!important;border:0!important;color:#ffe2a0;width:17px;height:17px;margin:0 -1px!important}.look3d #pz .sp .pl svg{width:17px;height:17px;transform:rotate(-90deg)}.look3d #pz .sp .tf .tfd{opacity:1!important}
.look3d #pz .sp.you{border-radius:9px;background:rgba(242,185,44,.3)}.look3d #pz .appr,.look3d #pz .sp{overflow:visible!important}.look3d #pz .sp .bdg{top:-13px;z-index:2}.look3d.ph #pz .altnow:has(.rtleft) .fp{display:none}.look3d #pz .sp.you::before{content:'';width:0;height:0;border:8px solid transparent;border-left:15px solid #ffd23c;border-right:0;margin-bottom:3px;filter:drop-shadow(0 0 2px #000)}.look3d #pz .sp.you .pls:not(:empty){position:absolute;right:3px;top:1px}
.look3d #fx .tbn{top:12px!important}.look3d.ph #fx .tbn{top:0!important;padding:4px 14px;min-width:130px}.look3d.ph #fx .tbn b{font-size:17px}.look3d #bd.ending #fx .tbn,.look3d #fx .pop.alt{display:none}.look3d.ph #pz .altc{padding:0;gap:0;flex-direction:column;align-items:flex-end;justify-content:center}.look3d.ph #pz .altnow{gap:5px;font-size:14px}.look3d.ph #pz .altdots .dk{height:9px;width:11px}
.look3d:not(.ph) #pz .altw{display:flex;flex-direction:column;border-radius:12px;background:#14303b!important;outline:1.5px solid #6f9aa8}.look3d:not(.ph) #pz .altw .ar{position:relative;left:0!important;top:0!important;width:100%!important;flex:1 1 0;min-height:0;display:flex;flex-direction:row;align-items:center;justify-content:space-between;padding:0 9px;box-sizing:border-box;border:0!important;border-radius:9px}.look3d:not(.ph) #pz .altw .ar *{background:none;box-shadow:none}.look3d:not(.ph) #pz .altw .ar small{display:flex;align-items:center;gap:4px;margin:0}.look3d:not(.ph) #pz .altw .ar .fpd.p{background:#4a86e8}.look3d:not(.ph) #pz .altw .ar .fpd.c{background:#f29a3e}.look3d:not(.ph) #pz .altw .ar .rr{background:#9a5fe0}`;

  // ---------- the pieces that fly ----------
  function start() {
    try { r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); } catch (e) { dead = true; return false; }
    r.outputColorSpace = THREE.SRGBColorSpace; r.autoClear = false; r.info.autoReset = false; const cv = r.domElement; cv.id = 'w3'; cv.setAttribute('aria-hidden', 'true');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!r) return; if (window.GXL3) GXL3.lost(); dead = true; stop(); if (G && UI.started) render(); });
    W3.cv = cv; W3.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); W3.svg.id = 'w3s'; W3.svg.setAttribute('aria-hidden', 'true');
    document.head.appendChild(css); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(40, 2, 3, 70000); cam.rotation.order = 'ZYX'; pip = new THREE.Scene(); pcam = new THREE.PerspectiveCamera(30, 1.6, 1, 800);
    mats = { v: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, transparent: true }), ink: new THREE.MeshBasicMaterial({ color: '#1b2540', side: THREE.BackSide, fog: false, transparent: true }), smoke: null };
    raf = requestAnimationFrame(tick); return true;
  }
  function stop() {
    cancelAnimationFrame(raf); if (land) land.free(); land = null; key = ''; sig = ''; tw = []; flock = []; E = null; bits = own = null;
    if (scene) for (const s of [scene, pip]) s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    for (const k in tags) { tags[k].map.dispose(); tags[k].dispose(); } tags = {}; SZ = { w: 0, h: 0, pr: 0 };
    if (r) { const q = r; r = null; W3.cv.remove(); W3.svg.remove(); q.dispose(); try { q.forceContextLoss(); } catch (e) { } } css.remove(); root.remove('look3d'); if (UI.LY && !dead) { const bd = $('#bd'); if (bd) bd.classList.remove('ending'); }
  }
  const tag = (txt, hot) => { const k = txt + (hot ? '!' : ''); if (tags[k]) return tags[k]; W3.pen = W3.pen || document.createElement('canvas').getContext('2d'); W3.pen.font = '800 27px Inter,"Alegreya Sans",sans-serif'; const w = Math.max(40, Math.ceil(W3.pen.measureText(txt).width) + 26), t = L.canvasTex(w * 2, 80, c => { c.scale(2, 2); c.fillStyle = hot ? '#c4311f' : 'rgba(12,24,34,.82)'; c.beginPath(); c.roundRect(2, 2, w - 4, 36, 14); c.fill(); c.fillStyle = '#fff'; c.font = '800 27px Inter,"Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, 21); }); const m = tags[k] = new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, depthWrite: false, fog: false, transparent: true }); m.ar = w / 40; return m; };
  const mark = (txt, hot) => { const s = new THREE.Sprite(tag(txt, hot)); s.renderOrder = 9; s.txt = txt; return s; };

  function build() {   // a new airport
    const sc = FA.scen(G.sid), ap = D.airports[sc.ap], k = sc.ap + (G.mods.ice ? 'i' : '') + G.tk; if (k === key) return false; key = k;
    if (land) { scene.remove(land.g); land.free(); } flock.forEach(f => scene.remove(f.g)); flock = []; land = L.make(ap, G.mods.ice); scene.add(land.g); scene.fog = land.fog;
    if (W3.jet) W3.jet.dispose(); if (W3.jet2) W3.jet2.dispose(); W3.jet = L.jet('#f2b92c', land.th[3], land.th[4]); W3.jet2 = L.jet('#d9583f', land.th[3], land.th[4]);
    if (W3.pin) scene.remove(W3.pin); W3.pin = mark(ap.name + ' ▾'); W3.pin.ap = ap.name; scene.add(W3.pin); if (!W3.ring) { W3.ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.07, 48), new THREE.MeshBasicMaterial({ color: '#ff4a34', fog: false, depthTest: false, transparent: true })); W3.ring.renderOrder = 9; } scene.add(W3.ring);
    makeOwn(); return true;
  }
  function makeOwn() {   // our plane from outside: three wheels, four flap pieces, brakes on the wing
    if (own) { own.parent.remove(own); own.traverse(o => { if (o.geometry && o.geometry !== W3.jet) o.geometry.dispose(); }); }
    const th = land.th, piece = f => { const b = new L.Bulk(th[3], th[4]); f(b); return b.geo(); }, M = (geo, p, x, y, z) => { const m = new THREE.Mesh(geo, mats.v); m.position.set(x, y, z); m.renderOrder = 7; p.add(m); return m; };
    own = new THREE.Group(); const ink = new THREE.Mesh(W3.jet, mats.ink); ink.scale.set(1.012, 1.07, 1.012); ink.renderOrder = 6; own.add(ink); M(W3.jet, own, 0, 0, 0); bits = { gear: [], flap: [], air: [] };
    const leg = big => piece(b => { b.box(-.5, .5, -5.4, 0, -.5, .5, '#c3ccd4'); for (const s of [-1, 1]) for (const z of big ? [-1.7, 1.7] : [0]) { const y = -5.6, x = s * 1.3, w = .8, R = 1.75; for (let i = 0; i < 10; i++) { const P = (k, e) => [x + e * w, y + Math.sin(k / 10 * 6.2832) * R, z + Math.cos(k / 10 * 6.2832) * R]; b.quad(P(i, -1), P(i + 1, -1), P(i + 1, 1), P(i, 1), '#1d2430', [x, y, z]); for (const e of [-1, 1]) b.tri([x + e * w, y, z], P(i, e), P(i + 1, e), '#59657a', [x, y, z]); } } });
    [[0, -2.6, -21, 0], [-7, -2.2, 3, 1], [7, -2.2, 3, 1]].forEach(q => { const m = M(leg(q[3]), own, q[0], q[1], q[2]); m.k = 0; bits.gear.push(m); });
    [-1, 1, -1, 1].forEach((s, i) => { const a = i < 2 ? 4 : 13, e = i < 2 ? 12.5 : 22, zz = x => 5 + (x - 3) / 27 * 5, yy = x => -1.8 + (x - 3) / 27 * 3; const m = M(piece(b => { const h = [0, 0, 0], q = (x, z, y) => [s * (x - a), yy(x) - yy(a) + y, zz(x) - zz(a) + z], mid = q((a + e) / 2, 2, .3); b.quad(q(a, 0, .8), q(e, 0, .8), q(e, 4.6, .4), q(a, 4.6, .4), '#f2b92c', mid); b.quad(q(a, 0, 0), q(e, 0, 0), q(e, 4.6, .2), q(a, 4.6, .2), '#c98f1c', mid); b.quad(q(a, 4.6, .4), q(e, 4.6, .4), q(e, 4.6, .2), q(a, 4.6, .2), '#8a6415', mid); }), own, s * a, yy(a), zz(a)); m.k = 0; bits.flap.push(m); });
    for (const s of [-1, 1]) { const m = M(piece(b => b.quad([-4, 0, 0], [4, 0, 0], [4, 3.4, .8], [-4, 3.4, .8], '#ffffff')), own, s * 10, -.2, 2); m.visible = false; bits.air.push(m); }
    pip.add(own); if (W3.back) { pip.remove(W3.back); W3.back.geometry.dispose(); } const b = new THREE.PlaneGeometry(500, 260), c = [], C = new THREE.Color(); [th[0], th[0], th[2], th[2]].forEach(x => { C.set(L.mixc(x, th[1], .45)); c.push(C.r, C.g, C.b); }); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); W3.back = new THREE.Mesh(b, mats.v); W3.back.position.set(60, 24, -190); W3.back.lookAt(-52, -14, 74); W3.back.renderOrder = -1; pip.add(W3.back);
    if (!W3.smoke) { W3.smoke = []; const t = L.canvasTex(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(240,243,250,.55)'); g.addColorStop(1, 'rgba(240,243,250,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }); for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.renderOrder = 8; scene.add(s); W3.smoke.push(s); } const sh = new L.Bulk(th[3], th[4]); sh.blob(0, 0, 27, 6, '#1b2540', 14); sh.blob(0, 0, 5, 30, '#1b2540', 14); W3.shade = new THREE.Mesh(sh.geo(), new THREE.MeshBasicMaterial({ color: '#1b2540', transparent: true, opacity: .4, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide })); W3.shade.renderOrder = 2; W3.shade.visible = false; scene.add(W3.shade); }
  }

  // ---------- the other planes: a queue in the sky. Even spaces left, odd ones right, the nearest biggest; one on my own space hangs right before us ----------
  const TX = [0, .34, .265, .19, .125, .075, .035, .02], TY = [.3, .5, .84, .4, .8, .36, .84, .4], TS = [.2, .135, .105, .088, .075, .066, .058, .05];
  const PX = [0, .36, .1, .35, .09, .34, .06, .02], PY = [.3, .5, .42, .68, .74, .45, .7, .4];   // the same on a phone
  const mid = (T, s) => { s = clamp(s, 0, 7); const i = Math.min(6, s | 0); return T[i] + (T[i + 1] - T[i]) * (s - i); };
  function plane(i, k) { const g = new THREE.Group(), ge = (i + k) % 2 ? W3.jet : W3.jet2, m = new THREE.Mesh(ge, mats.v), o = new THREE.Mesh(ge, mats.ink); o.scale.set(1.03, 1.2, 1.02); m.renderOrder = 7; o.renderOrder = 6; g.add(o, m); scene.add(g); return { g, i, k, off: 0, inn: 1, n: 1 }; }
  function queue(first) {
    const P = G.planes, count = P.map((n, i) => { const f = flock.filter(q => q.i === i && !q.gone); for (let k = f.length; k < n; k++) { const q = plane(i, k); flock.push(q); if (!first) { q.inn = 0; to(q, 'inn', 1, 1.3); } } f.slice(n).forEach(q => { q.gone = 1; to(q, 'off', 1, 2.1, .25, () => { scene.remove(q.g); flock = flock.filter(x => x !== q); }); }); return n; });
    flock.filter(q => !q.gone).forEach(q => { q.slot = flock.filter(x => x.i === q.i && !x.gone).indexOf(q); q.n = count[q.i]; });
    W3.tags = W3.tags || {}; for (const i in W3.tags) if (!P[i] || first) { scene.remove(W3.tags[i]); delete W3.tags[i]; }
    P.forEach((n, i) => { if (n && !W3.tags[i] && (i < P.length - 1 || i + 1 - G.pl.pos < 1)) { W3.tags[i] = mark(i === P.length - 1 ? 'In the way' : String(i + 1)); scene.add(W3.tags[i]); } });   // those at the last space need no number: they fly over the airport's sign
  }
  function fly(f, w) {   // f = pixels per unit at distance 1, w = width of the glass in pixels
    const S = Math.min(w, SZ.glass * 3.4), ph = root.contains('ph'), sky = SZ.hy - (ph ? 52 : 24), wayX = (i, s) => i === G.planes.length - 1 && s > .5 ? mid(ph ? PX : TX, Math.min(s, 1.5)) * clamp(1.6 - s, 0, 1) : mid(ph ? PX : TX, s), wayY = (i, s) => i === G.planes.length - 1 && s > .5 ? mid(ph ? PY : TY, s) * clamp(1.6 - s, 0, 1) + (ph ? .62 : .36) * clamp(s - .6, 0, 1) : mid(ph ? PY : TY, s), put = (o, x, y, d) => o.position.set(cam.position.x + x * d / f, cam.position.y + y * d / f, cam.position.z - d);
    for (const q of flock) { const s = q.i + 1 - V.pos, d = 330 + Math.max(0, s) * 420, side = q.i % 2 ? 1 : -1, px = mid(TS, s) * S * (q.n > 2 && s < 2 ? .84 : 1), x = side * wayX(q.i, s) * S + ((q.slot || 0) - (q.n - 1) / 2) * px * .8, y = wayY(q.i, s) * sky + ((q.slot || 0) % 2 ? px * .2 : 0), away = q.gone ? soft(clamp(q.off, 0, 1)) : 0, come = 1 - soft(q.inn), out = away * away * 1.15 + come, sd = side * (s < 1 ? 1 : 1);
      put(q.g, x + sd * out * S * .62, y + away * S * .13 + come * S * .06, d); q.g.scale.setScalar(px * d / f / 60 * (1 + away * .25) * (E && E.hit && s < .5 ? E.hit : 1)); q.g.rotation.set(.1 + away * .15, -sd * away * .7 + sd * come * .7, -sd * Math.sin(Math.min(1, away * 1.6) * Math.PI * .75) * .75 + sd * come * .5); }
    let mine = false, near = false; for (const i in W3.tags) { const s = +i + 1 - V.pos, t = W3.tags[i], d = 330 + Math.max(0, s) * 420, hot = s < .5, side = i % 2 ? 1 : -1; if (hot) mine = true; put(t, side * wayX(+i, s) * S, wayY(+i, s) * sky - mid(TS, s) * S * .16 - (ph ? 9 : 13), d); const m = tag(t.txt, hot); t.material = m; const px = (root.contains('ph') ? 17 : 23) / f; t.scale.set(px * m.ar, px, 1); t.visible = !E && s < (ph ? 2.6 : 5.2); if (hot) near = true; else if (near && s > 2.5) t.visible = false; }
    W3.ring.visible = mine && (!E || !!E.hit); if (mine) { put(W3.ring, 0, TY[0] * sky, 320); const n = (flock.find(q => q.i + 1 - V.pos < .5) || { n: 1 }).n, q = TS[0] * S * (.42 + .24 * n) * 320 / f * (E && E.hit || 1); W3.ring.scale.set(q, q * .6, 1); W3.ring.material.opacity = still() ? .9 : .65 + .3 * Math.sin(last / 380); }
    W3.pin.visible = !E && !mine && V.pos < trackOf().sp.length - 1.4; { const px = (root.contains('ph') ? 17 : 23) / f; W3.pin.scale.set(px * W3.pin.material.ar, px, 1); W3.pin.position.set(0, clamp(V.h * .42, 40, 240), -900); }
  }

  // ---------- the window: its frame, the tilt scale at both sides (the horizon is the pointer), the outside view's frame ----------
  function frame() {
    const { w, h, glass: g } = SZ, ph = root.contains('ph'), full = SZ.full, s = W3.svg; s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.style.cssText = 'top:' + -SZ.head + 'px;width:' + w + 'px;height:' + h + 'px'; let o = '';
    if (!full) {
      const a = ph ? 9 : 22, b = ph ? 24 : 64, y = g, e = ph ? 10 : 24, fr = '#1d3d49', li = '#4f7f8d';
      o += `<path fill="${fr}" fill-rule="evenodd" d="M0 0H${w}V${h}H0Z M${b} 0 L${a} ${y - 8} Q${a} ${y + 4} ${a + 12} ${y + 2} Q${w / 2} ${y - e} ${w - a - 12} ${y + 2} Q${w - a} ${y + 4} ${w - a} ${y - 8} L${w - b} 0Z"/><path fill="none" stroke="${li}" stroke-width="2.500" d="M${b} 0 L${a} ${y - 8} Q${a} ${y + 4} ${a + 12} ${y + 2} Q${w / 2} ${y - e} ${w - a - 12} ${y + 2} Q${w - a} ${y + 4} ${w - a} ${y - 8} L${w - b} 0"/><path stroke="#0c1c25" stroke-width="3" d="M0 ${h - 1.5}H${w}"/>`;
      const E2 = q => q > 0 ? (SZ.pip.y - 2) / (y + 3) : 1; if (!ph) for (const q of [-1, 1]) o += `<path stroke="${fr}" stroke-width="15" d="M${w / 2 + q * w * .335} 0L${w / 2 + q * w * (.335 + .037 * E2(q))} ${(y + 3) * E2(q)}"/><path stroke="${li}" stroke-width="2" d="M${w / 2 + q * (w * .335 - 8)} 0L${w / 2 + q * (w * (.335 + .037 * E2(q)) - 8)} ${(y - 6) * E2(q)}"/>`;
      // tilt scale: 1 and 2 are flown, from 3 on the plane spins. A corridor allows only its green marks
      const R = SZ.R = Math.min(w * (ph ? .2 : .3), g * (ph ? .72 : .78)), cy = SZ.hy, st = trackOf().sp[Math.min(trackOf().sp.length, G.pl.pos) - 1], tabs = G.mods.tabs && st && st[2], lim = FA.spinAt ? FA.spinAt(G) : 3;
      for (const q of [-1, 1]) for (let k = -lim; k <= lim; k++) { const red = Math.abs(k) >= lim, yy = cy - q * Math.tan(LEAN * k) * R, x = w / 2 + q * R, ok = tabs && tabs.includes(k), no = tabs && !ok && !red; if (yy < (ph ? 40 : 14) || yy > g - 8) continue; if (red) o += `<rect x="${x - 9}" y="${yy - (yy < cy ? 9 : 0)}" width="18" height="9" rx="2" fill="#e8402c" stroke="#fff" stroke-width="1.5"/>`; else o += `<path stroke="#0c1822" stroke-width="7" d="M${x - 9} ${yy}h18"/><path stroke="${ok ? '#5dff8f' : no ? '#ff8f6b' : '#fff'}" stroke-width="${k ? 3 : 4}" d="M${x - 8} ${yy}h16"/>${ok ? `<circle cx="${x - q * 17}" cy="${yy}" r="5" fill="#35c566" stroke="#0c1822" stroke-width="2"/>` : ''}`; }
      o += `<g class="hz"><path stroke="#0c1822" stroke-width="7" d="M${-R - 13} 0h26M${R - 13} 0h26"/><path stroke="#ffd23c" stroke-width="4" d="M${-R - 12} 0h24M${R - 12} 0h24"/></g>`;
      const P = SZ.pip; o += `<rect x="${P.x - 1}" y="${P.y - 1}" width="${P.w + 2}" height="${P.h + 2}" rx="9" fill="none" stroke="#0c1822" stroke-width="6"/><rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="8" fill="none" class="pf" stroke="#dbe7ec" stroke-width="2.500"/><text class="pt" x="${P.x + P.w / 2}" y="${P.y - 7}"></text>`;
    } else o += '<rect class="veil" width="' + w + '" height="' + h + '" fill="#101a2c" opacity="0"/>';
    s.innerHTML = o; W3.hz = s.querySelector('.hz'); W3.pf = s.querySelector('.pf'); W3.pt = s.querySelector('.pt'); W3.veil = s.querySelector('.veil');
  }
  function size() {
    $('#bd').style.setProperty('--w3y', Math.round(UI.LY.win) + 'px'); const bd = $('#bd'), W = bd.clientWidth, H = bd.clientHeight, head = headH(), full = !!E, ph = root.contains('ph'), h = Math.round(full ? H + head : UI.LY.win + head), d = window.devicePixelRatio || 1, pr = Math.max(1.5, Math.min(d, gfxLevel() === 'high' ? 2 : 1.5));
    if (!W3.cv.parentNode) { bd.insertBefore(W3.cv, $('#pz')); bd.insertBefore(W3.svg, $('#pz')); }
    if (SZ.w !== W || SZ.h !== h || SZ.pr !== pr || SZ.full !== full) { r.setPixelRatio(pr); r.setSize(W, h, false); W3.cv.style.cssText = 'top:' + -head + 'px;width:' + W + 'px;height:' + h + 'px'; const strip = ph ? 44 : 52, g = full ? h : h - strip, pw = Math.round(ph ? 84 : clamp(W * .15, 150, 260)), py = Math.round(pw * .62); SZ = { w: W, h, pr, head, full, glass: g, hy: full ? h * .5 : (ph ? 44 : 20) + (g - (ph ? 44 : 20)) * (ph ? .46 : .42), pip: { x: W - pw - (ph ? 14 : 40), y: g - py - (G.mods.tabs ? 20 : ph ? 8 : 12), w: pw, h: py }, R: 100 }; }
    frame();
  }
  const headH = () => { const b = document.querySelector('.gx-bar'); return b ? Math.round(b.getBoundingClientRect().height) : 0; };

  // ---------- after every move ----------
  function sync() {
    if (!r || !root.contains('look3d')) return; const bd = $('#bd'); if (E && (!G.result || !bd.classList.contains('ending'))) endOff(); if (!G.result) bd.classList.remove('ending');
    const fresh = build(), game = G.sid + ':' + G.seed + ':' + UI.seq, first = fresh || W3.game !== game; W3.game = game; size();
    const pos = dispPos(), ft = altRows()[G.round + G.row0][0], sw = G.pl.sw, e0 = G.slots.en0, e1 = G.slots.en1, spd = (e0 ? e0.v : 0) + (e1 ? e1.v : 0) + (e0 && e1 ? FA.windMod(G) : 0), one = ['ax0', 'ax1'].filter(k => G.slots[k]);
    if (first) { tw = []; flock.forEach(q => scene.remove(q.g)); flock = []; Object.assign(V, { pos, alt: ft, roll: -G.pl.axis, spd }); nudge = 0; }
    if (!E) { if (W3.pos !== pos || first) to(V, 'pos', pos, 1.5 + Math.abs(pos - V.pos) * .5); if (W3.ft !== ft || first) to(V, 'alt', ft, 2.2, .3); if (W3.ax !== G.pl.axis || first) to(V, 'roll', -G.pl.axis, 1.1); }
    // the first axis die leans the plane a little to its side and back: the partner's die decides
    const lean = one.length === 1 ? one[0] : ''; if (lean && W3.lean !== lean && !first) nudge = lean === 'ax0' ? 1 : -1; W3.lean = lean;
    if (W3.spd !== spd) to(V, 'spd', spd, .8); const sg = sw.lg.concat(sw.fl).join(''), said = G.pl.sw.lg.reduce((a, b) => a + b, 0), sf = sw.fl.reduce((a, b) => a + b, 0);
    sw.lg.forEach((on, i) => { const b = bits.gear[i]; if (first) b.k = on; else if (b.on !== on) to(b, 'k', on, 1.1); b.on = on; }); sw.fl.forEach((on, i) => { const b = bits.flap[i]; if (first) b.k = on; else if (b.on !== on) to(b, 'k', on, 1.1); b.on = on; });
    if (!first && W3.sg !== sg && W3.pt) { flash = 1; W3.said = said !== W3.lgN ? 'Wheels ' + said + '/3' : 'Flaps ' + sf + '/4'; to(W3, 'tick', (W3.tick || 0) + 1, 2.6, 0, () => { flash = 0; look(); }); } W3.lgN = said; W3.sg = sg; look();
    land.icy.forEach((m, i) => { m.visible = G.pl.ice > i; });
    { const n = trackOf().sp.length - pos; W3.pin.material = tag(W3.pin.ap + ': ' + n + ' to go ▾'); }   // the same words as on the landing list
    Object.assign(W3, { pos, ft, ax: G.pl.axis, spd }); queue(first); if (still()) draw(0);
  }
  function look() { if (W3.pt) { W3.pt.textContent = flash ? W3.said : ''; W3.pf.setAttribute('stroke', flash ? '#ffd23c' : '#dbe7ec'); W3.pf.setAttribute('stroke-width', flash ? 4 : 2.5); } }

  // ---------- the endings: a real landing, or a quiet picture of what went wrong ----------
  function end(win, cb) {
    if (!r || !root.contains('look3d') || !land) return false; const why = G.result.why, miss = why === 'checks' || why === 'overshoot';
    E = { win, why, t: 0, cb, out: win || why === 'speed' || miss, x: 0 }; $('#bd').classList.add('ending'); size(); pip.remove(own); scene.add(own); own.visible = false; if (still()) { E.t = 99; draw(0); }
    E.at = win ? 6.6 : E.out ? 6 : 2.6; const e = E; setTimeout(() => say(e), still() ? 300 : 15000); return true;   // the words come with the picture; the clock is only for a sleeping tab
  }
  function say(e) { if (E === e && !e.said) { e.said = 1; e.cb(); } }
  function endOff() { E = null; scene.remove(own); pip.add(own); own.position.set(0, 0, 0); own.rotation.set(0, 0, 0); own.visible = true; bits.air.forEach(b => { b.visible = false; }); W3.smoke.forEach(s => { s.visible = false; }); W3.shade.visible = false; W3.game = ''; }
  function play(dt) {   // returns true when the camera stands outside
    E.t += dt; const t = E.t, inn = 2.6; let veil = 0;
    if (!E.out || t < inn && !still()) {
      const p = soft(clamp(t / 3, 0, 1)), z0 = farZ(V.pos), h0 = highY(V.alt); V.z = z0; V.h = h0;
      if (E.out) { const q = clamp(t / inn, 0, 1); V.z = z0 + (120 - z0) * q; V.h = h0 + ((E.why === 'checks' || E.why === 'overshoot' ? 40 : 15) - h0) * soft(q); }
      else if (E.why === 'collision') E.hit = 1 + p * 1.5; else if (E.why === 'spin') V.roll = -G.pl.axis * (1 + p * .5); else if (E.why === 'corridor') E.x = Math.sign(G.pl.axis || 1) * p * 260; else { V.z = z0 - p * 160; V.h = h0 - p * Math.min(h0 * .45, 160); }
      veil = E.out ? soft(clamp((t - inn + .3) / .3, 0, 1)) : p * .34; if (W3.veil) W3.veil.setAttribute('opacity', veil); return false;
    }
    // outside, beside the runway: a standing camera, only its eye follows
    const q = still() ? 9 : t - inn, over = E.why === 'speed', go = E.why === 'checks' || E.why === 'overshoot', touch = .8, T = 4.4, run = clamp((q - touch) / T, 0, 1), end = over ? -RL2 - 150 : -760, z1 = over ? -RL2 + 620 : -180;
    if (W3.veil) W3.veil.setAttribute('opacity', still() ? 0 : soft(clamp(1 - q / .5, 0, 1)));
    let z = q < touch ? z1 + (touch - q) * 250 : z1 + (end - z1) * (1 - Math.pow(1 - run, 2)), y = q < touch ? 9.4 + Math.pow((touch - q) / touch, 1.6) * 17 : 9.4, nose = q < touch ? .075 : .075 * clamp(1 - (q - touch - .3) / .9, 0, 1);
    if (go) { z = -40 - q * 170; y = 52 + Math.pow(Math.max(0, q - 1.4), 2) * 6; nose = .06 + clamp(q - 1.4, 0, 2) * .07; }
    own.visible = true; own.position.set(0, y, z); own.rotation.set(nose, 0, go ? -G.pl.axis * LEAN : 0); bits.air.forEach(b => { b.visible = !go && q > touch + .25; }); W3.shade.visible = true; W3.shade.position.set(y * .7, 0, z + y * .4); W3.shade.material.opacity = clamp(.44 - y * .004, .12, .44);
    W3.smoke.forEach((s, i) => { const a = (q - touch - (i >> 1) * .045) / 1.7, on = !go && a > 0 && a < 1; s.visible = on; if (on) { const k = 7 + a * 26; s.position.set((i % 2 ? 7 : -7) * (1 + a * .7), 3 + a * 13, z1 - 60 * Math.min(1, (i >> 1) * .1) - (i >> 1) * 7 + 6); s.scale.set(k, k * .8, 1); s.material.opacity = (1 - a) * .85; } });
    const wide = SZ.w > SZ.h, cz = over ? -RL2 - 60 : go ? -520 : -560; cam.position.set(wide ? -104 : -150, wide ? 21 : 34, cz + (wide ? 70 : 0)); const ez = go ? Math.max(z, -940) : z; cam.up.set(0, 1, 0); cam.lookAt(0, wide ? 11 : -15, ez - 5); if (go) cam.lookAt(0, y * .7, ez); return true;
  }
  const RL2 = L.RL;

  // ---------- one picture ----------
  function draw(dt) {
    if (!r || !land || !UI.LY) return; const { w, h, glass, pr } = SZ, ph = root.contains('ph'), t0 = performance.now(); let out = false;
    V.z = farZ(V.pos); V.h = highY(V.alt); if (E) out = play(dt);
    const far = out ? cam.position.distanceTo(own.position) : 0, f = Math.max(w / 2 / Math.tan((ph ? 32 : 43) * Math.PI / 180), h * .62), f2 = out ? clamp(Math.min(w * .62, h * .85) * far / 62, h * .9, h * 3.4) : f; cam.fov = 2 * Math.atan(h / 2 / f2) * 180 / Math.PI; cam.aspect = w / h; cam.updateProjectionMatrix(); let hy = SZ.hy;
    if (!out) {
      const dn = V.h / Math.max(120, V.z) * f, room = glass - (ph ? 26 : 34) - hy; if (dn > room && !E) hy = Math.max(ph ? 52 : 30, hy - (dn - room)); const roll = V.roll * LEAN + W3.nd * .035;
      cam.position.set(E ? E.x : 0, V.h, V.z); cam.rotation.set(-Math.atan((h / 2 - hy) / f), 0, roll);
      if (W3.hz && !SZ.full) { const m = h / 2 - (h / 2 - hy) * Math.cos(roll), mx = w / 2 - (h / 2 - hy) * Math.sin(roll); W3.hz.setAttribute('transform', 'translate(' + mx.toFixed(1) + ' ' + (m + (SZ.hy - hy)).toFixed(1) + ') rotate(' + (roll * 180 / Math.PI).toFixed(2) + ')'); }
    }
    cam.updateMatrixWorld(); land.sky.position.set(cam.position.x, cam.position.y, cam.position.z); land.sky.rotation.y = out ? Math.atan2(cam.position.x - own.position.x, cam.position.z - own.position.z) : 0; land.clouds.visible = !out; land.lm.a.value = land.th[6] * (out ? .4 : 1); land.air.visible = !out && !still(); land.air.position.copy(cam.position); land.air.rotation.set(0, 0, 0); land.am.len.value = 8 + Math.max(0, V.spd) * 6; land.lm.f.value = f2; land.lm.pr.value = pr;
    land.g.visible = true; if (out) { flock.forEach(q => { q.g.visible = false; }); for (const i in W3.tags) W3.tags[i].visible = false; W3.pin.visible = W3.ring.visible = false; } else { flock.forEach(q => { q.g.visible = true; }); fly(f, w); }
    r.info.reset(); r.setScissorTest(false); r.setViewport(0, 0, w, h); r.clear(); r.render(scene, cam);
    if (!E) { for (const b of bits.gear) { b.visible = b.k > .02; b.scale.y = b.scale.z = .15 + b.k * .85; } for (const b of bits.flap) b.rotation.x = .02 + b.k * .72, b.position.z = b.position.z; own.rotation.set(.04, 0, V.roll * LEAN); const P = SZ.pip; pcam.position.set(-52, -14, 74); pcam.fov = 27; pcam.aspect = P.w / P.h; pcam.lookAt(0, -1.5, 2); pcam.updateProjectionMatrix(); r.setViewport(P.x, h - P.y - P.h, P.w, P.h); r.setScissor(P.x, h - P.y - P.h, P.w, P.h); r.setScissorTest(true); r.clearDepth(); r.render(pip, pcam); r.setScissorTest(false); }
    drawn = r.info.render.calls; W3.tris = r.info.render.triangles; ms += (performance.now() - t0 - ms) * .1; if (window.GXL3) GXL3.frame();
  }
  W3.nd = 0;
  function tick(ts) {
    raf = requestAnimationFrame(tick); if (!r) return; const st = $('#start'); if (!UI.started || !G || st && !st.hidden) { if (land) stop(); return; } if (document.hidden) { last = ts; return; }
    if (land && !E && UI.LY && dispPos() !== W3.pos) sync();   // the game holds the plane back until the speed is read, then moves it without a render
    const busy = tw.length || E || nudge || W3.nd; if (ts - last < (busy ? 15 : 31)) return; const dt = Math.min(.05, (ts - last) / 1000); last = ts; if (still() && !tw.length) return;
    for (const q of tw.slice()) { q.t += dt; if (q.t < 0) continue; if (q.a == null) q.a = q.o[q.k]; const p = Math.min(1, q.t / q.d); q.o[q.k] = q.k === 'off' ? p : q.a + (q.b - q.a) * soft(p); if (p >= 1) { tw = tw.filter(x => x !== q); if (q.f) q.f(); } }
    if (ts - (W3.wake || 0) > 400) { W3.wake = ts; if (typeof PX !== 'undefined' && PX.on) PX.dirty = true; }   // the painted panel is a second canvas that only draws on a change: beside a moving window some machines drop its picture, so it is drawn again now and then
    if (nudge) { W3.np = (W3.np || 0) + dt / 1.1; W3.nd = Math.sin(Math.min(1, W3.np) * Math.PI) * nudge; if (W3.np >= 1) { nudge = W3.np = W3.nd = 0; } }
    if (land) { land.am.run.value += dt * (70 + Math.max(0, V.spd) * 62 + (tw.some(q => q.k === 'pos') ? 260 : 0)) * (E && !E.out ? .25 : 1); draw(dt); if (E && E.t > E.at) say(E); }
  }
  if (window.GXL3) GXL3.run(function () { stop(); dead = true; if (G && UI.started) render(); }, function () { return !!(tw.length || E || nudge); });
  return { head() { if (dead || root.contains('ph-l') || !G) { root.remove('look3d'); if (r) stop(); return 0; } if (!r && !start()) return 0; root.add('look3d'); return headH(); },
    sync, end, stop, get on() { return !!r; }, stats: () => ({ calls: drawn, tris: W3.tris, ms: +ms.toFixed(1), pr: SZ.pr, geo: r ? r.info.memory.geometries : 0, tex: r ? r.info.memory.textures : 0 }), view: V, get busy() { return tw.length > 0 || !!nudge; }, step(dt) { const n = last; last = 0; cancelAnimationFrame(raf); tick(dt * 1000); last = n; } };
})();
