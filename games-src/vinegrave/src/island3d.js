/* The island and the climb in 3D (?look=3d, loaded by look3d.js; the models are in places3d.js).
   It only looks: it reads G and the elements the chart puts into #map and #track, and never touches a rule. Every place, step, price and plate stays
   where today's chart has it, so taps, lessons and texts are the same: the land is built so that each place and each step lies exactly under its element.
   The camera never moves. 1 = the width of a place on the chart; x to the right, z towards the eye, y up. */
(() => { 'use strict';
const T = THREE, P3 = VG3P, ELEV = 41 * Math.PI / 180, SE = Math.sin(ELEV), CE = Math.cos(ELEV), FOV = 24;
const calm = () => reducedMo(), mix = (a, b, t) => a + (b - a) * t, cl = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); }, out = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const css = document.createElement('style'); css.textContent = `#c3{position:absolute;inset:0;width:100%;height:100%;display:none}.i3 #c3{display:block}.i3 #land{visibility:hidden}
.i3 .site{transform:translate(-50%,calc(var(--sw) * var(--up)))}
.i3 .site .pic>.pi,.i3 .site>.gd>.pi,.i3 .site>.idl>.pi,.i3 .site>.occ>.pi,.i3 #track .mk.mg>.pi,.i3 #track .mk.nb>.pi,.i3 #track .st.top>.pi{visibility:hidden}
.i3 .site .pic,.i3 .site .gd,.i3 .site .idl,.i3 .site .occ,.i3 #track .mk.mg,.i3 #track .mk.nb{filter:none!important}
.i3 .st::after{background:none;border-color:transparent;box-shadow:none}.i3 .st.nx::after{background:rgba(255,226,130,.5);box-shadow:0 0 0 3px #f2a900,0 0 10px 4px rgba(255,205,60,.8)}.i3 .st.sf::after{background:none;box-shadow:0 0 0 2px #f2a900}
.i3 .site.rung .pic::before{inset:2% 0 -4%}`; document.head.appendChild(css);

let R = null, scene, cam, sun, canvas, W = 0, H = 0, U = 1, sig = '', dirty = true, raf = 0, last = 0, dead = false, mats, bodies = {}, anims = [], sites = [], marks = {}, rows = [], walk = null, plan = null, sway = { value: 0 }, wide = { value: 0 }, land = null, waterTex, rings, seq = 0, slow = 16, ratio = 1, shade = true;
const dist = () => H / U / 2 / Math.tan(FOV * Math.PI / 360);
// ---------------------------------------------------------------- from the chart to the land and back
const eye = new T.Vector3(), dir = new T.Vector3();
function ray(px, py) { const t = Math.tan(FOV * Math.PI / 360); dir.set((px / W * 2 - 1) * t * W / H, (1 - py / H * 2) * t, -1).applyQuaternion(cam.quaternion); return dir; }
function hit(px, py, y) { ray(px, py); const k = (y - eye.y) / dir.y; return { x: eye.x + dir.x * k, y, z: eye.z + dir.z * k }; }
function onLand(px, py) { let y = 0, q; for (let i = 0; i < 24; i++) { q = hit(px, py, y); y = mix(y, high(q.x, q.z), .6); } return hit(px, py, y); }
const wob = (x, k) => .1 * Math.sin(x * 1.25 + k) + .06 * Math.sin(x * 2.9 + k * 2);
let Z = [];
function rawHigh(x, z) {   // sea, beach, jungle, hills at the back
  const s = Z[0] + wob(x, 0), b = Z[1] + wob(x, 1), d = Z[2] + wob(x, 2); let h = z > s ? -.3 * cl((z - s) / .5) : .1 * cl((s - z) / .4);
  h += .26 * sm((b + .16 - z) / .32) + .5 * sm((d + .3 - z) / .6) + .035 * Math.sin(x * 1.9 + z) * Math.sin(z * 2.3) * cl((s - z) / .5); return h;
}
function high(x, z) { let h = rawHigh(x, z); sites.forEach(s => { const d = Math.hypot(x - s.x, z - s.z); if (d < .72) h = mix(h, s.y, sm((.72 - d) / .26)); }); return h; }

