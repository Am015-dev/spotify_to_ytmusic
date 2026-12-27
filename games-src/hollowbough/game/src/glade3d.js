/* The places as a small living glade (?look=3d, loaded by look3d.js, never without). Drawing only: it reads G and the tiles that pvRender made,
   and never touches a rule. The tiles stay the buttons they are; this file sets them out around the great tree and stands a little
   scene behind each. Names, rewards, cards, city and hand stay flat. The camera never moves.
   World: x right, y up, z towards the player; the ground is y = 0. A place is found by a ray through its tile, so picture and button always agree. */
(function () { 'use strict';
var T = THREE, ELEV = 40 * Math.PI / 180, FOV = 24, VIEW = 8, INK = '#3a2417';
var stillQ = matchMedia('(prefers-reduced-motion:reduce)'), still = function () { return stillQ.matches || !ANIM; };
var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (t) { return t * t * (3 - 2 * t); };
var rngOf = function (n) { n = n % 2147483646 + 1; return function () { return (n = n * 16807 % 2147483647) / 2147483647; }; };
var hashOf = function (s) { var h = 7, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483629; return h; };

// ---------- the four seasons: light, ground, leaves
var SEASON3 = [
  { sky: '#dfeaf2', sun: '#ffeeda', amb: '#c3d6ee', low: '#8d8fa8', gr: '#e9f0f3', gr2: '#cfdee6', open: '#f7f3e6', path: '#d8c8ab', brook: '#a9cfe0', la: '#dfeaf0', lb: '#c2d6e0', lc: '#eef4f7', leaf: .72, snow: 1, sunI: 1.9, ambI: 1.75, mote: '#ffffff', fall: 1.1, n: 70, size: .1 },
  { sky: '#dff0d2', sun: '#fff0d0', amb: '#dcefff', low: '#8a9a68', gr: '#b5d884', gr2: '#9cc96d', open: '#e9efbb', path: '#e3cf98', brook: '#86cbd8', la: '#f2b3c2', lb: '#a6d06c', lc: '#fbdbe2', leaf: .92, snow: 0, sunI: 2.3, ambI: 1.6, mote: '#ffd3de', fall: .55, n: 34, size: .1 },
  { sky: '#e4efb8', sun: '#ffe6a6', amb: '#dcecff', low: '#7d8a50', gr: '#9cc765', gr2: '#7fb04f', open: '#ecdf9f', path: '#dcc083', brook: '#6fbfd0', la: '#72ad4d', lb: '#4f8f43', lc: '#98c85f', leaf: 1, snow: 0, sunI: 2.7, ambI: 1.4, mote: '#fff6b8', fall: -.1, n: 26, size: .07 },
  { sky: '#f3d9a8', sun: '#ffcf8a', amb: '#e6dcf2', low: '#8f6a4a', gr: '#c8c878', gr2: '#adb35e', open: '#f3e3b2', path: '#dcb87c', brook: '#79b3bd', la: '#e08a34', lb: '#c9552f', lc: '#edb644', leaf: .9, snow: 0, sunI: 2.5, ambI: 1.4, mote: '#e98a35', fall: .7, n: 34, size: .13 }];
var HUES = ['sky', 'sun', 'amb', 'low', 'gr', 'gr2', 'open', 'path', 'brook', 'la', 'lb', 'lc', 'mote'];
function mixSeason(a, b, t) { var o = {}, k; for (k in a) o[k] = HUES.indexOf(k) >= 0 ? new T.Color(a[k]).lerp(new T.Color(b[k]), t) : a[k] + (b[k] - a[k]) * t; return o; }

// ---------- a heap of shapes glued into one drawing; hue = its colour, a leaf also knows the middle it shrinks to
var shapes = {}, once = function (k, f) { return shapes[k] || (shapes[k] = f()); };
var ball = function (d) { return once('b' + d, function () { return new T.IcosahedronGeometry(1, d); }); }, drum = function (top, n) { return once('d' + top + '_' + n, function () { return new T.CylinderGeometry(top, 1, 1, n || 10).translate(0, .5, 0); }); };
var dome = function () { return once('dome', function () { return new T.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2); }); }, box = function () { return once('box', function () { return new T.BoxGeometry(1, 1, 1).translate(0, .5, 0); }); };
var M4 = new T.Matrix4(), N3 = new T.Matrix3(), V = new T.Vector3(), Q4 = new T.Quaternion(), EU = new T.Euler();
var WARM = ['#f0a02c', '#d4412f', '#5a56c8', '#8cc3cf', '#f6e8c6', '#f2c437', '#e8a13c', '#6f9a4c', '#ffe27a', '#ecc98f'];   // no snow lies on these: the goods, the water, the lit windows
function Heap() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; this.w = []; }
Heap.prototype.put = function (g, x, y, z, sx, sy, sz, hue, o) { o = o || {}; var P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, c = new T.Color(hue), j, w = o.lump || 0, id = g.index;
  M4.compose(new T.Vector3(x, y, z), Q4.setFromEuler(EU.set(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(sx, sy, sz)); if (this.at) M4.premultiply(this.at); N3.getNormalMatrix(M4); var mid = new T.Vector3(0, 0, 0).applyMatrix4(M4);
  for (j = 0; j < P.count; j++) { V.fromBufferAttribute(P, j); if (w) V.multiplyScalar(1 + w * Math.sin(V.x * 5.1 + x * 3) * Math.sin(V.y * 4.3 + y * 5) * Math.sin(V.z * 4.7 + z * 2 + 1)); V.applyMatrix4(M4); this.p.push(V.x, V.y, V.z); V.fromBufferAttribute(N, j).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z); this.c.push(c.r, c.g, c.b); this.w.push(WARM.indexOf(hue) < 0 ? 1 : 0); this.m.push(mid.x, mid.y, mid.z); }
  for (j = 0; j < (id ? id.count : P.count); j++) this.i.push(b + (id ? id.getX(j) : j)); return this; };
/* a limb: rings along a bent line, thick to thin */
Heap.prototype.limb = function (pts, r0, r1, hue, sides) { var c = new T.CatmullRomCurve3(pts.map(function (q) { return new T.Vector3(q[0], q[1], q[2]); })), n = pts.length * 3, s = sides || 8, b = this.p.length / 3, col = new T.Color(hue), F = c.computeFrenetFrames(n, false), i, j, M = this.at, V1 = function (v, dir) { return M ? dir ? v.transformDirection(M) : v.applyMatrix4(M) : v; };
  for (i = 0; i <= n; i++) { var q = c.getPoint(i / n), r = r0 + (r1 - r0) * Math.pow(i / n, .75); for (j = 0; j < s; j++) { var a = j / s * Math.PI * 2, d = F.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); var e = V1(q.clone().addScaledVector(d, r)); V1(d, true); V1(q.clone()).toArray(this.m, this.m.length); this.n.push(d.x, d.y, d.z); this.p.push(e.x, e.y, e.z); this.c.push(col.r, col.g, col.b); this.w.push(1); } }
  for (i = 0; i < n; i++) for (j = 0; j < s; j++) { var a0 = b + i * s + j, a1 = b + i * s + (j + 1) % s; this.i.push(a0, a1, a0 + s, a1, a1 + s, a0 + s); } return this; };
