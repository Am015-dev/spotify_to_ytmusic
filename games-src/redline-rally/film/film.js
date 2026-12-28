/* Trial: the traced night circuit with live cars in it. Pictures and numbers come from set.py, export.py and the game's own track (circuit.json).
   ?step = the clock stands still and FILM.step(seconds) moves it (for the recorder); ?calm = as with reduced motion; ?flat = without WebGL. */
(function () {
  var q = new URLSearchParams(location.search), $ = function (s) { return document.querySelector(s); }, CALM = q.has('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches, STEP = q.has('step');
  var wide = innerWidth / innerHeight > 1.1, NAME = wide ? 'laptop' : 'phone', PAGE = wide ? [2048, 1085] : [402, 724], BIG = wide ? 1.12 : 1.5, clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); }, ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var C, K, GL = null, cars = [], T = 0, FULL = 25, CUE = [], next = 0, film = $('#film'), cine = null, dots = [], raf = 0, last = 0, calls = 0;
  function get(u, k) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r[k || 'json'](); }); }
  function pic(u) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; }); }
  function fit() { $('#fit').classList.toggle('wide', wide); var s = Math.min(innerWidth / PAGE[0], innerHeight / PAGE[1]); $('#fit').style.cssText = 'width:' + PAGE[0] + 'px;height:' + PAGE[1] + 'px;transform:scale(' + s + ') translate(-50%,-50%)'; return s; }

  /* ---------- the road, as src/track.js has it ---------- */
  function at(s) { var t = C.track, L = t.L, lo = 0, hi = t.cum.length - 1; s = ((s % L) + L) % L; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (t.cum[m] <= s) lo = m; else hi = m; } var A = t.dense[lo % t.dense.length], B = t.dense[(lo + 1) % t.dense.length], f = (s - t.cum[lo]) / Math.max(1e-6, t.cum[lo + 1] - t.cum[lo]); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; }
  function turn(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
  function ang(s) { var a = at(s - 9), b = at(s + 9); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
  function bend(s) { return turn(ang(s + 26) - ang(s - 26)) / 52; }
  function arc(p) { return (p + .5) * C.track.seg; }
  function side(l) { return l ? 24 : -24; }

  /* ---------- weight: a move is a speed curve. Nobody enters a corner faster than its bend allows, so braking begins before it ---------- */
  var GRIP = 1050, PULL = 620, STOP = 900, TOP = 760;
  function plan(c, to, o) {
    o = o || {}; var a = c.s, b = arc(to), n = Math.max(8, Math.ceil((b - a) / 5)), d = (b - a) / n, v = [], i; for (i = 0; i <= n; i++) v.push(Math.min(TOP, Math.sqrt((o.grip || GRIP) / Math.max(.0004, Math.abs(bend(a + d * i))))));
    v[0] = 0; v[n] = o.end || 0; for (i = 1; i <= n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * PULL * d)); for (i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * STOP * d));
    var t = [0]; for (i = 1; i <= n; i++) t.push(t[i - 1] + 2 * d / Math.max(12, v[i] + v[i - 1])); c.run = { a: a, d: d, t: t, k: 0, now: 0, w0: c.w, w1: o.w == null ? side(o.lane == null ? c.lane : o.lane) : o.w, then: o.then }; if (o.lane != null) c.lane = o.lane; return t[n];
  }
  function drive(c, dt) {
    var r = c.run, v0 = c.v; if (r) {
      r.now += dt; while (r.k < r.t.length - 2 && r.t[r.k + 1] < r.now) r.k++; var f = clamp((r.now - r.t[r.k]) / Math.max(1e-6, r.t[r.k + 1] - r.t[r.k]), 0, 1), s = r.a + r.d * (r.k + f), u = (s - r.a) / (r.d * (r.t.length - 1)); c.v = dt ? (s - c.s) / dt : c.v; c.s = s; c.w = r.w0 + (r.w1 - r.w0) * ease(u * 1.6);
      if (r.now >= r.t[r.t.length - 1]) { c.run = null; if (r.then) r.then(); else c.v = 0; }
    } else if (c.spin) {   /* thrown off the line: it turns once, slides out, touches the barrier, comes to rest, then rolls back before the corner line */
      var z = c.spin; z.t += dt; u = clamp(z.t / 1.7, 0, 1); var e = 1 - Math.pow(1 - u, 2.4); if (u < 1) { s = z.s + 210 * e; c.v = dt ? (s - c.s) / dt : 0; c.s = s; c.w = z.w + z.out * 34 * Math.sin(Math.min(1, u * 1.7) * Math.PI / 2); c.yaw = z.out * -6.2832 * e; if (!z.hit && u > .3) { z.hit = 1; shake(.5); sparks(c, z.out, 34); } }
      else { u = ease((z.t - 1.85) / 1); c.yaw = 0; s = z.s + 210 + (z.back - z.s - 210) * u; c.v = 0; c.s = s; c.w = z.w + z.out * 34 * (1 - u); if (u >= 1) c.spin = null; }
    }
    if (!dt) return; var k = bend(c.s + 18), lat = c.v * c.v * k, acc = clamp((c.v - v0) / dt, -1500, 1500), g = function (n, want, stiff, damp) { c[n + 'v'] += ((want - c[n]) * stiff - c[n + 'v'] * damp) * dt; c[n] += c[n + 'v'] * dt; };
    g('roll', clamp(lat / 1050, -1.2, 1.2) * .085, 120, 9); g('nose', clamp(acc / 900, -1, 1) * .032, 150, 10); g('drift', c.spin ? 0 : clamp(lat / 1050, -1.2, 1.2) * .2, 46, 8); c.brake = c.run && acc < -160 || c.spin && c.spin.t < 1.8; c.spun += c.v * dt / (c.head.wr * BIG);
    if (!CALM && c.v > 130) for (i = 0; i < 2; i++) if (rnd() < c.v / 620) { var back = [-34, 0], h = where(c), i; var x = h.x - Math.cos(h.a) * 38 * BIG + (rnd() - .5) * 22, zz = h.z - Math.sin(h.a) * 38 * BIG + (rnd() - .5) * 22; bit(x, 4, zz, Math.cos(h.a) * c.v * .32 + (rnd() - .5) * 40, 26 + rnd() * 40, Math.sin(h.a) * c.v * .32 + (rnd() - .5) * 40, .5 + rnd() * .35, 13 + rnd() * 9, 0); }
  }
  function where(c) { var p = at(c.s), a = ang(c.s); return { x: p[0] - Math.sin(a) * c.w, z: p[1] + Math.cos(a) * c.w, a: a + c.yaw + c.drift }; }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  /* ---------- drops and sparks: one cloud of points ---------- */
  var MAX = 260, bits = [], quake = 0; function bit(x, y, z, vx, vy, vz, life, size, hot) { if (bits.length < MAX) bits.push({ p: [x, y, z], v: [vx, vy, vz], t: 0, life: life, size: size, hot: hot }); }
  function shake(k) { quake = CALM ? 0 : k; }
  function sparks(c, out, n) { if (CALM) return; var h = where(c), t = ang(c.s), x = h.x - Math.sin(t) * out * 22 * BIG, z = h.z + Math.cos(t) * out * 22 * BIG; for (var i = 0; i < n; i++) { var e = rnd() * 260 + 60, a = t + (rnd() - .5) * 1.1; bit(x, 9, z, Math.cos(a) * e + Math.sin(t) * out * 90 * rnd(), 40 + rnd() * 190, Math.sin(a) * e - Math.cos(t) * out * 90 * rnd(), .3 + rnd() * .5, 3.2 + rnd() * 2, 1); } }
  function float(dt) { quake *= Math.exp(-dt * 7); bits = bits.filter(function (b) { b.t += dt; if (b.t > b.life) return false; b.v[1] -= (b.hot ? 620 : 70) * dt; for (var i = 0; i < 3; i++) { if (!b.hot) b.v[i] *= Math.exp(-dt * 2.6); b.p[i] += b.v[i] * dt; } if (b.p[1] < 1) { b.p[1] = 1; b.v[1] *= -.35; } return true; }); }

  /* ---------- the picture's own light on live things ---------- */
  var TONE = 'vec3 tone(vec3 x){x=max(x,0.);float m=max(x.r,max(x.g,x.b));x+=max(m-1.2,0.)*.1;x=x*(2.2*x+.06)/(x*(2.1*x+.62)+.14);return pow(clamp(x,0.,1.),vec3(.4545));}uniform sampler2D uMask;uniform vec2 uRes;vec2 mask(){return texture2D(uMask,gl_FragCoord.xy/uRes).rg;}';
  function gl3(bin, mask, env, light) {
    var X = THREE, c = C.cam[NAME], cv = document.createElement('canvas'), r = new X.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: STEP }); r.autoClear = false; r.info.autoReset = false; r.setClearColor(0, 0); cv.setAttribute('aria-hidden', 'true'); $('#zoom').appendChild(cv);
    var cam = new X.PerspectiveCamera(c.fov, c.w / c.h, 40, 6000), M = new X.Matrix4().fromArray(c.m), sc = new X.Scene(), mir = new X.Scene(), low = new X.Scene(), res = new X.Vector2(), U0 = { uMask: { value: tex(mask) }, uRes: { value: res } }; M.decompose(cam.position, cam.quaternion, cam.scale); cam.updateMatrixWorld();
    function tex(i) { var t = new X.Texture(i); t.minFilter = X.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
    function px(i) { var k = document.createElement('canvas'), g = k.getContext('2d'); k.width = i.width; k.height = i.height; g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }
    var ep = px(env), et = new Uint16Array(ep.length), i; for (i = 0; i < ep.length; i++) et[i] = X.DataUtils.toHalfFloat(i % 4 === 3 ? 1 : 8 * Math.pow(ep[i] / 255, 2.2)); et = new X.DataTexture(et, env.width, env.height, X.RGBAFormat, X.HalfFloatType); et.minFilter = X.LinearMipmapLinearFilter; et.magFilter = X.LinearFilter; et.wrapS = X.RepeatWrapping; et.generateMipmaps = true; et.needsUpdate = true;
    var lp = px(light); function lit(x, z) { var a = clamp(Math.round((x + 100) / 2100 * light.width), 0, light.width - 1), b = clamp(Math.round((z + 100) / 1400 * light.height), 0, light.height - 1), k = (b * light.width + a) * 4; return [0, 1, 2].map(function (j) { return 8 * Math.pow(lp[k + j] / 255, 2.2); }); }
    var over = { transparent: true, depthWrite: false, blending: X.CustomBlending, blendSrc: X.OneFactor, blendDst: X.OneMinusSrcAlphaFactor };
    function paint(raw, light, lamp) { return new X.ShaderMaterial(Object.assign({}, over, { depthWrite: true, uniforms: { uEnv: { value: et }, uL: light, uB: lamp, uMask: U0.uMask, uRes: U0.uRes }, vertexShader: 'attribute vec4 tint;attribute float kind;varying vec3 vN,vP;varying vec4 vC;varying float vK;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;vC=tint;vK=kind;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: TONE + 'uniform sampler2D uEnv;uniform vec3 uL;uniform float uB;varying vec3 vN,vP;varying vec4 vC;varying float vK;vec3 env(vec3 d,float l){return textureLod(uEnv,vec2(atan(d.z,d.x)*.15915+.5,.5-asin(clamp(d.y,-1.,1.))*.31831),l).rgb;}void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);' + (raw ? 'V.y=-V.y;' : '') + 'if(dot(N,V)<0.)N=-N;vec3 a=pow(vC.rgb,vec3(2.2));float r=vC.a;float f=.05+.95*pow(1.-max(dot(N,V),0.),5.);f*=1.-r*.7;vec3 R=reflect(-V,N);vec3 H=normalize(V+normalize(vec3(.25,1.,-.2)));float k=pow(max(dot(N,H),0.),mix(220.,12.,r))*(1.6-r*1.4);vec3 c=a*(uL*(.30+.78*max(N.y,0.))+env(N,5.)*.55)+env(R,r*7.)*f*2.2+uL*k*1.5;if(vK>1.5)c=vec3(16.,12.,7.);else if(vK>.5)c=vec3(9.,.35,.12)*(1.+uB*2.);' + (raw ? 'gl_FragColor=vec4(c,1.);' : 'float o=1.-mask().g;gl_FragColor=vec4(tone(c)*o,o);') + '}' })); }
    var dv = new DataView(bin), hl = dv.getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, hl))), off = 4 + hl;
    function geo(p) { var g = new X.BufferGeometry(), n = p[1], P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Uint8Array(n * 4), I = new Float32Array(n); for (var i = 0; i < n; i++) { var o = off + p[0] + i * 16; for (var j = 0; j < 3; j++) { P[i * 3 + j] = dv.getInt16(o + j * 2, true) / 256; N[i * 3 + j] = dv.getInt8(o + 6 + j) / 127; } I[i] = dv.getUint8(o + 9); for (j = 0; j < 4; j++) Q[i * 4 + j] = dv.getUint8(o + 10 + j); } g.setAttribute('position', new X.BufferAttribute(P, 3)); g.setAttribute('normal', new X.BufferAttribute(N, 3)); g.setAttribute('tint', new X.BufferAttribute(Q, 4, true)); g.setAttribute('kind', new X.BufferAttribute(I, 1)); g.setIndex(new X.BufferAttribute(new Uint16Array(bin.slice(off + p[2], off + p[2] + p[3] * 2)), 1)); return g; }
    function decal(w, h, frag, u, order) { var g = new X.PlaneGeometry(w, h); g.rotateX(-Math.PI / 2); var m = new X.Mesh(g, new X.ShaderMaterial(Object.assign({}, over, { depthTest: false, uniforms: Object.assign({ uMask: U0.uMask, uRes: U0.uRes }, u), vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: TONE + 'varying vec2 v;uniform float uB;uniform vec3 uL;void main(){vec2 m=mask();' + frag + 'gl_FragColor*=1.-m.g;}' }))); m.frustumCulled = false; m.renderOrder = order; sc.add(m); return m; }
    var models = head.map(function (h, n) {
      var G = h.parts.map(geo), L = { value: new X.Vector3() }, B = { value: 0 }, a = body(paint(false, L, B)), b = body(paint(true, L, B)); sc.add(a.g); var flip = new X.Group(); flip.scale.y = -1; flip.add(b.g); mir.add(flip);
      function body(m) { var g = new X.Group(), lean = new X.Group(), w = [], put = function (q, to, x, y, z) { var e = new X.Mesh(q, m); e.position.set(x, y, z); e.frustumCulled = false; e.renderOrder = 5; to.add(e); return e; }; g.rotation.order = lean.rotation.order = 'YZX'; g.scale.setScalar(BIG); g.add(lean); put(G[0], lean, 0, 0, 0); w.push(put(G[1], g, h.W[0], h.wr, 0), put(G[2], g, h.W[1], h.wr, -h.W[2]), put(G[3], g, h.W[1], h.wr, h.W[2])); return { g: g, lean: lean, w: w }; }
      var u = { uB: B, uL: L };
      return { head: h, a: a, b: b, L: L.value, B: B, shade: decal(118 * BIG, 66 * BIG, 'vec2 q=abs(v);float d=length(max(q-vec2(.72,.5),0.)/vec2(.28,.5));gl_FragColor=vec4(0.,0.,0.,.86*smoothstep(1.,0.,d));', u, 1),
        beam: decal(330, 190, 'float x=v.x*.5+.5;float w=abs(v.y)/(.16+x*.8);float k=smoothstep(1.,.1,w)*smoothstep(0.,.09,x)*pow(1.-x,1.7);gl_FragColor=vec4(tone(vec3(1.,.72,.4)*k*(.32+m.r*.5))*smoothstep(0.,.25,k),0.);', u, 2), tail: decal(150, 110, 'float k=pow(max(0.,1.-length(v)),2.);gl_FragColor=vec4(vec3(1.,.05,.03)*k*(.32+.55*uB)*(.6+.9*m.r),0.);', u, 2) };
    });
    var rt = new X.WebGLRenderTarget(8, 8, { type: X.HalfFloatType, minFilter: X.LinearMipmapLinearFilter, generateMipmaps: true }), qg = new X.PlaneGeometry(2, 2), glass = new X.Mesh(qg, new X.ShaderMaterial(Object.assign({}, over, { depthTest: false, uniforms: { uR: { value: rt.texture }, uMask: U0.uMask, uRes: U0.uRes }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: TONE + 'uniform sampler2D uR;void main(){vec2 m=mask(),p=gl_FragCoord.xy/uRes;vec4 c=textureLod(uR,p,mix(3.2,.4,m.r));float k=mix(.10,.42,m.r);gl_FragColor=vec4(tone(c.rgb*k)*min(1.,c.a*1.6),c.a*k*.8)*(1.-m.g);}' }))); glass.frustumCulled = false; glass.renderOrder = 3; sc.add(glass);
    /* points: spray (covers), sparks and halos (add light) */
    var N = MAX + 24, pg = new X.BufferGeometry(), pp = new Float32Array(N * 3), pc = new Float32Array(N * 4), ps = new Float32Array(N); pg.setAttribute('position', new X.BufferAttribute(pp, 3)); pg.setAttribute('tint', new X.BufferAttribute(pc, 4)); pg.setAttribute('size', new X.BufferAttribute(ps, 1)); var pts = new X.Points(pg, new X.ShaderMaterial(Object.assign({}, over, { uniforms: { uMask: U0.uMask, uRes: U0.uRes, uF: { value: 1 / Math.tan(c.fov * Math.PI / 360) } }, vertexShader: 'attribute vec4 tint;attribute float size;varying vec4 vC;uniform vec2 uRes;uniform float uF;void main(){vC=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.5,size*uF*uRes.y/gl_Position.w);}', fragmentShader: TONE + 'varying vec4 vC;void main(){float d=length(gl_PointCoord*2.-1.),k=vC.a>0.?pow(max(0.,1.-d),1.4):pow(max(0.,1.-d),2.6)+smoothstep(.32,.1,d)*.8;gl_FragColor=vec4(vC.rgb*k,vC.a*k)*(1.-mask().g);}' }))); pts.frustumCulled = false; pts.renderOrder = 8; sc.add(pts);
    var ways = new X.InstancedMesh(new X.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new X.ShaderMaterial(Object.assign({}, over, { depthTest: false, uniforms: U0, vertexShader: 'varying vec3 c;void main(){c=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: TONE + 'varying vec3 c;void main(){float o=.94*(1.-mask().g);gl_FragColor=vec4(c*o,o);}' })), 48); ways.setColorAt(0, new X.Color()); ways.renderOrder = 4; ways.frustumCulled = false; ways.count = 0; sc.add(ways);
    function size() { var s = fit(), k = Math.min(devicePixelRatio || 1, 2) * (wide ? Math.min(1, s) : s); r.setPixelRatio(1); r.setSize(Math.round(c.w * k), Math.round(c.h * k), false); res.set(cv.width, cv.height); rt.setSize(cv.width >> 1, cv.height >> 1); }
    size(); addEventListener('resize', function () { size(); draw(); });
    return function () {
      var n = 0, put = function (x, y, z, s, R, G, B, A) { if (n >= N) return; pp.set([x, y, z], n * 3); pc.set([R, G, B, A], n * 4); ps[n++] = s; };
      cars.forEach(function (o, i) {
        var m = models[i], h = where(o), l = lit(h.x, h.z), C1 = Math.cos(h.a), S1 = Math.sin(h.a); m.L.set(l[0], l[1], l[2]); m.B.value = o.brake ? 1 : 0; [m.a, m.b].forEach(function (b) { b.g.position.set(h.x, 0, h.z); b.g.rotation.y = -h.a; b.lean.rotation.set(-o.roll, 0, o.nose); b.w.forEach(function (w, j) { w.rotation.set(0, j ? -clamp(o.steer, -.5, .5) : 0, -o.spun, 'YZX'); }); });
        m.shade.position.set(h.x, 0, h.z); m.shade.rotation.y = -h.a; m.beam.position.set(h.x + C1 * (165 + 46 * BIG), 0, h.z + S1 * (165 + 46 * BIG)); m.beam.rotation.y = -h.a; m.tail.position.set(h.x - C1 * (50 * BIG + 30), 0, h.z - S1 * (50 * BIG + 30)); m.tail.rotation.y = -h.a;
        [-1, 1].forEach(function (k) { var t = m.head.tail, q = m.head.head, b = o.brake ? 1.5 : .8; put(h.x + (C1 * t[0] - S1 * t[2] * k) * BIG, t[1] * BIG, h.z + (S1 * t[0] + C1 * t[2] * k) * BIG, (o.brake ? 30 : 19) * BIG, .95 * b, .10 * b, .05 * b, 0); put(h.x + (C1 * q[0] - S1 * q[2] * k) * BIG, q[1] * BIG, h.z + (S1 * q[0] + C1 * q[2] * k) * BIG, 20 * BIG, .85, .66, .42, 0); });
      });
      bits.forEach(function (b) { var u = b.t / b.life; if (b.hot) put(b.p[0], b.p[1], b.p[2], b.size * 2.4, 1.3 * (1 - u), .8 * (1 - u), .3 * (1 - u), 0); else { var l = lit(b.p[0], b.p[2]), a = .17 * (1 - u) * Math.min(1, u * 6); put(b.p[0], b.p[1], b.p[2], b.size * (1 + u * 2.4), a * clamp(.34 + l[0] * .55, 0, 1), a * clamp(.36 + l[1] * .55, 0, 1), a * clamp(.42 + l[2] * .55, 0, 1), a); } });
      pg.setDrawRange(0, n); ['position', 'tint', 'size'].forEach(function (k) { pg.attributes[k].needsUpdate = true; });
      var me = new X.Matrix4(), col = new X.Color(); ways.count = dots.length; dots.forEach(function (d, i) { me.makeScale(d[2], 1, d[2]); me.setPosition(d[0], 0, d[1]); ways.setMatrixAt(i, me); ways.setColorAt(i, col.setRGB(d[3] ? 1 : 1, d[3] ? .78 : .96, d[3] ? .16 : .87)); }); ways.instanceMatrix.needsUpdate = true; if (ways.instanceColor) ways.instanceColor.needsUpdate = true;
      r.info.reset(); r.setRenderTarget(rt); r.clear(); r.render(mir, cam); r.setRenderTarget(null); r.clear(); r.render(sc, cam); calls = r.info.render.calls + ' calls, ' + r.info.render.triangles + ' triangles';
    };
  }
  /* no WebGL: the same still picture with flat pieces */
  function spot(x, y, z) { var c = C.cam[NAME], m = c.m, f = 1 / Math.tan(c.fov * Math.PI / 360), d = [x - m[12], y - m[13], z - m[14]], v = [0, 4, 8].map(function (k) { return d[0] * m[k] + d[1] * m[k + 1] + d[2] * m[k + 2]; }); return [c.w / 2 + v[0] / -v[2] * f * c.h / 2, c.h / 2 - v[1] / -v[2] * f * c.h / 2]; }
  function flat() { var el = cars.map(function (o, i) { var e = document.createElement('span'); e.className = 'piece'; e.style.background = C.track.cols[i]; $('#zoom').appendChild(e); return e; }); return function () { cars.forEach(function (o, i) { var h = where(o), a = spot(h.x, 10, h.z); el[i].style.left = a[0] + 'px'; el[i].style.top = a[1] + 'px'; }); }; }
  function draw() { if (GL) GL(); if (cars[0].v != null) { var h = where(cars[0]), a = spot(h.x, 34 * BIG, h.z); $('#mine').style.transform = 'translate(' + a[0] + 'px,' + a[1] + 'px)'; } var s = quake; $('#view').style.transform = s > .02 ? 'translate(' + Math.sin(T * 90) * 5 * s + 'px,' + Math.cos(T * 77) * 4 * s + 'px)' : ''; }

  /* ---------- the loop ---------- */
  function way(c, to) { dots = []; for (var p = Math.round(c.s / C.track.seg - .5) + 1, n = 1; p <= to; p++, n++) { var s = arc(p), q = at(s), a = ang(s); dots.push([q[0] - Math.sin(a) * c.w, q[1] + Math.cos(a) * c.w, (n % 5 ? 9 : 12) * (wide ? 1 : 1.35), n % 5 === 0]); } }
  /* seats: 0 = me, red 7; 1 blue 3; 2 green 12; 3 gold 9; 4 violet 21; 5 grey 5 */
  function start() { var P = [6, 8, 4, 10, 2, 0], L = [1, 0, 0, 1, 1, 0]; cars.forEach(function (c, i) { Object.assign(c, { s: arc(P[i]), lane: L[i], w: side(L[i]), v: 0, yaw: 0, roll: 0, rollv: 0, nose: 0, nosev: 0, drift: 0, driftv: 0, spun: 0, steer: 0, brake: false, run: null, spin: null }); }); bits = []; quake = 0; next = 0; seed = 7; cine = null; way(cars[0], 14); }
  function script() {
    var go = function (t, i, to, o) { CUE.push([t, function () { if (!i) dots = []; plan(cars[i], to, o); }]); };
    go(1.3, 3, 18); go(1.7, 1, 16); go(2.15, 0, 14); go(2.6, 2, 10, { lane: 0 }); go(3.1, 4, 8); go(3.6, 5, 6);
    CUE.push([5.6, function () { way(cars[0], 27); }]); go(6.2, 3, 31); go(6.5, 1, 29); go(6.9, 0, 27);
    go(7.2, 2, 12.4, { grip: 9000, end: 560, then: function () { var c = cars[2], k = bend(c.s); c.spin = { t: 0, s: c.s, w: c.w, out: k > 0 ? -1 : 1, back: arc(11) }; } });
    go(11.2, 4, 10, { w: 24 }); CUE.push([10.6, function () { way(cars[0], 37); }]);
    go(11.5, 3, 44); go(12.0, 1, 34, { lane: 1 }); go(12.25, 0, 33, { lane: 0 });
    CUE.push([FILM.cut, function () { open(); }]); go(19.7, 5, 9); go(19.3, 2, 20); go(20.0, 4, 17);
    CUE.sort(function (a, b) { return a[0] - b[0]; });
  }
  function open() { var p = at(arc(33)); cine = { t: 0, x: p[0], z: p[1], len: 4.6 }; if (!CALM) film.style.visibility = 'visible'; $('#skip').hidden = false; if (!STEP && !CALM) film.play().catch(function () { }); }
  function show() {   /* the picture runs into the corner, the film takes over there and gives the corner back */
    var z = $('#zoom'), c = cine; if (!c) { z.style.transform = ''; film.style.opacity = 0; film.style.visibility = 'hidden'; $('#skip').hidden = true; $('#rain').style.opacity = ''; return; }
    var v = C.cam[NAME], a = .5, u = ease(c.t / a) * ease((a * 2 + c.len - c.t) / a), k = 1 + 2.6 * u, e = spot(c.x, 0, c.z), X = e[0] - v.w / 2, Y = e[1] - v.h / 2; z.style.transform = CALM ? '' : 'translate(' + -X * (k - 1) + 'px,' + -Y * (k - 1) + 'px) scale(' + k + ')'; film.style.opacity = CALM ? 0 : ease((c.t - .25) / .3) * ease((a * 2 + c.len - c.t - .2) / .3); $('#rain').style.opacity = 1 - film.style.opacity;
    if (!c.swap && c.t > 1) { c.swap = 1; cars[0].run = cars[1].run = null; Object.assign(cars[1], { s: arc(33.6), w: 24, lane: 1, v: 0 }); Object.assign(cars[0], { s: arc(34.9), w: -24, lane: 0, v: 0 }); }
    if (c.swap === 1 && c.t > a + c.len) { c.swap = 2; plan(cars[0], 37); plan(cars[1], 35); }
  }
  function tick(dt) {
    T += dt; while (next < CUE.length && CUE[next][0] <= T) CUE[next++][1](); cars.forEach(function (c) { drive(c, dt); var w = c.run || c.spin ? Math.max(-.5, Math.min(.5, bend(c.s + 40) * 60)) : 0; c.steer += (w - c.steer) * Math.min(1, dt * 8); }); float(dt);
    if (cine) { cine.t += dt; if (cine.t > cine.len + 1) cine = null; show(); } if (T >= FULL) { T = 0; start(); show(); } $('#zoom').querySelectorAll('canvas,.piece,#mine').forEach(function (e) { e.style.opacity = ease(T / .35) * ease((FULL - T) / .35); });
  }
  function busy() { return cine || bits.length || quake > .02 || cars.some(function (c) { return c.run || c.spin || Math.abs(c.roll) + Math.abs(c.nose) + Math.abs(c.drift) > .0006; }); }
  var drawn = -1; function loop(now) { raf = requestAnimationFrame(loop); var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; var was = busy(), d0 = dots; tick(dt); if (was || busy() || d0 !== dots || drawn < 2) { draw(); drawn++; } }
  function rain() {   /* two tiles of drops drawn once; the page only slides them */
    document.querySelectorAll('#rain i').forEach(function (e, j) { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 192 * 2; g.scale(2, 2); g.lineCap = 'round'; for (var i = 0; i < 34 - j * 12; i++) { var x = rnd() * 192, y = rnd() * 192, l = 9 + rnd() * 15 + j * 9; for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var q = g.createLinearGradient(x, y, x - l / 8, y + l); q.addColorStop(0, 'rgba(200,220,255,0)'); q.addColorStop(1, 'rgba(214,228,255,' + (.35 + rnd() * .1) + ')'); g.strokeStyle = q; g.lineWidth = .7 + j * .4; g.save(); g.translate(a * 192, b * 192); g.beginPath(); g.moveTo(x, y); g.lineTo(x - l / 8, y + l); g.stroke(); g.restore(); } } e.style.background = 'url(' + c.toDataURL() + ') 0 0/192px 192px'; });
    var on = !CALM, b = $('#wet'), set = function () { $('#fit').classList.toggle('dry', !on); b.textContent = on ? 'Rain on' : 'Rain off'; b.setAttribute('aria-pressed', on); }; b.onclick = function () { on = !on; set(); }; set();
  }
  var FILM = window.FILM = { cut: 13.05, step: function (dt) { tick(dt); draw(); document.getAnimations().forEach(function (a) { a.pause(); a.currentTime = T * 1000; }); if (!cine || CALM) return Promise.resolve(); return new Promise(function (ok) { var t = clamp(cine.t - .35, 0, film.duration - .02 || 0); if (Math.abs(film.currentTime - t) < .004) return ok(); film.onseeked = ok; film.currentTime = t; }); }, info: function () { return { T: T, calls: calls, busy: !!busy(), cars: cars.map(function (c) { return [+(c.s / C.track.seg - .5).toFixed(2), Math.round(c.v)]; }) }; } };
  $('#skip').onclick = function () { if (cine) { cine.t = Math.max(cine.t, cine.len + .5); film.pause(); } };
  $('#set').src = 'set-' + NAME + '.webp'; $('#hud').src = 'hud-' + NAME + '.webp'; fit(); addEventListener('resize', fit);
  film.src = 'moment-' + NAME + '.mp4'; if (STEP) film.preload = 'auto';
  Promise.all([get('circuit.json'), get('cars.bin', 'arrayBuffer'), pic('mask-' + NAME + '.webp'), pic('env.webp'), pic('light.webp')]).then(function (a) {
    C = a[0]; var v = $('#view'), c = C.cam[NAME]; v.style.width = c.w + 'px'; v.style.height = c.h + 'px'; $('#bar').style.top = wide ? '74px' : '118px'; for (var i = 0; i < 6; i++) cars.push({ head: { wr: 10.5 } }); start(); script(); rain(); if (q.has('flat')) GL = flat(); else try { GL = gl3(a[1], a[2], a[3], a[4]); } catch (e) { console.warn('flat pieces: ' + e.message); GL = flat(); } draw(); FILM.ready = true; if (!STEP) requestAnimationFrame(loop);
  });
})();