// ---------------------------------------------------------------- materials: three flat tones and a brown ink line
function makeMats() {
  const tones = new T.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, T.RedFormat); tones.needsUpdate = true;
  const wind = s => { s.uniforms.uT = sway; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\n float gust = sin(uT * 1.3 + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z) * position.y * position.y * .22; transformed.x += gust; transformed.z += gust * .3;\n#endif`); };
  const body = o => { const m = new T.MeshToonMaterial(Object.assign({ vertexColors: true, gradientMap: tones }, o)); m.onBeforeCompile = wind; return m; };
  const ink = new T.MeshBasicMaterial({ color: P3.INK, side: T.BackSide }); ink.onBeforeCompile = s => { wind(s); s.uniforms.uW = wide; s.vertexShader = 'attribute vec3 o;\nuniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += o * uW;'); };
  mats = { tones, body: body(), ghost: body({ transparent: true, opacity: .55 }), ink, all: [] }; mats.relief = t => { const m = new T.MeshToonMaterial({ map: t, vertexColors: true, gradientMap: tones, alphaTest: .5, side: T.DoubleSide }); mats.all.push(m); return m; };
}
const geoOf = (key, f) => bodies[key] || (bodies[key] = f().geo());
function put(geo, o) {   // a body and its ink line
  o = o || {}; const g = new T.Group(), a = new T.Mesh(geo, o.ghost ? mats.ghost : mats.body); a.castShadow = !o.ghost; a.receiveShadow = !o.flat; g.add(a); if (!o.ghost) g.add(new T.Mesh(geo, mats.ink)); return g;
}
const reliefs = {};
function raise(key, svg, w, h, deep, then) { const id = seq; if (reliefs[key]) return then(reliefs[key]); P3.relief(svg, w, h, deep, (g, t) => { if (!R || id !== seq) { g.dispose(); t.dispose(); return; } reliefs[key] = reliefs[key] || { g, m: mats.relief(t), t }; then(reliefs[key]); dirty = shade = true; }); }
const faceEye = (m, k) => { m.rotation.x = -(k == null ? .5 : k); return m; };   // drawings lean back a little towards the eye