Heap.prototype.geo = function () { var g = new T.BufferGeometry(), f = function (a) { return new T.Float32BufferAttribute(a, 3); }; g.setAttribute('position', f(this.p)); g.setAttribute('normal', f(this.n)); g.setAttribute('color', f(this.c)); g.setAttribute('mid', f(this.m)); g.setAttribute('cold', new T.Float32BufferAttribute(this.w, 1)); g.setIndex(this.i); return g; };

// ---------- paint: three steps of light, snow on what looks up, leaves that shrink to their twig, an ink line around everything
var U = { snow: { value: 0 }, leaf: { value: 1 }, time: { value: 0 }, line: { value: .03 } };
function dress(m, leafy, line) { m.onBeforeCompile = function (s) { Object.assign(s.uniforms, { uSnow: U.snow, uLeaf: U.leaf, uTime: U.time, uLine: U.line });
    s.vertexShader = 'uniform float uLeaf,uTime,uLine;\n' + (leafy ? 'attribute vec3 mid;\n' : '') + 'attribute float cold; varying float vUp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = normal.y * cold;\n' + (leafy ? '' + (leafy === 2 ? '' : 'transformed = mid + (transformed - mid) * uLeaf; ') + 'transformed.x += sin(uTime * 1.1 + mid.x * 1.7 + mid.y) * .035 * min(1., mid.y);\n' : '') + (line ? 'transformed += normal * uLine;\n' : ''));
    if (!line) s.fragmentShader = 'uniform float uSnow; varying float vUp;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93,.96,1.), smoothstep(.42,.72,vUp) * uSnow);'); };
  m.customProgramCacheKey = function () { return 'glade' + (+leafy || 0) + (line ? 1 : 0); }; return m; }

var R, cv, scene, cam, sun, amb, ground, gcv, gtex, steps, mSolid, mLeaf, mLine, mLineLeaf, mBush, mLineBush, mRing, mMote, tree, props, rings, motes, folk = [], folkGeo = {}, bed = null;
var W = 0, H = 0, ratio = 0, lay = null, pal = null, season = -1, from = null, turnAt = 0, dirty = true, on = false, dead = false, raf = 0, last = 0, clock = 0, sig = '', home = { x: 0, z: 0, k: 1 };
var pair = function (heap, leafy) { var g = heap.geo(), o = new T.Group(), a = new T.Mesh(g, leafy === 2 ? mBush : leafy ? mLeaf : mSolid), b = new T.Mesh(g, leafy === 2 ? mLineBush : leafy ? mLineLeaf : mLine); a.castShadow = true; a.receiveShadow = !leafy; o.add(a, b); return o; };
var drop = function (o) { if (!o) return; o.traverse(function (q) { if (q.geometry) q.geometry.dispose(); }); if (o.parent) o.parent.remove(o); };

function stage() {
  cv = document.createElement('canvas'); cv.id = 'c3'; cv.setAttribute('aria-hidden', 'true');
  R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  cv.addEventListener('webglcontextlost', function (e) { if (e.target !== cv) return; e.preventDefault(); dead = true; leave(); if (UI.started && G) render(); });
  scene = new T.Scene(); scene.background = new T.Color(); scene.fog = new T.Fog(0xffffff, 1, 2); cam = new T.PerspectiveCamera(FOV, 1, 4, 60);
  var D = VIEW / 2 / Math.tan(FOV * Math.PI / 360); cam.position.set(0, D * Math.sin(ELEV), D * Math.cos(ELEV)); cam.rotation.set(-ELEV, 0, 0); cam.updateMatrixWorld();
  var ramp = new T.DataTexture(new Uint8Array([118, 190, 255]), 3, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true; steps = ramp;
  mSolid = dress(new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp })); mLeaf = dress(new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }), true);
  mLine = dress(new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), false, true); mLineLeaf = dress(new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), true, true); mBush = dress(new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }), 2); mLineBush = dress(new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), 2, true);
  mRing = new T.MeshBasicMaterial({ color: '#ffc928', transparent: true, depthWrite: false }); mMote = new T.PointsMaterial({ size: .1, transparent: true, opacity: .9, depthWrite: false });
  amb = new T.HemisphereLight(0xffffff, 0x888888, 1.5); sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(-7, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .04; sun.shadow.radius = 4; scene.add(amb, sun, sun.target);
  gcv = document.createElement('canvas'); gcv.width = 1024; gcv.height = 1024; gtex = new T.CanvasTexture(gcv); gtex.colorSpace = T.SRGBColorSpace; gtex.anisotropy = 4;
  ground = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: gtex })); ground.receiveShadow = true; scene.add(ground);
}

// ---------- where a point of the board lies on the ground, and how large one pixel is there
var ray = new T.Raycaster();
function onGround(px, py) { ray.setFromCamera({ x: px / W * 2 - 1, y: 1 - py / H * 2 }, cam); var o = ray.ray.origin, d = ray.ray.direction, t = -o.y / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t, px: 2 * t * Math.tan(FOV * Math.PI / 360) / H * -d.dot(new T.Vector3(0, Math.sin(ELEV), Math.cos(ELEV))) }; }

// ---------- the tiles around the tree
/* icon and number instead of words ("2 twigs, 1 card"): the same reward in one line */
var ONE = /(?:(\d+) )?(twig|resin|pebble|berr|card|point|lantern)(?:s|y|ies)?\b/g;
function shortWords(b, px) { var t = b.textContent.replace(/\s+/g, ' ').trim(), k = 0, m, parts = [], plain = t.replace(ONE, '').replace(/[, ]/g, ''); ONE.lastIndex = 0;
  if (b.classList.contains('i3')) return;   // the same tiles looked at again
  if (/^(Swap|Copy|Rerun|Cards to|Meadow)/.test(t)) return; b.textContent = ''; b.classList.add('i3'); b.title = t;
  while ((m = ONE.exec(t))) { if (m.index > k) parts.push(t.slice(k, m.index)); parts.push([{ berr: 'berry' }[m[2]] || m[2], m[1] || '1']); k = ONE.lastIndex; } if (k < t.length) parts.push(t.slice(k));
  parts.forEach(function (q) { if (typeof q === 'string') { q = q.replace(/^,|,\s*$/g, '').replace(/ goods?/, '').replace(/^\s*for /, '\u2192').trim(); if (q) b.appendChild(h('span.w3', q)); } else b.appendChild(h('span.g3', h('b', q[1]), q[0] === 'lantern' ? lanternIc(px) : ic(q[0], px))); }); if (!plain) b.classList.add('all3'); }
