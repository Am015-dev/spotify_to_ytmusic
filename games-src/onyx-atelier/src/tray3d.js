/* The gem tray in 3D (3D look, loaded by look3d.js): cut stones with light in them in a wooden tray lined with suede.
   It only looks: every stone, ring and dimmed gem is read from the buttons ui.js puts into #board, and those buttons stay on top, unseen, so every
   tap goes the way it always went. One WebGL drawing board (O3.R) serves the tray, the case (case3d.js) and the small pictures of the stones.
   One cell = 1; x right, z towards the player, y up. The camera never moves. */
(function () { 'use strict'; if (!GXL3.may()) return;
var T = THREE, $ = function (s) { return document.querySelector(s); }, D2R = Math.PI / 180;
var TILT = 24 * D2R, FOV = 9, STRETCH = 1 / Math.cos(TILT), SEAT = .13, UP = .2, SWAY = 4, BIG = 1.13, FRAME = .18, HALF = 2.56, LIGHT = new T.Vector3(-.52, .8, -.42).normalize();
var quiet = matchMedia('(prefers-reduced-motion:reduce)').matches, ratio = Math.max(1.5, Math.min(2, window.devicePixelRatio || 1));
var O3 = window.O3 = { T: T, quiet: quiet, ratio: ratio, LIGHT: LIGHT, on: false };

var css = document.createElement('style'), moved = document.createElement('style'); css.textContent = [
  '#c3{position:absolute;pointer-events:none;display:none;z-index:0}.l3 #c3{display:block}',
  '.l3 #boardwrap{background:none;box-shadow:none}.l3 #board{background:none;box-shadow:none;position:relative;z-index:1}',
  '.l3 .cell::before{background:none!important;box-shadow:none!important}.l3 .cell>.gm{opacity:0!important;filter:none}.l3 #board .cell .gh{opacity:.6}',
  '.l3 .cell:focus-visible{outline:3px solid var(--brass);outline-offset:-3px;border-radius:50%}'].join('\n');

// ---------- the cut: a stone is what is left between flat planes; the outline and the table are those of the game's own drawing (art.js)
var OUT = {
  w: ['9,6 31,6 38,16 20,37 2,16', '14,11 26,11 30,16 20,28 10,16'], u: ['20,1 28,12 35,24 31,34 20,38 9,34 5,24 12,12', '20,12 24,18 28,25 26,30 20,32 14,30 12,25 16,18'],
  g: ['12,2 28,2 33,7 33,33 28,38 12,38 7,33 7,7', '16,10 24,10 26,12 26,28 24,30 16,30 14,28 14,12'], r: ['11,4 29,4 38,20 29,36 11,36 2,20', '15,11 25,11 30,20 25,29 15,29 10,20'],
  k: ['5,5 20,3 35,5 37,20 35,35 20,37 5,35 3,20', '13,13 20,10 27,13 30,20 27,27 20,30 13,27 10,20'], v: ['20,2 29,9 38,33 27,37 13,37 2,33 11,9', '20,11 25,15 30,28 25,31 15,31 10,28 15,15'] };
var CUT = { w: { h: .17, p: .36, star: 1 }, u: { h: .17, p: .34, star: 1 }, g: { h: .15, p: .3, step: 1 }, r: { h: .16, p: .34, star: 1 }, k: { h: .2, p: .2, star: 1 }, v: { h: .2, p: .3 } };
var LOOK = {   // body = the colour at a glance, soak = how fast light of each colour is swallowed inside, ior = how strongly it bends
  w: { body: 0xe9f3fb, soak: [.42, .2, .1], ior: 1.9, mix: .2 }, u: { body: 0x1c48c4, soak: [6.4, 3.9, .55], ior: 1.62, mix: .32 }, g: { body: 0x0a8a4e, soak: [6.6, .95, 3.6], ior: 1.55, mix: .26 },
  r: { body: 0xc4142f, soak: [.6, 6.6, 5.2], ior: 1.66, mix: .34 }, k: { body: 0x17171d, soak: [9, 9, 9], ior: 1.75, mix: 1 }, v: { body: 0x9a55dd, soak: [1.5, 3.6, .4], ior: 1.5, mix: .36 } };
function pointsOf(s) { return s.split(' ').map(function (q) { q = q.split(','); return [(q[0] - 20) * .0212, (q[1] - 20) * .0212]; }); }
/* a plane through the points a b c, its normal turned away from the middle of the stone */
function facet(a, b, c) { var n = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(), w = n.x * a[0] + n.y * a[1] + n.z * a[2]; if (w < 0) { n.negate(); w = -w; } return new T.Vector4(n.x, n.y, n.z, w); }
function planesOf(k) {
  var O = pointsOf(OUT[k][0]), B = pointsOf(OUT[k][1]), c = CUT[k], n = O.length, L = [new T.Vector4(0, 1, 0, c.h), new T.Vector4(0, -1, 0, c.p)], e = .022, i, mx = 0, mz = 0; B.forEach(function (q) { mx += q[0] / n; mz += q[1] / n; });
  function at(q, y) { return [q[0], y, q[1]]; } function mid(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  for (i = 0; i < n; i++) { var j = (i + 1) % n, a = O[i], b = O[j], m = mid(B[i], B[j], .5), keel = mid(mid(a, b, .5), [mx, mz], .97);
    L.push(facet(at(a, -e), at(b, -e), at(mid(a, b, .5), e)));   // the girdle
    if (c.step) { var s = mid(mid(a, b, .5), m, .45); L.push(facet(at(a, e), at(b, e), at(s, c.h * .66)), facet([s[0] + a[0] - b[0], c.h * .66, s[1] + a[1] - b[1]], [s[0] + b[0] - a[0], c.h * .66, s[1] + b[1] - a[1]], at(m, c.h))); var f = mid(mid(a, b, .5), [mx, mz], .4); L.push(facet(at(a, -e), at(b, -e), at(f, -c.p * .62))); }
    else L.push(facet(at(a, e), at(b, e), at(m, c.h)));
    L.push(facet(at(a, -e), at(b, -e), at(keel, -c.p * 1.02)));
    if (c.star) { var o = O[(i + n - 1) % n], dx = b[0] - o[0], dz = b[1] - o[1], t = mid(B[i], [mx, mz], .1), u = mid(a, B[i], .62), uy = c.h * .74; L.push(facet([t[0], c.h, t[1]], [t[0] + dx, c.h, t[1] + dz], [u[0], uy, u[1]])); }   // the small stars round the table
  }
  return L.filter(function (p) { return isFinite(p.x) && p.length() > 0; }).slice(0, 48); }
/* every plane, cut by all the others, is one flat facet of the mesh */
function meshOf(L) { var P = [], N = [], v = new T.Vector3(), q = new T.Vector3(); L.forEach(function (pl, me) {
    v.set(pl.x, pl.y, pl.z); var a = new T.Vector3(Math.abs(v.y) > .9 ? 1 : 0, Math.abs(v.y) > .9 ? 0 : 1, 0).cross(v).normalize().multiplyScalar(4), b = v.clone().cross(a), c = v.clone().multiplyScalar(pl.w);
    var poly = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(function (s) { return c.clone().addScaledVector(a, s[0]).addScaledVector(b, s[1]); });
    L.forEach(function (k, i) { if (i === me || !poly.length) return; var out = [], d = poly.map(function (p) { return p.x * k.x + p.y * k.y + p.z * k.z - k.w; });
      poly.forEach(function (p, h) { var g = (h + 1) % poly.length; if (d[h] <= 1e-6) out.push(p); if ((d[h] <= 1e-6) !== (d[g] <= 1e-6)) out.push(p.clone().lerp(poly[g], d[h] / (d[h] - d[g]))); }); poly = out; });
    for (var i = 1; i + 1 < poly.length; i++) { q.copy(poly[i]).sub(poly[0]).cross(poly[i + 1].clone().sub(poly[0])); var t = q.dot(v) > 0 ? [poly[0], poly[i], poly[i + 1]] : [poly[0], poly[i + 1], poly[i]]; t.forEach(function (p) { P.push(p.x, p.y, p.z); N.push(v.x, v.y, v.z); }); } });
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; }

// ---------- the light in the stone: each pixel follows one ray in, lets it bounce between the facets, and sees the lamps of the workshop where it leaves
var ROOM = [
  'vec3 room(vec3 d){ float u=d.y*.5+.5; vec3 c=mix(vec3(.42,.33,.23),vec3(.52,.56,.6),smoothstep(.25,.95,u));',
  ' c+=vec3(3.3,3.15,2.9)*smoothstep(.84,.9,dot(d,vec3(-.545,.71,-.445))); c+=vec3(1.5,1.6,1.8)*smoothstep(.93,.96,dot(d,vec3(.64,.66,.39)));',
  ' c+=vec3(3.6)*smoothstep(.978,.988,dot(d,vec3(.36,.9,-.24))); c+=vec3(2.6,2.3,1.8)*smoothstep(.97,.985,dot(d,vec3(-.2,.77,.6)));',
  ' c*=1.-.55*smoothstep(.02,.2,u)*(1.-smoothstep(.2,.52,u)); return c; }'].join('\n');
// a stone that may not join: mixed with the suede as the eye sees it, not as light adds up, so diamond and pearl fade as far as ruby and onyx
var ASLEEP = 'vec3 asleep(vec3 c,float awake){ return pow(mix(vec3(.62,.54,.42),pow(clamp(c,0.,1.),vec3(1./2.2)),.3+.7*awake),vec3(2.2)); }';
function stoneSkin(k) { var L = planesOf(k), o = LOOK[k], arr = L.slice(); while (arr.length < 48) arr.push(new T.Vector4(0, 1, 0, 9));
  var m = new T.ShaderMaterial({ uniforms: { P: { value: arr }, body: { value: new T.Color(o.body) }, soak: { value: new T.Vector3().fromArray(o.soak) }, ior: { value: o.ior }, mixb: { value: o.mix } }, defines: { COUNT: L.length },
    vertexShader: ['attribute vec4 state; varying vec3 vp; varying vec3 ve; flat varying vec3 vn; flat varying vec4 vs; flat varying mat3 vm;',
      'void main(){ mat4 M=modelMatrix*instanceMatrix; vp=position; ve=(inverse(M)*vec4(cameraPosition,1.)).xyz; vn=normal; vs=state; vm=mat3(M); gl_Position=projectionMatrix*viewMatrix*M*vec4(position,1.); }'].join('\n'),
    fragmentShader: ['uniform vec4 P[48]; uniform vec3 body; uniform vec3 soak; uniform float ior; uniform float mixb; varying vec3 vp; varying vec3 ve; flat varying vec3 vn; flat varying vec4 vs; flat varying mat3 vm;', ROOM, ASLEEP,
      'vec3 turn(vec3 d){ return normalize(vm*d); }',
      'void main(){ vec3 d=normalize(vp-ve), n=normalize(vn); float f0=pow((ior-1.)/(ior+1.),2.), c=clamp(-dot(d,n),0.,1.), F=f0+(1.-f0)*pow(1.-c,5.);',
      ' vec3 shine=room(turn(reflect(d,n))), sum=vec3(0.); float left=1., way=0.; vec3 p=vp, r=refract(d,n,1./ior);',
      ' if(mixb<.99) for(int b=0;b<4;b++){ float t=9.; vec3 m=n; for(int i=0;i<COUNT;i++){ float k=dot(P[i].xyz,r); if(k>1e-4){ float s=(P[i].w-dot(P[i].xyz,p))/k; if(s<t&&s>-1e-3){ t=s; m=P[i].xyz; } } }',
      '  t=max(t,0.); p+=r*t; way+=t; vec3 o=refract(r,-m,ior); vec3 dim=exp(-soak*way); if(dot(o,o)>.01){ float e=.12; sum+=left*(1.-e)*room(turn(o))*dim; left*=e; } r=reflect(r,m); if(b==3) sum+=left*room(turn(r))*dim*.8; }',
      ' float edge=9.; for(int i=0;i<COUNT;i++){ float k=dot(P[i].xyz,n); if(k<.9995) edge=min(edge,(P[i].w-dot(P[i].xyz,vp))/sqrt(max(1e-4,1.-k*k))); }   // where two facets meet the stone catches a thin line of light: the shape reads without the colour\n',
      ' vec3 w=turn(n); float lit=.52+.62*max(0.,dot(w,normalize(vec3(-.52,.8,-.42)))); vec3 flatc=body*lit; vec3 col=mix(sum*.95,flatc,mixb)+shine*F;',
      ' if(mixb>.99){ float up=dot(w,normalize(vec3(-.52,.8,-.42))); col=mix(vec3(.003,.003,.006),vec3(.03,.032,.046),smoothstep(-.1,1.,up)*smoothstep(.999,.9,w.y))+max(shine-.7,0.)*F*1.1; } col=mix(col,vec3(1.),smoothstep(.013,.004,edge)*(mixb>.99?.16:.34)); col*=1.+vs.y*.22;',
      ' col=col/(1.+max(0.,max(col.r,max(col.g,col.b))-.85)*.55); col=asleep(col,vs.x); gl_FragColor=vec4(col,1.);', '#include <colorspace_fragment>', '}'].join('\n') });
  return { mat: m, geo: meshOf(L) }; }
/* room for n pieces of one kind; set() gives place, size and state (x: 1 awake .. 0 asleep, y: chosen) */
var cuts = {};
function crowd(k, n) { var c = cuts[k] = cuts[k] || (LOOK[k] ? stoneSkin(k) : k === 'p' ? { geo: new T.SphereGeometry(.31, 32, 20), mat: pearlSkin() } : { geo: coinShape(), mat: coinSkin() }), g = c.geo.clone(), m = new T.InstancedMesh(g, c.mat, n);
  g.setAttribute('state', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); m.castShadow = true; m.frustumCulled = false; m.count = 0;
  m.put = function (mx, a, b) { var i = m.count++; m.setMatrixAt(i, mx); g.attributes.state.setXYZW(i, a, b, 0, 0); }; m.done = function () { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; g.attributes.state.needsUpdate = true; }; return m; }
function dimmed(m) { m.onBeforeCompile = function (s) { s.vertexShader = 'attribute vec4 state; varying vec4 vs;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvs=state;'); s.fragmentShader = 'varying vec4 vs;\n' + ASLEEP + '\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'if(vs.x<.999) outgoingLight=asleep(outgoingLight,vs.x);\n#include <opaque_fragment>'); }; return m; }
function pearlSkin() { return dimmed(new T.MeshPhysicalMaterial({ color: 0xffece6, roughness: .24, metalness: 0, envMap: O3.env, envMapIntensity: .75, sheen: 1, sheenColor: new T.Color(0xffb7c4), sheenRoughness: .35, clearcoat: .8, clearcoatRoughness: .12 })); }
function coinSkin() { return dimmed(new T.MeshStandardMaterial({ color: 0xffcc40, metalness: .6, roughness: .34, envMap: O3.env, envMapIntensity: 1.35, emissive: 0x6a5200, emissiveIntensity: .7 })); }
/* gold: a thick milled coin with a raised rim and the star of the drawing */
function coinShape() { var P = [], N = [], i, add = function (g, y) { g = g.index ? g.toNonIndexed() : g; if (y) g.translate(0, y, 0); P.push.apply(P, g.attributes.position.array); N.push.apply(N, g.attributes.normal.array); };
  var s = new T.Shape(); for (i = 0; i < 72; i++) { var a = i * Math.PI / 36, r = i % 2 ? .355 : .335; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); var h = new T.Path(); h.absarc(0, 0, .27, 0, Math.PI * 2, true); s.holes.push(h);
  var g = new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .012, bevelThickness: .014, bevelSegments: 1, curveSegments: 28 }); g.rotateX(-Math.PI / 2); add(g, -.04); add(new T.CylinderGeometry(.28, .28, .08, 36), 0);
  var t = new T.Shape(); for (i = 0; i < 10; i++) { a = Math.PI / 2 + i * Math.PI / 5; r = i % 2 ? .085 : .2; t[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } t.closePath(); g = new T.ExtrudeGeometry(t, { depth: .03, bevelEnabled: true, bevelSize: .014, bevelThickness: .02, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); add(g, .035);
  g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; }
O3.crowd = crowd; O3.KINDS = ['w', 'u', 'g', 'r', 'k', 'p', 'o', 'v'];

// ---------- stuff: suede, wood, the lamps that gold and pearl mirror
function paintTex(w, h, f, rep) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
function dice(n) { return function () { return (n = n * 16807 % 2147483647) / 2147483647; }; }
function suedeTex(rep) { return paintTex(256, 256, function (x) { var r = dice(77), i; x.fillStyle = '#c3b195'; x.fillRect(0, 0, 256, 256); for (i = 0; i < 9000; i++) { x.fillStyle = r() < .5 ? 'rgba(255,240,214,.07)' : 'rgba(70,46,20,.07)'; x.fillRect(r() * 256, r() * 256, 2, 1 + r() * 2); } }, rep); }
function woodTex(rep) { return paintTex(512, 128, function (x) { var r = dice(31), i, k, y; x.fillStyle = '#8a5630'; x.fillRect(0, 0, 512, 128); for (i = 0; i < 90; i++) { y = r() * 128; x.strokeStyle = r() < .6 ? 'rgba(52,26,8,' + (.1 + r() * .25) + ')' : 'rgba(214,150,92,' + (.08 + r() * .16) + ')'; x.lineWidth = .6 + r() * 2; x.beginPath(); var a = r() * 6; for (k = 0; k <= 512; k += 32) x.lineTo(k, y + Math.sin(k / 512 * Math.PI * 2 + a) * 3); x.stroke(); } }, rep); }
O3.suede = suedeTex; O3.wood = woodTex;
function lampRoom() { var s = new T.Scene(), add = function (c, x, y, z, w) { var m = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ color: new T.Color(c[0], c[1], c[2]), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: 0x6a563c, side: T.BackSide }))); add([9, 8.6, 7.8], -5, 7, -4, 5); add([3.4, 3.6, 4], 6, 6, 4, 4); add([.12, .08, .05], 0, -6, 0, 12); add([.1, .08, .06], 7, 1, -6, 5); add([5, 4.6, 4], 1, 8, 5, 2);
  var p = new T.PMREMGenerator(O3.R), t = p.fromScene(s, .03).texture; p.dispose(); return t; }

// ---------- the tray
var scene, cam, sun, stones = {}, rings, discs, rails, pools, cell = 0, cw = 0, ch = 0, ctx, canvas, now3 = [], raf = 0, last = 0, W3 = 0, H3 = 0, mx = new T.Matrix4(), qt = new T.Quaternion(), ps = new T.Vector3(), sc = new T.Vector3(), eu = new T.Euler(), col = new T.Color();
function sunFor(s, r) { var l = new T.DirectionalLight(0xfff0d8, 2.5); l.position.copy(LIGHT).multiplyScalar(12); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 2, far: 24 }); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 4; l.shadow.intensity = .8; s.add(l, new T.HemisphereLight(0xfff4e2, 0x6b4a2c, 1.25)); return l; }
O3.sunFor = sunFor;
function buildTray() {
  scene = new T.Scene(); cam = new T.PerspectiveCamera(FOV, 1, 4, 60); sun = sunFor(scene, 4.4);
  var root = new T.Group(); root.scale.z = STRETCH; scene.add(root); O3.root = root;
  var s = new T.Shape(), i; s.moveTo(-HALF - .1, -HALF - .1); s.lineTo(HALF + .1, -HALF - .1); s.lineTo(HALF + .1, HALF + .1); s.lineTo(-HALF - .1, HALF + .1); s.closePath();
  for (i = 0; i < 25; i++) { var h = new T.Path(); h.absarc(i % 5 - 2, 2 - (i / 5 | 0), .455, 0, Math.PI * 2, true); s.holes.push(h); }
  var bed = new T.ShapeGeometry(s, 20); bed.rotateX(-Math.PI / 2); var cloth = new T.MeshLambertMaterial({ map: suedeTex([.6, .6]) }), m = new T.Mesh(bed, cloth); m.receiveShadow = true; root.add(m);
  var prof = [[.455, 0], [.445, -.018], [.41, -.1], [.32, -.18], [.18, -.215], [0, -.22]].map(function (q) { return new T.Vector2(q[0], q[1]); }).reverse(), bowl = new T.LatheGeometry(prof, 36);
  m = new T.InstancedMesh(bowl, new T.MeshLambertMaterial({ map: suedeTex([2, 1]), color: 0xd2bea0, side: T.DoubleSide }), 25); for (i = 0; i < 25; i++) m.setMatrixAt(i, mx.makeTranslation(i % 5 - 2, 0, (i / 5 | 0) - 2)); m.receiveShadow = true; m.frustumCulled = false; root.add(m);
  // four rails of wood, mitred at the corners
  var a = HALF, b = HALF + FRAME, r = new T.Shape(); r.moveTo(-a, a); r.lineTo(a, a); r.lineTo(b - .03, b); r.lineTo(-b + .03, b); r.closePath(); var rail = new T.ExtrudeGeometry(r, { depth: .42, bevelEnabled: true, bevelSize: .035, bevelThickness: .05, bevelSegments: 3 }); rail.rotateX(-Math.PI / 2); rail.translate(0, -.26, 0);
  m = new T.InstancedMesh(rail, new T.MeshStandardMaterial({ map: woodTex([.4, 1.6]), roughness: .42, metalness: 0, envMap: O3.env, envMapIntensity: .55 }), 4); for (i = 0; i < 4; i++) m.setMatrixAt(i, mx.makeRotationY(i * Math.PI / 2)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m);
  // what may be taken: brass rings round the wells, and rails of brass along the line
  rings = new T.InstancedMesh(new T.TorusGeometry(.462, .034, 10, 48).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff }), 25); rails = new T.InstancedMesh(new T.BoxGeometry(1, .03, 1), new T.MeshBasicMaterial({ color: 0xffffff }), 24); discs = new T.InstancedMesh(new T.CircleGeometry(.462, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff }), 25);   // a light disc: what the rival took, and the plate that comes up with a stone I lift, so its ring is always whole
  [rings, rails, discs].forEach(function (q) { q.frustumCulled = false; q.count = 0; q.setColorAt(0, col); root.add(q); });
  // the coloured light a stone throws on the suede
  var gl = paintTex(64, 64, function (x) { var g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  pools = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: gl, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }), 25); pools.frustumCulled = false; pools.renderOrder = 1; pools.setColorAt(0, col); root.add(pools);
  O3.KINDS.forEach(function (k) { stones[k] = crowd(k, 25); stones[k].renderOrder = 2; root.add(stones[k]); });
  for (i = 0; i < 25; i++) now3.push({ k: null, y: 0, a: 1, s: 1, r: 0, on: 0 }); }