// ---------------------------------------------------------------- the land
const near = z => { const d = (eye.y * SE + (eye.z - z) * CE) / dist(); return Math.sqrt(d); };   // things at the back shrink only half as much as they would
function colours() { const L = [...document.querySelectorAll('#land svg>path')].map(e => e.getAttribute('fill')).filter(f => f && f !== 'none'), r = document.querySelector('#land svg>rect'); return [r ? r.getAttribute('fill') : '#a9dcea'].concat(L.slice(0, 7)); }   // sea, foam, sand, low jungle, jungle, hills, climb, its light side: today's colours, day, night and far shore too
function paint(C, x0, x1, z0, z1) {
  const big = W > 700, c = document.createElement('canvas'), n = big ? 2048 : 1280, k = n / (x1 - x0), g = c.getContext('2d'); c.width = n; c.height = Math.round((z1 - z0) * k); const X = x => (x - x0) * k, Y = z => (z - z0) * k; let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const line = (z, i) => { for (let x = x0; x <= x1 + .1; x += .12) g.lineTo(X(x), Y(z + wob(x, i))); }, below = (z, i, f, edge) => { g.beginPath(); line(z, i); g.lineTo(n, c.height); g.lineTo(0, c.height); g.closePath(); g.fillStyle = f; g.fill(); if (edge) { g.beginPath(); line(z, i); g.strokeStyle = edge; g.lineWidth = .028 * k; g.stroke(); } };
  g.fillStyle = C[5]; g.fillRect(0, 0, n, c.height); below(Z[2], 2, C[4], 'rgba(75,54,38,.28)'); below(Z[1], 1, C[3], 'rgba(75,54,38,.28)'); below(Z[1] + .5, 1.4, C[2], 'rgba(75,54,38,.2)');
  for (let i = 0; i < 90; i++) { const x = mix(x0, x1, rnd()), z = mix(z0, Z[1], rnd()), r = .15 + rnd() * .4; g.fillStyle = rnd() < .5 ? 'rgba(255,255,210,.1)' : 'rgba(40,90,40,.09)'; g.beginPath(); g.ellipse(X(x), Y(z), r * k, r * .55 * k, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(60,100,45,.4)'; g.lineCap = 'round'; g.lineWidth = .02 * k; for (let i = 0; i < 260; i++) { const x = mix(x0, x1, rnd()), z = mix(z0, Z[1], rnd()); g.beginPath(); [-1, 0, 1].forEach(q => { g.moveTo(X(x), Y(z)); g.lineTo(X(x + q * .035), Y(z - .08 + Math.abs(q) * .02)); }); g.stroke(); }
  g.fillStyle = 'rgba(170,130,70,.35)'; for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(X(mix(x0, x1, rnd())), Y(mix(Z[1] + .55, Z[0], rnd())), .013 * k, 0, 7); g.fill(); }
  below(Z[0] - .03, 0, '#d8f0f0'); below(Z[0] + .1, 0, C[0]);
  // the trails: trodden earth with light stones, from the camps inland
  const by = l => sites.filter(s => s.lvl === l), T0 = (a, b) => { if (!a || !b) return; const p = () => { g.beginPath(); g.moveTo(X(a.x), Y(a.z)); g.quadraticCurveTo(X(mix(a.x, b.x, .6) + .1), Y(mix(a.z, b.z, .4)), X(b.x), Y(b.z)); }; g.setLineDash([]); p(); g.strokeStyle = 'rgba(120,90,50,.3)'; g.lineWidth = .2 * k; g.stroke(); p(); g.strokeStyle = '#fff3cd'; g.lineWidth = .075 * k; g.setLineDash([.05 * k, .15 * k]); g.stroke(); g.setLineDash([]); };
  const A = by(0), B = by(1), D = by(2); A.forEach((a, i) => T0(a, B[Math.min(3, i)])); B.forEach((a, i) => T0(a, i < 4 ? B[i + 4] : D[i - 4]));
  sites.forEach(s => { g.fillStyle = 'rgba(75,54,38,.16)'; g.beginPath(); g.ellipse(X(s.x), Y(s.z + .03), .5 * k, .46 * k, 0, 0, 7); g.fill(); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function plants() {   // jungle in every gap; nothing in front of a place, a plate, a price or a trail sign
  const ch = $('#chart').getBoundingClientRect(), box = [...document.querySelectorAll('#map .site,#map .site .plate,#map .site .cost,#map .reg')].map(e => { const r = e.getBoundingClientRect(); return [r.left - ch.left, r.top - ch.top, r.right - ch.left, r.bottom - ch.top]; }), big = W > 700, kind = { palm: [], tree: [], pine: [], fern: [], rock: [] };
  let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, edge = W * (HILL[CH.o] - .012), seen = [];
  for (let t = 0, n = 0; t < 2600 && n < (big ? 130 : 70); t++) {
    const px = rnd() * edge, py = H * (-.01 + rnd() * .84), q = rnd(), f = py / H, sand = f > .77, back = f < .26, k = sand ? (q < .4 ? 'palm' : q < .75 ? 'fern' : 'rock') : back ? (q < .45 ? 'pine' : q < .75 ? 'tree' : 'fern') : q < .4 ? 'tree' : q < .62 ? 'palm' : q < .93 ? 'fern' : 'rock';
    const s = (.5 + rnd() * .3) * (big ? 1 : 1.05), w = { palm: 27, tree: 24, pine: 16, fern: 19, rock: 12 }[k] * s / 138 * U, h = { palm: 50, tree: 52, pine: 58, fern: 22, rock: 15 }[k] * s * .72 / 138 * U;
    if (px + w * .7 > edge || box.some(b => px + w > b[0] && px - w < b[2] && py + 4 > b[1] && py - h < b[3]) || seen.some(a => Math.abs(a[0] - px) < (w + a[2]) * .62 && Math.abs(a[1] - py) < U * .13)) continue; const p = onLand(px, py); if (p.y < .03) continue; seen.push([px, py, w]); n++; kind[k].push([p, s, rnd()]);
  }
  const tint = { tree: ['#559c48', '#6cab58', '#3f8145', '#79b661'], palm: ['#ffffff', '#f2ffe6'], pine: ['#ffffff', '#d9f0d0'], fern: ['#ffffff', '#e0f3d6'], rock: ['#ffffff', '#e6ddcc'] }, o = new T.Object3D(), c = new T.Color();
  Object.keys(kind).forEach(k => { const L = kind[k]; if (!L.length) return; const g = geoOf('p-' + k, () => P3.pile(P3.plants[k])), a = new T.InstancedMesh(g, mats.body, L.length), b = new T.InstancedMesh(g, mats.ink, L.length); a.castShadow = k !== 'fern' && k !== 'rock'; a.receiveShadow = true; L.forEach((q, i) => { o.position.set(q[0].x, q[0].y - .015, q[0].z); o.rotation.set(0, q[2] * 6, 0); o.scale.setScalar(q[1] * near(q[0].z)); o.updateMatrix(); a.setMatrixAt(i, o.matrix); b.setMatrixAt(i, o.matrix); a.setColorAt(i, c.set(tint[k][Math.floor(q[2] * 97) % tint[k].length])); }); land.add(a, b); });
}
// the climb: a stepped mountain, one ledge for each row; every way from stone to stone is a flight of steps
function climbUp(C) {
  const T9 = TOP(), B = V.bd(G).TRACK, hx = HILL[CH.o] + .012, tw = 1 - hx, sx = f => W * (hx + tw * f / 100), py = r => H * stoneAt(r, 0)[1] / 100; rows = []; let y = .16;
  for (let r = 0; r <= T9; r++) { const top = r === T9, q = py(r) + (top ? stEl(r, 0).h * .3 : 0); if (r) y += Math.max(.12, (rows[r - 1].py - q) / U * .62); const m = hit(sx(50), q, y); rows.push({ y, z: m.z, py: q }); }
  const far = hit(W / 2, -H * .25, 0).z - 1; let sd = 3; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, S1 = 138, pads = [];
  const rock = new T.Color(C[6]).multiply(new T.Color('#f0dfc4')), hex = (c, k) => '#' + c.clone().multiplyScalar(k).getHexString(), tread = new T.Color('#fff3d6');
  const free = Math.max(...sites.map(q => q.x + .5 * near(q.z))) + .08;   // so far the places reach: the mountain begins behind that, as long as its stones allow it
  const g = P3.pile(p => {
    rows.forEach((o, r) => { const front = r === T9 ? rows[r - 1].z - .2 : o.z + (r ? (rows[r - 1].z - o.z) * .44 : .3), rim = Math.min(...B[r].sp.map((z, n) => hit(sx(stoneAt(r, n)[0]) - stEl(r, n).w * (r === T9 ? .45 : .5), o.py, o.y).x)) - .1, a = Math.min(rim, Math.max(free, hit(W * (hx - .004) + (r % 2 ? .05 : -.03) * U, o.py, o.y).x)), b = hit(W * 1.04, o.py, o.y).x + .4, low = r ? rows[r - 1].y - .1 : -.4; o.front = front; o.left = a;
      p.box((a + b) / 2 * S1, low * S1, (front + far) / 2 * S1, (b - a) * S1, (o.y - .07 - low) * S1, (front - far) * S1, hex(rock, .72)); p.box((a + b) / 2 * S1, (o.y - .08) * S1, (front + far) / 2 * S1, (b - a + .05) * S1, .08 * S1, (front - far + .05) * S1, hex(rock, r % 2 ? 1 : .94)); p.box((a - .04) * S1, low * S1, (front + far) / 2 * S1, .06 * S1, (o.y + .02 - low) * S1, (front - far + .08) * S1, r % 2 ? '#6cab58' : '#7cbb56'); });   // its side is a green slope
    // a flight of steps for every way: from the rim of one stone to the rim of the next, turned the way it leads
    for (let r = 1; r <= T9; r++) B[r].sp.forEach((z, n) => z.from.forEach(f => { const r0 = z.k === 'g' ? r - 2 : r - 1, A = stoneAt(r0, f), D = stoneAt(r, z.same == null ? n : z.same), a = rows[r0], b = rows[r], end = r === T9, xa = hit(sx(A[0]), a.py, a.y).x, xb = end ? mix(hit(sx(50), b.py, b.y).x, xa, .2) : hit(sx(D[0]), b.py, b.y).x, zb = end ? b.front : b.z, L = Math.hypot(xb - xa, zb - a.z), R0 = stEl(r0, f).w * .47 / U, R1 = end ? 0 : stEl(r, z.same == null ? n : z.same).w * .4 / U, u = [(xb - xa) / L, (zb - a.z) / L], len = L - R0 - R1, m = Math.max(4, Math.round((b.y - a.y) / .06)), turn = Math.atan2(-u[0], -u[1]);
      for (let i = 0; i < m; i++) { const d = R0 + len * (i + .5) / m, y1 = mix(a.y, b.y, (i + 1) / m); p.box((xa + u[0] * d) * S1, (y1 - .13) * S1, (a.z + u[1] * d) * S1, .19 * S1, .13 * S1, (len / m + .012) * S1, hex(tread, i % 2 ? 1 : .8), [0, turn, 0]); } }));
    rows.forEach((o, r) => { if (r < T9) B[r].sp.forEach((z, n) => { if (z.same != null) return; const a = hit(sx(stoneAt(r, n)[0]), o.py, o.y), e = stEl(r, n); p.cyl(a.x * S1, (o.y + .012) * S1, a.z * S1, e.w * .47 / U * S1, e.w * .5 / U * S1, .07 * S1, r ? '#ece5d4' : '#d3c8ac', 22); }); });
    // the jungle climbs along its side, but never over a place: a bush that would hide one moves over
    const lim = W * Math.max(...G.sites.map((x, i) => spotOf(i)[0])) / 100 + U * .53, v = new T.Vector3(), bush = (x, y, z, q, c) => { const px = (v.set(x, y, z).project(cam).x + 1) / 2 * W; x += Math.max(0, lim + q * U - px) / U; p.ball(x * S1, y * S1, z * S1, q * S1, q * .92 * S1, q * S1, c, 9); };
    rows.forEach((o, r) => { const lo = r ? rows[r - 1].y : 0; if (r) bush(o.left - .3, o.y * .45, o.front - .3, .22, r % 2 ? '#3f8145' : '#559c48'); if (r > 1) bush(o.left - .1, lo - .28, o.front - .3, .2, '#37743f'); bush(o.left - .03, lo + .05, o.front - .06, .16 + rnd() * .08, ['#559c48', '#3f8145', '#6cab58'][r % 3]); if (r) p.ball((o.left + .1) * S1, lo * S1, (o.front + .05) * S1, .11 * S1, .1 * S1, .1 * S1, '#6cab58', 8); });
    { const o = rows[T9]; for (let i = 0; i < 9; i++) { bush(o.left - .4, o.y - .75 + rnd() * .12, o.front - .1 - i * .36, .24, ['#3f8145', '#37743f', '#559c48'][i % 3]); bush(o.left - .08 - rnd() * .1, o.y - .3 + rnd() * .12, o.front - i * .36, .25, ['#37743f', '#559c48', '#3f8145'][i % 3]); }
      [[.2, .5, .75], [.05, .95, .9]].forEach(q => P3.plants.pine({ cyl: (x, y, z, t, b, h, c, n) => p.cyl((o.left + q[0]) * S1 + x * q[2], o.y * S1 + y * q[2], (o.front - q[1]) * S1 + z * q[2], t * q[2], b * q[2], h * q[2], c, n) })); }
  }).geo(P3.S);
  const m = put(g); m.children[0].material = mats.body; land.add(m); bodies['hill'] = g;
  const t = put(geoOf('temple', () => P3.temple(G.side === 2))), a = rows[T9], e = stEl(T9, 0), q = hit(sx(50), a.py, a.y), v = new T.Vector3(); let k = e.w / U / (156 * P3.S) * .92; while (k > .3 && (1 - v.set(q.x, a.y + 126 * P3.S * k, q.z - .1 - 8 * P3.S * k).project(cam).y) / 2 * H < 5) k *= .97; t.position.set(q.x, a.y, q.z - .1); t.scale.setScalar(k); land.add(t); rows[T9].pad = q; rows[T9].k = k;
}
const stEl = (r, n) => { const e = document.querySelector(`#track .st[data-r="${r}.${n}"]`); return { w: e ? e.offsetWidth : 40, h: e ? e.offsetHeight : 32 }; };

function build() {
  drop(); seq++; W = CH.w; H = CH.h; U = CH.sw; const ch = $('#chart'); ch.style.setProperty('--up', W > 700 ? -.565 : -.66);
  if (!canvas) { canvas = document.createElement('canvas'); canvas.id = 'c3'; canvas.setAttribute('aria-hidden', 'true'); canvas.addEventListener('webglcontextlost', e => { if (e.target === canvas) { dead = true; leave(); } }); ch.insertBefore(canvas, $('#map')); }
  if (!R) { R = new T.WebGLRenderer({ canvas, antialias: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; ratio = Math.min(2, Math.max(W > 700 ? 1 : 1.5, devicePixelRatio || 1)); }
  R.setPixelRatio(ratio); R.setSize(W, H, false); scene = new T.Scene(); cam = new T.PerspectiveCamera(FOV, W / H, .5, 60); const d = dist(); eye.set(0, d * SE, d * CE); cam.position.copy(eye); cam.rotation.x = -ELEV; cam.updateMatrixWorld(); wide.value = 1.5 / U; makeMats();
  const C = colours(); scene.background = new T.Color(C[5]); scene.add(new T.HemisphereLight('#fffdf2', '#b3bd9c', isNight() ? 1.35 : 1.5)); sun = new T.DirectionalLight(isNight() ? '#cfd8ff' : '#fff0d0', isNight() ? 1.4 : 1.75); sun.position.set(-5, 9, 4.5); sun.castShadow = true; const r = W / U * .62 + .8, sc = sun.shadow.camera; sun.shadow.mapSize.setScalar(W > 700 ? 2048 : 1024); sun.shadow.bias = -.0015; sun.shadow.normalBias = .02; sun.shadow.radius = 2; Object.assign(sc, { left: -r, right: r, top: r * .85, bottom: -r * .85, near: .5, far: 30 }); scene.add(sun, sun.target);
  land = new T.Group(); scene.add(land); Z = [hit(W / 2, H * .86, 0).z, hit(W / 2, H * .655, .1).z, hit(W / 2, H * .235, .4).z];
  sites = []; const foot = []; G.sites.forEach((x, i) => { const e = document.querySelector(`.site[data-i="${i}"]`), s = spotOf(i); foot.push([W * s[0] / 100, H * s[1] / 100 + U * ((W > 700 ? -.565 : -.66) + (x.lvl > 1 ? .68 : W > 700 ? .55 : .5))]); }); const flat = []; foot.forEach((f, i) => { const q = onLand(f[0], f[1]); flat.push(Object.assign(q, { lvl: G.sites[i].lvl })); }); sites = flat; sites.forEach(s => { s.g = new T.Group(); s.g.position.set(s.x, s.y, s.z); s.g.scale.setScalar(near(s.z)); scene.add(s.g); });
  // the ground is one sheet, the sea another
  const x1 = Math.abs(hit(0, -H * .06, 0).x) + .4, z0 = hit(0, -H * .22, 0).z - .5, z1 = hit(0, H * 1.03, 0).z + .3, big = W > 700, nx = big ? 88 : 76, nz = big ? 76 : 80, g = new T.PlaneGeometry(x1 * 2, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, high(a.getX(i), a.getZ(i))); g.computeVertexNormals();
  const tex = paint(C, -x1, x1, z0, z1), gm = new T.MeshLambertMaterial({ map: tex }); mats.all.push(gm); mats.tex = [tex]; const gr = new T.Mesh(g, gm); gr.receiveShadow = true; land.add(gr);
  { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 256; q.fillStyle = C[0]; q.fillRect(0, 0, 256, 256); q.strokeStyle = 'rgba(255,255,255,.75)'; q.lineWidth = 5; q.lineCap = 'round'; [[30, 60], [150, 120], [60, 200]].forEach(p => { q.beginPath(); q.moveTo(p[0], p[1]); q.quadraticCurveTo(p[0] + 14, p[1] - 14, p[0] + 28, p[1]); q.quadraticCurveTo(p[0] + 42, p[1] + 14, p[0] + 56, p[1]); q.stroke(); }); waterTex = new T.CanvasTexture(c); waterTex.colorSpace = T.SRGBColorSpace; waterTex.wrapS = waterTex.wrapT = T.RepeatWrapping; waterTex.repeat.set(x1 * 2 / 1.5, 2); const w = new T.Mesh(new T.PlaneGeometry(x1 * 2, 3), new T.MeshLambertMaterial({ map: waterTex })); w.rotation.x = -Math.PI / 2; w.position.set(0, -.045, Z[0] + 1.45); w.receiveShadow = true; mats.all.push(w.material); mats.tex.push(waterTex); land.add(w); }
  climbUp(C); plants();
  rings = new T.InstancedMesh(new T.RingGeometry(.415, .475, 40), new T.MeshBasicMaterial({ color: '#ffd23e', transparent: true, opacity: .95 }), sites.length); rings.geometry.rotateX(-Math.PI / 2); mats.all.push(rings.material); rings.renderOrder = 2; scene.add(rings); marks = {}; anims = []; walk = plan = null; dirty = shade = true;
}
function drop() {   // everything goes: nothing of the old land stays in the memory of the graphics card
  if (!scene) return; const gs = new Set(); scene.traverse(o => { if (o.geometry) gs.add(o.geometry); if (o.isInstancedMesh) o.dispose(); }); Object.values(bodies).forEach(g => gs.add(g)); Object.keys(reliefs).forEach(k => { gs.add(reliefs[k].g); reliefs[k].t.dispose(); delete reliefs[k]; }); gs.forEach(g => g.dispose()); bodies = {}; if (sun) sun.shadow.dispose(); mats.all.concat(mats.body, mats.ghost, mats.ink, mats.tones, mats.tex || []).forEach(m => m.dispose()); scene = null; sites = []; marks = {}; anims = [];
}
function leave() { drop(); sig = ''; $('#chart').classList.remove('i3'); if (R) { R.dispose(); R.forceContextLoss(); R = null; } if (canvas) { canvas.remove(); canvas = null; } }

// ---------------------------------------------------------------- what stands there now
function play(dur, wait, f, end) { anims.push({ t0: performance.now() + wait, dur, f, end }); f(0); }
function placeOf(x, i) {
  const k = x.tile || 'hid', g = new T.Group(), n = G.sites.filter((y, j) => j < i && y.lvl === x.lvl).length;
  if (!x.tile) { const v = x.lvl === 1 ? n : 8 + n, b = put(geoOf('hid' + x.lvl + v % 9, () => P3.hidden(x.lvl, v))), c = put(geoOf('cov' + x.lvl, () => P3.cover(x.lvl === 2))); g.add(b, c); g.cover = c; if (v >= 9) b.rotation.y = Math.PI * .02; }
  else if (P3.PLACE[k]) g.add(put(geoOf('s-' + k, () => P3.pile(P3.PLACE[k]))));
  else raise('s-' + k, PIC.site(k), 138, 106, 9, q => { const m = faceEye(new T.Mesh(q.g, q.m)); m.castShadow = true; m.position.set(0, -.06, .1); g.add(m); });
  return g;
}
function sync() {
  const C = $('#chart'), now = performance.now(), mv = plan; plan = null; let o = new T.Object3D();
  G.sites.forEach((x, i) => {
    const s = sites[i], el = document.querySelector(`.site[data-i="${i}"]`); if (!s || !el) return; const key = x.tile || 'hid', open = mv && mv.site === i && mv.fresh && s.key === 'hid';
    if (s.key !== key) {
      const old = s.m, nu = placeOf(x, i); s.key = key; s.m = nu; s.g.add(nu);
      if (open) {   // the leaves part, the stone sinks, the place comes up
        const oi = s.idol; s.idol = null; s.ik = ''; nu.visible = false; play(620, mv.t, t => { const u = sm(t); old.children[0].position.y = -u * .5; old.children[0].scale.set(1, 1 - u * .5, 1); if (old.cover) { old.cover.scale.set(1 + u * .8, Math.max(.02, 1 - u * .95), 1 + u * .5); } if (oi) oi.position.y = oi.y0 - u * .5; }, () => { s.g.remove(old); if (oi) s.g.remove(oi); }); play(520, mv.t + 380, t => { nu.visible = t > 0; nu.scale.set(1, Math.max(.02, out(t)), 1); });
      } else if (old) s.g.remove(old);
    }
    const ik = !x.tile && x.idol ? x.idol : ''; if (s.ik !== ik) { s.ik = ik; if (s.idol) s.g.remove(s.idol); s.idol = null; if (ik) raise('i-' + ik, PIC.idol(ik), 50, 50 * vbOf(PIC.idol(ik)), 6, q => { if (s.ik !== ik || s.idol) return; const m = s.idol = faceEye(new T.Mesh(q.g, q.m), .42); m.castShadow = true; m.y0 = (x.lvl === 2 ? 50 : 41) * P3.S; m.position.set(0, m.y0, 0); s.g.add(m); }); }
    const gk = x.guard || ''; if (s.gk !== gk) { s.gk = gk; if (s.guard) s.g.remove(s.guard); s.guard = null; if (gk) { const late = open ? mv.t + 900 : 0, t0 = now; raise('g-' + gk, PIC.guard(gk), 108, 108, 13, q => { if (s.gk !== gk || s.guard) return; const m = s.guard = new T.Group(), b = faceEye(new T.Mesh(q.g, q.m), .4); b.castShadow = true; m.add(b); m.position.set(-.1, .1, -.02); m.scale.setScalar(.64); m.phase = i; s.g.add(m); if (late) { m.visible = false; play(650, Math.max(0, late - (performance.now() - t0)), t => { m.visible = t > 0; m.scale.setScalar(.64 * Math.max(.02, out(t))); m.position.y = .1 - .4 * (1 - sm(t)); }); } }); } }
    // who stands here: beside the place, facing us
    const want = [...el.querySelectorAll('.occ')].map((e, n) => ({ e, s: e.classList.contains('ghost') ? UI.view : e.classList.contains('b') ? x.o2 : x.occ, ghost: e.classList.contains('ghost'), b: e.classList.contains('b') })), P = s.men = s.men || {}; const keep = {};
    want.forEach(w => { const id = w.s + (w.ghost ? 'g' : '') + (w.b ? 'b' : ''); keep[id] = 1; if (P[id]) return; const f = w.s >= 0 ? HEX[w.s] : GREY, m = P[id] = put(geoOf('man' + f, () => P3.pawn(f)), { ghost: w.ghost }), k = .66, at = { x: s.x + (w.b ? .06 : .36) * near(s.z), y: s.y + .03, z: s.z + (W > 700 ? .14 : 0) }; m.scale.setScalar(k * near(at.z)); m.rotation.x = -.16; m.position.set(at.x, at.y, at.z); scene.add(m); m.at = at; if (!w.ghost && mv && mv.site === i) go(m, w.s, at, mv.wait); });
    Object.keys(P).forEach(id => { if (keep[id]) return; const m = P[id]; delete P[id]; if (/g/.test(id) || calm() || UI.fast) { scene.remove(m); return; } const k = m.scale.x; play(320, 0, t => { m.position.y = m.at.y + Math.sin(t * 3.14) * .12; m.scale.setScalar(k * Math.max(.02, 1 - sm(t))); }, () => scene.remove(m)); });
    const lit = el.classList.contains('glow') || el.classList.contains('lit') || el.classList.contains('sel'); o.position.set(s.x, s.y + .03, s.z); o.scale.setScalar(lit ? near(s.z) : .0001); o.updateMatrix(); rings.setMatrixAt(i, o.matrix);
  }); rings.instanceMatrix.needsUpdate = true; rings.computeBoundingSphere();
  // magnifiers and notebooks stand on their stones
  const cr = C.getBoundingClientRect(), have = {}, bx = C.clientLeft, by = C.clientTop;
  document.querySelectorAll('#track .mk.mg,#track .mk.nb').forEach((e, n) => { const st = e.closest('.st'), r = st && +st.dataset.r.split('.')[0]; if (r == null || !rows[r]) return; const gl = e.classList.contains('mg'), p = e.dataset.p, id = (gl ? 'g' : 'n') + (p == null ? 'r' : p); if (have[id]) return; have[id] = 1; const b = e.getBoundingClientRect(), a = rows[r], top = r === TOP(), w = b.width || 30, q = hit(b.left - cr.left - bx + w / 2, top ? a.py + 2 : b.top - cr.top - by + b.height * .78, a.y + .03); if (top) { q.z = a.pad.z + .42 * a.k * 1.1 + .1; q.y = a.y; }
    const f = p == null ? GREY : HEX[+p], k = w / U * 138 / 100 * 1.02, old = marks[id], key = r + ':' + q.x.toFixed(2) + ':' + q.z.toFixed(2); let m = old && old.m; if (!m) { m = put(geoOf((gl ? 'gl' : 'no') + f, () => gl ? P3.glass(f) : P3.note(f))); m.rotation.set(-.42, gl ? .12 : -.3, 0); scene.add(m); }
    m.scale.setScalar(k); if (old && old.key === key) return; const mine = mv && mv.t && old && !calm(); marks[id] = { m, key, r }; if (!mine || old.r === r) { m.position.set(q.x, q.y, q.z); return; }
    const from = m.position.clone(), N = Math.max(3, Math.round(Math.hypot(q.x - from.x, q.z - from.z) / .3)); play(260 + N * 130, 0, t => { const u = t * N, j = Math.min(N - 1, Math.floor(u)), v = u - j, g = (j + sm(v)) / N; m.position.set(mix(from.x, q.x, g), mix(from.y, q.y, Math.min(1, (j + sm(v * 1.6)) / N)) + Math.sin(Math.PI * v) * .13, mix(from.z, q.z, g)); });
  });
  Object.keys(marks).forEach(id => { if (!have[id]) { scene.remove(marks[id].m); delete marks[id]; } });
  shade = true;
}
const vbOf = s => { const q = /viewBox="([^"]+)"/.exec(s)[1].split(' '); return q[3] / q[2]; };
// an explorer lands on the beach and walks up beside the places to the one it was sent to
function go(m, s, at, wait) {
  const side = at.x + (at.x > sites[0].x + .1 ? -.0 : 0), x = side + .16, z0 = Z[0] - .1, L = [[x, z0], [x + .06, mix(z0, at.z, .5)], [x, at.z + .12], [at.x, at.z]], len = Math.abs(z0 - at.z) + .3, N = Math.max(3, Math.round(len / .42)), dur = 750;
  m.position.set(x, high(x, z0), z0); m.visible = false; play(dur, wait, t => { m.visible = t > 0 || !wait; const u = sm(t) * (L.length - 1), j = Math.min(L.length - 2, Math.floor(u)), v = u - j, X = mix(L[j][0], L[j + 1][0], v), zz = mix(L[j][1], L[j + 1][1], v), h = Math.abs(Math.sin(t * N * Math.PI)) * .09; m.position.set(X, Math.max(high(X, zz), t > .96 ? at.y : -9) + h, zz); m.rotation.z = Math.sin(t * N * Math.PI) * .1; }, () => { m.rotation.z = 0; m.position.set(at.x, at.y, at.z); });
}

// ---------------------------------------------------------------- the clock: draws when something changed, or a little wind when nothing does
function on() { const st = $('#start'); return !!G && UI.started && (!st || st.hidden) && CH.w > 40; }
function tick(t) {
  if (dead) return; raf = requestAnimationFrame(tick); if (document.hidden) return; if (!on()) { if (R) leave(); return; }
  const want = [CH.w, CH.h, CH.sw, G.side, isNight(), isDay(), TOP(), G.sites.length, $('#track').clientWidth, G.sites.map(x => x.lvl).join('')].join();
  try {
    if (want !== sig) { build(); sig = want; $('#chart').classList.add('i3'); sync(); dirty = shade = true; } else if (dirty) sync();
    const busy = anims.length > 0, still = calm() || UI.fast; if (!dirty && !busy && (still || t - last < 48)) return; if (busy && t - last < 14) return;
    const n = performance.now(); anims = anims.filter(a => { const u = (n - a.t0) / a.dur; if (u < 0) return true; a.f(Math.min(1, still ? 1 : u)); if (u >= 1 || still) { if (a.end) a.end(); return false; } return true; });
    if (!still) { sway.value = t / 1000; waterTex.offset.set(Math.sin(t / 2600) * .06, Math.sin(t / 1900) * .035); sites.forEach(s => { if (s.guard && !busy) { s.guard.rotation.z = Math.sin(t / 1100 + s.guard.phase) * .035; s.guard.position.y = .1 + Math.sin(t / 800 + s.guard.phase) * .012; } }); }
    if (busy || dirty || shade) R.shadowMap.needsUpdate = true; dirty = shade = false; R.render(scene, cam); slow = slow * .9 + Math.min(200, performance.now() - n) * .1; last = t;
  } catch (e) { console.warn('3D island off:', e); dead = true; cancelAnimationFrame(raf); leave(); }
}
// the table's own moments, seen in 3D: who goes where, which leaves part, which piece climbs. Times are those of travel() in ui2.js
const render0 = window.render, travel0 = window.travel, fly0 = window.flyTo; let hold = false;
window.render = function () { const r = render0.apply(this, arguments); dirty = true; return r; };
window.flyTo = function (html, a, b, o) { if (hold && R && o && o.hide && (o.hide.classList.contains('occ') || o.hide.classList.contains('mg') || o.hide.classList.contains('nb'))) return; const n = document.body.childElementCount, z = fly0.apply(this, arguments), e = document.body.lastElementChild; if (hold && R && o && o.delay > 400 && document.body.childElementCount > n) { e.style.visibility = 'hidden'; setTimeout(() => { e.style.visibility = ''; }, o.delay); } return z; };   // what flies later does not lie on the place while its leaves part
window.travel = function (m, s, was, F) {
  hold = true; let d; try { d = travel0.apply(this, arguments); } finally { hold = false; } if (!R || !d || calm()) return d;
  const site = m.s != null && m.t !== 'beat' ? siteOfRef(m.s) : m.t === 'ans' && was.q && SITEQ[was.q.h] ? m.v : null, paid = F.pay && F.pay.length; plan = { site, wait: paid ? 300 : 0, t: paid ? 1050 : 750, fresh: site != null && was.sites[site] && !was.sites[site].tile }; dirty = true; return d;
};
addEventListener('resize', () => { dirty = true; }); raf = requestAnimationFrame(tick);
window.VG3 = { info: () => R ? { calls: R.info.render.calls, tris: R.info.render.triangles, ms: +slow.toFixed(1), geos: R.info.memory.geometries, tex: R.info.memory.textures, ratio, reliefs: Object.keys(reliefs) } : null, draw: () => R && R.render(scene, cam), get r() { return R; }, sites: () => sites, wake: () => { dirty = true; } };
})();