function setOut(sp) {
  var cells = [].slice.call(sp.children).filter(function (e) { return e.classList.contains('pv-cell'); }), n = cells.length, five = n === 13, rows = five ? 3 : Math.ceil(n / 4), wide = !$('#bd').classList.contains('tall'), top = Math.round(H * (wide ? .15 : .13)), rh = (H - top - 4) / rows, spots = [];
  var len = function (c) { return c.querySelector('.pv-sw').textContent.length; }, slim = five ? cells.slice(8, 12).reduce(function (a, b) { return len(b) < len(a) ? b : a; }) : null, order = five ? cells.filter(function (c) { return c !== slim; }) : cells; if (five) order.splice(8, 0, slim);
  sp.scrollTop = 0; order.forEach(function (c, k) { var j = five && k > 8 ? k - 9 : k, r = five && k > 8 ? 2 : five && k === 8 ? 1 : j / 4 | 0, m = five && r === 1 ? 5 : r === rows - 1 ? (five ? 4 : n - r * 4) : 4, col = five && r === 1 ? k - 4 : j % 4, x = m === 5 ? 10.5 + col * 19.75 : r === 0 ? [12.2, 33, 67, 87.8][col] : m === 4 ? [12.6, 37.6, 62.4, 87.4][col] : 50 + (col - (m - 1) / 2) * 25, e = c.firstChild;
    c.style.cssText = 'left:' + x + '%;top:' + (top + r * rh) + 'px;height:' + (rh - 3) + 'px'; c.classList.toggle('n5', m === 5); c.classList.toggle('aa', m > 3 && !col); c.classList.toggle('zz', m > 3 && col === m - 1); e.classList.toggle('all3', false); var b = e.querySelector('.pv-sw b'), t = e.querySelector('.pv-tin'), g = e.querySelector('.pv-shtag'); if (b) shortWords(b, wide ? 20 : 17); t = wide ? e.querySelector('.pv-nm') || t : e; if (g && t && g.parentNode !== t) t.appendChild(g); });
  cells.forEach(function (c, k) { var e = c.firstChild, tin = e.querySelector('.pv-tin'), nm = e.querySelector('.pv-nm'), q = sp.getBoundingClientRect(), r = c.getBoundingClientRect(), t = ((wide && nm && nm.offsetHeight ? nm : tin) || c).getBoundingClientRect(), ph = Math.max(20, t.top - r.top), cx = r.left + r.width / 2 - q.left, w = Math.min(r.width * .86, ph * 1.55);
    var g = onGround(cx, r.top - q.top + ph * .66); spots.push({ x: g.x, z: g.z, k: w / 2 * g.px, room: (W - cx) / (w / 2) - .3, kind: e.dataset.k, i: +e.dataset.i, glow: e.classList.contains('glow'), sel: e.classList.contains('sel'), key: keyOf(e.dataset.k, +e.dataset.i), words: b3(e) }); });
  var hg = onGround(W / 2, top + rh * .62); home = { x: hg.x, z: hg.z, k: rh * (wide ? .37 : .41) * hg.px }; return spots; }
var b3 = function (e) { return e.getAttribute('aria-label') || ''; }, keyOf = function (k, i) { return k === 'basic' ? D.basic[i].key : k === 'forest' ? D.forest[G.forest[i]].key : k; };

// ---------- the scene behind each place
var WOOD = '#ad7b4a', BARK = '#93663f', CREAM = '#f6e8c6', STONE = '#c4beb2', AMBER = '#f0a02c', RED = '#d4412f';
var GOODS = {
  twig: function (s, x, z, k) { [[-.1, 0, 0], [.1, 0, 0], [0, .15, 0]].forEach(function (a, i) { s.put(drum(.9, 7), x + a[0] * k - .3 * k, a[1] * k + .08 * k, z + a[0] * k, .085 * k, .62 * k, .085 * k, i % 2 ? WOOD : '#b98652', { rz: -Math.PI / 2, ry: .35 }); }); },
  resin: function (s, x, z, k) { s.put(ball(2), x, .17 * k, z, .19 * k, .17 * k, .19 * k, AMBER); s.put(drum(.05, 10), x, .26 * k, z, .15 * k, .26 * k, .15 * k, AMBER); },
  pebble: function (s, x, z, k) { s.put(ball(2), x, .12 * k, z, .24 * k, .15 * k, .2 * k, STONE, { lump: .2 }); },
  berry: function (s, x, z, k) { [[-.1, .1, 0], [.11, .1, .02], [0, .25, 0]].forEach(function (a) { s.put(ball(1), x + a[0] * k, a[1] * k, z + a[2] * k, .12 * k, .12 * k, .12 * k, RED); }); },
  card: function (s, x, z, k) { s.put(box(), x, .02, z, .3 * k, .4 * k, .05 * k, CREAM, { rx: -.3, ry: .25 }); s.put(box(), x + .01 * k, .14 * k, z + .005, .16 * k, .14 * k, .08 * k, '#6f9a4c', { rx: -.3, ry: .25 }); },
  point: function (s, x, z, k) { s.put(drum(1, 14), x, .2 * k, z, .19 * k, .07 * k, .19 * k, '#f2c437', { rx: 1.2 }); } };
function shroom(s, x, z, k, hue) { s.put(drum(.8, 8), x, 0, z, .09 * k, .24 * k, .09 * k, CREAM); s.put(dome(), x, .2 * k, z, .25 * k, .2 * k, .25 * k, hue || RED); }
function bushy(L, F, x, z, k, hue) { L.put(ball(2), x - .22 * k, .26 * k, z, .36 * k, .33 * k, .34 * k, hue, { lump: .3 }); L.put(ball(2), x + .24 * k, .24 * k, z + .05 * k, .33 * k, .3 * k, .32 * k, hue, { lump: .3 }); L.put(ball(2), x, .48 * k, z - .08 * k, .34 * k, .3 * k, .32 * k, hue, { lump: .3 }); if (F) for (var i = 0; i < 9; i++) { var a = i * 2.4, r = .2 + .3 * (i % 3) / 2; F.s.put(ball(1), x + Math.cos(a) * r * k, (.62 - r * .55) * k, z + (.2 + .16 * Math.abs(Math.sin(a))) * k, .085 * k, .085 * k, .085 * k, F.hue); } }
var SCENE3 = {
  basic_berry_patch: function (s, l, k) { bushy(l, { s: s, hue: RED }, -.1, -.1, 1.15, '#86bf5c'); },
  basic_dewberry_nook: function (s, l) { bushy(l, { s: s, hue: '#5a56c8' }, -.18, -.12, 1, '#5f9f7c'); s.put(ball(2), -.75, .16, .1, .26, .24, .22, STONE, { lump: .25 }); s.put(ball(2), .45, .12, -.3, .3, .3, .24, '#aeb4ae', { lump: .25 }); },
  basic_amber_weep: function (s) { s.put(drum(.78, 11), -.15, 0, -.1, .46, .78, .42, BARK); s.put(drum(1, 11), -.15, .77, -.1, .36, .04, .33, '#e6c48c'); [[-.35, .5], [-.02, .42], [.12, .62]].forEach(function (a) { s.put(ball(2), a[0], a[1], .27, .1, .15, .08, AMBER); }); s.put(ball(2), -.2, .04, .5, .34, .06, .2, AMBER); [-1, 1].forEach(function (d) { s.limb([[-.15 + d * .3, .16, 0], [-.15 + d * .6, .05, .16], [-.15 + d * .8, 0, .2]], .15, .04, BARK, 7); }); },
  basic_pebble_bank: function (s) { s.put(ball(2), 0, -.02, 0, .95, .07, .6, '#8cc3cf'); [[-.6, .2, .26], [-.25, -.32, .3], [.3, -.34, .26], [.62, .02, .2], [-.1, .38, .2], [-.75, -.15, .18]].forEach(function (a, i) { s.put(ball(2), a[0], a[2] * .42, a[1], a[2], a[2] * .75, a[2] * .85, i % 2 ? STONE : '#d9d2c2', { lump: .25 }); }); s.put(ball(2), -.24, .42, -.3, .17, .13, .15, '#d9d2c2'); },
  basic_twig_heap: function (s) { var r = rngOf(9); for (var i = 0; i < 13; i++) { var a = i * .48; s.put(drum(.6, 6), Math.cos(a) * .72, .02, Math.sin(a) * .5 - .1, .065, 1.02, .065, i % 2 ? WOOD : '#b98652', { rz: Math.cos(a) * .75 + (r() - .5) * .2, rx: -Math.sin(a) * .75 }); } },
  basic_gossip_glade: function (s) { for (var i = 0; i < 7; i++) { var a = i / 7 * Math.PI * 2 + .3; shroom(s, Math.cos(a) * .72, Math.sin(a) * .46 - .05, .8 + (i % 3) * .3, i % 3 === 1 ? '#e8a13c' : RED); } s.put(drum(1, 12), 0, 0, -.05, .2, .16, .2, '#e6c48c'); },
  basic_resin_pool: function (s) { s.put(ball(2), 0, -.02, .05, .85, .08, .52, AMBER); for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2; s.put(ball(1), Math.cos(a) * .86, .07, Math.sin(a) * .54 + .05, .17, .13, .14, i % 2 ? '#a98f72' : '#8f7558', { lump: .2 }); } s.put(drum(.7, 8), -.45, 0, -.45, .16, .85, .16, BARK); s.put(drum(.6, 7), -.4, .55, -.42, .06, .4, .06, BARK, { rz: -.9 }); s.put(ball(2), -.12, .55, -.4, .09, .14, .09, AMBER); },
  basic_kindling_glen: function (s) { [[-.34, 0], [.34, 0], [0, .42]].forEach(function (a) { s.put(drum(1, 11), a[0], a[1] + .24, -.45, .25, .8, .25, WOOD, { rx: Math.PI / 2 }); s.put(drum(1, 11), a[0], a[1] + .24, .345, .2, .025, .2, '#ecc98f', { rx: Math.PI / 2 }); }); },
  haven: function (s, l) { l.put(dome(), -.1, 0, -.1, .85, .85, .6, '#94c262', { lump: .1 }); s.put(drum(1, 14), -.12, .32, .32, .3, .16, .32, '#8a5a34', { rx: Math.PI / 2 }); s.put(drum(1, 14), -.12, .32, .34, .23, .16, .25, '#4f7fa6', { rx: Math.PI / 2 }); s.put(ball(1), .02, .3, .54, .035, .035, .035, '#f2c437'); s.put(drum(.9, 8), .3, .62, -.15, .1, .4, .1, '#b5694a'); s.put(box(), -.75, 0, .38, .3, .2, .22, WOOD); s.put(ball(1), -.8, .24, .4, .08, .08, .08, RED); s.put(ball(1), -.66, .24, .4, .08, .08, .08, AMBER); } };