// ---------- what the table shows now, read from the buttons
var POOL = { w: 0xbcd8ee, u: 0x2f63ff, g: 0x10c070, r: 0xff2f4a, k: 0x000000, v: 0xa050ff, p: 0x40302c, o: 0x7a5410 };
function readCells() { var b = $('#board'), pick = b.classList.contains('picking'), out = []; [].forEach.call(b.children, function (e) { var g = e.querySelector(':scope>.gm'), u = g && g.querySelector('use'), c = e.classList;
    out.push({ k: g && g.style.visibility !== 'hidden' ? u ? u.getAttribute('href').slice(4) : 'v' : null, sel: c.contains('sel'), can: pick && c.contains('glow'), rv: c.contains('rv'), hint: c.contains('hint'), dim: pick && !c.contains('sel') && !c.contains('glow') }); }); return out; }
function near(a, b) { return Math.max(Math.abs(a % 5 - b % 5), Math.abs((a / 5 | 0) - (b / 5 | 0))) === 1; }
function layRail(a, b, w, c, y) { var x0 = a % 5 - 2, z0 = (a / 5 | 0) - 2, dx = b % 5 - 2 - x0, dz = (b / 5 | 0) - 2 - z0, L = Math.hypot(dx, dz), i = rails.count++; qt.setFromEuler(eu.set(0, -Math.atan2(dz, dx), 0)); rails.setMatrixAt(i, mx.compose(ps.set(x0 + dx / 2, y, z0 + dz / 2), qt, sc.set(L - .1, 1, w))); rails.setColorAt(i, col.set(c)); }
function drawTray(t) {
  var dt = Math.min(.05, (t - last) / 1000 || .016), S = readCells(), busy = false, chosen = [], i, was = last || t; last = t; if (S.length !== 25) return false; var ease = quiet ? 1 : 1 - Math.exp(-dt * 13);
  O3.KINDS.forEach(function (k) { stones[k].count = 0; }); rings.count = rails.count = pools.count = discs.count = 0;
  S.forEach(function (s, i) { var q = now3[i], x = i % 5 - 2, z = (i / 5 | 0) - 2, ty = s.sel ? UP : s.hint ? .2 : 0, ta = s.dim ? 0 : 1; if (s.sel) chosen.push(i);
    if (s.k !== q.k) { q.k = s.k; q.r = 0; if (s.k) { q.y = quiet || OA_TEST.U.G.n === 0 ? 0 : .5; q.s = quiet ? 1 : .8; q.a = ta; } }
    q.y += (ty - q.y) * ease; q.a += (ta - q.a) * ease; q.s += (1 - q.s) * ease; if (Math.abs(ty - q.y) > .004 || Math.abs(ta - q.a) > .01 || q.s < .995) busy = true; else { q.y = ty; q.a = ta; q.s = 1; }
    if (s.sel && !quiet) { if (q.r < SWAY) { q.r = Math.min(SWAY, q.r + Math.max(dt, Math.min(.4, (t - was) / 1000))); busy = true; } } else if (q.r) { q.r = q.r < .02 ? 0 : q.r * (1 - ease); busy = busy || q.r > 0; }
    if (s.sel || s.can || s.rv || s.hint) { var n = rings.count++; rings.setMatrixAt(n, mx.compose(ps.set(x, s.sel ? q.y + .08 : .025, z), qt.identity(), s.sel ? sc.set(1.07, 1.5, 1.07) : s.rv ? sc.set(1.03, 1.5, 1.03) : sc.set(1, 1, 1))); rings.setColorAt(n, col.set(s.rv ? 0xa83a10 : s.sel ? 0x2f7fe0 : 0xffd23f)); }
    if (s.rv || s.sel) { n = discs.count++; discs.setMatrixAt(n, mx.makeTranslation(x, s.sel ? q.y + .06 : .012, z)); discs.setColorAt(n, col.set(s.sel ? 0xfff6e4 : 0xf9dcc8)); }
    if (!q.k) return; var f = 1 + q.y * .12, sway = Math.min(1, q.r * 2) * Math.min(1, (SWAY - q.r) / 1.5); qt.setFromEuler(eu.set(Math.sin(q.r * 1.7) * .15 * sway, Math.sin(q.r * 1.1) * .22 * sway, Math.cos(q.r * 1.4) * .13 * sway));
    stones[q.k].put(mx.compose(ps.set(x, (q.k === 'o' ? .06 : q.k === 'p' ? .12 : SEAT) + q.y, z), qt, sc.setScalar(q.s * f * BIG)), q.a, q.y / UP);
    if (q.k !== 'k') { n = pools.count++; pools.setMatrixAt(n, mx.compose(ps.set(x + .13 + q.y * .5, .02, z + .13 + q.y * .42), qt.identity(), sc.setScalar(1.02 + q.y * .5))); pools.setColorAt(n, col.set(POOL[q.k]).multiplyScalar((.2 - q.y * .1) * (.15 + .85 * q.a))); } });
  // the line: solid between the chosen, thin towards what may join
  if (chosen.length && S[chosen[0]].k !== 'o') { for (i = 0; i + 1 < chosen.length; i++) if (near(chosen[i], chosen[i + 1])) layRail(chosen[i], chosen[i + 1], .15, 0x4f9bf0, .045 + UP / 2); S.forEach(function (s, j) { if (s.can) chosen.forEach(function (c) { if (near(c, j)) layRail(c, j, .085, 0xffd23f, .03); }); }); }
  O3.KINDS.forEach(function (k) { stones[k].done(); }); [rings, rails, pools, discs].forEach(function (m) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  shoot(scene, cam, W3, H3, ctx); O3.trayInfo = [O3.R.info.render.calls, O3.R.info.render.triangles]; return busy; }

// ---------- one drawing board, many pictures
function shoot(s, c, w, h, to) { var R = O3.R, d = R.domElement; if (d.width < w || d.height < h) R.setSize(Math.max(d.width, w), Math.max(d.height, h), false); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.info.reset(); R.clear(); R.render(s, c); to.clearRect(0, 0, w, h); to.drawImage(d, 0, d.height - h, w, h, 0, 0, w, h); }
O3.shoot = shoot;
function sizeTray() { var b = $('#boardwrap').getBoundingClientRect(), c = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cell')); if (!b.width || !c) return false; var over = Math.round(c * .34); if (c === cell && b.width === cw && b.height === ch) return true; cell = c; cw = b.width; ch = b.height;
  var w = b.width + 2 * over, h = b.height + 2 * over; canvas.style.cssText = 'left:' + -over + 'px;top:' + -over + 'px;width:' + w + 'px;height:' + h + 'px'; W3 = canvas.width = Math.round(w * ratio); H3 = canvas.height = Math.round(h * ratio);
  var unit = Math.min(c, (b.width + 6) / (2 * (HALF + FRAME) + .22));   // the whole tray, frame and all, stays inside its old place
  var dist = h / unit / 2 / Math.tan(FOV / 2 * D2R); cam.aspect = w / h; cam.position.set(0, dist * Math.cos(TILT), dist * Math.sin(TILT)); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.near = dist - 5; cam.far = dist + 5; cam.zoom = 1; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // the buttons go where their stones are seen
  var out = []; for (var i = 0; i < 25; i++) { ps.set(i % 5 - 2, .08, ((i / 5 | 0) - 2) * STRETCH).project(cam); out.push('.l3 #board .cell:nth-child(' + (i + 1) + '){transform:translate(' + (ps.x * w / 2 - (i % 5 - 2) * c).toFixed(1) + 'px,' + (-ps.y * h / 2 - ((i / 5 | 0) - 2) * c).toFixed(1) + 'px)}'); } moved.textContent = out.join('\n'); return true; }
function tick(t) { raf = 0; if (!O3.on) return; var a, b; try { if (O3.R.getContext().isContextLost()) return lost(); a = sizeTray() && drawTray(t); b = O3.drawCase ? O3.drawCase(t) : false; } catch (e) { return lost(); }   // whatever goes wrong in the drawing: today's table comes back
  GXL3.frame(); moving = a || b; if (moving) wake(); else last = 0; }
function wake() { if (!raf && O3.on) raf = requestAnimationFrame(tick); }
O3.wake = wake;

// ---------- small pictures of the same stones, for the mats and the pieces that travel (cards keep their flat drawings)
function stamps() { var s = new T.Scene(), c = new T.PerspectiveCamera(12, 1, 1, 30), out = document.createElement('canvas'), x = out.getContext('2d'), rules = []; out.width = out.height = 144; sunFor(s, 1); c.position.set(0, 4.3, 1.1); c.up.set(0, 0, -1); c.lookAt(0, 0, 0);
  O3.KINDS.forEach(function (k) { var m = crowd(k, 1); m.castShadow = false; m.put(mx.identity(), 1, 0); m.done(); s.add(m); shoot(s, c, 144, 144, x); s.remove(m); m.geometry.dispose(); m.dispose();
    rules.push(':is(.l3 .ps .cols,.l3 .fly,.l3 #ask,.l3 .cell .gh,.l3 .pcols) .gm:has(use[href="#gm-' + k + '"]){background:url(' + out.toDataURL() + ') center/124% no-repeat}.l3 .ps .cols .col:not(.none) .gm:has(use[href="#gm-' + k + '"]){filter:contrast(1.18) saturate(1.15) drop-shadow(0 0 .6px #2a1c10) drop-shadow(0 1px 1px rgba(42,28,16,.6))}'); });
  rules.push(':is(.l3 .ps .cols,.l3 .fly,.l3 #ask,.l3 .cell .gh,.l3 .pcols) .gm:not(img)>use:is(' + O3.KINDS.map(function (k) { return '[href="#gm-' + k + '"]'; }).join() + '){display:none}.l3 .fly .card .gm{background:none!important}.l3 .fly .card .gm>use{display:inline!important}.l3 .fly>.gm{filter:drop-shadow(0 6px 5px rgba(20,10,0,.45))}'); css.textContent += '\n' + rules.join('\n'); }

// ---------- on and off
var eyes, moving = false;
function lost() { if (O3.R) GXL3.lost(); leave(); }
function leave() { if (!O3.R) return; O3.on = false; cancelAnimationFrame(raf); if (eyes) eyes.disconnect(); removeEventListener('resize', wake); document.documentElement.classList.remove('l3'); if (O3.endCase) O3.endCase(); [canvas, css, moved].forEach(function (e) { e.remove(); });
  (O3.scenes || []).concat(scene).forEach(function (s) { s.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { for (var k in o.material) if (o.material[k] && o.material[k].isTexture) o.material[k].dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.shadow) o.shadow.dispose(); }); });
  var R = O3.R; O3.R = null; if (O3.env) O3.env.dispose(); R.dispose(); R.forceContextLoss(); }
function start() { var R;
  try { R = O3.R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { GXL3.lost(); return; }
  R.setPixelRatio(1); R.setSize(64, 64, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setClearColor(0, 0); R.info.autoReset = false; R.toneMapping = T.NoToneMapping;
  canvas = document.createElement('canvas'); canvas.id = 'c3'; canvas.setAttribute('aria-hidden', 'true'); ctx = canvas.getContext('2d');
  O3.env = lampRoom(); document.head.append(css, moved); buildTray(); stamps(); $('#boardwrap').insertBefore(canvas, $('#board'));
  R.domElement.addEventListener('webglcontextlost', lost); addEventListener('pagehide', leave); addEventListener('resize', wake);
  O3.on = true; document.documentElement.classList.add('l3'); if (O3.startCase) O3.startCase();
  eyes = new MutationObserver(wake); eyes.observe($('#board'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] }); eyes.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  if (OA_TEST.U.G) OA_TEST.render(); wake(); window.ONYX3D = { info: function () { return { tray: O3.trayInfo, case: O3.caseInfo, ratio: ratio }; }, leave: leave }; }
O3.start = start; GXL3.run(leave, function () { return moving || !!OA_TEST.U.busy; });
})();
