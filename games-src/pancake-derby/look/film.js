/* Pancake Derby look: the camera, the still picture with its depth, the race and the bet. */
(function () {
  var PD = window.PD, T = PD.T, S = PD.set, Q = new URLSearchParams(location.search), $ = function (s) { return document.querySelector(s); }, lerp = PD.lerp, ease = PD.ease, clamp = PD.clamp;
  var K = 1.15, HS = PD.H * K, LEG = .3, UPR = LEG + PD.R * K * .86, LEN = 26, ROUNDS = 3, r, cam, stat, dyn, cast, sun, quad, rt, tall, W, H, scene = Q.get('scene') || 'race', still = Q.has('reduce') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  var LOOK = window.LOOK = { draws: 0, LEN: LEN };

  /* the leg: butter on 10, syrup on 8 */
  var START = { 6: ['cocoa', 'rosie'], 7: ['matcha'], 9: ['beryl', 'sid'], 11: ['bert'], 14: ['rita'] };
  var ROLL = [{ t: 3, who: 'cocoa', n: 2 }, { t: 9.2, who: 'matcha', n: 3 }, { t: 16.6, who: 'bert', n: 3 }];
  var MOVE = [{ t: 5, who: 'cocoa', st: [['hop', 7, .55], ['hop', 8, .55], ['stick', 7, .95], ['hop', 7, .5]] }, { t: 11.2, who: 'matcha', st: [['hop', 8, .55], ['hop', 9, .6], ['hop', 10, .6], ['slide', 11, .8]] }, { t: 18.6, who: 'bert', st: [['hop', 10, .55], ['hop', 9, .6], ['hop', 8, .6], ['stick', 9, .85], ['hop', 7, .5]] }];
  var SAY = [[0, 'You bet on Rosie Jam. She starts last.'], [3, 'Big Cocoa rolls 2.'], [5, 'Rosie Jam rides along for free.'], [6.1, 'Syrup! One slice back.'], [7.55, 'Mellow Matcha did not ask for this.'], [9.2, 'Mellow Matcha rolls 3.'], [11.2, 'Two on top, and off we go.'], [12.95, 'Butter! One slice further.'], [13.85, 'From last to first, lying down!'], [16.6, 'Backward Bert rolls 3. Oh no.'], [18.6, 'Waffles walk the wrong way.'], [20.35, 'Syrup! One slice back.'], [21.7, 'Sour Sid leads. He never moved.']];
  var STILLS = [0.6, 4.7, 6.8, 8.6, 10.9, 13.2, 15.2, 18.3, 19.6, 20.8, 24];

  function aim(kind, i, n) { var solo = n === 1; return { y: solo ? UPR : LEG + HS / 2 + i * HS, flat: solo ? 0 : 1, load: solo || i === n - 1 ? 0 : 1, ride: i ? 1 : 0 }; }
  function cur(a, t) { var k = ease((t - a.T) / .3), o = {}; for (var q in a.tar) o[q] = lerp(a.old[q], a.tar[q], k); return o; }
  function restack(st, A, L, t, dy) { L.forEach(function (id, i) { var a = A[id], o = cur(a, t); o.y += dy || 0; a.old = o; a.tar = aim(0, i, L.length); a.T = t; a.i = i; a.n = L.length; }); }

  /* play the leg again from the start up to second t */
  function at(t) {
    var st = {}, A = {}, k, land = {}, go = null, fx = { butter: null, strand: 0 };
    for (k in START) { st[k] = START[k].slice(); st[k].forEach(function (id, i) { A[id] = { slot: +k, tar: aim(0, i, st[k].length), old: aim(0, i, st[k].length), T: -9, i: i, n: st[k].length }; }); }
    MOVE.forEach(function (m) {
      if (t < m.t) return; var a = A[m.who], from = a.slot, L = st[from], i = L.indexOf(m.who), g = L.splice(i), y0 = i ? LEG + i * HS : 0, T0 = m.t, s = from, dir = m.who === 'bert' || m.who === 'rita' ? -1 : 1, done = true;
      restack(st, A, L, m.t); restack(st, A, g, m.t, -y0); g.forEach(function (id) { A[id].slot = null; });
      for (var j = 0; j < m.st.length; j++) {
        var q = m.st[j], u = (t - T0) / q[2], occ = (st[q[1]] || []).length, y1 = q[0] === 'stick' ? 0 : occ ? LEG + occ * HS : 0, last = j === m.st.length - 1;
        if (q[0] === 'slide') fx.butter = t - T0;
        if (u < 1) { done = false; var e = u, y, sl;
          if (q[0] === 'hop') { e = clamp((u - .12) / .88); y = lerp(y0, y1, e) + Math.sin(e * Math.PI) * (.42 + Math.abs(y1 - y0) * .45); sl = lerp(s, q[1], e); }
          else if (q[0] === 'slide') { sl = lerp(s, q[1], Math.pow(u, .8)); y = lerp(0, y1, ease((u - .35) / .5)) + Math.sin(clamp((u - .3) / .7) * Math.PI) * .5; }
          else { var pull = u < .8 ? ease(u / .7) : 1 - ease((u - .8) / .2) * 1.0; sl = s + dir * pull * .34 * (q[1] > s ? dir : 1) * (dir < 0 ? 1 : 1); sl = s + dir * pull * .34; y = pull * .16 + .02 * Math.sin(t * 60) * pull; fx.strand = pull; }
          go = { g: g, slot: sl, y: y, u: u, type: q[0], dir: dir, T: T0, who: m.who }; break; }
        land[q[1] + '|' + j + m.t] = 0; T0 += q[2]; s = q[1]; y0 = y1; fx.hit = { slot: s, T: T0 };
      }
      if (done) { var tgt = st[s] || (st[s] = []), n = tgt.length; restack(st, A, tgt, T0); g.forEach(function (id) { var o = cur(A[id], T0); o.y += y0; A[id].old = o; A[id].T = T0; tgt.push(id); }); tgt.forEach(function (id, i) { var a = A[id]; a.tar = aim(0, i, tgt.length); a.i = i; a.n = tgt.length; a.slot = s; }); fx.land = { slot: s, T: T0, n: n }; }
    });
    return { st: st, A: A, go: go, fx: fx };
  }
  function said(t) { var s = ''; SAY.forEach(function (q) { if (t >= q[0]) s = q[1]; }); return s; }

  var prop = {};
  function props() {
    /* egg cup: stripes, on a foot */
    var g = PD.lathe([[.01, 0], [.3, 0], [.34, .05], [.14, .16], [.12, .3], [.3, .42], [.46, .66], [.48, .95], [.43, .95], [.38, .68], [.01, .55]], 44); PD.paint(g, function (c, x, y) { c.set(y > .58 && y < .68 || y > .76 && y < .84 ? '#c4200f' : y < .06 ? '#c4200f' : '#fffaf0'); });
    prop.cup = new T.Mesh(g, PD.gloss()); prop.die = {}; prop.cup.castShadow = true; dyn.add(prop.cup);
    ROLL.forEach(function (q) {
      var w = PD.WHO[q.who], t = PD.canvas(768, 256, function (c) { [q.n, q.n % 3 + 1, (q.n + 1) % 3 + 1].forEach(function (v, i) { c.fillStyle = w.waffle ? '#f0b24e' : w.rim; c.fillRect(i * 256, 0, 256, 256); for (var k = 0; k < 500; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.22)' : 'rgba(60,20,0,.07)'; c.fillRect(i * 256 + PD.rnd() * 252, PD.rnd() * 252, 5, 5); } c.font = '216px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = q.who === 'cocoa' ? '#fff6dc' : '#2c1206'; c.fillText(v, i * 256 + 128, 138); }); });
      var g = PD.rbox(.74, .74, .74, .12, 6), u = g.attributes.uv, f = [1, 1, 0, 0, 2, 2], n = u.count / 6; for (var i = 0; i < u.count; i++) u.setX(i, (f[i / n | 0] + u.getX(i)) / 3);
      var m = new T.Mesh(g, new T.MeshPhysicalMaterial({ map: t, roughness: .45, clearcoat: .4 })); m.castShadow = true; m.visible = false; dyn.add(m); prop.die[q.who] = m;
    });
    prop.butter = new T.Mesh(PD.paint(PD.rbox(.62, .17, .52, .06, 6), '#ffe98f'), PD.food({ rough: .3, coat: .8, bump: .006, warm: .2 })); prop.butter.castShadow = true; dyn.add(prop.butter);
    var pu = PD.ball(.47, 36, 10), p = pu.attributes.position, i; for (i = 0; i < p.count; i++) { var a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .13 * Math.sin(a * 4 + 1) + .07 * Math.sin(a * 7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * .16, p.getZ(i) * k * .9); } pu.computeVertexNormals(); var am = new T.MeshPhysicalMaterial({ color: '#5c2300', transparent: true, opacity: .9, roughness: .08, clearcoat: 1, emissive: '#3a1400', emissiveIntensity: .2 });
    prop.syrup = new T.Mesh(pu, am); var dg = PD.merge([PD.at(PD.tube([[0, 0, .1], [-.04, .02, .5], [-.03, .03, .8], [-.03, -.06, .92]], .075, 14, 8), 0, 0, 0, 0, 0, 0, 1.25, .8, 1), PD.at(PD.ball(.12, 12, 9), -.04, -.09, .93, 0, 0, 0, 1, 1.15, .8)]); prop.drip = new T.Mesh(dg, am); dyn.add(prop.syrup, prop.drip);
    prop.strand = new T.InstancedMesh(new T.CylinderGeometry(.045, .075, 1, 7), am, 5); prop.strand.frustumCulled = false; dyn.add(prop.strand);
    var sg = new T.PlaneGeometry(1, 1), st = PD.canvas(64, 64, function (c) { var q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.5, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    prop.steam = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, opacity: .5 }), 9); prop.steam.frustumCulled = false; prop.steam.renderOrder = 9; dyn.add(prop.steam);
  }
  var V = function (x, y, z) { return new T.Vector3(x, y, z); }, M = new T.Matrix4(), Z0 = -.16;
  function spot(s) { var p = S.pos(s); return V(p.x, S.TOP, p.z + Z0); }

  function race(t) {
    var w = at(t), cup0 = tall ? V(-1.0, 0, S.rz * .36) : V(-2.75, 0, .3), rest = cup0.clone().add(V(tall ? 1.15 : 1.25, .37, .28)), eyeAt = null, act = null; cast.begin();
    /* the cup shakes once, tips, the sugar cube hops out */
    prop.cup.visible = true; prop.cup.position.copy(cup0); prop.cup.rotation.set(0, 0, 0); for (var k in prop.die) prop.die[k].visible = false;
    ROLL.forEach(function (q, n) {
      var u = t - q.t, d = prop.die[q.who], nx = ROLL[n + 1]; if (u < 0 || nx && t > nx.t) return; if (u < 1.9) { eyeAt = rest; act = q.who; }
      var sh = clamp(u / .75); if (u < .75) { prop.cup.position.y = Math.sin(sh * Math.PI) * .55; prop.cup.position.x += Math.sin(u * 34) * .1 * Math.sin(sh * Math.PI); prop.cup.rotation.z = Math.sin(u * 34 + 1) * .2 * Math.sin(sh * Math.PI); } else { var tp = Math.sin(clamp((u - .75) / .7) * Math.PI); prop.cup.rotation.z = -1.15 * tp; prop.cup.position.y = .25 * tp; }
      if (u > .85) { d.visible = true; var f = clamp((u - .85) / .7), b = Math.abs(Math.cos(Math.pow(f, .8) * Math.PI * 2.5)) * (1 - f); d.position.lerpVectors(cup0.clone().add(V(.35, .9, 0)), rest, ease(f * .9 + .1)); d.position.y = .37 + b * .75; var sp = (1 - ease(f)); d.rotation.set(.3 * f + sp * 5, -.12 * f, -sp * 6.3); }
    });
    if (w.go) { eyeAt = spot(w.go.slot).add(V(0, w.go.y + 1, 0)); }
    /* butter and syrup */
    var bp = spot(10), fb = w.fx.butter, sl = fb == null ? 0 : ease(fb / .25) * (1 - ease((fb - 2.2) / .9)); prop.butter.visible = true; prop.butter.position.set(bp.x - .02 + sl * .3, S.TOP + .1 - sl * .035, bp.z - .02); prop.butter.scale.set(1 + sl * .3, 1 - sl * .45, 1 + sl * .15); prop.butter.rotation.y = .3 - sl * .7;
    var sp8 = spot(8); prop.syrup.visible = prop.drip.visible = true; prop.syrup.position.set(sp8.x, S.TOP + .01, sp8.z); prop.syrup.scale.set(1 + .08 * t / LEN, 1, 1 + .1 * t / LEN);
    var run = 1 - Math.abs(t / LEN * 2 - 1); prop.drip.position.set(sp8.x - .18, S.TOP + .02 + .06 * (1 - run), sp8.z); prop.drip.scale.set(1, .7 + run * .5, .7 + run * .3);
    prop.strand.count = 0; if (w.fx.strand > .04) { var gp = spot(w.go.slot), nS = 0; [[-.25, -.1], [.02, .15], [.25, 0], [-.1, .2]].forEach(function (o) { var a = V(sp8.x + o[0], S.TOP + .04, sp8.z + o[1]), b = V(gp.x + (o[0] > 0 ? .2 : -.2), S.TOP + w.go.y + .06, gp.z + .2), d = b.clone().sub(a), l = d.length(); prop.strand.setMatrixAt(nS++, M.compose(a.add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)), V(1, l, 1))); }); prop.strand.count = nS; prop.strand.instanceMatrix.needsUpdate = true; } prop.strand.visible = prop.strand.count > 0;
    PD.ID.forEach(function (id, ix) {
      var a = w.A[id], g = w.go && w.go.g.indexOf(id) >= 0 ? w.go : null, c = cur(a, t), p = g ? spot(g.slot) : spot(a.slot), y = g ? g.y : 0, i = a.i, n = a.n, dt, sway = 0, sq = 0, o;
      if (w.go) { /* somebody jumps on heads: they duck */ }
      var ld = w.fx.land; if (!g && ld && ld.slot === a.slot && t > ld.T) { dt = t - ld.T; sway = .55 * Math.exp(-2.1 * dt) * Math.sin(dt * 8.5); sq = .34 * Math.exp(-6 * dt) * Math.cos(dt * 13 - i * .4); }
      if (g) { sway = (g.type === 'stick' ? .28 * Math.sin(t * 26) * .3 - .4 * g.dir * w.fx.strand : .32 * Math.sin((t - 5) * 5.6)); if (g.type === 'hop' && g.u < .22) sq = .22 * Math.sin(g.u / .22 * Math.PI); if (g.type === 'slide') sway = -.5 * Math.sin(g.u * Math.PI) + .2 * Math.sin(t * 16); }
      var ht = w.fx.hit; if (!g && ht && ht.slot === a.slot && w.go && t - ht.T < .5) sq = .3 * Math.exp(-7 * (t - ht.T)) * Math.cos((t - ht.T) * 14);
      sway += (n > 1 ? .035 : .015) * Math.sin(t * 1.9 + a.slot);
      var tgt = eyeAt || V(p.x * .3, 0, 9), look = [clamp((tgt.x - p.x) * .35 * .5 + .5) * 2 - 1, clamp(-(tgt.z - p.z) * .12 + .5) * 2 - 1.1];
      o = { x: p.x + sway * i * .16, y: S.TOP + y + c.y, z: p.z, ground: S.TOP + y, flat: c.flat, load: c.load, ride: c.ride, roll: -sway * .16 * (i ? 1 : .4), yaw: 0, sq: sq, s: K, look: look, mood: 'smile', arms: 'hang', shut: (t * .37 + ix * .29) % 1 > .965 ? 1.7 : 0, lid: 0 };
      if (g && i === 0) { o.run = g.type === 'slide' ? null : t * 2.3; o.lean = g.type === 'slide' ? .25 : 0; o.roll += g.type === 'slide' ? .16 : -.05 * g.dir; }
      if (n === 1) { o.mood = 'smile'; if (id === 'rita') { o.arms = 'hang'; o.lid = .35; } if (g) { o.mood = 'oh'; o.arms = 'flail'; o.wave = t * .8; } }
      else if (i < n - 1) { o.mood = 'groan'; o.lid = .5; o.angry = 1; o.arms = i ? 'hang' : 'hold'; if (g || sq > .05) { o.lid = 0; o.wide = 1; } if (i && g) { o.arms = 'flail'; o.wave = t * .5; } }
      else { o.arms = 'rest'; o.cross = 1; o.kick = 1; o.kp = t * .7; o.look = eyeAt ? look : [.1, .5]; o.lid = eyeAt ? 0 : .4; if (g && g.type !== 'hop' || sq > .1) { o.arms = 'flail'; o.wave = t * .8; o.mood = 'oh'; o.wide = 1; o.cross = 0; o.lid = 0; } }
      if (id === 'rosie') { if (t > 14.2 && t < 16.8) { o.arms = 'up'; o.wave = t * 1.6; o.mood = 'smile'; o.lid = 0; o.cross = 0; } if (t > 17.6 && t < 21.6) { o.mood = 'oh'; o.wide = 1; o.arms = t > 18.6 ? 'flail' : 'up'; o.wave = t * .8; o.lid = 0; o.cross = 0; } if (t > 22.3) { o.arms = 'cross'; o.mood = 'groan'; o.lid = .55; o.angry = 1; o.kick = .3; o.look = [.2, 0]; } }
      if (id === 'cocoa' && t > 7.6 && t < 9) { o.mood = 'groan'; }
      if (id === 'sid' && t > 21.8) { o.arms = 'up'; o.wave = t * 1.2; o.lid = .4; o.mood = 'smile'; o.look = [0, .3]; }
      if (id === act) { o.wide = 1; if (n === 1) o.arms = 'up'; }
      cast.pose(id, o);
    });
    cast.end(); steam(t);
  }
  function steam(t) { var s = S.spout; prop.steam.visible = true; for (var i = 0; i < 9; i++) { var u = ((t * 9 / LEN * 1.0 + i / 9) % 1), z = .35 + u * 1.1; prop.steam.setMatrixAt(i, M.compose(V(s.x + .16 * Math.sin(u * 6 + i) + u * .35, s.y + .15 + u * 1.9, s.z), cam.quaternion, V(1, 1, 1).multiplyScalar(z * Math.sin(Math.min(1, u * 1.02) * Math.PI) + .001))); } prop.steam.instanceMatrix.needsUpdate = true; }

  /* the bet */
  var IDS = ['beryl', 'rosie', 'matcha', 'sid', 'cocoa'], LEFT = { beryl: [5, 3, 2], rosie: [5, 3, 2], matcha: [3, 2], sid: [2], cocoa: [5, 3, 2] }, pick = -1, slips = [], lift = [0, 0, 0, 0, 0];
  function bet() {
    cast.begin(); IDS.forEach(function (id, i) { var l = lift[i], x = (i - 2) * 1.26; slips[i].position.set(x, .75 + l * .42, 0); cast.pose(id, { x: x, y: UPR + l * .28, z: 1.45, ground: l * .28, flat: 0, load: 0, ride: 0, roll: l * .08, s: K * .94, look: pick < 0 || l > .5 ? [0, .15] : [clamp((pick - i) * .3 + .5) * 2 - 1, .3], mood: l > .5 ? 'smile' : pick < 0 ? 'smile' : i % 2 ? 'groan' : 'oh', lid: pick >= 0 && l < .5 ? .4 : 0, angry: 1, arms: l > .3 ? 'up' : 'hang', wave: .2, sq: Math.sin(l * Math.PI) * .15 }); }); cast.end();
  }
  function parade() { cast.begin(); PD.ID.forEach(function (id, i) { cast.pose(id, { x: (i - 3) * 1.75 - 1.4, y: UPR, z: 0, ground: 0, flat: 0, load: 0, ride: 0, s: K, look: [0, .2], mood: ['smile', 'smile', 'groan', 'smile', 'oh', 'oh', 'groan'][i], lid: id === 'matcha' || id === 'rita' ? .45 : 0, arms: ['hang', 'up', 'hang', 'cross', 'hang', 'flail', 'hang'][i], wave: .3 }); }); cast.end(); }

  /* the still set: one picture and its depth; the movers throw their shadow on it */
  function freeze() {
    var d = r.getPixelRatio(), k = Math.min(2, Math.sqrt(8e6 / (W * H * d * d)), r.capabilities.maxTextureSize / (Math.max(W, H) * d)); if (rt) { rt.depthTexture.dispose(); rt.dispose(); }
    rt = new T.WebGLRenderTarget(W * d * k | 0, H * d * k | 0, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); rt.depthTexture = new T.DepthTexture(rt.width, rt.height, T.UnsignedIntType);
    r.info.reset(); r.setRenderTarget(rt); r.render(stat, cam); r.setRenderTarget(null); LOOK.set = { calls: r.info.render.calls, tris: r.info.render.triangles };
    var u = quad.material.uniforms; u.pic.value = rt.texture; u.dep.value = rt.depthTexture; u.inv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert();
  }
  function plate() {
    var m = new T.ShaderMaterial({ depthFunc: T.AlwaysDepth, uniforms: { pic: { value: null }, dep: { value: null }, sh: { value: null }, inv: { value: new T.Matrix4() }, sm: { value: new T.Matrix4() }, px: { value: 1 / 2048 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: '#include <common>\n#include <packing>\nvarying vec2 v;uniform sampler2D pic,dep,sh;uniform mat4 inv,sm;uniform float px;void main(){float d=texture2D(dep,v).r;gl_FragDepth=d;vec4 w=inv*vec4(vec3(v,d)*2.-1.,1.);vec4 s=sm*vec4(w.xyz/w.w,1.);float k=0.,a=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<12;i++){float q=float(i)+.5,g=q*2.4+a;vec2 o=vec2(cos(g),sin(g))*sqrt(q/12.)*px*9.;k+=step(s.z-.0025,unpackRGBAToDepth(texture2D(sh,s.xy+o)));}k/=12.;gl_FragColor=vec4(texture2D(pic,v).rgb*mix(vec3(.40,.36,.42),vec3(1.),k),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), m); quad.frustumCulled = false; quad.renderOrder = -9; quad.onBeforeRender = function () { m.uniforms.sh.value = sun.shadow.map.texture; m.uniforms.sm.value.copy(sun.shadow.matrix); m.uniformsNeedUpdate = true; }; dyn.add(quad);
  }
  function fit(dir, pts, box) { /* camera on a fixed line of sight, moved until the points fill the box */
    var tg = V(0, 0, 0), d = 20, i; cam.aspect = W / H; cam.updateProjectionMatrix();
    for (i = 0; i < 40; i++) { cam.position.copy(dir).multiplyScalar(d).add(tg); cam.lookAt(tg); cam.updateMatrixWorld(); var a = [1e9, 1e9, -1e9, -1e9]; pts.forEach(function (p) { var q = p.clone().project(cam), x = (q.x + 1) / 2 * W, y = (1 - q.y) / 2 * H; a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); }); var u = 2 * d * Math.tan(cam.fov * Math.PI / 360) / H, e = cam.matrixWorld.elements; tg.add(V(e[0], e[1], e[2]).multiplyScalar(((a[0] + a[2]) - (box[0] + box[2])) / 2 * u)).add(V(e[4], e[5], e[6]).multiplyScalar(-((a[1] + a[3]) - (box[1] + box[3])) / 2 * u)); d *= 1 + (Math.max((a[2] - a[0]) / (box[2] - box[0]), (a[3] - a[1]) / (box[3] - box[1])) - 1) * .7; }
    cam.near = Math.max(1, d - 22); cam.far = d + 90; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function px(p) { var q = p.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }
  function dir(pitch, side) { return V(Math.sin(side) * Math.cos(pitch), Math.sin(pitch), Math.cos(side) * Math.cos(pitch)); }

  function stage() {
    W = innerWidth; H = innerHeight; tall = W < H * 1.05; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H); stat = null; dyn = new T.Scene(); cam = new T.PerspectiveCamera(24, W / H, 1, 100); $('#over').innerHTML = '';
    var foot = tall ? 104 : 140, pts = [], i;
    sun = PD.sun(9, 2048); dyn.add(sun, new T.HemisphereLight('#dcecff', '#ffcf9a', .62)); dyn.environment = PD.envT; plate(); cast = new PD.Cast(dyn);
    if (scene === 'race') {
      var bx = tall ? [6, 74, W - 6, H - foot] : [W * .155, H * .115, W * .845, H - foot], ra = (bx[3] - bx[1]) / (bx[2] - bx[0]), pt = .76; /* the ring takes the shape of the screen */
      if (tall) S.ring(2.62, Math.max(3.2, Math.min(5.4, ((ra * 6.7 - 1.0) / Math.sin(pt) - 1.4) / 2))); else S.ring(Math.max(3.6, Math.min(5.7, ((6.9 * Math.sin(pt) + 1) / ra - 1.4) / 2)), 2.75);
      stat = S.table(tall); props(); for (i = 1; i <= 16; i++) { var p = S.pos(i); pts.push(V(p.x - .72, 0, p.z + .7), V(p.x + .72, 0, p.z + .7), V(p.x, .9, p.z)); } fit(dir(pt, tall ? .1 : .16), pts, bx); sun.target.position.set(0, 0, tall ? 1 : 0); sun.position.add(sun.target.position); dyn.add(sun.target);
    } else if (scene === 'choose') {
      stat = S.choose(tall); slips = IDS.map(function (id) { var m = S.slips(id, LEFT[id]); m.castShadow = m.receiveShadow = true; dyn.add(m); return m; }); [-1, 1].forEach(function (x) { pts.push(V(x * 3.15, 0, 3.4), V(x * 3.15, 5, 0), V(x * 3.15, 0, 1.5)); }); fit(dir(.42, 0), pts, tall ? [8, H * .2, W - 8, H - 120] : [W * .2, H * .07, W * .8, H - 150]);
      IDS.forEach(function (id, i) { var a = px(V((i - 2) * 1.26 - .6, 3.4 + (LEFT[id].length - 3) * .4, 0)), b = px(V((i - 2) * 1.26 + .6, 0, 1.9)), e = document.createElement('button'); e.className = 'bet'; e.setAttribute('aria-label', PD.WHO[id].name + ', pays ' + LEFT[id][0]); e.style.cssText = 'left:' + a[0] + 'px;top:' + a[1] + 'px;width:' + (b[0] - a[0]) + 'px;height:' + (b[1] - a[1]) + 'px'; e.onclick = function () { choose(i); }; $('#over').appendChild(e); });
    } else { stat = S.parade(); pts = [V(-7.6, 0, .8), V(7, 0, .8), V(0, 2, 0)]; fit(dir(.7, 0), pts, [20, H * .2, W - 20, H * .75]); PD.ID.forEach(function (id, i) { var a = px(V((i - 3) * 1.75 - 1.4, 0, 1.15)), e = document.createElement('span'); e.className = 'nm'; e.textContent = PD.WHO[id].name; e.style.cssText = 'left:' + a[0] + 'px;top:' + a[1] + 'px'; $('#over').appendChild(e); }); }
    stat.environment = PD.envT; freeze();
  }
  function shot() { r.info.reset(); r.render(dyn, cam); LOOK.draws++; LOOK.last = { calls: r.info.render.calls, tris: r.info.render.triangles }; }
  function line(s) { if ($('#say').textContent !== s) $('#say').textContent = s; }
  function draw(t) { if (scene === 'race') { race(t); line(said(t)); } else if (scene === 'choose') { bet(); line(pick < 0 ? 'Who comes first? Pick a slip. You have 7 coins.' : PD.WHO[IDS[pick]].name + ' pays ' + LEFT[IDS[pick]][0] + ' if first, 1 if second.'); } else { parade(); line('Five pancakes run. Two waffles walk backwards.'); } shot(); }
  function choose(i) { pick = pick === i ? -1 : i; var a = lift.slice(), t0 = performance.now(); (function go() { var u = still ? 1 : clamp((performance.now() - t0) / 320), e = u === 1 ? 1 : 1 - Math.pow(1 - u, 3) + .12 * Math.sin(u * Math.PI); lift = lift.map(function (_, j) { return lerp(a[j], j === pick ? 1 : 0, e); }); draw(0); if (u < 1) requestAnimationFrame(go); })(); }

  /* the clock: 30 pictures a second, three rounds, then rest; a tap starts again */
  var t0 = 0, lastT = -1, raf = 0, halt = false; function tick(now) { raf = 0; if (halt || document.hidden) return; if (!t0) t0 = now; var s = (now - t0) / 1000;
    if (still) { var i = Math.floor(s / 2.6); if (i >= STILLS.length) return; if (i !== lastT) { lastT = i; draw(STILLS[i]); } setTimeout(kick, 2600 - (s * 1000) % 2600 + 5); return; }
    if (s >= LEN * ROUNDS) { draw(LEN - .01); $('#cut').className = ''; return; } $('#cut').className = s % LEN > LEN - .3 && s < LEN * ROUNDS - 1 ? 'on' : ''; if (s - lastT > .031 || s < lastT) { lastT = s; draw(s % LEN); } kick(); }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  LOOK.seek = function (t) { halt = true; draw(t); };
  LOOK.start = function () {
    r = new T.WebGLRenderer({ canvas: $('#film'), antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: Q.has('t') }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = +Q.get('ex') || 1.08; r.info.autoReset = false; PD.food({}); PD.envT = PD.env(r);
    stage(); if (scene !== 'race') draw(0); else if (Q.has('t')) draw(+Q.get('t')); else kick(); LOOK.ready = 1;
    var z; addEventListener('resize', function () { clearTimeout(z); z = setTimeout(function () { stage(); draw(scene !== 'race' ? 0 : Q.has('t') ? +Q.get('t') : still ? STILLS[Math.max(0, Math.min(lastT, STILLS.length - 1))] : Math.max(0, lastT) % LEN); }, 200); });
    if (scene === 'race' && !Q.has('t')) { document.addEventListener('visibilitychange', function () { if (!document.hidden && !raf) { t0 = 0; lastT = -1; kick(); } }); addEventListener('pointerdown', function () { if (!raf && !still) { t0 = 0; lastT = -1; kick(); } }); }
  };
})();