/* a forest place: one of four hollows, with what it gives lying in front */
function wild(s, l, key, words) { var v = hashOf(key) % 4, i, a;
  if (v === 0) [[-.62, -.3, .8], [-.1, -.5, 1.05], [.5, -.38, .85]].forEach(function (a, i) { s.put(drum(.8, 7), a[0], 0, a[1], .1, .3 * a[2], .1, BARK); l.put(drum(.02, 9), a[0], .2 * a[2], a[1], .36 * a[2], .55 * a[2], .36 * a[2], '#5d9c6c'); l.put(drum(.02, 9), a[0], .52 * a[2], a[1], .27 * a[2], .5 * a[2], .27 * a[2], '#6cab78'); });
  else if (v === 1) { s.put(drum(.92, 11), -.75, .28, -.3, .28, 1.35, .28, BARK, { rz: -Math.PI / 2, ry: -.12 }); s.put(drum(1, 11), .58, .28, -.13, .2, .04, .2, '#ecc98f', { rz: -Math.PI / 2, ry: -.12 }); shroom(s, -.35, -.02, .7, '#e8a13c'); l.put(ball(2), -.3, .55, -.25, .36, .16, .22, '#8fbf5e', { lump: .2 }); }
  else if (v === 2) for (i = 0; i < 5; i++) { a = Math.PI * (1.05 + i * .225); s.put(ball(2), Math.cos(a) * .72, .22, Math.sin(a) * .48 + .08, .17, .34 + (i % 2) * .14, .14, i % 2 ? STONE : '#aeb4ae', { lump: .2 }); }
  else { s.limb([[-.5, 0, -.3], [-.42, .5, -.34], [-.05, .82, -.36], [.35, .55, -.32], [.48, 0, -.28]], .15, .1, BARK, 8); l.put(ball(2), -.25, .82, -.36, .4, .24, .28, '#94c262', { lump: .3 }); l.put(ball(2), .26, .74, -.36, .3, .2, .24, '#83b554', { lump: .3 }); }
  var give = [], m, re = /(?:(\d+) )?(twig|resin|pebble|berr|card|point)/g; words = words.replace(/^[^:]*: /, ''); while ((m = re.exec(words)) && give.length < 3) for (i = 0; i < Math.min(3, +(m[1] || 1)) && give.length < 3; i++) give.push({ berr: 'berry' }[m[2]] || m[2]);
  if (!give.length && /any/.test(words)) give = ['twig', 'resin', 'berry'];
  give.forEach(function (g, i) { GOODS[g](s, -.42 + i * .4 - (give.length < 3 ? -.05 : .12), .22 + (i % 2) * .1, .95); }); }

function plant(spots) { drop(props); drop(rings); props = new T.Group(); var s = new Heap(), l = new Heap(), g = [];
  spots.forEach(function (q) { s.at = l.at = new T.Matrix4().compose(new T.Vector3(q.x - q.k * .08, 0, q.z - q.k * .16), new T.Quaternion(), new T.Vector3(q.k * .94, q.k * .94, q.k * .94)); if (SCENE3[q.key]) SCENE3[q.key](s, l); else wild(s, l, q.key, q.words); });
  props.add(pair(s)); if (l.i.length) props.add(pair(l, 2)); scene.add(props); }
function ringUp(spots) { drop(rings); var p = [], ix = [], n = 40; spots.forEach(function (q) { if (!q.glow && !q.sel) return; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, b = p.length / 3, c = Math.cos(a), d = Math.sin(a) * .74; p.push(q.x + c * q.k * 1.2, .012, q.z + d * q.k * 1.2, q.x + c * q.k * 1.04, .012, q.z + d * q.k * 1.04); var o = i === n - 1 ? b - i * 2 : b + 2; ix.push(b, b + 1, o, b + 1, o + 1, o); } });
  if (!p.length) { rings = null; return; } var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); mRing.side = T.DoubleSide; rings = new T.Mesh(g, mRing); rings.renderOrder = 1; scene.add(rings); }

