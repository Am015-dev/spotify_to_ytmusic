/* The planet as a relief in 3D (the normal look, loaded by look3d.js). Drawing only: it reads OH.G and the spaces mapSVG() has just drawn, never a rule.
   What the player looks at: which space is free, what lies on it, what lies round it, how far the planet has come. So:
   - every space stays exactly where the flat map has it: base point = (u, v) of the svg, seen straight on. Only what STANDS on the ground leans up the
     screen (vector lean3), so hills, woods and towers show their side while taps, signs and tracks keep their place. No camera to steer, nothing turns.
   - flat and on top, from the svg: outlines, bonus signs, owner cubes, tracks, numbers. Hidden from it: the painted disc and the painted tiles.
   - the state of the planet is told by the land itself: caps shrink with warmth, moss comes with oxygen, basins fill, the sky goes from rust to blue.
   Woods, towers, water: tiles3d.js. Units: 1 = one unit of the svg; x right, y up, z to the viewer. */
(function () { 'use strict'; if (window.GXL3 && !GXL3.may()) return;
var T = THREE, RIM = 92.6, FLAT = .5, NG3 = 172, $3 = function (s) { return document.querySelector(s); };
var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp3 = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ss3 = function (a, b, v) { v = clamp3((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
var P3 = window.OH3 = { on: false, T: T, clamp: clamp3, ss: ss3, calm: calm, k: 1, st: {}, sync: sync3, stop: stop3, info: function () { return { calls: P3.calls, tris: P3.tris, ratio: P3.r && P3.r.getPixelRatio(), ms: Math.round(P3.ms * 10) / 10 }; } };

// ---------- noise and the shape of the land ----------
function grain3(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function val3(x, y) { var i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); var p = grain3(i, j), q = grain3(i + 1, j), r = grain3(i, j + 1), s = grain3(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; }
function fbm3(x, y, n) { var a = .5, s = 0; for (var i = 0; i < n; i++) { s += a * val3(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 5.3; a *= .5; } return s / (1 - Math.pow(.5, n)); }
P3.fbm = fbm3;
function base3(u, v, out) { var q = 1 - (u * u + v * v) / (RIM * RIM); return out.set(u, -v, q > 0 ? FLAT * RIM * Math.sqrt(q) : 0); }
function lean3(u, v, out) { return out.set(u / RIM * .5, .56 - v / RIM * .34, .84).normalize(); }   // where "up" points at this place: it fans out like on a ball
P3.base = base3; P3.lean = lean3;
var DIR3 = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
function spaceAt(u, v) {   // the space under a point: axial rounding
  var r = v / (16.5 * P3.k), q = u / (19.05 * P3.k) - r / 2, s = -q - r, a = Math.round(q), b = Math.round(r), c = Math.round(s), x = Math.abs(a - q), y = Math.abs(b - r), z = Math.abs(c - s);
  if (x > y && x > z) a = -b - c; else if (y > z) b = -a - c; return P3.at[a + ',' + b];
}
function wet3(id) { var t = OH.G && P3.want[id]; return t ? t.t === 'ocean' : OH.MAP.spaces[id].ocean; }
function edge3(id, u, v, joined) {   // how far inside its space a point lies; joined: an edge to another sea does not count as a shore
  var c = P3.xy[id], S = OH.MAP.spaces[id], x = u - c[0], y = v - c[1], m = 99, i, e;
  for (i = 0; i < 6; i++) { e = (9.53 * P3.k) - (x * (DIR3[i][0] + DIR3[i][1] / 2) + y * DIR3[i][1] * .866); if (joined) { var n = P3.at[(S.q + DIR3[i][0]) + ',' + (S.r + DIR3[i][1])]; if (n && wet3(n)) e += 3.2; } if (e < m) m = e; }
  return m;
}
P3.edge = edge3;
var PITS = [[-3.5, -3.5, 3.4], [3.8, 3.6, 2.4], [-4.6, 4.2, 1.9], [4.4, -4.4, 2.1]];
function height3(u, v) {
  var h = (fbm3(u * .085 + 9, v * .085, 3) - .5) * 2.2, r = v / (16.5 * P3.k), q = u / (19.05 * P3.k) - r / 2, far = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) - OH.MAP.R - .56, id = spaceAt(u, v), rr = Math.sqrt(u * u + v * v);
  if (!id || far > 0) { var m = 1 - Math.abs(fbm3(u * .07 + 3, v * .07 + 40, 4) * 2 - 1); return h + ss3(0, .8, far) * ss3(RIM, RIM - 9, rr) * (m * m * 17 - 3); }   // mountains only outside the spaces
  var S = OH.MAP.spaces[id], c = P3.xy[id], x = u - c[0], y = v - c[1], t = P3.want[id];
  if (wet3(id)) { var d = edge3(id, u, v, true) + (fbm3(u * .3, v * .3 + 7, 2) - .5) * 1.7; return h * .25 - 3.6 * ss3(.3, 4.4, d); }
  if (t) return h * .35;
  if (S.volcanic) { var p = Math.hypot(x, (y + 3.6) * 1.15) / (9.6 * P3.k), rag = 1 + (fbm3(u * .5, v * .5, 2) - .5) * .35; p *= rag; return h * .4 + (p < .22 ? 11.5 - (.22 - p) * 24 : p < 1 ? 11.5 * Math.pow((1 - p) / .78, 1.5) : 0); }
  if (!S.bonus.length && !S.reserved) { var g = Math.floor(grain3(S.q * 3.1, S.r * 7.7) * 8), k; for (k = 0; k < 2; k++) { var w = PITS[(g + k * 2 + (k && g & 1)) % 4], big = k ? .8 : 1.35, e = Math.hypot(x - w[0], y - w[1]) / (w[2] * big); if (e < 1.7) h += (e < 1 ? -1.5 + 2.1 * e * e : .6 * (1.7 - e) / .7) * big; } }
  return h * ss3(-1, 4, 11 - Math.hypot(x, y)) + h * .3;
}
P3.height = height3;

// ---------- the page: where the 3D lies, what the flat map no longer draws ----------
var css3 = document.createElement('style'); css3.textContent = [
  '#c3{position:absolute;inset:0;width:100%;height:100%;display:none}.l3 #c3{display:block}.l3 #map{position:relative}#air3{position:fixed;inset:0;pointer-events:none;display:none;transition:opacity 1.6s}.l3 #air3{display:block}',
  '.l3 #map .paint3,.l3 .shot3 .paint3{display:none}.l3 .hex.vo>path:not([class]){translate:0 1.5px;scale:1.55;stroke-width:.5}.l3 #map .band3,.l3 .shot3 .band3{fill:none!important;stroke:#0a1828;stroke-width:10.6}.l3 .hex .art3{opacity:0;animation:none}.l3 .hex .art3.sign3{opacity:1}',
  '.l3 .hex .ho{fill:rgba(60,18,16,.04)!important;stroke:rgba(255,232,205,.5)!important;stroke-width:.55}.l3 .hex.oc .ho{fill:rgba(40,130,190,.2)!important;stroke:#a6e2f6!important;stroke-width:.95}.l3 .hex.rs .ho{fill:rgba(210,225,240,.16)!important;stroke:#fff!important}',
  '.l3 .hex.tgt .ho{fill:rgba(176,240,250,.62)!important;stroke:#e6fdff!important;stroke-width:1.7;animation:tg3 1.1s infinite alternate}@keyframes tg3{to{fill:rgba(206,248,255,.8)}}.l3 .hex.sel .ho,.l3 .hex.see3 .ho{fill:rgba(255,255,255,.12)!important;stroke:#fff!important;stroke-width:2.2;animation:none}.l3 .hex.see3>g{translate:0 6.6px;scale:.8}',   // the signs step down to the lower edge: what grows here stays in sight
  '.l3 .rim3{fill:none;stroke:rgba(10,26,20,.82);stroke-width:1;pointer-events:none}.l3 .rim3.ocean{stroke:rgba(200,240,252,.9);stroke-width:.8}',
  '.shot3{position:relative;width:min(34vh,300px,38vw);aspect-ratio:1;margin:0 auto 6px;pointer-events:none}.shot3>*{position:absolute;inset:0;width:100%;height:100%}',
  '.l3 .hex .bon3{transition:none}.l3 #map text.sea3,.l3 .shot3 text.sea3{fill:#fff;stroke:#10202e;stroke-width:2.2;paint-order:stroke;stroke-linejoin:round}',
  '#nb3{pointer-events:none}#nb3 .nbo{fill:none;stroke:#fff;stroke-width:1.1;stroke-dasharray:2.2 1.6}#nb3 .nbo.pay{stroke:#ffd76a;stroke-dasharray:none;stroke-width:1.5}#nb3 .nbo.room{stroke:#c9f5a0}#nb3 text{font:700 7.6px var(--bd);fill:#2a1a22;text-anchor:middle}',
  '@media (prefers-reduced-motion:reduce){.l3 .hex.tgt .ho{animation:none}}'].join('\n'); document.head.appendChild(css3);
var cv = document.createElement('canvas'), air = document.createElement('div'), pl = $3('#pl'); cv.id = 'c3'; cv.setAttribute('aria-hidden', 'true'); air.id = 'air3'; pl.insertBefore(cv, pl.firstChild); pl.parentNode.insertBefore(air, pl);

// ---------- scene ----------
var r3; try { r3 = P3.r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { cv.remove(); air.remove(); css3.remove(); delete window.OH3; return; }
var sc3 = P3.scene = new T.Scene(), cam3 = new T.OrthographicCamera(-104, 104, 104, -104, 1, 400), sun3 = new T.DirectionalLight(0xffe2c0, 2.5), sky3 = new T.HemisphereLight(0xffd9c0, 0x7a3a34, 1.35);
cam3.position.set(0, 0, 220); r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap; r3.shadowMap.autoUpdate = false; r3.info.autoReset = false;
sun3.position.set(-120, 110, 120); sun3.castShadow = true; sun3.shadow.mapSize.set(2048, 2048); sun3.shadow.bias = -.0006; sun3.shadow.normalBias = .35; (function (c) { c.left = c.bottom = -100; c.right = c.top = 100; c.near = 20; c.far = 420; })(sun3.shadow.camera); sc3.add(sun3, sun3.target, sky3);
var U3 = P3.u = { warm: { value: 0 }, air: { value: 0 }, sea: { value: 0 }, time: { value: 0 }, haze: { value: new T.Color(0xe07a4a) } };
var geo3, mat3 = new T.MeshLambertMaterial({ color: 0xffffff }), land3;
mat3.onBeforeCompile = function (s) {
  Object.assign(s.uniforms, { uWarm: U3.warm, uAir: U3.air, uSea: U3.sea, uHaze: U3.haze });
  s.vertexShader = 'attribute vec4 aSoil; attribute vec2 aFlat; varying vec4 vSoil; varying vec2 vFlat;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSoil=aSoil; vFlat=aFlat;');
  s.fragmentShader = 'uniform float uWarm,uAir,uSea; uniform vec3 uHaze; varying vec4 vSoil; varying vec2 vFlat;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' +
    'float gr=fract(sin(dot(floor(vFlat*3.),vec2(12.9898,78.233)))*43758.5453);\n' +
    'float moss=smoothstep(1.02-uAir*.62,1.2-uAir*.62,vSoil.x+uSea*.12); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.34,.09)*(.8+.4*gr),moss*.66);\n' +   // vSoil: x noise, y cold, z meadow, w town
    'float cap=smoothstep(.0,.05,vSoil.y-uWarm*.17); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.92,1.12),cap*.95);\n' +
    'diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.36,.07),vec3(.34,.52,.12),gr*.6+vSoil.x*.4),smoothstep(.25,.6,vSoil.z));\n' +
    'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.05,.10),smoothstep(.25,.6,vSoil.w));')
    .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.45,.4,.15))*vec3(1.02,1.1,1.18),cap*.85); float lim=smoothstep(.8,1.02,length(vFlat)/' + RIM.toFixed(1) + '); outgoingLight=mix(outgoingLight,uHaze,lim*lim*(.5-.3*smoothstep(.0,.05,vSoil.y-uWarm*.17)));\n#include <opaque_fragment>');
};
function buildLand() {   // the ground: a square net pulled into a disc, so the rim is a clean circle
  var n = NG3, i, j, k = 0, N = (n + 1) * (n + 1), fl = new Float32Array(N * 2), uv = new Float32Array(N * 2), ix = [];
  for (j = 0; j <= n; j++) for (i = 0; i <= n; i++, k++) { var a = i / n * 2 - 1, b = j / n * 2 - 1, u = a * Math.sqrt(1 - b * b / 2) * RIM, v = b * Math.sqrt(1 - a * a / 2) * RIM; fl[k * 2] = u; fl[k * 2 + 1] = v; uv[k * 2] = u / (2 * RIM) + .5; uv[k * 2 + 1] = .5 - v / (2 * RIM); if (i < n && j < n) { var p = k, q = k + n + 1; ix.push(p, q, p + 1, p + 1, q, q + 1); } }
  geo3 = new T.BufferGeometry(); geo3.setIndex(ix); geo3.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); geo3.setAttribute('aFlat', new T.BufferAttribute(fl, 2)); geo3.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo3.setAttribute('aSoil', new T.BufferAttribute(new Float32Array(N * 4), 4));
  land3 = new T.Mesh(geo3, mat3); land3.receiveShadow = true; land3.frustumCulled = false; sc3.add(land3);
}
var va = new T.Vector3(), vb = new T.Vector3();
function shapeLand(only) {   // heights and soil; only: just the spaces that changed (and the rim of their neighbours)
  var f = geo3.attributes.aFlat.array, p = geo3.attributes.position.array, s = geo3.attributes.aSoil.array, n = f.length / 2, i, near = only && only.map(function (id) { return P3.xy[id]; });
  for (i = 0; i < n; i++) {
    var u = f[i * 2], v = f[i * 2 + 1]; if (near && !near.some(function (c) { var x = c[0] - u, y = c[1] - v; return x * x + y * y < 190; })) continue;
    var h = height3(u, v); base3(u, v, va); lean3(u, v, vb); p[i * 3] = va.x + vb.x * h; p[i * 3 + 1] = va.y + vb.y * h; p[i * 3 + 2] = va.z + vb.z * h;
    if (!near) { var w = fbm3(u * .12 + 31, v * .12 + 8, 4), up = OH.MAP.id === 'd' ? .52 - Math.hypot(u, v) / 92 : -1; s[i * 4] = w; s[i * 4 + 1] = Math.max(Math.abs(v + 1) / RIM - .735, up * .5, -.07) + (w - .5) * .12; }
  }
  geo3.attributes.position.needsUpdate = geo3.attributes.aSoil.needsUpdate = true; geo3.computeVertexNormals(); r3.shadowMap.needsUpdate = true;
}
function soil3() {   // meadow and town ground grow with their tile
  var f = geo3.attributes.aFlat.array, s = geo3.attributes.aSoil.array, i, n = f.length / 2;
  if (!P3.own) { P3.own = new Array(n); P3.in = new Float32Array(n); for (i = 0; i < n; i++) { var id = spaceAt(f[i * 2], f[i * 2 + 1]); P3.own[i] = id; if (id) P3.in[i] = edge3(id, f[i * 2], f[i * 2 + 1]) + (s[i * 4] - .5) * 1.6; } }
  for (i = 0; i < n; i++) { var st = P3.st[P3.own[i]], g = 0, c = 0; if (st) { var e = ss3(-.6, 1, P3.in[i] + (st.g - 1) * 9); if (st.t === 'greenery') g = e; else if (st.t === 'city' || st.t === 'special') c = e; } s[i * 4 + 2] = g; s[i * 4 + 3] = c; }
  geo3.attributes.aSoil.needsUpdate = true;
}
P3.soil = soil3;

// ---------- the skin: rust, dust and the map's own painted land ----------
var skin3, skinN = 0;
function paintSkin(landSVG) {
  var n = 640, c = document.createElement('canvas'), g = c.getContext('2d'), my = ++skinN; c.width = c.height = n;
  var lay = function (img) {
    if (my !== skinN || !P3.on) return; var q = g.createRadialGradient(n * .4, n * .34, 0, n * .5, n * .5, n * .62); q.addColorStop(0, '#e8915a'); q.addColorStop(.5, '#cf6a3e'); q.addColorStop(1, '#a8492f'); g.fillStyle = q; g.fillRect(0, 0, n, n);
    if (img) { g.globalAlpha = .5; g.drawImage(img, 0, 0, n, n); g.globalAlpha = 1; }
    var d = g.getImageData(0, 0, n, n), a = d.data, x, y, i = 0;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++, i += 4) { var u = x / n * 30, v = y / n * 30, w = fbm3(u + fbm3(u * .5, v * .5, 2) * 3, v * 1.25, 4), z = val3(u * 9, v * 9), m = .74 + w * .46 + (z - .5) * .1; a[i] *= m; a[i + 1] *= m * (1 + (w - .5) * .16); a[i + 2] *= m * (1 + (w - .5) * .22); }
    g.putImageData(d, 0, 0); var M = OH.MAP, z = n / (2 * RIM); M.order.forEach(function (id) {   // black cones with fire in the mouth, pale salt on the dry sea beds
      var S = M.spaces[id], c = P3.xy[id], x = (c[0] + RIM) * z, y = (c[1] + RIM) * z, R = P3.k * z, blot = function (x, y, r, l) { var q = g.createRadialGradient(x, y, 0, x, y, r); l.forEach(function (o) { q.addColorStop(o[0], o[1]); }); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      if (S.volcanic) blot(x, y - 3.6 * R, 9.4 * R, [[0, '#fff0a0'], [.14, '#ffa53a'], [.25, '#e8501c'], [.33, 'rgba(96,36,28,.9)'], [.7, 'rgba(120,46,32,.7)'], [1, 'rgba(120,46,32,0)']]); if (S.ocean) blot(x, y, 9 * R, [[0, 'rgba(206,214,222,.62)'], [.55, 'rgba(178,176,190,.42)'], [1, 'rgba(150,130,140,0)']]); });
    if (skin3) skin3.dispose(); skin3 = new T.CanvasTexture(c); skin3.colorSpace = T.SRGBColorSpace; skin3.anisotropy = 4; mat3.map = skin3; mat3.needsUpdate = true; P3.wake();
  };
  lay(null); if (!landSVG) return; var im = new Image(); im.onload = function () { lay(im); }; im.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + n + '" height="' + n + '" viewBox="' + -RIM + ' ' + -RIM + ' ' + 2 * RIM + ' ' + 2 * RIM + '">' + landSVG + '</svg>');
}

