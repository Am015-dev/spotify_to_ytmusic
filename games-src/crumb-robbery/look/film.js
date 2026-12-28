/* The Great Crumb Robbery look, part 4 (global LOOK). The set is drawn once and kept (colour + depth); after that only figures are drawn. The film is a pure function of time.
   ?scene=choose | figures, ?t=12.5 (one still), ?still=1 (nothing runs by itself), ?reduce=1 (stills). */
var LOOK = (function (K, CC, CS) { 'use strict';
  var T = K.T, Q = new URLSearchParams(location.search), FPS = 24, LEN = 26.4, $ = function (s) { return document.querySelector(s); };
  var scene = Q.get('scene') || 'film', reduce = Q.has('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r, S, cam, set, P, tall, W, H, figs = {}, tr = {}, says = [], props = {}, back, draws = 0, last = -1, m = 1, picked = -1, stats = {};
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); }, mix = function (a, b, u) { return a + (b - a) * u; }, ease = function (u) { return u * u * (3 - 2 * u); }, out = function (u) { return 1 - Math.pow(1 - u, 3); };
  var PLAN = [['hattie', 'climb', 2.6], ['dumpling', 'bonk', 6.3], ['sackville', 'grab', 10.4], ['toots', 'cork', 13.6], ['pip', 'cat', 17.9]], WORD = { climb: 'Climb', run: 'Run', bonk: 'Bonk', cork: 'Cork', grab: 'Grab', cat: 'Cat' }, SIX = ['climb', 'run', 'bonk', 'cork', 'grab', 'cat'];

  /* ---- the story ---- */
  function seg(id, a, d, fn) { (tr[id] = tr[id] || []).push([a, a + d, fn]); }
  function at(car, up, slot) { return CS.place(P, car, up, slot); }
  function put(id, p, o) { seg(id, 0, 0, function (u, q) { q.x = p[0]; q.y = p[1]; q.z = p[2]; Object.assign(q, o); }); }
  function hop(id, a, d, f, t, h, n, o, bulge) {
    seg(id, a, d, function (u, q) { var v = Math.min(.9999, u) * n, k = v % 1, air = clamp((k - .12) / .76), e = (Math.floor(v) + ease(air)) / n; if (u >= 1) e = 1; q.x = mix(f[0], t[0], e); q.y = mix(f[1], t[1], e) + (u < 1 ? h * 4 * air * (1 - air) : 0); q.z = mix(f[2], t[2], e) + (bulge || 0) * 4 * e * (1 - e); q.sy = u >= 1 ? 1 : air > 0 && air < 1 ? 1.1 : .8; q.al = q.ar = air > 0 && air < 1 ? 1.1 : .1; if (u >= 1) q.al = q.ar = 0; Object.assign(q, o || {}); });
  }
  function climb(id, a, car, slot) {
    var c = P.C[car], f = at(car, 0, slot), l = [c[0] + 1.33, c[1] + .45, c[2] + 1.2], top = [l[0], c[1] + CS.ROOF - .25, l[2]], g = at(car, 1, .15); hop(id, a, .6, f, l, .35, 1, { face: .6 });
    seg(id, a + .6, 1.1, function (u, q) { var s = Math.sin(u * 22); q.x = l[0]; q.z = l[2]; q.y = mix(l[1], top[1], u); q.face = 2.75; q.sy = 1 + .06 * s; q.al = 2.2 + .5 * s; q.ar = 2.2 - .5 * s; q.tail = .35 * s; q.rz = .08 * s; });
    hop(id, a + 1.7, .55, top, g, .45, 1, { face: -.2, rz: 0, tail: 0 }); return g;
  }
  function say(t, s) { says.push([t, s]); }
  function script() {
    tr = {}; says = []; m = tall ? 1 : -1; var i, j;   // m: the side of wagon 2 where the guard comes in; the cork comes from the other side
    var h0 = at(2, 0, m), d0 = at(2, 0, .05 * m), s0 = at(2, 0, -m * .98), t0 = at(3, 0, tall ? .15 : -.15), c0 = at(1, 0, .1), sz = [s0[0] + m * .02, s0[1], s0[2] + .22];
    put('hattie', h0, { face: -m * .35 }); put('dumpling', d0, { face: m * .35 }); put('sackville', s0, { face: m * .5 }); put('toots', t0, { face: m * .55 }); put('lank', at(4, 0, .1), { face: .3 }); put('pip', at(0, 0, .75), { face: .3 }); put('cat', c0, { sy: .82, sit: 1, nod: .35, eyes: .25, face: .25 });
    say(0, 'Five plans. No changing your mind now.');
    // 1 climb
    say(2.7, 'Hattie climbs to the roof.'); var hr = climb('hattie', 3.4, 2, m);
    seg('hattie', 7.1, 1.5, function (u, q) { q.nod = .5; q.head = -m * .2; q.ar = u < 1 ? 2.3 + .5 * Math.sin(u * 26) : 0; q.sy = 1; });
    // 2 a pillow for somebody who has left
    say(6.4, 'Dumpling bonks Hattie with a pillow!');
    var arm = tall ? 'ar' : 'fr', yaw = tall ? .75 : -1.25;   // the arm that swings towards the empty place
    seg('dumpling', 7, .35, function (u, q) { q.pillow = 1.25 * out(u); q[arm] = 1.2 * u; q.face = yaw; });
    seg('dumpling', 7.35, .75, function (u, q) { q[arm] = 1.2 + 1.5 * out(u); q.sy = 1 - .14 * u; q.rz = m * .14 * u; q.eyes = 1 - .4 * u; });
    seg('dumpling', 8.1, .14, function (u, q) { q[arm] = mix(2.7, .9, u); q.sy = 1.08; q.rz = -m * .2 * u; q.x = d0[0] + m * .3 * u; });
    seg('dumpling', 8.24, 1, function (u, q) { q.face = yaw + m * 12.57 * out(u); q.fr = 0; q.ar = 1.5; q.al = 1.5; q.eyes = 1.3; q.rz = .2 * Math.sin(u * 14); q.x = d0[0] + m * .3; });
    seg('dumpling', 9.24, .3, function (u, q) { q.face = m * .2; q.ar = q.al = 1.1; q.sy = u < 1 ? .55 : .72; q.sit = 1; q.pillow = 1.25; q.rz = 0; q.x = d0[0] + m * .3; q.dizzy = 0; });
    seg('dumpling', 9.6, 1.2, function (u, q) { q.head = u < 1 ? .5 * Math.sin(u * 7) : 0; q.eyes = 1; }); say(8.5, 'Bonk! But nobody stands there any more.');
    seg('dumpling', 12.2, .4, function (u, q) { q.sy = mix(.72, 1, out(u)); q.sit = 1 - u; q.ar = q.al = 0; q.pillow = 1.25 * (1 - u); q.head = 0; q.face = -m * .4; });
    // 3 a bag
    say(10.5, 'Sackville grabs a bag of cookies.'); hop('sackville', 11, .5, s0, sz, .25, 1, { face: -m * .2 });
    seg('sackville', 11.5, .4, function (u, q) { q.sy = 1 - .25 * Math.sin(u * 3.14); q.nod = .3 * (1 - u); q.bag = u > .5 ? 1.15 : 0; q.al = 2.5 * out(u); });
    seg('sackville', 11.9, 1.2, function (u, q) { var b = Math.abs(Math.sin(u * 9.4)); q.y = sz[1] + (u < 1 ? .12 * b : 0); q.al = 2.5; q.bag = 1.15; q.sy = 1; q.nod = 0; q.ar = u < 1 ? .9 : 0; });
    // 4 the cork
    say(13.7, 'Toots blows a cork out of the trumpet.');
    seg('toots', 14.2, .9, function (u, q) { q.face = m * 1.25; q.puff = 1 + .22 * u + .05 * Math.sin(u * 40); q.sy = 1 + .1 * u; q.nod = -.12; q.eyes = 1 - .45 * u; q.fl = q.fr = 1.2; });
    seg('toots', 15.1, .4, function (u, q) { q.puff = 1.45 - .45 * u; q.sy = 1 - .2 * (1 - u); q.x = t0[0] - m * .16 * (1 - u); q.eyes = 1; }); seg('toots', 16.4, .4, function (u, q) { q.fl = q.fr = 1.2 * (1 - u); q.face = mix(m * 1.25, m * .6, u); q.nod = 0; });
    say(15.4, 'Pop! Sackville sits down and sees stars.');
    seg('sackville', 14.6, .3, function (u, q) { q.face = -m * .75 * u; q.eyes = 1 + .3 * u; });
    seg('sackville', 15.4, .5, function (u, q) { q.bag = 0; q.al = q.ar = 1.3; q.rz = -m * .25 * Math.sin(u * 3.14); q.y = sz[1] + .5 * u * (1 - u); q.sy = mix(1.1, .7, u); q.sit = u; q.face = -m * .2; q.eyes = 1.35; });
    seg('sackville', 15.9, 4.6, function (u, q) { q.al = q.ar = .5; q.y = sz[1]; q.tilt = u < 1 ? .22 * Math.sin(u * 30) : 0; q.dizzy = u < 1 ? 1 : 0; q.eyes = u < 1 ? .8 : 1.35; });
    seg('dumpling', 15.45, .3, function (u, q) { q.eyes = 1.3; q.head = -m * .3; }); seg('dumpling', 17, .1, function (u, q) { q.eyes = 1; });
    // 5 the guard
    say(18, 'Pip whistles, and the guard wakes up.'); var pp = at(0, 0, .75);
    seg('pip', 18.4, 1, function (u, q) { q.y = pp[1] + (u < 1 ? .16 * Math.abs(Math.sin(u * 9.4)) : 0); q.fl = q.fr = u < 1 ? 2.3 : 0; q.nod = u < 1 ? -.25 : 0; });
    seg('cat', 18.8, .3, function (u, q) { q.eyes = mix(.25, 1.15, u); q.nod = .35 * (1 - u); }); seg('cat', 19.1, .3, function (u, q) { q.sy = mix(.82, 1.06, u); q.sit = 1 - u; q.face = .9; });
    var e1 = [P.C[1][0] + 1.8, c0[1], c0[2]], e2 = [P.C[2][0] + m * 1.8, h0[1], h0[2]]; if (!tall) { e1[0] = P.C[1][0] + 1.45; e2[0] = P.C[2][0] - 1.45; }
    hop('cat', 19.4, .7, c0, e1, .07, 3, { face: 1.1, tail: .1 }); hop('cat', 20.1, .4, e1, e2, .3, 1, { face: tall ? .2 : 1.1 }, .3); var cs = at(2, 0, m * .8); hop('cat', 20.5, .35, e2, cs, .07, 1, { face: -m * .7, sy: 1.05, al: 0, ar: 0 });
    say(20.5, 'The guard is in here. Everybody up!');
    ['dumpling', 'sackville'].forEach(function (id) { seg(id, 20.55, .35, function (u, q) { q.eyes = 1.55; q.sy = 1.08; q.sit = 0; q.face = m * .5; q.al = q.ar = .9; q.tilt = 0; q.head = 0; }); });
    var r1 = at(2, 1, m * .95), r2 = at(2, 1, -m * .72);
    hop('dumpling', 21.2, .6, [d0[0] + m * .3, d0[1], d0[2]], r1, 1.1, 1, { face: m * .2, fl: 1.8, fr: 1.8, eyes: 1.5 }, .75); hop('sackville', 21.3, .6, sz, r2, 1.1, 1, { face: -m * .2, fl: 1.8, fr: 1.8, eyes: 1.5 }, .75);
    [['dumpling', r1, 0], ['sackville', r2, 1], ['hattie', hr, 2]].forEach(function (z) { seg(z[0], 21.95, 1.3, function (u, q) { q.rz = u < 1 ? .2 * (1 - u) * Math.sin(u * 20 + z[2]) : 0; q.al = q.ar = u < 1 ? 1.5 : .2; q.fl = q.fr = 0; q.eyes = u < 1 ? 1.4 : 1.1; q.nod = u < 1 ? 0 : .4; q.y = z[1][1]; }); });
    say(22.3, 'Three on one roof, and the cat has the cookies.');
    seg('cat', 21.9, .5, function (u, q) { q.x = mix(cs[0], P.C[2][0] + m * .15, ease(u)); q.face = -m * .5; }); seg('cat', 22.5, .4, function (u, q) { q.sit = u; q.sy = 1 - .14 * u; q.face = mix(-m * .5, 0, u); q.eyes = 1 - .5 * u; }); seg('cat', 23, 1.9, function (u, q) { var c = u < 1 ? Math.sin(u * 38) : 0; q.fr = u < 1 ? 1.9 + .25 * c : 0; q.nod = u < 1 ? .08 * c : 0; q.sy = .86 + .03 * c; q.tail = .15 * Math.sin(u * 9); });
    seg('toots', 21.4, .3, function (u, q) { q.eyes = 1.4; q.face = m * .6; }); seg('lank', 21.4, .4, function (u, q) { q.tilt = -.15 * u; q.eyes = 1.25; });
    Object.keys(tr).forEach(function (k) { tr[k].sort(function (a, b) { return a[0] - b[0]; }); });
  }
  var CUTS = [[0, 0], [2.6, 4.5], [5.6, 6], [6.3, 7.9], [8.5, 9.6], [10.4, 12.3], [13.6, 14.8], [15.4, 16.2], [17.9, 18.7], [20.5, 20.95], [22.3, 23.6]];

  /* ---- one picture ---- */
  function pose(id, t) { var q = CC.pose(); (tr[id] || []).forEach(function (s) { if (t >= s[0] - 1e-6) s[2](s[1] > s[0] ? clamp((t - s[0]) / (s[1] - s[0])) : 1, q); }); return q; }
  function paint(t) {
    var n = reduce ? 0 : Math.round(t * FPS), q = {}, y, i = 0, V = new T.Vector3();
    Object.keys(CC.F).forEach(function (id) { var p = q[id] = pose(id, t), c = P.C.reduce(function (a, b) { return Math.hypot(b[0] - p.x, b[1] + .9 - p.y) < Math.hypot(a[0] - p.x, a[1] + .9 - p.y) ? b : a; }); p.warm = p.y - c[1] < 1.1 && p.z - c[2] < .7 ? .16 : .03; p.tail += .07 * Math.sin(n * .13 + i++ * 2); CC.wear(figs[id], p); });
    var s = q.sackville, k = figs.sackville, st = props.stars; st.visible = !!s.dizzy; if (s.dizzy) { st.position.set(s.x, s.y + k.tall * .74, s.z); st.rotation.y = n * .16; }
    var c = props.cork, mu = [pose('toots', 15.1).x + m * .95, at(3, 0, 0)[1] + .95, at(3, 0, 0)[2] + .3], no = [at(2, 0, -m * .98)[0], at(2, 0, 0)[1] + .8, at(2, 0, 0)[2] + .5], u; c.visible = t >= 15.1 && t < 16.3;
    if (t < 15.4) { u = clamp((t - 15.1) / .3); c.position.set(mix(mu[0], no[0], u), mix(mu[1], no[1], u), mix(mu[2], no[2], u)); c.rotation.z = 1.57 + u * 3; } else { u = clamp((t - 15.4) / .9); c.position.set(no[0] - m * .5 * u, no[1] + 1.2 * u - 2.1 * u * u, no[2] + .75 * u); c.rotation.z = u * 14; }
    u = clamp((t - 15.1) / .45); props.puff.visible = u > 0 && u < 1; props.puff.position.set(mu[0], mu[1], mu[2]); props.puff.scale.setScalar(.3 + .9 * out(u) - .7 * u * u);
    u = clamp((t - 8.16) / 1.7); props.down.visible = u > 0 && u < 1; props.down.position.set(at(2, 0, m)[0], at(2, 0, 0)[1] + 1 + .25 * out(u) - .95 * u * u, at(2, 0, 0)[2] + .45); props.down.scale.set(.35 + .75 * out(u), .4 + .7 * out(u), .5); props.down.rotation.y = u;
    var b = props.bag, fl = at(2, 0, -m * .28); u = clamp((t - 15.4) / .5); b.visible = t < 11.75 || t > 15.4; if (t < 12) b.position.set(at(2, 0, -m * .55)[0], fl[1] + .2, fl[2] + .3); else b.position.set(mix(at(2, 0, -m * .98)[0], fl[0], u), fl[1] + .2 + (u < 1 ? .9 * (1 - u) + .9 * u * (1 - u) : 0), fl[2] + .38); b.rotation.z = t > 15.4 ? -m * 6.28 * (1 - u) : 0;
    says.forEach(function (x) { if (t >= x[0] - 1e-6) y = x[1]; }); if ($('#say').textContent !== y) $('#say').textContent = y;
    // the five tickets
    if (scene === 'film') document.querySelectorAll('.card').forEach(function (e, j) { var a = PLAN[j][2], f = clamp((t - a) / .4), on = t >= a && t < (PLAN[j + 1] ? PLAN[j + 1][2] : LEN), z = on ? 1 : 0; if (reduce) f = t >= a ? 1 : 0; e.classList.toggle('up', f > .5); e.classList.toggle('done', t >= a && !on); e.style.transform = 'translateY(' + (-z * 5 - 14 * Math.sin(f * 3.1416)) + '%) scale(' + Math.max(.03, Math.abs(Math.cos(f * 3.1416))) * (1 + .06 * z) + ',' + (1 + .06 * z) + ')'; e.style.zIndex = z; });
    var g = $('#tag'), show = t > 11.8 && t < 13.5; g.style.display = show ? 'block' : 'none'; if (show) { V.set(s.x, sTop(2), s.z).project(cam); g.textContent = '+3'; g.style.left = (V.x + 1) * W / 2 + 'px'; g.style.top = (1 - V.y) * H / 2 + 'px'; }
    $('#cut').className = scene === 'film' && !reduce && t > LEN - .3 ? 'on' : ''; show3d();
  }
  function sTop(c) { return P.C[c][1] + 2.15; }
  function show3d() { r.info.reset(); r.render(S, cam); draws++; stats.calls = r.info.render.calls; stats.tris = r.info.render.triangles; if (Q.has('measure')) r.getContext().readPixels(0, 0, 1, 1, 6408, 5121, new Uint8Array(4)); }

  /* ---- camera: set once so that all points of the list are inside the free part of the window ---- */
  function frame(dir, pts, fov, pad) {
    cam = new T.PerspectiveCamera(fov, W / H, 4, 90); var V = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3().fromArray(dir).normalize(), D = 30, i;
    pts.forEach(function (p) { c.add(V.fromArray(p)); }); c.divideScalar(pts.length);
    for (i = 0; i < 40; i++) {
      cam.position.copy(c).addScaledVector(d, D); cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); var a = 9, b = -9, e = 9, f = -9;
      pts.forEach(function (p) { V.fromArray(p).project(cam); a = Math.min(a, V.x); b = Math.max(b, V.x); e = Math.min(e, V.y); f = Math.max(f, V.y); });
      var y0 = -1 + 2 * pad[1] / H, y1 = 1 - 2 * pad[0] / H, h = Math.tan(fov * Math.PI / 360) * D, k = Math.max((b - a) / 2, (f - e) / (y1 - y0));
      V.set(1, 0, 0).applyQuaternion(cam.quaternion); c.addScaledVector(V, (a + b) / 2 * h * cam.aspect); V.set(0, 1, 0).applyQuaternion(cam.quaternion); c.addScaledVector(V, ((e + f) - (y0 + y1)) / 2 * h); D *= mix(1, k, .8);
    }
  }
  /* ---- the still set: drawn once with its depth, then blurred like through a small lens ---- */
  var FLAT = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function still(world) {
    var pr = r.getPixelRatio(), w = Math.round(W * pr), h = Math.round(H * pr), A = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }), B = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false });
    r.setRenderTarget(A); r.info.reset(); r.render(world, cam); stats.setCalls = r.info.render.calls; stats.setTris = r.info.render.triangles;
    var lo = 1e9, hi = 0, V = new T.Vector3(); P.C.forEach(function (c) { [-1.7, 1.7].forEach(function (x) { [[0, 1.25], [2.5, -.9]].forEach(function (y) { V.set(c[0] + x, c[1] + y[0], c[2] + y[1]).applyMatrix4(cam.matrixWorldInverse); lo = Math.min(lo, -V.z); hi = Math.max(hi, -V.z); }); }); });
    var q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: A.texture }, d: { value: A.depthTexture }, px: { value: new T.Vector2(1 / w, 1 / h) }, nf: { value: new T.Vector2(cam.near, cam.far) }, fo: { value: new T.Vector2(lo, hi) }, R: { value: (tall ? 15 : 26) * pr } }, vertexShader: FLAT, fragmentShader: [
      'varying vec2 vU;uniform sampler2D c,d;uniform vec2 px,nf,fo;uniform float R;', 'float Z(vec2 u){float z=texture2D(d,u).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}', 'float coc(float z){return z>fo.y?min(1.,(z-fo.y)/8.)*R:min(1.,max(0.,fo.x-z)/3.5)*R;}',
      'void main(){float z=Z(vU),s=coc(z);vec3 sum=texture2D(c,vU).rgb;float n=1.;for(int i=1;i<140;i++){float f=float(i),ra=sqrt(f/140.)*R,a=f*2.39996;vec2 u=vU+vec2(cos(a),sin(a))*ra*px;float z2=Z(u),k=coc(z2);if(z2>z)k=min(k,s*1.6);float w=smoothstep(ra-1.5,ra+1.5,k);sum+=min(texture2D(c,u).rgb,vec3(9.))*w;n+=w;}gl_FragColor=vec4(sum/n,1.);}'].join('\n') }));
    q.frustumCulled = false; var one = new T.Scene(); one.add(q); r.setRenderTarget(B); r.render(one, cam); r.setRenderTarget(null);
    back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthFunc: T.AlwaysDepth, uniforms: { c: { value: B.texture }, d: { value: A.depthTexture } }, vertexShader: FLAT, fragmentShader: 'varying vec2 vU;uniform sampler2D c,d;void main(){vec2 p=vU-.5;gl_FragColor=vec4(texture2D(c,vU).rgb*(1.-.95*dot(p,p)),1.);gl_FragDepth=texture2D(d,vU).r;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    back.frustumCulled = false; back.renderOrder = -9; q.material.dispose(); q.geometry.dispose(); return back;
  }
  function room() {   // what the tin reflects: a dark room, one lamp, one window
    var s = new T.Scene(), b = function (x, y, z, w, h, d, c, k) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); o.position.set(x, y, z); s.add(o); }; b(0, 0, 0, 30, 20, 30, '#3a4d80', .5); b(-6, 8, 6, 5, 1, 5, '#fff0d0', 14); b(9, 3, 6, .5, 5, 4, '#9cc4ff', 5); b(0, -8, 0, 30, 1, 30, '#8a5a38', .5);
    var g = new T.PMREMGenerator(r), t = g.fromScene(s, .03).texture; g.dispose(); return t;
  }
  function one(fn, shadow) { var b = new K.Kit(); fn(b); var o = new T.Mesh(b.geo(), figs.hattie.m.material); o.castShadow = !!shadow; S.add(o); return o; }

  /* ---- pictures on the tickets: the same figures, photographed ---- */
  var INK = { climb: 'M20 66V26M8 40L20 24L32 40M8 100L20 116L32 100M20 74V114', run: 'M46 126H12M22 116L10 126L22 136M94 126H128M118 116L130 126L118 136', bonk: 'M112 18l5 14 14-5-7 13 13 7-15 3 2 15-12-10-9 12-1-15-15 0 12-10-9-12 14 3z', cork: 'M104 60h6M116 60h6', grab: 'M14 22v14M7 29h14M124 112v14M117 119h14', cat: 'M36 128H10M20 118L8 128L20 138M104 128H130M120 118L132 128L120 138' };
  function photo(who, act) {
    var X = new T.Scene(), id = act === 'cat' ? 'cat' : who, f = figs[id], q = CC.pose(), cv = document.createElement('canvas'), par = f.m.parent, w = 280, h = 280, cm = new T.PerspectiveCamera(20, 1, 1, 50), old = [r.getPixelRatio()], lad;
    CS.lights(X, CS.PLAN.wide, false, 512); X.environment = S.environment; X.add(f.m); q.warm = .12; q.face = .35;
    if (act === 'climb') { q.al = 2.6; q.ar = 2.1; q.face = .5; q.rz = -.06; q.tail = .3; q.y = .25; var b = new K.Kit(); b.stuff = 1; [-.2, .2].forEach(function (s) { b.can(s + .28, 1, -.45, .035, .035, 3.4, '#c98a1e', { n: 7 }); }); for (var i = 0; i < 9; i++) b.can(.28, -.3 + i * .32, -.45, .03, .03, .4, '#c98a1e', { rz: 1.57, n: 6 }); X.add(lad = new T.Mesh(b.geo(), f.m.material)); }
    if (act === 'run') { q.face = .8; q.rz = -.3; q.fl = 1.7; q.fr = -1.3; q.sy = 1.06; q.y = .16; q.x = -.12; }
    if (act === 'bonk') { q.pillow = 1.2; q.ar = 2.75; q.face = .1; q.rz = .1; q.x = -.16; q.eyes = 1.2; }
    if (act === 'cork') { q.face = .95; q.x = -.3; if (who === 'toots') { q.x = -.52; q.puff = 1.15; q.fl = q.fr = 1.2; } else { q.gun = 1.5; q.fr = 1.5; } }
    if (act === 'grab') { q.bag = 1.45; q.al = 2.2; q.face = -.15; q.eyes = 1.2; }
    if (act === 'cat') q.face = .4;
    CC.wear(f, q); var tp = f.tall * f.d.big * (act === 'bonk' || act === 'grab' || who === 'toots' ? 1.3 : id === 'hattie' ? 1.42 : 1.2); cm.position.set(0, tp * .5 + .5, tp * 3.45); cm.lookAt(0, tp * .5, 0);
    r.setPixelRatio(1); r.setSize(w, h, false); r.setClearColor(0, 0); r.render(X, cm); cv.width = w; cv.height = h; var g = cv.getContext('2d'); g.scale(2, 2); g.strokeStyle = '#a8324a'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(INK[act])); if (act === 'cork') { g.fillStyle = '#d9a566'; g.beginPath(); g.roundRect(120, 50, 16, 12, 3); g.fill(); } g.scale(.5, .5); g.drawImage(r.domElement, 0, 0);
    if (lad) lad.geometry.dispose(); par.add(f.m); r.setPixelRatio(old[0]); r.setSize(W, H, false); return cv.toDataURL();
  }
  function tickets() {
    var box = $('#cards'), film = scene === 'film'; box.innerHTML = ''; if (scene === 'figures') return;
    (film ? PLAN : SIX.map(function (a) { return ['hattie', a]; })).forEach(function (p, i) {
      var e = document.createElement(film ? 'div' : 'button'), c = CC.F[p[0]].card || CC.F[p[0]].col; e.className = 'card' + (film ? '' : ' up'); if (film) e.style.setProperty('--c', c); e.innerHTML = '<img alt="" src="' + photo(p[0], p[1]) + '"><b>' + WORD[p[1]] + '</b>' + (film ? '<i class="' + (i === 1 || i === 3 ? 'dark' : '') + '">' + (i + 1) + '</i>' : '');
      if (!film) { e.setAttribute('aria-pressed', false); e.onclick = function () { picked = i; $('#say').textContent = ['Up or down goes into your plan.', 'A run along the train goes in.', 'A pillow for a neighbour goes in.', 'One cork for the next wagon goes in.', 'Quick paws: one grab goes in.', 'You will move the guard one wagon.'][i]; fan(); }; } box.appendChild(e);
    }); if (!film) fan();
  }
  function fan() { document.querySelectorAll('.card').forEach(function (e, i) { var k = tall ? i % 3 - 1 : i - 2.5, a = k * (tall ? 4 : 5), y = k * k * (tall ? 7 : 7), on = i === picked; e.setAttribute('aria-pressed', on); e.style.transform = 'translateY(' + (y - (on ? (tall ? 14 : 34) : 0)) + 'px) rotate(' + (on ? 0 : a) + 'deg)'; }); }

  /* ---- running ---- */
  function drop(o) { o.traverse(function (x) { if (x.geometry) x.geometry.dispose(); }); }
  function stage() {
    W = innerWidth; H = innerHeight; tall = W < H * 1.05; document.body.className = scene; if (!r) { r = new T.WebGLRenderer({ canvas: $('#film'), antialias: true, alpha: true, powerPreference: 'low-power' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.info.autoReset = false; }
    if (S) { drop(S); back.material.uniforms.c.value.dispose(); back.material.uniforms.d.value.dispose(); }
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(W, H, false); S = new T.Scene(); var world = new T.Scene(), env = S.environment = world.environment = room();
    set = CS.build(tall, K.material()); P = set.P; world.add(set.m); CS.lights(world, P, true, 2048); CS.lights(S, P, false, W > 900 ? 2048 : 1024);
    var foot = window.innerHeight - ($('#cards').getBoundingClientRect().bottom), hh = parseFloat(getComputedStyle(document.body).getPropertyValue('--h')), low = scene === 'choose' ? foot + (tall ? hh * 2 + 24 : hh + 40) : foot + hh + (tall ? 6 : 0);
    if (scene === 'figures') low = tall ? 80 : 110; frame(P.dir, P.fit, tall ? 20 : 22, [tall ? 4 : 20, low]); S.add(still(world)); drop(world);
    Object.keys(CC.F).forEach(function (id) { var f = figs[id] = CC.build(id, K.material()); S.add(f.m); });
    props.stars = one(function (b) { for (var i = 0; i < 5; i++) { var a = i * 1.2566, s = new T.Shape(); for (var j = 0; j < 10; j++) { var R = j % 2 ? .055 : .125; s[j ? 'lineTo' : 'moveTo'](Math.sin(j * .6283) * R, Math.cos(j * .6283) * R); } b.glow = .5; b.stuff = 1; b.add(new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }), Math.cos(a) * .48, .06 * (i % 2), Math.sin(a) * .48, '#ffd23e', { ry: 1.57 - a }); } });
    props.cork = one(function (b) { b.stuff = 5; b.can(0, 0, 0, .1, .085, .2, '#d9a566', { n: 12 }); }, 1); props.puff = one(function (b) { b.stuff = 5; [[0, 0, .28], [.24, .1, .2], [-.2, .14, .2], [.05, -.2, .18], [.1, .28, .17]].forEach(function (p) { b.lump(p[0], p[1], 0, p[2], p[2], p[2], '#fff', .15, 2, { glow: .2 }); }); });
    props.down = one(function (b) { var R = K.rand(9); for (var i = 0; i < 16; i++) b.ball((R() - .5) * 1.5, (R() - .5) * 1.1, (R() - .5) * .8, .075, .028, .05, '#fffdf5', { lo: 1, rz: R() * 3, glow: .25 }); }); props.bag = one(function (b) { CC.bag(b, 0, 0, 0, .92); }, 1);
    var ca = new K.Kit(), fl = new T.PlaneGeometry(1, 1), pl = { rx: -1.5708 }; P.C.forEach(function (c) { ca.add(fl, c[0], c[1] + .54, c[2], '#000', { rx: pl.rx, sx: 3, sy: 1.4 }); ca.add(fl, c[0], c[1] + 2.205, c[2], '#000', { rx: pl.rx, sx: 3.2, sy: 1.6 }); }); var sh = new T.Mesh(ca.geo(), new T.ShadowMaterial({ opacity: .5, color: '#1a0f24' })); sh.receiveShadow = true; S.add(sh);
    script(); tickets(); if (scene === 'figures') return parade(); if (scene === 'choose') $('#say').textContent = 'You are Hattie. What is your next plan?', says = [[0, $('#say').textContent]]; paint(reduce ? 0 : +(Q.get('t') || 0)); last = -1;
  }
  function parade() {   // everybody in a row, with names, on their own
    var ids = Object.keys(CC.F), V = new T.Vector3(); Object.keys(props).forEach(function (k) { props[k].visible = false; }); S.children.forEach(function (o) { if (o.material && o.material.isShadowMaterial) o.visible = false; }); $('#line').style.display = 'none'; back.visible = false; S.background = new T.Color('#5a76b4'); $('#names').innerHTML = ''; r.setClearColor('#5a76b4', 1);
    var col = tall ? 2 : 7, gx = tall ? 1.9 : 1.75, gy = 2.15; frame([0, .12, 1], tall ? [[-1.8, -.5, 0], [1.8, -.5, 0], [0, 3 * gy + 1.9, 0]] : [[-6, -.4, 0], [6.1, -.4, 0], [0, 1.7, 0]], 14, [16, tall ? 16 : 40]);
    ids.forEach(function (id, i) { var f = figs[id], q = CC.pose(), rw = tall ? 3 - (i >> 1) : 0; q.x = tall ? (i === 6 ? 0 : (i % 2 - .5) * gx) : (i - 3) * gx; q.y = rw * gy; q.face = id === 'toots' ? -.8 : .3; q.warm = .08; CC.wear(f, q); var e = document.createElement('div'); e.className = 'name'; e.textContent = f.d.name; $('#names').appendChild(e); V.set(q.x, q.y - .12, .3).project(cam); e.style.left = (V.x + 1) * W / 2 + 'px'; e.style.top = (1 - V.y) * H / 2 + 'px'; }); show3d();
  }
  var t0 = 0, cur = 0;
  function tick(now) {   // 24 pictures a second at most; hidden page or a still: nothing is drawn
    if (document.hidden) { t0 = 0; return; } if (!t0) t0 = now - cur * 1000; cur = ((now - t0) / 1000) % LEN; var n = Math.floor(cur * FPS);
    if (reduce) { var c = 0; CUTS.forEach(function (x, i) { if (cur >= x[0]) c = i; }); if (c !== last) { last = c; paint(CUTS[c][1]); } } else if (n !== last) { last = n; paint(n / FPS); } requestAnimationFrame(tick);
  }
  function start() { stage(); if (scene === 'film' && !Q.has('still') && !Q.has('t')) { requestAnimationFrame(tick); document.addEventListener('visibilitychange', function () { if (!document.hidden) requestAnimationFrame(tick); }); } var w; addEventListener('resize', function () { clearTimeout(w); w = setTimeout(stage, 200); }); document.documentElement.dataset.ready = 1; }
  return { start: start, seek: paint, LEN: LEN, stats: stats, get draws() { return draws; }, CUTS: CUTS };
})(CK, CC, CS);