// ---------- the great tree: a round door between its roots, lit windows, a crown over the whole edge of the wood
function growTree() { drop(tree); tree = new T.Group(); var s = new Heap(), l = new Heap(), far = new Heap(), farL = new Heap(), r = rngOf(77), i, k = home.k, half = VIEW / 2 * W / H, z0 = home.z - .55 * k;
  s.at = l.at = new T.Matrix4().compose(new T.Vector3(home.x, 0, z0), new T.Quaternion(), new T.Vector3(k, k, k));
  s.limb([[0, -.1, 0], [-.06, .7, 0], [.08, 1.4, -.05], [-.04, 2.1, -.1], [.05, 2.7, -.15]], .64, .36, '#a0734a', 13);
  [[-1.25, .35], [-.75, .75], [.72, .78], [1.3, .3], [-1, -.3], [1.05, -.3]].forEach(function (a) { s.limb([[a[0] * .3, .55, a[1] * .3], [a[0] * .62, .2, a[1] * .7], [a[0], -.03, a[1]]], .3, .07, '#94683f', 7); });
  [[-1, .1, 1.85, 1.6], [1, .1, 1.75, 1.65], [-1, -.3, 2.15, 2.4], [1, -.3, 2.1, 2.45], [-.3, .1, 2.5, .8]].forEach(function (a) { s.limb([[a[0] * .1, a[2] - .4, 0], [a[0] * a[3] * .5, a[2] + .1, a[1]], [a[0] * a[3], a[2] + .55, a[1]]], .24, .07, '#94683f', 7); });
  s.put(drum(1, 16), -.02, .42, .5, .33, .16, .38, '#5b3a22', { rx: Math.PI / 2 }); s.put(drum(1, 16), -.02, .42, .54, .26, .16, .31, '#3f8078', { rx: Math.PI / 2 }); s.put(ball(1), .12, .4, .72, .035, .035, .035, '#f2c437');
  [[-.22, 1.2, .46, .12], [.26, 1.62, .42, .11], [-.08, 2.05, .4, .1]].forEach(function (a) { s.put(drum(1, 12), a[0], a[1], a[2], a[3] * 1.35, .1, a[3] * 1.35, '#5b3a22', { rx: Math.PI / 2 }); s.put(drum(1, 12), a[0], a[1], a[2] + .03, a[3], .1, a[3], '#ffe27a', { rx: Math.PI / 2 }); });
  var hue = ['la', 'lb', 'lc']; [[0, 2.95, -.2, 1], [-.95, 2.7, .1, .82], [.98, 2.72, .1, .84], [-1.8, 2.42, .1, .7], [1.85, 2.4, .1, .72], [-2.55, 2.6, -.2, .66], [2.6, 2.55, -.2, .68], [-.42, 2.5, .45, .5], [.5, 2.46, .42, .52], [-1.4, 3.3, -.4, .8], [1.45, 3.3, -.4, .8], [-3.1, 3.1, -.5, .6], [3.15, 3.1, -.5, .6]].forEach(function (a, i) { l.put(ball(3), a[0], a[1], a[2], a[3], a[3] * .74, a[3] * .85, '#ffffff', { lump: .34 }); l.tag = l.tag || []; l.tag.push([l.p.length / 3, hue[i % 3]]); });
  tree.add(pair(s)); var cr = pair(l, true); cr.tag = l.tag; tree.add(cr);
  /* the edge of the wood behind, fading into the light */
  farL.tag = []; for (i = 0; i < 26; i++) { var x = (i / 25 * 2 - 1) * half * 1.75 + (r() - .5) * .3, z = home.z - (2.2 + (i % 2) * 1.3 + r() * .5), t = .75 + r() * .45, fir = i % 3 === 1; far.put(drum(.8, 6), x, 0, z, .1, .7 * t, .1, BARK); if (fir) { farL.put(drum(.02, 9), x, .3, z, .55 * t, 1.1 * t, .55 * t, '#ffffff'); farL.put(drum(.02, 9), x, .95 * t, z, .4 * t, .9 * t, .4 * t, '#ffffff'); } else { farL.put(ball(2), x, 1.05 * t, z, .62 * t, .58 * t, .55 * t, '#ffffff', { lump: .3 }); farL.put(ball(2), x + .32 * t, .85 * t, z + .1, .4 * t, .36 * t, .36 * t, '#ffffff', { lump: .3 }); } farL.tag.push([farL.p.length / 3, hue[(i * 2 + (i / 3 | 0)) % 3]]); }
  tree.add(pair(far)); var fr = pair(farL, true); fr.tag = farL.tag; tree.add(fr); scene.add(tree); }
function tint() { tree.children.forEach(function (o) { if (!o.tag) return; var c = o.children[0].geometry.attributes.color, a = 0; o.tag.forEach(function (t) { var h = pal[t[1]]; for (; a < t[0]; a++) c.setXYZ(a, h.r, h.g, h.b); }); c.needsUpdate = true; }); }

// ---------- the ground is painted: grass, brook, trodden paths from the door to every place
function paintGround() { var g = gcv.getContext('2d'), S = 1024, r = rngOf(31), i, B = ground.box, X = function (x) { return (x - B.x0) / (B.x1 - B.x0) * S; }, Y = function (z) { return (z - B.z0) / (B.z1 - B.z0) * S; }, c = function (k) { return '#' + pal[k].getHexString(); }, kx = S / (B.x1 - B.x0), ky = S / (B.z1 - B.z0);
  g.fillStyle = c('gr'); g.fillRect(0, 0, S, S); g.fillStyle = c('gr2'); for (i = 0; i < 90; i++) { g.globalAlpha = .28; g.beginPath(); g.ellipse(r() * S, r() * S, 20 + r() * 60, 8 + r() * 24, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round';
  var rows = {}; lay.forEach(function (q, i) { (rows[i / 4 | 0] = rows[i / 4 | 0] || []).push(q); }); var a = rows[0][0], b = (rows[1] || rows[0])[0], bz = (a.z + b.z) / 2 - (b.z - a.z) * .02;
  g.save(); g.scale(kx, ky); g.translate(-B.x0, -B.z0);
  var brook = function (w, col, al) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(B.x0, bz - .3); g.bezierCurveTo(-4, bz + .55, -2.4, bz - .45, 0, bz + .05); g.bezierCurveTo(2.4, bz + .5, 4, bz - .4, B.x1, bz + .25); g.stroke(); };
  brook(.6, c('gr2'), 1); brook(.42, c('brook'), 1); g.setLineDash([.5, .7]); brook(.05, '#ffffff', .75); g.setLineDash([]); g.globalAlpha = 1;
  var walk = function (w, col, dash) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); lay.forEach(function (q) { var p = pathTo(q); g.beginPath(); g.moveTo(home.x, home.z); g.bezierCurveTo(p[0], p[1], p[2], p[3], q.x, q.z); g.stroke(); }); g.setLineDash([]); };
  g.globalAlpha = .4; walk(.46, INK); g.globalAlpha = 1; walk(.4, c('path')); g.globalAlpha = .5; walk(.05, INK, [.02, .3]); g.globalAlpha = 1;
  lay.concat([{ x: home.x, z: home.z + .1, k: home.k * .95 }]).forEach(function (q) { [[1.12, INK, .32], [1.07, c('path'), 1], [.98, c('open'), 1]].forEach(function (e) { g.globalAlpha = e[2]; g.fillStyle = e[1]; g.beginPath(); g.ellipse(q.x, q.z, q.k * e[0], q.k * e[0] * .76, 0, 0, 7); g.fill(); }); });
  /* tufts and flowers where nobody walks */
  g.globalAlpha = 1; for (i = 0; i < 420; i++) { var x = B.x0 + r() * (B.x1 - B.x0), z = B.z0 + r() * (B.z1 - B.z0), f = r(); if (lay.some(function (q) { return Math.hypot(x - q.x, (z - q.z) * 1.3) < q.k * 1.2; }) || Math.abs(z - bz) < .7) continue; if (f < .75 || pal.snow > .5) { g.strokeStyle = c('gr2'); g.lineWidth = .035; g.beginPath(); g.moveTo(x - .07, z - .13); g.lineTo(x, z); g.lineTo(x + .01, z - .18); g.moveTo(x, z); g.lineTo(x + .09, z - .12); g.stroke(); } else { g.fillStyle = ['#ffffff', '#f3cf4c', '#e8829a'][i % 3]; g.globalAlpha = 1 - pal.snow; for (var j = 0; j < 4; j++) { g.beginPath(); g.arc(x + Math.cos(j * 1.57) * .05, z + Math.sin(j * 1.57) * .05, .04, 0, 7); g.fill(); } g.globalAlpha = 1; } }
  g.restore(); gtex.needsUpdate = true; }