// ---------- what lies on the table now ----------
function sync3() {   // called right after the flat map was drawn (view.js, play.js)
  if (!P3.on) return; var G = OH.G, M = OH.MAP, map = $3('#map'), pd = UI.on && G.pending && G.pending.p === 0 && G.pending.h === 'place' ? G.pending.d : null, landSVG = '';
  P3.pend = pd; [].forEach.call(map.children, function (e) { var r = +e.getAttribute('r'); if (e.tagName === 'circle' && r > 90) e.setAttribute('class', r > 102 ? 'band3' : r === 92 ? 'paint3' : e.getAttribute('stroke') ? 'edge3' : 'paint3'); else if (e.getAttribute('clip-path')) { landSVG = e.innerHTML.replace(/<[^>]*#e9f3f2[^>]*>/g, ''); e.setAttribute('class', 'paint3'); } else if (e.tagName === 'text') e.setAttribute('class', 'sea3'); });
  [].forEach.call(map.querySelectorAll('.band3'), function (e) { e.setAttribute('r', 98.8); }); [].forEach.call(map.querySelectorAll('.edge3'), function (e) { e.setAttribute('fill', 'none'); });
  var fresh = P3.key !== M.key + M.id; P3.key = M.key + M.id;
  if (fresh) { P3.k = hexK(); P3.xy = {}; P3.at = {}; P3.own = null; P3.st = {}; M.order.forEach(function (id) { var S = M.spaces[id]; P3.xy[id] = hexXY(id); P3.at[S.q + ',' + S.r] = id; }); }
  var old = P3.want || {}, now = {}, diff = []; M.order.forEach(function (id) { var t = G.tiles[id]; if (t) now[id] = { t: /^(ocean|city|greenery)$/.test(t.t) ? t.t : 'special', card: t.card }; if ((now[id] || {}).t !== (old[id] || {}).t) diff.push(id); }); P3.want = now;
  M.order.forEach(function (id) { var g = map.querySelector('[data-s="' + id + '"]>g'); if (g && now[id]) { g.setAttribute('class', 'art3' + (now[id].t === 'special' ? ' sign3' : '')); if (now[id].t === 'special') g.setAttribute('transform', 'translate(0 -3.2) scale(.74)'); var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('class', 'rim3 ' + now[id].t); e.setAttribute('d', OHART.HEX); g.after(e); } });   // the edge of every tile, so that woods, towns and seas can be counted
  P3.goal = { warm: clamp3((G.temp + 30) / 38, 0, 1), air: clamp3(G.oxy / 14, 0, 1), sea: clamp3(G.oceans / OH.OCEAN_MAX, 0, 1) }; var jump = fresh || diff.length > 4 || calm;
  if (fresh) { paintSkin(landSVG); shapeLand(); } else if (diff.length) shapeLand(diff.length > 12 ? null : diff);
  P3.hover = null; aim3(jump); peek3(UI.sel && pd ? UI.sel : null); if (jump) { ['warm', 'air', 'sea'].forEach(function (k) { U3[k].value = P3.goal[k]; }); } P3.tint(); P3.wake();
}
function aim3(jump) {   // what each space grows to: 1 = the tile lies there, .78 = I am only looking at it
  var see = P3.pend && (UI.sel || P3.hover), all = {}; for (var id in P3.want) all[id] = [P3.want[id].t, 1]; if (see && !all[see] && P3.pend.spaces.indexOf(see) >= 0) all[see] = [/^(ocean|city|greenery)$/.test(P3.pend.t) ? P3.pend.t : 'special', .78];
  for (id in P3.st) if (!all[id]) { P3.st[id].to = 0; if (jump) delete P3.st[id]; }
  for (id in all) { var s = P3.st[id]; if (!s || s.t !== all[id][0]) s = P3.st[id] = { t: all[id][0], g: jump ? all[id][1] : 0 }; s.to = all[id][1]; if (jump) s.g = s.to; }
  P3.refill();
}
function peek3(id) {   // the space I look at: its own signs grow, and every neighbour that counts says what it brings
  var map = $3('#map'), o = $3('#nb3'), s = '', S = id && OH.MAP.spaces[id], G = OH.G, t = P3.pend && P3.pend.t, k = P3.k; if (o) o.remove(); [].forEach.call(map.querySelectorAll('.see3'), function (e) { e.classList.remove('see3'); }); if (!S || !P3.pend) return;
  var me = map.querySelector('[data-s="' + id + '"]'); if (me) me.classList.add('see3');
  S.adj.forEach(function (a) {
    var q = P3.xy[a], N = G.tiles[a], say = !N ? '' : N.t === 'ocean' ? 'mc' : t === 'greenery' && N.t === 'city' && N.o === 0 || t === 'city' && N.t === 'greenery' ? 'pt' : '', room = !N && t === 'city' && !OH.MAP.spaces[a].ocean;
    if (!say && !room) return; s += '<g transform="translate(' + q[0] + ' ' + q[1] + ')"><path class="nbo' + (say ? ' pay' : ' room') + '" d="' + OHART.HEX + '"' + (k < 1 ? ' transform="scale(' + k + ')"' : '') + '/>' + (say ? '<rect x="' + (say === 'mc' ? -9 : -10.5) + '" y="-9.4" width="' + (say === 'mc' ? 18 : 21) + '" height="9.6" rx="4.800" fill="#fff' + '' + '" stroke="#2a1a22" stroke-width=".7"/><text x="' + (say === 'mc' ? -3.2 : 0) + '" y="-1.900">' + (say === 'mc' ? '+2' : '+1 pt') + '</text>' + (say === 'mc' ? mapCube('mc', 4.8, -4.6) : '') : '') + '</g>';
  });
  var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'nb3'; g.innerHTML = s; map.appendChild(g);
}
function hover3(e) { if (!P3.on || !P3.pend || UI.sel || e.pointerType === 'touch') return; var h = e.type === 'pointerleave' ? null : e.target.closest && e.target.closest('.hex.tgt'), id = h ? h.dataset.s : null; if (id === P3.hover) return; P3.hover = id; aim3(false); peek3(id); P3.wake(); }
pl.addEventListener('pointermove', hover3); pl.addEventListener('pointerleave', hover3);

// ---------- the sky ----------
var RUST = new T.Color('#e0703c'), DUST = new T.Color('#d9b48a'), BLUE = new T.Color('#5fb4e8'), cs3 = new T.Color();
function mix3(c, w) { return w < .45 ? c.copy(RUST).lerp(DUST, w / .45) : c.copy(DUST).lerp(BLUE, (w - .45) / .55); }   // rust, dust, blue: never through pink
P3.tint = function () {
  var p = (U3.warm.value + U3.air.value + U3.sea.value) / 3, w = ss3(.1, .8, p); mix3(U3.haze.value, w).multiplyScalar(.75); sun3.color.set('#ffd0a4').lerp(cs3.set('#fff4e2'), w); sky3.color.set('#ffcbb0').lerp(cs3.set('#d4ecff'), w); sky3.groundColor.set('#7a3a34').lerp(cs3.set('#5a5a58'), w);
  var c = mix3(cs3, w), rgb = [c.r, c.g, c.b].map(function (x) { return Math.round(255 * Math.pow(x, 1 / 2.2)); }).join(), at = L.cx + 'px ' + L.cy + 'px', R = L.R;
  air.style.background = 'radial-gradient(circle at ' + at + ',rgba(' + rgb + ',.6) ' + (R * 1.1).toFixed(0) + 'px,rgba(' + rgb + ',.24) ' + (R * 1.32).toFixed(0) + 'px,rgba(' + rgb + ',0) ' + (R * 1.95).toFixed(0) + 'px),linear-gradient(rgba(47,112,168,' + (.72 * w).toFixed(2) + '),rgba(120,186,222,' + (.6 * w).toFixed(2) + ') 72%,rgba(120,186,222,0) 76%)';
};

// ---------- when to draw: while something moves, then only the water, slowly ----------
var raf3 = 0, last3 = 0, busy3 = 0, slow3 = 0, seen3 = true, chk3 = 0; P3.ms = 0;
P3.wake = function () { busy3 = 4; if (!raf3 && P3.on) { last3 = performance.now(); raf3 = requestAnimationFrame(tick3); } };
function tick3(t) {
  raf3 = 0; if (!P3.on) return; var dt = Math.min(.1, (t - last3) / 1000), move = false, k;
  if (document.hidden) return; if (!busy3 && t - last3 < 45) { raf3 = requestAnimationFrame(tick3); return; } last3 = t;
  for (k in P3.goal) { var d = P3.goal[k] - U3[k].value; if (d) { U3[k].value = Math.abs(d) < .002 ? P3.goal[k] : U3[k].value + d * Math.min(1, dt * 2.2); move = true; } }
  if (move) P3.tint(); if (P3.grow(dt)) { soil3(); r3.shadowMap.needsUpdate = true; move = true; }
  U3.time.value += dt; draw3(); if (window.GXL3) GXL3.frame(); if (move) busy3 = 4; else if (busy3) busy3--;
  if (t - chk3 > 700) { chk3 = t; var b = pl.getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); seen3 = !!e && pl.contains(e); }
  if (dt > .055 && busy3 && dt < .1) { if (++slow3 === 40 && r3.getPixelRatio() > 1.5) { r3.setPixelRatio(1.5); size3(); } } else if (slow3) slow3--;
  if (busy3 || !calm && seen3 && P3.seas) raf3 = requestAnimationFrame(tick3); else if (!calm && P3.seas) setTimeout(function () { if (!raf3 && P3.on) { last3 = performance.now(); raf3 = requestAnimationFrame(tick3); } }, 800);   // covered by a window: look again later
}
function draw3() { var a = performance.now(); r3.info.reset(); r3.render(sc3, cam3); P3.ms = performance.now() - a; P3.calls = Math.max(P3.calls || 0, r3.info.render.calls); P3.tris = Math.max(P3.tris || 0, r3.info.render.triangles); }
P3.draw = draw3;
P3.picture = function () {   // the planet as it is now, with its cubes and signs, for the result window
  if (!P3.on || !P3.goal) return ''; aim3(true); soil3(); draw3(); var m = $3('#map'); return '<div class="shot3" role="img" aria-label="The planet at the end"><img alt="" src="' + cv.toDataURL() + '"><svg viewBox="' + m.getAttribute('viewBox') + '">' + m.innerHTML + '</svg></div>';
};
function size3() { var w = pl.clientWidth, h = pl.clientHeight; if (!w || !h) return; r3.setSize(w, h, false); if (P3.goal) { P3.tint(); draw3(); } }

// ---------- on and off ----------
var ro3 = new ResizeObserver(size3);
function vis3() { if (!document.hidden) P3.wake(); }
function stop3(gone) {   // back to today's planet, everything given back
  if (!P3.on) return; P3.on = false; cancelAnimationFrame(raf3); raf3 = 0; ro3.disconnect(); document.removeEventListener('visibilitychange', vis3); document.body.classList.remove('l3'); pl.removeEventListener('pointermove', hover3); pl.removeEventListener('pointerleave', hover3);
  sc3.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); if (o.dispose) o.dispose(); }); if (skin3) skin3.dispose(); r3.dispose(); if (gone !== 'lost') r3.forceContextLoss(); cv.remove(); air.remove(); css3.remove(); [].forEach.call(document.querySelectorAll('.shot3'), function (e) { e.remove(); }); if (UI.on) render(); else if (!UI.win && gone !== 'leave' && $3('#title.on')) title();
}
P3.start = function () {   // called by tiles3d.js, the last piece of the file
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (window.GXL3) GXL3.lost(); stop3('lost'); }); addEventListener('pagehide', function (e) { if (!e.persisted) stop3('leave'); }); document.addEventListener('visibilitychange', vis3);
  P3.want = {}; r3.setPixelRatio(Math.min(2, Math.max(1, devicePixelRatio || 1))); buildLand(); document.body.classList.add('l3'); P3.on = true; if (window.GXL3) GXL3.run(function () { stop3('slow'); }, function () { return !!(UI.busy || busy3 > 0); }); ro3.observe(pl); size3(); if (UI.on) render(); else if (!UI.win && $3('#title.on')) title();   // not over the journey, which may be open by now
};
})();
