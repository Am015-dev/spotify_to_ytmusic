/* Pancake Derby: the table of the game (TB). The set, the food and the racers come from look/; here is what moves in play.
   One canvas, one context, one loop. TB.sync(G) lays out any moment; the other calls play one event and give back a promise. */
(function () {
  'use strict';
  var PD = window.PD, T = PD.T, S = PD.set, W = window.PDW, lerp = PD.lerp, ease = PD.ease, clamp = PD.clamp, V = function (x, y, z) { return new T.Vector3(x, y, z); }, M = new T.Matrix4(), Q0 = new T.Quaternion();
  var K = 1.15, HS = PD.H * K, LEG = .3, UPR = LEG + PD.R * K * .86, Z0 = -.16, QS = new URLSearchParams(location.search);
  W.RACER.forEach(function (o) { Object.assign(PD.WHO[o.fig], o.skin || {}); });
  var FIG = W.RACER.map(function (o) { return o.fig; });
  var r, cv, fl, cam, stat, dyn, cast, sun, quad, rt, box, tall, WW, HH, prop = {}, raf = 0, last = 0, lastDraw = 0, now = 0, busyTo = 0, idleTo = 0, jobs = [], slow = [], still = false, frames = 0;
  var pin = QS.get('q'), step = pin == null ? 0 : +pin, RATIO = [2, 1.5, 1.1, .8], glow = [], A = [], st = {}, go = null, fx = {}, mood = {}, eye = null, naps = {}, out = [], piles = { first: [], last: [] }, die = null, cup = { y: 0, x: 0, r: 0 };
  var TB = window.TB = { speed: 1, on: function () { }, flat: false, ready: false, err: '' };

  /* ---- where a racer lies ---- */
  function aim(i, n) { return { y: n === 1 ? UPR : LEG + HS / 2 + i * HS, flat: n === 1 ? 0 : 1, load: n === 1 || i === n - 1 ? 0 : 1, ride: i ? 1 : 0 }; }
  function cur(a) { var k = still ? 1 : ease((now - a.T) / .3), o = {}; for (var q in a.tar) o[q] = lerp(a.old[q], a.tar[q], k); return o; }
  function restack(L, dy, up) { L.forEach(function (id, i) { var a = A[id], o = cur(a); o.y += dy || 0; a.old = o; a.tar = aim(i + (up || 0), L.length + (up || 0)); a.T = now; a.i = i + (up || 0); a.n = L.length + (up || 0); }); }
  function put(track) { st = {}; go = null; fx = {}; track.forEach(function (s, slot) { if (!s) return; st[slot] = s.split('').map(Number); st[slot].forEach(function (id, i) { var t = aim(i, s.length); A[id] = { slot: slot, tar: t, old: t, T: -9, i: i, n: s.length }; }); }); }
  function spot(s) { var p = S.pos(s); return V(p.x, S.TOP, p.z + Z0); }

  /* ---- the clock ---- */
  function wake(sec) { busyTo = Math.max(busyTo, now + (sec || .4)); idleTo = performance.now() + 20000; if (!raf && TB.ready) { last = 0; raf = requestAnimationFrame(tick); } }
  TB.wake = wake;
  function job(dur, f) { return new Promise(function (ok) { jobs.push({ t: now, d: still ? .001 : dur, f: f || function () { }, ok: ok }); wake(dur + .1); }); }
  TB.wait = function (sec) { return new Promise(function (ok) { jobs.push({ t: now, d: sec, f: function () { }, ok: ok, w: 1 }); wake(0); }); };
  TB.drop = function () { jobs = []; };
  function tick(t) {
    raf = 0; if (document.hidden) return; var dt = last ? Math.min(.1, (t - last) / 1000) : .016; last = t; now += dt * TB.speed;
    var moving = go || jobs.some(function (j) { return !j.w; }) || now < busyTo;
    jobs.slice().forEach(function (j) { var u = clamp((now - j.t) / j.d); j.f(u); if (u >= 1) { jobs.splice(jobs.indexOf(j), 1); j.ok(); } });
    var gap = t - lastDraw; if (gap > (moving ? 15 : still ? 1e9 : 120)) { draw(); if (moving) pace(t - lastDraw, gap); lastDraw = t; }
    if (moving || jobs.length || !still && performance.now() < idleTo) raf = requestAnimationFrame(tick);
  }
  /* pictures that stay slow: a smaller picture, step by step; when the smallest is still too slow, the drawn table */
  function pace(_, gap) { if (pin != null || gap > 1500 || TB.flat) return; slow.push(gap); if (slow.length < 10) return; var s = slow.slice().sort(function (a, b) { return a - b; })[5]; slow = []; if (s < 48) return; if (step < 3) { step++; ratio(); } else if (s > 260 && !TB.only3d) { TB.flat = true; show(); TB.on('flat'); } }
  function ratio() { var p = Math.min(devicePixelRatio || 1, RATIO[step], Math.sqrt(3e6 / (WW * HH))); r.setPixelRatio(p); r.setSize(WW, HH, false); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && TB.ready && (jobs.length || go)) wake(0); else if (!document.hidden) wake(.3); });

  /* ---- things that move beside the racers ---- */
  function tex(w, h, f) { return PD.canvas(w, h, f); }
  function props() {
    prop = { die: [], nap: {}, card: [] };
    var g = PD.lathe([[.01, 0], [.3, 0], [.34, .05], [.14, .16], [.12, .3], [.3, .42], [.46, .66], [.48, .95], [.43, .95], [.38, .68], [.01, .55]], 40); PD.paint(g, function (c, x, y) { c.set(y > .58 && y < .68 || y > .76 && y < .84 || y < .06 ? '#c4200f' : '#fffaf0'); });
    prop.cup = new T.Mesh(g, PD.gloss()); prop.cup.castShadow = true; dyn.add(prop.cup);
    for (var d = 0; d < 6; d++) {
      var skin = d < 5 ? [W.RACER[d], W.RACER[d]] : [W.RACER[5], W.RACER[6]], t = tex(768, 128, function (c) { for (var i = 0; i < 6; i++) { var o = skin[i / 3 | 0]; c.fillStyle = o.sugar; c.fillRect(i * 128, 0, 128, 128); for (var k = 0; k < 160; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.2)' : 'rgba(40,10,0,.07)'; c.fillRect(i * 128 + PD.rnd() * 124, PD.rnd() * 124, 3, 3); } c.font = '104px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.num; c.fillText(i % 3 + 1, i * 128 + 64, 69); } });
      t.repeat.x = 1 / 6; t.wrapS = T.RepeatWrapping; var m = new T.Mesh(PD.rbox(.74, .74, .74, .12, 6), new T.MeshPhysicalMaterial({ map: t, roughness: .45, clearcoat: .4 })); m.castShadow = true; m.visible = false; dyn.add(m); prop.die.push(m);
    }
    var am = new T.MeshPhysicalMaterial({ color: '#7a3205', transparent: true, opacity: .92, roughness: .08, clearcoat: 1, emissive: '#5a1f00', emissiveIntensity: .25 });
    prop.am = am; prop.strand = new T.InstancedMesh(new T.CylinderGeometry(.045, .075, 1, 7), am, 5); prop.strand.frustumCulled = false; prop.strand.visible = false; dyn.add(prop.strand);
    var gt = tex(256, 256, function (c) { c.clearRect(0, 0, 256, 256); c.beginPath(); c.roundRect(30, 30, 196, 196, 44); c.fillStyle = 'rgba(255,214,60,.16)'; c.fill(); c.lineWidth = 20; c.strokeStyle = '#ffd43b'; c.shadowColor = '#fff3b0'; c.shadowBlur = 24; c.stroke(); c.lineWidth = 5; c.shadowBlur = 0; c.strokeStyle = '#7a3a00'; c.beginPath(); c.roundRect(17, 17, 222, 222, 54); c.stroke(); });
    prop.glow = new T.InstancedMesh(new T.PlaneGeometry(1.72, 1.72).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, toneMapped: false }), 16); prop.glow.frustumCulled = false; prop.glow.count = 0; dyn.add(prop.glow);
    var cg = PD.rbox(.74, .035, 1.0, .015, 2); for (var i = 0; i < 24; i++) { var q = new T.Mesh(cg, new T.MeshStandardMaterial({ roughness: .7 })); q.castShadow = true; q.visible = false; dyn.add(q); prop.card.push(q); }
    var sm = tex(64, 64, function (c) { var q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.5, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    prop.steam = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: sm, transparent: true, depthWrite: false, opacity: .45 }), 9); prop.steam.frustumCulled = false; prop.steam.renderOrder = 9; dyn.add(prop.steam);
  }
  /* a napkin: folded cloth in the colour of its owner, the number on it, syrup or crumbs */
  function cloth(seat, side) {
    var key = seat + side; if (prop.nap[key]) return prop.nap[key]; var G = new T.Group(), P = W.SEAT[seat], up = side === 'syrup';
    var t = tex(256, 256, function (c) { c.fillStyle = P.c; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 7; c.strokeRect(16, 16, 224, 224); c.beginPath(); c.fillStyle = '#fffaf0'; c.roundRect(44, 92, 168, 128, 30); c.fill(); c.fillStyle = up ? '#1c6b2c' : '#b3200c'; c.font = '118px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(up ? '+1' : '\u22121', 128, 162); c.fillStyle = '#fff'; c.font = '56px Lilita'; c.fillText(P.n === 'You' ? 'You' : P.n[0], 128, 56); });
    var a = new T.Mesh(PD.rbox(1.06, .05, 1.06, .02, [8, 1, 8]), [0, 1, 2, 3, 4, 5].map(function (i) { return new T.MeshStandardMaterial(i === 2 ? { map: t, roughness: .9 } : { color: P.c, roughness: .9 }); })); a.castShadow = a.receiveShadow = true; G.add(a);
    if (up) { var pu = PD.ball(.2, 24, 8), p = pu.attributes.position; for (var i = 0; i < p.count; i++) { var w = Math.atan2(p.getZ(i), p.getX(i)); p.setXYZ(i, p.getX(i) * (1 + .2 * Math.sin(w * 3)) * 1.1, p.getY(i) * .22, p.getZ(i)); } pu.computeVertexNormals(); [[-.36, -.32, 1], [.38, -.3, .8], [.4, .4, .6]].forEach(function (o) { var b = new T.Mesh(pu, prop.am); b.position.set(o[0], .04, o[1]); b.scale.setScalar(o[2]); G.add(b); }); }
    else { var L = [], n = 26; while (n--) { var x = (PD.rnd() - .5), z = (PD.rnd() - .5); if (Math.abs(x) < .34 && z > -.18 && z < .4) continue; L.push(PD.paint(PD.at(new T.DodecahedronGeometry(.045 + PD.rnd() * .05, 0), x * .95, .05, z * .95, PD.rnd() * 3, PD.rnd() * 3), PD.rnd() > .5 ? '#c98739' : '#e6b567')); } if (L.length) { var c = new T.Mesh(PD.merge(L), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); c.castShadow = true; G.add(c); } }
    dyn.add(G); return prop.nap[key] = G;
  }
  function pileAt(on) { return tall ? V((on === 'first' ? -1 : 1) * (S.rx - .28), 0, S.rz + .42) : V((on === 'first' ? -1 : 1) * (S.rx + .15), 0, S.rz - .1); }
  function outAt(i) { return tall ? V(-1.25 + (i % 5) * .62, .24, S.rz * .36 + .95) : V(-2.75 + (i % 5) * .54, .24, -1.0); }
  function cupAt() { return tall ? V(-.95, 0, S.rz * .36 - .15) : V(-2.6, 0, .55); }

  /* ---- one picture ---- */
  function frame() {
    var t = now, g = go, eyeAt = eye; cast.begin();
    var c0 = cupAt(); prop.cup.position.set(c0.x + cup.x, cup.y, c0.z); prop.cup.rotation.z = cup.r;
    prop.die.forEach(function (m, d) { var i = out.findIndex(function (o) { return o.d === d; }); m.visible = i >= 0 || !!die && die.d === d; if (!m.visible) return; if (die && die.d === d) { m.position.copy(die.p); m.rotation.set(die.r[0], die.r[1], die.r[2]); m.scale.setScalar(die.s); face(m, die); } else { m.position.copy(outAt(i)); m.rotation.set(.12, 0, 0); m.scale.setScalar(.64); face(m, out[i]); } });
    for (var k in prop.nap) prop.nap[k].visible = false;
    for (k in naps) { var np = naps[k], q = cloth(np.s, np.side), p = S.pos(np.at); q.visible = true; q.position.set(p.x, S.TOP + .05 + (np.lift || 0), p.z); q.scale.setScalar(np.k == null ? 1 : np.k); q.rotation.y = 0; }
    glow.forEach(function (s, i) { var p = S.pos(s); prop.glow.setMatrixAt(i, M.compose(V(p.x, S.TOP + .07, p.z), Q0.setFromAxisAngle(V(0, 1, 0), p.yaw), V(1, 1, 1))); }); prop.glow.count = glow.length; prop.glow.visible = glow.length > 0; prop.glow.instanceMatrix.needsUpdate = true;
    var n = 0; ['first', 'last'].forEach(function (on) { var p = pileAt(on); piles[on].forEach(function (c, i) { var q = prop.card[n++]; if (!q) return; q.visible = true; q.material.color.set(W.SEAT[c.s].c); q.position.set(p.x + (i % 3 - 1) * .05, .1 + i * .045 + (c.y || 0), p.z + (i % 2) * .05); q.rotation.y = (i * 1.7 % 1 - .5) * .35; }); }); for (; n < prop.card.length; n++) prop.card[n].visible = false;
    prop.strand.visible = !!fx.strand; if (fx.strand > .04 && g) { var from = spot(fx.at), gp = spot(g.slot), j = 0; [[-.25, -.1], [.02, .15], [.25, 0], [-.1, .2]].forEach(function (o) { var a = V(from.x + o[0], S.TOP + .06, from.z + o[1]), b = V(gp.x + (o[0] > 0 ? .2 : -.2), S.TOP + g.y + .06, gp.z + .2), d = b.clone().sub(a), l = d.length(); prop.strand.setMatrixAt(j++, M.compose(a.add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)), V(1, l, 1))); }); prop.strand.count = j; prop.strand.instanceMatrix.needsUpdate = true; }
    if (die && die.look) eyeAt = die.p; if (g) eyeAt = spot(g.slot).add(V(0, g.y + 1, 0));
    A.forEach(function (a, id) { pose(a, id, g && g.g.indexOf(id) >= 0 ? g : null, eyeAt, t); });
    cast.end(); steam(t);
  }
  function face(m, o) { m.material.map.offset.x = (o.n - 1 + (o.light ? 3 : 0)) / 6; }
  function pose(a, id, g, eyeAt, t) {
    var c = cur(a), p = spot(g ? g.slot : a.slot), y = g ? g.y : 0, i = a.i, n = a.n, dt, sway = 0, sq = 0, ld = fx.land, w = id > 4;
    if (!g && ld && ld.slot === a.slot && !still) { dt = t - ld.T; if (dt < 2.5) { sway = .55 * Math.exp(-2.1 * dt) * Math.sin(dt * 8.5); sq = .34 * Math.exp(-6 * dt) * Math.cos(dt * 13 - i * .4); } }
    if (g) { sway = g.type === 'stick' ? .28 * Math.sin(t * 26) * .3 - .4 * g.dir * (fx.strand || 0) : .3 * Math.sin(t * 5.6); if (g.type === 'hop' && g.u < .22) sq = .22 * Math.sin(g.u / .22 * Math.PI); if (g.type === 'slide') sway = -.5 * Math.sin(g.u * Math.PI) + .2 * Math.sin(t * 16); }
    var ht = fx.hit; if (!g && ht && ht.slot === a.slot && t - ht.T < .5) sq = .3 * Math.exp(-7 * (t - ht.T)) * Math.cos((t - ht.T) * 14);
    if (!still) sway += (n > 1 ? .035 : .015) * Math.sin(t * 1.9 + a.slot);
    var tgt = eyeAt || V(p.x * .3, 0, 9), look = [clamp((tgt.x - p.x) * .175 + .5) * 2 - 1, clamp(-(tgt.z - p.z) * .12 + .5) * 2 - 1.1], cheer = mood[id];
    var o = { x: p.x + sway * i * .16, y: S.TOP + y + c.y, z: p.z, ground: S.TOP + y, flat: c.flat, load: c.load, ride: c.ride, roll: -sway * .16 * (i ? 1 : .4), sq: sq, s: K, look: look, mood: 'smile', arms: 'hang', shut: !still && (t * .37 + id * .29) % 1 > .965 ? 1.7 : 0, lid: 0 };
    if (g && i === 0) { o.run = g.type === 'slide' ? null : t * 2.3; o.lean = g.type === 'slide' ? .25 : 0; o.roll += g.type === 'slide' ? .16 : -.05 * g.dir; }
    if (n === 1) { if (id === 5) o.lid = .35; if (g) { o.mood = 'oh'; o.arms = 'flail'; o.wave = t * .8; } }
    else if (i < n - 1) { o.mood = 'groan'; o.lid = .5; o.angry = 1; o.arms = i ? 'hang' : 'hold'; if (g || sq > .05) { o.lid = 0; o.wide = 1; } if (i && g) { o.arms = 'flail'; o.wave = t * .5; } }
    else { o.arms = 'rest'; o.kick = 1; o.kp = t * .7; o.look = eyeAt ? look : [.1, .5]; o.lid = eyeAt ? 0 : .4; if (g && g.type !== 'hop' || sq > .1) { o.arms = 'flail'; o.wave = t * .8; o.mood = 'oh'; o.wide = 1; o.lid = 0; } }
    if (!g && cheer === 'up' && i === n - 1) { o.arms = 'up'; o.wave = t * 1.4; o.mood = 'smile'; o.lid = 0; o.wide = 1; } if (!g && cheer === 'down' && i === n - 1) { o.mood = 'groan'; o.lid = .55; o.angry = 1; }
    if (die && die.d === id && !w) { o.wide = 1; if (n === 1) o.arms = 'up'; }
    cast.pose(FIG[id], o);
  }
  function steam(t) { var s = S.spout; prop.steam.visible = !still; for (var i = 0; i < 9; i++) { var u = (t * .35 + i / 9) % 1, z = .35 + u * 1.1; prop.steam.setMatrixAt(i, M.compose(V(s.x + .16 * Math.sin(u * 6 + i) + u * .35, s.y + .15 + u * 1.9, s.z), cam.quaternion, V(1, 1, 1).multiplyScalar(z * Math.sin(Math.min(1, u * 1.02) * Math.PI) + .001))); } prop.steam.instanceMatrix.needsUpdate = true; }

  /* ---- the still set: one picture and its depth, movers and their shadow on top (from look/film.js) ---- */
  function freeze() {
    var d = Math.min(devicePixelRatio || 1, 2), k = Math.min(1.6, Math.sqrt(5e6 / (WW * HH * d * d)), r.capabilities.maxTextureSize / (Math.max(WW, HH) * d)); if (rt) { rt.depthTexture.dispose(); rt.dispose(); }
    rt = new T.WebGLRenderTarget(WW * d * k | 0, HH * d * k | 0, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); rt.depthTexture = new T.DepthTexture(rt.width, rt.height, T.UnsignedIntType);
    r.setRenderTarget(rt); r.render(stat, cam); r.setRenderTarget(null); var u = quad.material.uniforms; u.pic.value = rt.texture; u.dep.value = rt.depthTexture; u.inv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert(); clean(stat); stat = null;
  }
  function plate() {
    var m = new T.ShaderMaterial({ depthFunc: T.AlwaysDepth, uniforms: { pic: { value: null }, dep: { value: null }, sh: { value: null }, inv: { value: new T.Matrix4() }, sm: { value: new T.Matrix4() }, px: { value: 1 / 2048 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: '#include <common>\n#include <packing>\nvarying vec2 v;uniform sampler2D pic,dep,sh;uniform mat4 inv,sm;uniform float px;void main(){float d=texture2D(dep,v).r;gl_FragDepth=d;vec4 w=inv*vec4(vec3(v,d)*2.-1.,1.);vec4 s=sm*vec4(w.xyz/w.w,1.);float k=0.,a=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<12;i++){float q=float(i)+.5,g=q*2.4+a;vec2 o=vec2(cos(g),sin(g))*sqrt(q/12.)*px*9.;k+=step(s.z-.0025,unpackRGBAToDepth(texture2D(sh,s.xy+o)));}k/=12.;gl_FragColor=vec4(texture2D(pic,v).rgb*mix(vec3(.40,.36,.42),vec3(1.),k),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), m); quad.frustumCulled = false; quad.renderOrder = -9; quad.onBeforeRender = function () { m.uniforms.sh.value = sun.shadow.map.texture; m.uniforms.sm.value.copy(sun.shadow.matrix); m.uniformsNeedUpdate = true; }; dyn.add(quad);
  }
  function fit(dir, pts, b) {
    var tg = V(0, 0, 0), d = 20, i; cam.aspect = WW / HH; cam.updateProjectionMatrix();
    for (i = 0; i < 40; i++) { cam.position.copy(dir).multiplyScalar(d).add(tg); cam.lookAt(tg); cam.updateMatrixWorld(); var a = [1e9, 1e9, -1e9, -1e9]; pts.forEach(function (p) { var q = p.clone().project(cam), x = (q.x + 1) / 2 * WW, y = (1 - q.y) / 2 * HH; a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); }); var u = 2 * d * Math.tan(cam.fov * Math.PI / 360) / HH, e = cam.matrixWorld.elements; tg.add(V(e[0], e[1], e[2]).multiplyScalar(((a[0] + a[2]) - (b[0] + b[2])) / 2 * u)).add(V(e[4], e[5], e[6]).multiplyScalar(-((a[1] + a[3]) - (b[1] + b[3])) / 2 * u)); d *= 1 + (Math.max((a[2] - a[0]) / (b[2] - b[0]), (a[3] - a[1]) / (b[3] - b[1])) - 1) * .7; }
    cam.near = Math.max(1, d - 22); cam.far = d + 90; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function clean(sc) { if (sc) sc.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.dispose) o.dispose(); }); }
  function stage() {
    TB.box = box; var bw = box[2] - box[0], bh = box[3] - box[1], ra = bh / bw, pt = .76, pts = [], i; tall = bw < bh * 1.2;
    if (tall) S.ring(2.62, Math.max(2.7, Math.min(5.4, ((ra * 6.7 - 1.0) / Math.sin(pt) - 1.4) / 2))); else S.ring(Math.max(3.6, Math.min(6.4, ((6.9 * Math.sin(pt) + 1) / ra - 1.4) / 2)), 2.75);
    if (TB.flat) return;
    clean(dyn); if (cast && sun) sun.dispose(); dyn = new T.Scene(); cam = new T.PerspectiveCamera(24, WW / HH, 1, 100); ratio();
    sun = PD.sun(9, 2048); dyn.add(sun, new T.HemisphereLight('#dcecff', '#ffcf9a', .62)); dyn.environment = PD.envT; plate(); cast = new PD.Cast(dyn); stat = S.table(tall); props(); extras(stat);
    for (i = 1; i <= 16; i++) { var p = S.pos(i); pts.push(V(p.x - .72, 0, p.z + .7), V(p.x + .72, 0, p.z + .7), V(p.x, 2, p.z)); } pts.push(pileAt('first').add(V(-.6, 0, .8)), pileAt('last').add(V(.6, 0, .8)));
    fit(V(Math.sin(tall ? .1 : .16) * Math.cos(pt), Math.sin(pt), Math.cos(tall ? .1 : .16) * Math.cos(pt)), pts, box); sun.target.position.set(0, 0, tall ? 1 : 0); sun.position.add(sun.target.position); dyn.add(sun.target); stat.environment = PD.envT; freeze();
  }
  /* two little boards for the finish cards, part of the still set */
  function extras(sc) { ['first', 'last'].forEach(function (on) { var p = pileAt(on), t = tex(256, 340, function (c) { c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(4, 4, 248, 332, 30); c.fill(); c.lineWidth = 9; c.strokeStyle = '#c4200f'; c.beginPath(); c.roundRect(14, 14, 228, 312, 24); c.stroke(); c.fillStyle = '#4a1f08'; c.textAlign = 'center'; c.font = '62px Lilita'; c.fillText(on === 'first' ? 'First' : 'Last', 128, 306); }); var m = new T.Mesh(new T.PlaneGeometry(1.12, 1.5).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 })); m.position.set(p.x, .045, p.z + .13); m.receiveShadow = true; sc.add(m); }); }
  function px(p) { if (TB.flat) return flatPx(p); var q = p.clone().project(cam); return [(q.x + 1) / 2 * WW, (1 - q.y) / 2 * HH]; }
  TB.at = function (slot, h) { var p = S.pos(slot); return px(V(p.x, S.TOP + (h || 0), p.z)); };
  TB.head = function (id) { var a = A[id]; return TB.at(a.slot, a.i * HS + 1.2); };
  TB.pileAt = function (on) { return px(pileAt(on)); };
  TB.pick = function (x, y) { var best = 0, d = TB.reach || 34; for (var i = 1; i <= 16; i++) { var p = TB.at(i), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; best = i; } } return best; };
  TB.onCup = function (x, y) { var p = px(cupAt().add(V(0, .5, 0))); return Math.hypot(p[0] - x, p[1] - y) < 34; };
  function draw() { frames++; if (TB.flat) return flat(); frame(); r.render(dyn, cam); }
  TB.frames = function () { return frames; }; TB.info = function () { return { step: step, calls: r && r.info.render.calls, tris: r && r.info.render.triangles, flat: TB.flat, ratio: r && r.getPixelRatio(), tall: tall }; };

  /* ---- the drawn table, for machines without 3D: same places, same movement ---- */
  var pics = {}; W.RACER.forEach(function (o, i) { var m = new Image(); m.src = W.face(i); m.onload = function () { if (TB.ready) wake(.1); }; pics[i] = m; });
  function fk() { return Math.min((box[2] - box[0]) / (2 * S.rx + 1.5), (box[3] - box[1]) / ((2 * S.rz + 1.5) * .7 + .9)); }
  function flatPx(p) { var k = fk(); return [(box[0] + box[2]) / 2 + p.x * k, box[1] + .9 * k + (S.rz + .75) * .7 * k + p.z * .7 * k - p.y * .62 * k]; }
  function flat() {
    var c = fl.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), k = fk(), i, s; if (fl.width !== (WW * d | 0) || fl.height !== (HH * d | 0)) { fl.width = WW * d; fl.height = HH * d; } c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#eef4f3'; c.fillRect(0, 0, WW, HH); c.fillStyle = 'rgba(72,148,205,.30)'; for (i = 0; i < WW; i += 88) c.fillRect(i, 0, 44, HH); for (i = 0; i < HH; i += 88) c.fillRect(0, i, WW, 44); c.textAlign = 'center'; c.textBaseline = 'middle';
    function rr(p, w, h, f, l, lw) { c.beginPath(); c.roundRect(p[0] - w / 2, p[1] - h / 2, w, h, w * .2); c.fillStyle = f; c.fill(); if (l) { c.strokeStyle = l; c.lineWidth = lw || 3; c.stroke(); } }
    ['first', 'last'].forEach(function (on) { var p = flatPx(pileAt(on)); rr(p, k, k * .95, '#fff6df', '#c4200f'); piles[on].forEach(function (q, j) { rr([p[0], p[1] - 6 - j * 3], k * .62, k * .55, W.SEAT[q.s].c, '#fff', 1); }); c.fillStyle = '#4a1f08'; c.font = Math.max(14, k * .26) + 'px Lilita'; c.fillText(on === 'first' ? 'First' : 'Last', p[0], p[1] + k * .34); });
    for (s = 1; s <= 16; s++) { var p = TB.at(s), on = glow.indexOf(s) >= 0; rr([p[0], p[1] + 5], k * 1.2, k * .88, '#9c5a22'); rr(p, k * 1.2, k * .88, '#efc27c', on ? '#ffd43b' : '#b87434', on ? 6 : 3); if (on) { c.strokeStyle = '#7a3a00'; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#4a1f08'; c.font = k * .42 + 'px Lilita'; c.fillText(s, p[0], p[1] + k * .16); }
    for (i in naps) { var n = naps[i]; p = TB.at(n.at); rr(p, k * .95, k * .72, W.SEAT[n.s].c, '#fff', 2); c.fillStyle = '#fff'; c.font = k * .4 + 'px Lilita'; c.fillText((n.side === 'syrup' ? '+1' : '\u22121'), p[0], p[1]); }
    var pc = flatPx(cupAt()); rr([pc[0], pc[1] - 10 - cup.y * k], k * .7, k * .8, '#fffaf0', '#c4200f', 5); var D = out.map(function (o, j) { return [o, flatPx(outAt(j)), .46]; }); if (die) D.push([die, flatPx(die.p), .7]);
    D.forEach(function (q) { var o = q[0], skin = W.RACER[o.d < 5 ? o.d : o.light ? 6 : 5]; rr(q[1], k * q[2], k * q[2], skin.sugar, '#4a1f08', 2); c.fillStyle = skin.num; c.font = k * q[2] * .8 + 'px Lilita'; c.fillText(o.n, q[1][0], q[1][1] + 1); });
    A.map(function (a, id) { var g = go && go.g.indexOf(id) >= 0 ? go : null, b = S.pos(g ? g.slot : a.slot), y = (g ? g.y : 0) + a.i * .62 + .1; return [id, px(V(b.x, S.TOP + y, b.z)), b.z * 100 + a.i]; }).sort(function (a, b) { return a[2] - b[2]; }).forEach(function (q) { var m = pics[q[0]], w = k * 1.15; if (m.complete && m.naturalWidth) c.drawImage(m, q[1][0] - w / 2, q[1][1] - w * .85, w, w); });
  }
  function show() { cv.hidden = TB.flat; fl.hidden = !TB.flat; }

  /* ---- what the game calls ---- */
  TB.sync = function (G) { put(G.track); naps = {}; G.p.forEach(function (p, i) { if (p.nap) naps[i] = { s: i, at: p.nap.at, side: p.nap.side }; }); out = G.out.map(function (o) { return Object.assign({}, o); }); piles = { first: G.first.map(function (c) { return { s: c.s }; }), last: G.last.map(function (c) { return { s: c.s }; }) }; glow = []; mood = {}; die = null; eye = null; cup = { x: 0, y: 0, r: 0 }; wake(.3); };
  TB.light = function (L) { glow = L || []; wake(.1); };
  TB.ghost = function (at, side) { if (at) naps.ghost = { s: 0, at: at, side: side || 'syrup', lift: .12 }; else delete naps.ghost; wake(.1); };
  TB.mood = function (o) { mood = o || {}; wake(1); };
  TB.lay = function (s, at, side) { delete naps.ghost; var n = naps[s] = { s: s, at: at, side: side, lift: 2 }; return job(.45, function (u) { n.lift = 2 * (1 - u * u); }).then(function () { TB.on('cloth'); }); };
  TB.bet = function (on, s) { var c = { s: s, y: 2 }; piles[on].push(c); return job(.45, function (u) { c.y = 2 * (1 - u * u); }).then(function () { TB.on('card'); }); };
  TB.shake = function (e) {
    var c0 = cupAt(), rest = c0.clone().add(V(tall ? 1.35 : 1.4, .5, .35)); TB.on('rattle'); eye = c0;
    return job(.95, function (u) { cup.y = Math.sin(u * Math.PI) * .7; cup.x = Math.sin(u * 32) * .12 * Math.sin(u * Math.PI); cup.r = Math.sin(u * 32 + 1) * .22 * Math.sin(u * Math.PI); }).then(function () {
      die = { d: e.die, n: e.n, light: e.face === 'light', p: c0.clone(), r: [0, 0, 0], s: 1.25, look: 1 }; TB.on('die');
      return job(.8, function (u) { var tp = Math.sin(clamp(u * 1.15) * Math.PI), f = clamp((u - .12) / .88), b = Math.abs(Math.cos(Math.pow(f, .8) * Math.PI * 2.5)) * (1 - f), sp = 1 - ease(f); cup.r = -1.15 * tp; cup.y = .25 * tp; cup.x = 0; die.p.lerpVectors(c0.clone().add(V(.35, .9, 0)), rest, ease(f * .9 + .1)); die.p.y = .5 + b * .8; die.r = [.35 * f + sp * 5, -.12 * f, -sp * 6.3]; });
    }).then(function () { eye = null; });
  };
  TB.keep = function () { if (!die) return Promise.resolve(); var a = die.p.clone(), b = outAt(out.length), o = { d: die.d, n: die.n, light: die.light }; die.look = 0; return job(.35, function (u) { die.p.lerpVectors(a, b, ease(u)); die.p.y += Math.sin(u * Math.PI) * .3; die.s = lerp(1.25, .64, u); }).then(function () { out.push(o); die = null; }); };
  /* one unit runs: hop by hop over the heads of others; syrup = a slide, crumbs = stuck, then back underneath */
  TB.move = function (e) {
    var unit = [e.who].concat(e.carries), L = st[e.from] || [], i = L.indexOf(e.who), g = L.splice(i), y0 = i ? LEG + i * HS : 0, dir = e.to > e.from ? 1 : -1, steps = [], under = e.why === 'crumbs', s = e.from; if (g.length !== unit.length) TB.err = 'unit';
    restack(L); restack(g, -y0); g.forEach(function (id) { A[id].slot = e.to; });
    if (under) { steps.push(['stick', s, .6, 0]); if ((st[e.to] || []).length) restack(st[e.to], 0, g.length); steps.push(['hop', e.to, .5, 0]); }
    else while (s !== e.to) { s += dir; var occ = (st[s] || []).length; steps.push([e.why === 'syrup' ? 'slide' : 'hop', s, e.why === 'syrup' ? .75 : .46, occ ? LEG + occ * HS : 0]); }
    go = { g: g, slot: e.from, y: y0, u: 0, type: 'hop', dir: dir }; if (e.why !== 'die') TB.on(e.why); fx.at = e.from;
    var a = e.from, chain = Promise.resolve();
    steps.forEach(function (q, k) { chain = chain.then(function () { var from = a, yf = y0; return job(q[2], function (u) { if (!go) return; go.u = u; go.type = q[0]; var h;
      if (q[0] === 'hop') { h = clamp((u - .12) / .88); go.y = lerp(yf, q[3], h) + Math.sin(h * Math.PI) * (.42 + Math.abs(q[3] - yf) * .45); go.slot = lerp(from, q[1], h); }
      else if (q[0] === 'slide') { go.slot = lerp(from, q[1], Math.pow(u, .8)); go.y = lerp(0, q[3], ease((u - .35) / .5)) + Math.sin(clamp((u - .3) / .7) * Math.PI) * .5; fx.strand = u < .5 ? Math.sin(u * 2 * Math.PI) * .6 : 0; }
      else { h = u < .8 ? ease(u / .7) : 1 - ease((u - .8) / .2); go.slot = from - dir * h * .34; go.y = h * .16 + .02 * Math.sin(now * 60) * h; } }).then(function () { fx.strand = 0; a = q[1]; y0 = q[3]; fx.hit = { slot: a, T: now }; TB.on(k === steps.length - 1 ? 'land' : 'hop'); }); }); });
    return chain.then(function () {
      var tgt = st[e.to] || (st[e.to] = []), n = tgt.length; go = null;
      if (under) { st[e.to] = g.concat(tgt); restack(st[e.to]); }
      else { restack(tgt); g.forEach(function (id) { var o = cur(A[id]); o.y += y0; A[id].old = o; A[id].T = now; tgt.push(id); }); tgt.forEach(function (id, i) { A[id].tar = aim(i, tgt.length); A[id].i = i; A[id].n = tgt.length; }); }
      st[e.to].forEach(function (id) { A[id].slot = e.to; }); fx.land = { slot: e.to, T: now, n: n }; wake(1.6);
    });
  };
  TB.newleg = function () { out = []; naps = {}; die = null; wake(.5); };
  TB.calm = function (v) { still = v; wake(.2); };
  TB.track = function () { var o = []; for (var i = 0; i < 18; i++) o.push((st[i] || []).join('')); return o; };
  TB.size = function (b) { box = b; WW = innerWidth; HH = innerHeight; stage(); wake(.5); };
  function gl() { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; PD.food({}); PD.envT = PD.env(r); }
  TB.give = function () { if (r && !TB.flat) { TB.ready = false; r.dispose(); r.forceContextLoss(); } };
  TB.start = function (o) {
    cv = o.canvas; fl = o.flat; TB.flat = !!o.drawn; if (!TB.flat) try { gl(); } catch (e) { TB.flat = true; TB.err = 'no 3D'; }
    show(); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (TB.ready) { TB.flat = true; show(); wake(.5); } });
    addEventListener('pagehide', TB.give); addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
    TB.ready = true; TB.size(o.box);
  };
})();