function pathTo(q) { var s = q.x < home.x ? -1 : 1, dz = q.z - home.z; return Math.abs(dz) < .8 ? [home.x + s * .6, home.z + .35, q.x - s * .6, q.z + .3] : [home.x + s * .25, home.z + dz * .55, q.x - s * .5, q.z - dz * .35]; }
function groundBox() { var a = onGround(0, 0), b = onGround(W, H), x = Math.max(Math.abs(a.x), Math.abs(b.x)) + 1.5, B = ground.box = { x0: -x, x1: x, z0: a.z - 3, z1: b.z + 1 }; ground.scale.set(B.x1 - B.x0, 1, B.z1 - B.z0); ground.position.set(0, 0, (B.z0 + B.z1) / 2); }

// ---------- light and season
function light(p) { pal = p; scene.background.copy(p.sky); scene.fog.color.copy(p.sky); var d = cam.position.length(); scene.fog.near = d + 2.4; scene.fog.far = d + 6.4; sun.color.copy(p.sun); sun.intensity = p.sunI; amb.color.copy(p.amb); amb.groundColor.copy(p.low); amb.intensity = p.ambI; U.snow.value = p.snow; U.leaf.value = p.leaf; mLeaf.color.set('#ffffff'); mMote.color.copy(p.mote); mMote.size = p.size * 1.1; if (tree) tint(); if (props && props.children[1]) leafHue(); }
var tl = function (v) { return .5 + v * .5; };
/* bushes and firs at the places follow the season a little, so a berry bush stays a berry bush */
function leafHue() { var g = props.children[1].children[0].geometry, c = g.attributes.color, b = g.userData.base || (g.userData.base = c.array.slice()), h = pal.lb, i; for (i = 0; i < c.count; i++) c.setXYZ(i, b[i * 3] * tl(h.r), b[i * 3 + 1] * tl(h.g), b[i * 3 + 2] * tl(h.b)); c.needsUpdate = true; }
function sowMotes() { if (motes) { drop(motes); motes = null; } if (still()) return; var n = 70, p = [], r = rngOf(5), half = VIEW / 2 * W / H; for (var i = 0; i < n; i++) p.push((r() * 2 - 1) * half * 1.1, r() * 5, (r() * 2 - 1) * 4); var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); motes = new T.Points(g, mMote); motes.frustumCulled = false; scene.add(motes); }
function drift(dt) { if (!motes) return; var p = motes.geometry.attributes.position, n = Math.round(pal.n), i; for (i = 0; i < p.count; i++) { var y = p.getY(i) - dt * pal.fall * (.7 + i % 5 * .12); p.setXYZ(i, p.getX(i) + Math.sin(clock * .8 + i) * dt * .3, y < 0 ? y + 5 : y > 5 ? y - 5 : y, p.getZ(i)); } motes.geometry.setDrawRange(0, n); p.needsUpdate = true; }

// ---------- the acorn folk: one figure for each worker; the ones not sent wait at the door
var hueOf = function (s) { return pcolor(s).c; };
function folkShape(s) { return folkGeo[s] || (folkGeo[s] = (function () { var f = new Heap(), c = hueOf(s); f.put(drum(1, 16), 0, 0, 0, .4, .07, .4, c); f.put(drum(.5, 12), 0, .1, 0, .3, .5, .27, c); f.put(ball(2), 0, .76, 0, .27, .27, .26, '#e9bd84'); f.put(dome(), 0, .82, -.01, .33, .26, .32, '#7a5230'); f.put(drum(.7, 6), .02, 1.05, 0, .045, .14, .045, '#5b3a22', { rz: -.3 }); f.put(ball(1), -.1, .75, .24, .035, .05, .03, INK); f.put(ball(1), .1, .75, .24, .035, .05, .03, INK); f.put(ball(1), 0, .69, .26, .05, .035, .04, '#c9854f'); [-1, 1].forEach(function (d) { f.put(ball(1), d * .27, .42, .08, .08, .1, .08, '#e9bd84'); f.put(ball(1), d * .12, .1, .1, .1, .06, .13, '#5b3a22'); }); return f.geo(); })()); }
function folkWish() { var o = [], seat = focusSeat(), at = {}; lay.forEach(function (q) { at[q.kind + ':' + q.i] = { q: q, n: 0 }; });
  var all = placements(), spot = function (e) { return e.pl.k + ':' + (e.pl.k === 'haven' ? 0 : e.pl.i); }, many = {}; all.forEach(function (e) { many[spot(e)] = (many[spot(e)] || 0) + 1; });
  all.forEach(function (e) { var a = at[e.pl.k + ':' + (e.pl.k === 'haven' ? 0 : e.pl.i)], q = a && a.q, j; if (!q) return; j = a.n++; if (j > 3) return; o.push({ s: e.s, key: e.pl.k + ':' + e.pl.i, x: q.x + q.k * Math.min(q.room, many[spot(e)] < 2 ? .84 : 1.08 - (j % 2) * .56), z: q.z + q.k * (.6 - (j >> 1) * .62), k: q.k * .7 }); });
  var n = Math.min(4, availW(G.players[seat])); for (var i = 0; i < n; i++) o.push({ s: seat, key: 'home', x: home.x + home.k * ((i - (n - 1) / 2) * .62), z: home.z + home.k * (.42 + (i % 2) * .1), k: home.k * .62 }); return o; }
function muster(jump) { var want = folkWish(), free = folk.filter(function (f) { return !f.gone; });
  want.forEach(function (w) { w.f = free.find(function (f) { return f.s === w.s && f.key === w.key; }); if (w.f) free.splice(free.indexOf(w.f), 1); });
  want.forEach(function (w) { if (!w.f) { w.f = free.find(function (f) { return f.s === w.s; }); if (w.f) free.splice(free.indexOf(w.f), 1); } if (!w.f) { w.f = { s: w.s, o: new T.Group(), x: home.x, z: home.z - home.k * .1, k: home.k * .3 }; var g = folkShape(w.s), m = new T.Mesh(g, mFolk()), l = new T.Mesh(g, mLine); m.castShadow = true; w.f.o.add(m, l); scene.add(w.f.o); folk.push(w.f); } send(w.f, w, jump); });
  free.forEach(function (f) { f.gone = true; send(f, { key: 'in', x: home.x, z: home.z - home.k * .1, k: home.k * .3 }, jump); }); R.shadowMap.needsUpdate = true; }
var folkM = null, mFolk = function () { return folkM || (folkM = new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps })); };
function send(f, w, jump) { var far = f.key !== w.key; f.key = w.key; if (jump || still()) { f.x = w.x; f.z = w.z; f.k = w.k; f.way = null; } else if (far || Math.hypot(f.x - w.x, f.z - w.z) > .01) { var out = w.key !== 'home' && w.key !== 'in', d = Math.hypot(w.x - f.x, w.z - f.z), p = pathTo(out ? w : f); if (!out) p = [p[2], p[3], p[0], p[1]]; f.way = { x: f.x, z: f.z, k: f.k, tx: w.x, tz: w.z, tk: w.k, p: far && d > .8 ? p : null, t: 0, ms: far ? clamp(d * 260, 420, 1100) : 260 }; } pose(f); }
function pose(f) { f.o.position.set(f.x, f.up || 0, f.z); f.o.scale.setScalar(f.k); f.o.rotation.z = f.lean || 0; }
function march(ms) { var busy = false; folk = folk.filter(function (f) { var w = f.way; if (w) { busy = true; w.t = Math.min(1, w.t + ms / w.ms); var t = ease(w.t), u = 1 - t, p = w.p; f.x = p ? u * u * u * w.x + 3 * u * u * t * p[0] + 3 * u * t * t * p[2] + t * t * t * w.tx : w.x + (w.tx - w.x) * t; f.z = p ? u * u * u * w.z + 3 * u * u * t * p[1] + 3 * u * t * t * p[3] + t * t * t * w.tz : w.z + (w.tz - w.z) * t; f.k = w.k + (w.tk - w.k) * t; var st = w.t * w.ms / 95; f.up = Math.abs(Math.sin(st)) * .13 * f.k * 2; f.lean = Math.sin(st) * .12; if (w.t >= 1) { f.way = null; f.up = f.lean = 0; } pose(f); } if (f.gone && !f.way) { scene.remove(f.o); return false; } return true; }); return busy; }

// ---------- one picture
function paint(now) { var ms = clamp(now - last, 0, 60); last = now; clock += ms / 1000; var busy = march(ms);
  if (from) { var t = still() ? 1 : clamp((turnAt += ms) / 2200, 0, 1); light(mixSeason(from, SEASON3[season], ease(t))); if (t >= 1) from = null; paintGround(); busy = true; }
  if (!still()) { U.time.value = clock; drift(ms / 1000); mRing.opacity = .78 + .22 * Math.sin(clock * 3); } else mRing.opacity = 1;
  if (busy) R.shadowMap.needsUpdate = true; R.render(scene, cam); dirty = busy; }
/* 30 pictures a second are enough for leaves; a hidden or quiet page draws none */
function loop(now) { raf = requestAnimationFrame(loop); if (!on || document.hidden || !cv.isConnected || !cv.offsetWidth) return; if ((dirty || !still()) && now - last >= (dirty ? 14 : 31)) paint(now); }

// ---------- after every drawing of the table
function board3() { var bd = $('#bd'), sp = bd && bd.querySelector('.pv-spots.pv-board'); if (!sp || dead || !G || G.phase === 'over' || bd.classList.contains('tiny') || bd.classList.contains('short')) return null; return sp; }
function adopt() { var sp = board3(), root = document.documentElement, want = !!sp; if (root.classList.contains('l3') !== want) { root.classList.toggle('l3', want); }
  on = want; if (!sp) return; if (!sp.clientWidth || !sp.clientHeight) { return; }   // the panel is behind another tab: the next look at it sets it out
  if (!R) { try { stage(); } catch (e) { dead = true; root.classList.remove('l3'); on = false; return; } raf = requestAnimationFrame(loop); }
  var more = sp.nextElementSibling; if (more && more.classList.contains('pv-morerows')) more.remove(); sp.classList.remove('pv-rows'); sp.style.height = '';
  if (cv.parentNode !== sp) sp.appendChild(cv); var w = sp.clientWidth, hh = sp.clientHeight, pr = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), fresh = w !== W || hh !== H || pr !== ratio;
  if (fresh) { W = w; H = hh; ratio = pr; R.setPixelRatio(pr); R.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  U.line.value = 1.15 * VIEW / H; lay = setOut(sp); var s1 = lay.map(function (q) { return q.key + q.x.toFixed(2) + q.z.toFixed(2) + q.k.toFixed(2); }).join(), moved = fresh || s1 !== sig, sea = G.players[focusSeat()].season;
  if (moved) { sig = s1; groundBox(); growTree(); plant(lay); }
  if (season < 0 || UI.g3 !== G) { season = sea; from = null; light(mixSeason(SEASON3[sea], SEASON3[sea], 0)); moved = true; if (!motes) sowMotes(); } else if (sea !== season) { from = pal ? mixSeason(plain(pal), plain(pal), 0) : SEASON3[season]; season = sea; turnAt = 0; }
  if (moved) { light(pal); paintGround(); sowMotes(); } ringUp(lay); muster(moved || UI.g3 !== G); UI.g3 = G;
  nameUp(); try { pvRects(); placeFinger(); } catch (e) { } last = performance.now(); paint(last); grass(); }
/* on the phone a place wears its name while a message names it, and while a finger rests on it */
function nameUp() { if (!on) return; var say = [].map.call(document.querySelectorAll('#rline, #prompt, #rivalhold p, #toast, #pc:not([hidden])'), function (e) { return e.textContent; }).join(' ');
  document.querySelectorAll('#bd .pv-board .pv-cell').forEach(function (c) { var n = c.querySelector('.pv-nm'); c.classList.toggle('named', !!n && say.indexOf(n.firstChild.textContent) >= 0); }); }
var held = null, holdT = 0, letGo = function () { clearTimeout(holdT); if (held) held.classList.remove('held'); held = null; };
document.addEventListener('pointerdown', function (e) { letGo(); var c = on && e.target.closest && e.target.closest('#bd .pv-board .pv-cell'); if (c) holdT = setTimeout(function () { held = c; c.classList.add('held'); }, 200); }, true);
['pointerup', 'pointercancel'].forEach(function (k) { document.addEventListener(k, letGo, true); });
var ear = new MutationObserver(nameUp); ['#barprompt', '#toast', '#pc'].forEach(function (q) { var e = $(q); if (e) ear.observe(e, { childList: true, characterData: true, subtree: true }); }); ear.observe(document.body, { childList: true });
var plain = function (p) { var o = {}, k; for (k in p) o[k] = p[k] && p[k].isColor ? '#' + p[k].getHexString() : p[k]; return o; };

// ---------- the meadow: the same grass under the cards, painted once a season
var bedSig = ''; function grass() { var m = $('#bd .pv-mead'); if (!m) return; var w = m.parentNode.clientWidth || 380, hh = m.parentNode.clientHeight || 260, k = season + ':' + w + 'x' + hh; if (k !== bedSig) { bedSig = k; var c = document.createElement('canvas'), g = c.getContext('2d'), r = rngOf(12), P = SEASON3[season], i; c.width = w; c.height = hh; g.fillStyle = P.gr; g.fillRect(0, 0, w, hh);
    for (i = 0; i < 60; i++) { g.globalAlpha = .3; g.fillStyle = P.gr2; g.beginPath(); g.ellipse(r() * w, r() * hh, 20 + r() * 50, 10 + r() * 20, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.lineCap = 'round';
    for (i = 0; i < w * hh / 90; i++) { var x = r() * w, y = r() * hh, s = 5 + r() * 6; g.strokeStyle = r() < .5 ? P.gr2 : season ? '#6d9a48' : '#b4c8d2'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - s * .6, x + (r() - .5) * 7, y - s); g.stroke(); if (i % 17 === 0 && season) { g.fillStyle = season === 3 ? '#cf6f35' : ['#fff', '#f3cf4c', '#e8829a'][i % 3]; g.beginPath(); g.arc(x, y - s, 2.6, 0, 7); g.fill(); } }
    bed = c.toDataURL('image/webp', .85); } m.style.setProperty('--bed', 'url("' + bed + '")'); }

function leave() { cancelAnimationFrame(raf); document.documentElement.classList.remove('l3'); on = false; if (!R) return; if (cv.parentNode) cv.remove(); drop(scene); Object.keys(folkGeo).forEach(function (k) { folkGeo[k].dispose(); }); folkGeo = {}; Object.keys(shapes).forEach(function (k) { shapes[k].dispose(); }); shapes = {};
  [mSolid, mLeaf, mLine, mLineLeaf, mBush, mLineBush, mRing, mMote, folkM, ground.material, gtex, steps].forEach(function (m) { if (m) m.dispose(); }); folkM = null; sun.shadow.dispose(); R.dispose(); if (!dead) R.forceContextLoss(); R = scene = tree = props = rings = motes = cv = null; folk = []; season = -1; sig = ''; W = H = 0; UI.g3 = null; }

var css = document.createElement('style'), B3 = 'html.l3 #bd#bd.pv .pv-board', TL = B3 + ' .tile.pv-place'; css.textContent = [
  B3 + '{background:#c3d796!important;overflow:hidden!important}#c3{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;display:block;z-index:0;pointer-events:none}.l3 .lap-wood{display:none}',
  B3 + ' .pv-cell{position:absolute;width:24%!important;transform:translate(-50%,0)!important;z-index:1}' + B3 + ' .pv-cell.n5{width:19.6%!important}',
  TL + '{width:100%!important;height:100%!important;min-height:44px!important;justify-content:flex-end!important;opacity:1!important;filter:none!important;background:none!important;overflow:visible!important}',
  TL + '::before{display:none!important}' + TL + ' .pw{display:none!important}',
  TL + ' .pv-tin{position:relative!important;inset:auto!important;width:auto!important;max-width:100%!important;margin:0!important;padding:1px 6px!important;border:2px solid #7a5a34!important;border-radius:9px!important;background:#fbf3dc!important;box-shadow:0 2px 3px rgba(60,40,12,.4)!important}',
  TL + '.glow .pv-tin{border-color:#8a5200!important;background:#ffe07a!important}',
  TL + ' .pv-sw b{color:#2a1f19!important;font-size:15px!important;line-height:1.12!important;letter-spacing:0!important}' + TL + ' .pv-sw b.i3{display:flex!important;flex-wrap:nowrap;align-items:center;justify-content:center;gap:5px;white-space:nowrap}',
  'html.l3 #bd#bd.pv.tall .pv-board .tile.pv-place .pv-tin{max-width:none!important;padding:1px 5px!important;overflow:visible!important}html.l3 #bd#bd.pv.tall .pv-board .tile .pv-sw{overflow:visible!important}html.l3 #bd#bd.pv.tall .pv-board .tile .pv-sw b.i3:not(.all3){gap:1px;letter-spacing:-.5px!important}',
  TL + ' .g3 .ic{display:inline-block!important}' + TL + ' .g3{display:inline-flex!important;align-items:center;gap:1px;font-size:inherit!important}' + TL + ' .g3 b{display:inline!important;font-size:17px!important}' + TL + ' .w3{display:inline!important;font-size:14px!important;font-weight:700!important}',
  TL + ' .pv-shtag{top:auto!important;bottom:calc(100% - 3px)!important;left:-2px!important;right:auto!important;transform:none!important;font-size:14px!important;line-height:15px!important;padding:0 5px!important;border:1px solid #f8edd2!important;z-index:2}html.l3 #bd#bd.pv.tall .pv-board .tile.pv-place .pv-shtag{bottom:22px!important;left:-3px!important}',
  'html.l3 #bd#bd.pv.tall .pv-board .pv-cell:not(.named):not(.held) .pv-nm{display:none!important}html.l3 #bd#bd.pv.tall .pv-board .pv-cell:is(.named,.held){z-index:4}html.l3 #bd#bd.pv.tall .pv-board .pv-cell .tile .pv-nm{position:absolute!important;inset:-2px auto auto 50%!important;transform:translateX(-50%)!important;width:max-content!important;max-width:none!important;white-space:nowrap!important;overflow:visible!important;background:#fbf3dc!important;color:#2a1f19!important;border:2px solid #7a5a34;border-radius:8px!important;padding:0 5px!important;font-size:14px!important;line-height:18px!important;z-index:5}html.l3 #bd#bd.pv.tall .pv-board .pv-cell.aa .tile .pv-nm{left:0!important;transform:none!important}html.l3 #bd#bd.pv.tall .pv-board .pv-cell.zz .tile .pv-nm{left:auto!important;right:0!important;transform:none!important}html.l3 #bd#bd.pv.tall .pv-board .pv-cell:is(.named,.held) .pv-shtag{display:none!important}html.l3 #bd#bd.pv.wide .pv-board .tile .pv-nm{position:relative!important;inset:auto!important;transform:none!important;order:2;margin:0 0 -2px!important;width:auto!important;max-width:100%;overflow:visible!important}html.l3 #bd#bd.pv.wide .pv-board .tile .pv-tin{order:3!important}',
  'html.l3 #bd#bd.pv.wide .pv-board .tile .pv-sw b{font-size:17px!important}html.l3 #bd#bd.pv.wide .pv-board .tile .g3 b{font-size:19px!important}html.l3 #bd#bd.pv.wide .pv-board .tile .w3{font-size:17px!important}',
  'html.l3 #bd#bd.pv .pv-mead{background:#b5d884 var(--bed) 0 0!important}html.l3 #bd#bd.pv .pv-mead .mc{box-shadow:0 5px 7px rgba(40,50,14,.55)!important}'].join('\n'); document.head.appendChild(css);

// ---------- hooks: after the table is drawn, when a tab is turned, when a rival's pawn would fly flat, when the table is left
var safe = function (f) { try { f(); } catch (e) { console.error(e); dead = true; leave(); } };
var draw0 = renderBoard; renderBoard = function () { var r = draw0.apply(this, arguments); safe(adopt); return r; };
var tab0 = pvSetTab; pvSetTab = function (v) { var r = tab0.apply(this, arguments); if (v === 'places' && UI.started && G) safe(adopt); return r; };
var fly0 = aiFlyGo; aiFlyGo = function (m, a, done) { var e = on && m.type === 'worker' && $('#bd .pv-board .tile[data-k="' + m.k + '"]'); if (e && e.offsetWidth) { done(null); return; } return fly0.apply(this, arguments); };
var start0 = showStart; showStart = function () { leave(); return start0.apply(this, arguments); };
window.GLADE3D = { info: function () { return R && { calls: R.info.render.calls, tris: R.info.render.triangles, geos: R.info.memory.geometries, tex: R.info.memory.textures, ratio: ratio, season: season, folk: folk.length }; }, paint: function (n) { if (on && R) paint(n); }, step: function (on3) { cancelAnimationFrame(raf); if (!on3) raf = requestAnimationFrame(loop); }, leave: leave };
if (UI.started && G) render();
})();
