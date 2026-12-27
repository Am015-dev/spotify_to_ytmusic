/* The sea round the card table. It only looks: it reads G and UI and never touches a rule, a tap or a card. The cards, the hand, the jobs and
   every word stay the flat table of today; this picture lies under them where the wooden table was. What it tells: how deep this dive is (water, light and
   things of the five depths of the map), whose turn it is (the lamp light lies on that place, bubbles rise from that diver), what the crew has found
   (each finished trick: a small find for the crate, each finished job: gold at the lamp's foot). window.SEA3D.info() for tests. */
window.SEA3D = (function () { 'use strict'; if (window.GXL3 && !GXL3.may()) return null;
  var T = THREE, S = SEATH, luck = SEATH.rnd(77), V = T.Vector3, K = { calls: 0, tris: 0 }, dead = false;
  var R, scene, cam, cv, W, H, U, geoKey = '', on = false, last = 0, drawn = 0, dirty = true, wait = 0, gone = 0, zone = 0, deep = 0;
  var lamp, near, turn, halo, tHalo, uT = { value: 0 }, uC = { value: 0 }, swim = [], finds = [], bub, bubN = 0, rings = [], tune = [], pings = 0, C0 = new V(), dist = 10, lastBub = 0, still, tex = {}, slotAt = [], posL, posC, touched = performance.now(), pace = 1;   // pace: the idle life of the water, 1 after a touch, 0 (nothing is drawn) once nobody has touched for 20 seconds
  ['pointerdown', 'keydown'].forEach(function (k) { addEventListener(k, function () { touched = performance.now(); }, true); });
  var PIT = .87, FOV = 36, uM = { value: new T.Vector4(0, 0, 4, 3) }, uD = { value: new T.Color() }, uK = { value: 0 }, uH = { value: 0 };   // uH: the ground under the hand is dark up to here, so the cards stand out; uM: middle and half size of the lit slab, uD: the dark water, uK: how dark it gets away from the lamp
  var calm = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || !ANIM; } catch (e) { return false; } };
  // per depth: water far away, light of the water, light from above, sand, stone, how strong the shafts are
  var Z = [
    { w: '#1f8a9a', sky: '#a8f0ee', amb: 1.5, sun: 1.9, sand: '#cbb992', stone: '#7b9c98', shaft: .34, ca: .13, dark: .62 },
    { w: '#17616f', sky: '#8fdcd0', amb: 1.15, sun: 1.15, sand: '#a39c80', stone: '#6c8a86', shaft: .24, ca: .08, dark: .74 },
    { w: '#134a66', sky: '#7fb6d6', amb: .95, sun: .65, sand: '#8595a0', stone: '#647f8c', shaft: .15, ca: .04, dark: .8 },
    { w: '#0d3450', sky: '#6f9ccc', amb: .75, sun: .35, sand: '#66799a', stone: '#566d8c', shaft: .07, ca: 0, dark: .84 },
    { w: '#071f3a', sky: '#5f86c8', amb: .6, sun: .16, sand: '#4d5f88', stone: '#4a5d84', shaft: .02, ca: 0, dark: .88 }];
  // how deep: 0 (reef) to 1 (trench), from the dive's own number, the same steps as the journey's map
  function depthOf() {
    try { if (UI.mode === 'descent' && G.desc) return [0, .3, .65, 1][Math.min(3, G.desc.zi)]; } catch (e) { }
    var m = G.mission || {}; if (m.kind === 'log' && m.id >= 1 && m.id <= 32) return (m.id - 1) / 31; if (m.id > 100) return .5; return Math.min(1, Math.max(0, ((m.d || 4) - 2) / 14));
  }
  function mat(o) { var m = new T.MeshLambertMaterial(Object.assign({ vertexColors: true, side: T.DoubleSide, flatShading: true }, o)); m.onBeforeCompile = function (s) { s.uniforms.uT = uT; s.uniforms.uC = uC; s.uniforms.uM = uM; s.uniforms.uD = uD; s.uniforms.uK = uK; s.uniforms.uH = uH;
      s.vertexShader = 'attribute float sw;uniform float uT;varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 w0=modelMatrix*vec4(transformed,1.);transformed.x+=sw*(sin(uT*.7+w0.x*.6+w0.y*.8)*.34);transformed.z+=sw*cos(uT*.55+w0.x)*.16;vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = 'uniform float uT,uC,uK,uH;uniform vec4 uM;uniform vec3 uD;varying vec3 vWp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'vec2 q=vWp.xz*1.15+vec2(vWp.y*.5);float a1=sin(q.x*2.1+uT*.5+1.7*sin(q.y*1.3+uT*.31)),a2=sin(q.y*2.4-uT*.43+1.6*sin(q.x*1.6-uT*.27));float ca=pow(1.-abs(a1+a2)*.5,6.);outgoingLight+=diffuseColor.rgb*vec3(.75,1.,.95)*ca*uC*4.;float far1=length(max(abs(vWp.xz-uM.xy)-uM.zw,0.));outgoingLight=mix(outgoingLight,uD,uK*(1.-exp(-far1*far1*.16)));outgoingLight=mix(outgoingLight,uD*.55,.72*smoothstep(uH*1.02,uH*.84,gl_FragCoord.y));\n#include <opaque_fragment>'); }; tune.push(m); return m; }
  function paint(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function boot3() {
    cv = document.createElement('canvas'); cv.id = 'sea3'; cv.setAttribute('aria-hidden', 'true'); var bd = document.querySelector('#bd'), tb = document.querySelector('#tbl'); bd.insertBefore(cv, tb.nextSibling);
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
    var mine = cv; cv.addEventListener('webglcontextlost', function (e) { if (mine !== cv) return; e.preventDefault(); if (window.GXL3) GXL3.lost(); dead = true; close(true); });   // our own release on leaving comes here too: that one does not count
    tex.dot = paint(64, 64, function (x, w) { var g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    tex.ring = paint(128, 128, function (x) { x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.stroke(); });
    tex.bub = paint(48, 48, function (x) { x.strokeStyle = 'rgba(232,251,246,.95)'; x.lineWidth = 3; x.beginPath(); x.arc(24, 24, 18, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(17, 17, 4, 0, 7); x.fill(); });
    tex.shaft = paint(64, 256, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    on = true;
  }
  // ---------- screen <-> sea floor: the camera looks at the middle of the mat, one world unit is one card width there
  var ray = new T.Raycaster(), PL = new T.Plane(new V(0, 1, 0), 0), nd = new T.Vector2();
  function ground(sx, sy, y) { nd.set(sx / W * 2 - 1, 1 - sy / H * 2); ray.setFromCamera(nd, cam); PL.constant = -(y || 0); var p = new V(); return ray.ray.intersectPlane(PL, p) || new V(0, y || 0, -40); }
  function aim(a, b) { cam.position.set(Math.sin(a) * dist * Math.cos(PIT + b), Math.sin(PIT + b) * dist, Math.cos(a) * dist * Math.cos(PIT + b)); cam.lookAt(0, 0, 0); }
  function ratio() { var d = window.devicePixelRatio || 1, q = typeof PX !== 'undefined' && PX.q || 'medium'; return Math.max(Math.min(d, 1.5), Math.min(d, q === 'high' ? 2 : q === 'low' ? 1.5 : 1.75)); }
  function add(g, m, sh) { var o = new T.Mesh(g, m); o.castShadow = !!sh; o.receiveShadow = true; o.frustumCulled = false; scene.add(o); return o; }
  function glowS(c, s, o) { var m = new T.Sprite(new T.SpriteMaterial({ map: tex.dot, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); m.renderOrder = 4; scene.add(m); return m; }
  function wipe() { if (!scene) return; scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map && !Object.keys(tex).some(function (k) { return tex[k] === o.material.map; })) o.material.map.dispose(); o.material.dispose(); } if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); scene = null; swim = []; finds = []; rings = []; tune = []; bub = null; }

  function build(geo) {
    wipe(); scene = new T.Scene(); var bd = cv.parentNode, t = document.querySelector('#table'), oy = t.offsetTop, ox = t.offsetLeft; W = bd.clientWidth; H = bd.clientHeight; U = geo.cw;
    deep = depthOf(); zone = Math.min(4, deep >= 1 ? 4 : LD_PLACE.zoneOf(Math.round(deep * 31))); var z = Z[zone], r = S.rnd(91 + zone * 77), M = geo.mat, mx = ox + M.x + M.w / 2, my = oy + M.y + M.h / 2, big = W > 900; PIT = big ? .73 : .87;
    R.setPixelRatio(ratio()); R.setSize(W, H, false);
    cam = new T.PerspectiveCamera(FOV, W / H, .5, 90); dist = H / 2 / Math.tan(FOV * Math.PI / 360) / U; cam.setViewOffset(W, H, W / 2 - mx, H / 2 - my, W, H); aim(0, 0); cam.updateMatrixWorld();
    scene.background = new T.Color(z.w).multiplyScalar(.72); scene.fog = new T.Fog(new T.Color(z.w).multiplyScalar(.8), dist + 1.5, dist + (big ? 15 : 18)); uC.value = z.ca; uK.value = z.dark; uD.value.set(z.w).multiplyScalar(.42);
    var stone = new T.Color(z.stone), sand = new T.Color(z.sand);
    // the slab the cards lie on: a flat rock under the whole mat
    var c = [[M.x, M.y], [M.x + M.w, M.y], [M.x + M.w, M.y + M.h], [M.x, M.y + M.h]].map(function (p) { return ground(ox + p[0], oy + p[1]); }), x0 = Math.min(c[0].x, c[3].x), zt = c[0].z, zb = c[3].z, hw = Math.max(Math.abs(c[0].x), Math.abs(c[3].x));
    var e = [], i, n = 64, px, pz; for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = Math.pow(Math.pow(Math.abs(ca), 9) + Math.pow(Math.abs(sa), 9), -1 / 9), wob = 1 + .012 * Math.sin(i * 2.4) + .016 * Math.sin(i * .9 + 2) - (r() < .12 ? .02 : 0); pz = sa * k * (zb - zt) / 2 * wob; var hwz = c[0].x * -1 + (c[0].x - c[3].x) * ((pz / (zb - zt)) + .5); px = ca * k * hwz * wob; e.push([px, pz + (zt + zb) / 2]); }
    var P = [], cz = (zt + zb) / 2, rings2 = [0, .35, .7, .93, 1]; function hz(x, zz) { return .035 * Math.sin(x * 2.1 + zz) + .03 * Math.sin(zz * 2.7 - x * 1.3); }
    for (i = 0; i < n; i++) for (var j = 0; j < 4; j++) { var q0 = e[i], q1 = e[(i + 1) % n], f0 = rings2[j], f1 = rings2[j + 1], v = function (q, f) { var x = q[0] * f, zz = cz + (q[1] - cz) * f; return [x, f === 1 ? -.1 : hz(x, zz), zz]; }, A = v(q0, f0), B = v(q1, f0), C = v(q1, f1), D2 = v(q0, f1); P.push.apply(P, A.concat(B, C, A, C, D2)); }
    for (i = 0; i < n; i++) { q0 = e[i]; q1 = e[(i + 1) % n]; P.push(q0[0], -.1, q0[1], q1[0], -.1, q1[1], q1[0] * 1.03, -.8, cz + (q1[1] - cz) * 1.04, q0[0], -.1, q0[1], q1[0] * 1.03, -.8, cz + (q1[1] - cz) * 1.04, q0[0] * 1.03, -.8, cz + (q0[1] - cz) * 1.04); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g = S.dye(g, stone, stone); var pp = g.attributes.position, uv = new Float32Array(pp.count * 2); for (i = 0; i < pp.count; i++) { uv[i * 2] = pp.getX(i) / 7; uv[i * 2 + 1] = pp.getZ(i) / 7; } g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    var st = paint(512, 512, function (x) { var s = S.rnd(5 + zone), i; x.fillStyle = '#b9b9b9'; x.fillRect(0, 0, 512, 512); for (i = 0; i < 260; i++) { var v0 = 150 + s() * 90 | 0; x.strokeStyle = 'rgba(' + v0 + ',' + v0 + ',' + (v0 + 6) + ',.16)'; x.lineWidth = 3 + s() * 14; var xx = s() * 512, y = s() * 512, l = 40 + s() * 130; for (var o1 = -512; o1 <= 512; o1 += 512) { x.beginPath(); x.moveTo(xx + o1, y); x.quadraticCurveTo(xx + o1 + l / 2, y + s() * 16 - 8, xx + o1 + l, y + s() * 12 - 6); x.stroke(); } } x.strokeStyle = 'rgba(30,44,60,.36)'; for (i = 0; i < 7; i++) { x.lineWidth = 1 + s() * 1.8; x.beginPath(); xx = s() * 512; y = s() * 512; x.moveTo(xx, y); for (var j = 0; j < 6; j++) x.lineTo(xx += (s() - .4) * 60, y += (s() - .4) * 46); x.stroke(); } for (i = 0; i < 420; i++) { x.fillStyle = s() < .5 ? 'rgba(30,44,60,.22)' : 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(s() * 512, s() * 512, .6 + s() * 1.8, 0, 7); x.fill(); } }); st.wrapS = st.wrapT = T.RepeatWrapping; st.anisotropy = 4;
    var slab = add(g, mat({ map: st, flatShading: false }), true); void slab;
    // the sea floor: level round the slab, rising to the sides, breaking off into the deep behind it
    uM.value.set(0, cz, hw * .9, (zb - zt) / 2);
    var X1 = hw + 1.2, edge = zt - (big ? 1.7 : 2.6), floorY = function (x, zz) { var s = Math.max(0, Math.abs(x) - X1), b = Math.max(0, edge - zz), wv = Math.sin(x * .9 + zz * .5) * .16 + Math.sin(zz * 1.3 - x * .4) * .1; return -.62 + wv + Math.min(3.4, s * s * .055) - Math.min(5, b * b * .12 + b * .16) * (1 - Math.min(.75, s * .12)); };
    var pg = new T.PlaneGeometry(big ? 60 : 34, 46, 130, 100); pg.rotateX(-Math.PI / 2); pg.translate(0, 0, -7); pp = pg.attributes.position; for (i = 0; i < pp.count; i++) pp.setY(i, floorY(pp.getX(i), pp.getZ(i))); var uvs = pg.attributes.uv.clone(); for (i = 0; i < pp.count; i++) uvs.setXY(i, pp.getX(i) / 5, pp.getZ(i) / 5);
    var nn = pp.count, col = new Float32Array(nn * 3), cc = new T.Color(), stoneD = stone.clone().multiplyScalar(.6); for (i = 0; i < nn; i++) { var sl = Math.min(1, Math.abs(floorY(pp.getX(i) + .3, pp.getZ(i)) - pp.getY(i)) * 2 + Math.abs(floorY(pp.getX(i), pp.getZ(i) + .3) - pp.getY(i)) * 1.6); cc.copy(sand).lerp(stoneD, sl * .8); col.set([cc.r, cc.g, cc.b], i * 3); }
    pg.setAttribute('color', new T.BufferAttribute(col, 3)); pg.setAttribute('sw', new T.BufferAttribute(new Float32Array(nn), 1)); pg.setAttribute('uv', uvs); pg.computeVertexNormals();
    var sa2 = paint(256, 256, function (x) { var s = S.rnd(9), i; x.fillStyle = '#d2d2d2'; x.fillRect(0, 0, 256, 256); for (i = 0; i < 26; i++) { var y = i * 9.85 + s() * 4; x.strokeStyle = i % 2 ? 'rgba(40,52,70,.1)' : 'rgba(255,255,255,.16)'; x.lineWidth = 3; x.beginPath(); for (var q = 0; q <= 256; q += 8) x.lineTo(q, y + Math.sin(q / 256 * Math.PI * 4 + i * .4) * 5); x.stroke(); } for (i = 0; i < 300; i++) { x.fillStyle = s() < .5 ? 'rgba(20,30,50,.22)' : 'rgba(255,255,255,.3)'; x.fillRect(s() * 256, s() * 256, 1.6, 1.6); } }); sa2.wrapS = sa2.wrapT = T.RepeatWrapping; sa2.anisotropy = 4;
    add(pg, mat({ map: sa2, flatShading: false }));

    // ---------- what stands there: large things behind and beside the slab, never in front of it
    var L = [], G2 = [], used = [];
    // the lantern and the crate keep away from the cards: on the sand left and right of the slab, or (no room there) small in its two lower corners
    var beach = big && geo.rows2 && Math.min(ox + M.x, W - ox - M.x - M.w) > U * 2.3, off = Math.max(1.45 * U, Math.min(2.1 * U, (ox + M.x) / 2)), ks = beach ? 1.5 : geo.rows2 ? .72 : Math.min(1, (geo.wide ? 80 : 46) / U * .86); slotAt = geo.slots.map(function (s) { return ground(ox + s[0], oy + s[1]); });
    var spot = function (x, y) { var p = ground(ox + x, oy + y, beach ? -.6 : 0); p.y = beach ? floorY(p.x, p.z) - .03 : hz(p.x, p.z); p.k = ks; return p; }, low = M.y + M.h - (geo.rows2 ? 16 : 10);
    if (beach) { posL = spot(M.x - off, M.y + M.h * .62); posC = spot(M.x + M.w + off, M.y + M.h * .62); used.push([posL.x, posL.z, 1.2], [posC.x, posC.z, 1.2]); }
    else if (geo.rows2) { posL = spot(M.x + M.w - U * .5, low); posC = spot(M.x + U * .55, low); }
    else { var gx = M.x + M.w - (geo.wide ? 100 : 58), gw = geo.wide ? 40 : 23; posL = spot(gx - gw, low); posC = spot(gx + gw, low); }   // one row only: both at the end of the strip under the cards
    // nothing grows behind the crew: their faces, names and card counts stand on plain sand or water
    var crew = [].map.call(document.querySelectorAll('#opp .seat'), function (e) { var q = e.getBoundingClientRect(), b = cv.getBoundingClientRect(); var m = big ? 14 : 2; return [q.left - b.left - m, q.top - b.top - m, q.right - b.left + m, q.bottom - b.top + m]; });
    function hides(x, zz, w, h) { var y = floorY(x, zz), a = new V(x, y, zz).project(cam), t = new V(x, y + h, zz).project(cam), px = (a.x + 1) / 2 * W, pw = w * U * dist / cam.position.distanceTo(new V(x, y, zz)), y0 = (1 - t.y) / 2 * H, y1 = (1 - a.y) / 2 * H; return crew.some(function (c) { return px + pw > c[0] && px - pw < c[2] && y1 > c[1] && y0 < c[3]; }); }
    function put(g, x, zz, ry, s, sink) { L.push(S.mv(g, x, floorY(x, zz) - (sink || .08), zz, ry, s)); }
    function free(x, zz, w) { if (Math.abs(x) < hw + w + .25 && zz > zt - w - .35) return false; for (var i = 0; i < used.length; i++) if (Math.hypot(used[i][0] - x, used[i][1] - zz) < used[i][2] + w) return false; used.push([x, zz, w]); return true; }
    var side = big ? hw + 2.4 : hw + .5, B = zt - (big ? 2.4 : 3.6);
    if (zone === 1 || zone === 2) { used.push([big ? -hw - 1.2 : -.8, B - 1.6, 3]); put(S.wreck(r), big ? -hw - 1.2 : -.6, B - 1.6, .42, big ? 1.02 : .95, .5); }
    if (zone === 2 || zone === 3) { [[big ? hw + 2.7 : 2.9, B - .6, -.5], [zone === 3 ? -hw - 2.4 : 99, B - .4, .5]].forEach(function (a) { if (a[0] > 50) return; used.push([a[0], a[1], 1.6]); put(S.arch(z.stone, r), a[0], a[1], a[2], big ? 1.2 : 1.05, .2); }); }
    var KIND = [
      [['coral', '#e2708a'], ['pipes', '#f0c03e'], ['coral', '#f08a3c'], ['brain', '#8fc46a'], ['rock'], ['coral', '#a86fc0'], ['pipes', '#5aa6d0'], ['brain', '#e0604c']],
      [['kelp', '#5c9a4a'], ['rock'], ['kelp', '#7aa84a'], ['kelp', '#4d8a56'], ['rock'], ['brain', '#8fc46a']],
      [['column'], ['rock'], ['column'], ['crag'], ['rock'], ['coral', '#7d6aa8']],
      [['column'], ['crag'], ['rock'], ['glow', '#7fd8ff'], ['column'], ['crag']],
      [['crag'], ['glow', '#9df0c0'], ['rock'], ['crag'], ['glow', '#ffe08a'], ['crag']]][zone], nk = 0, tries = 0, want = big ? 30 : 18;
    function plant(kd, bx, bz, s) {
      if (kd[0] === 'rock') put(S.rock(z.stone, r, .6 + r() * .5), bx, bz, r() * 6, s * .8); else if (kd[0] === 'kelp') put(S.kelp(kd[1], r, 2.2 + r() * 2.2), bx, bz, r() * 3, s); else if (kd[0] === 'column') put(S.column(z.stone, r, .9 + r() * 2), bx, bz, r(), s); else if (kd[0] === 'crag') put(S.crag(z.stone, r), bx, bz, r() * 3, s);
      else if (kd[0] === 'glow') { var sd = 1 + (r() * 9999 | 0); put(S.stalks(kd[1], S.rnd(sd)), bx, bz, 0, s); G2.push(S.mv(S.bulbs(kd[1], S.rnd(sd)), bx, floorY(bx, bz) - .08, bz, 0, s)); } else put(S[kd[0]](kd[1], r), bx, bz, r() * 6, s * 1.15);
    }
    // a phone has no room beside the slab: two small ones between the crew, two beside the hand
    if (!big) [[W * .31, H * .1, .5], [W * .69, H * .1, .5], [16, H * .84, .42], [W - 14, H * .8, .45]].forEach(function (a, i) { var p = ground(a[0], a[1], -.6); plant(KIND[i * 2 % KIND.length], p.x, p.z, a[2] * (KIND[i * 2 % KIND.length][0] === 'kelp' ? .5 : 1)); });
    while (nk < want && tries++ < 900) { var kd = KIND[nk % KIND.length], left = r() < .5 ? -1 : 1, bx = tries % 3 ? left * (side + r() * r() * (big ? 6 : 3)) : (r() - .5) * 2 * (hw + 3), bz = tries % 3 ? zt - 1 + r() * (zb - zt + (big ? 3 : 1)) : zt - .9 - r() * r() * 7, s = .75 + r() * .75; if (hides(bx, bz, (big ? .6 : .32) * s, { kelp: 3.6, column: 2.4, crag: 2.6, coral: 1.5, pipes: 1.3, glow: 1.4 }[kd[0]] * s || .8 * s) || !free(bx, bz, .55 * s)) continue; nk++;
      if (bz > zb - .6) s *= .6; plant(kd, bx, bz, s); }
    L = L.concat(S.pebbles(z.stone, r, big ? 70 : 44, function (r) { var x = (r() - .5) * 2 * (hw + (big ? 5 : 1.6)), zz = zt - 2 + r() * (zb - zt + 4); if (Math.abs(x) < hw + .12 && zz > zt - .15 && zz < zb + .15 || hides(x, zz, .22, .3)) return null; return [x, floorY(x, zz), zz]; }));
    // a few of them have grown on the rim of the slab itself
    add(S.join(L), mat(), true); if (G2.length) add(S.join(G2), new T.MeshBasicMaterial({ vertexColors: true, color: '#a8c4cc' }));

    // ---------- lights: what comes down from above fades with the depth, the lamp does not
    scene.add(new T.HemisphereLight(z.sky, new T.Color(z.sand).multiplyScalar(.35), z.amb)); var sun = new T.DirectionalLight('#eafff4', z.sun); sun.position.set(-4, 9, -3); scene.add(sun);
    lamp = new T.SpotLight('#ffd9a0', 1, 0, 1.0, .9, 1.4); var wide = hw * 1.15 + 1; lamp.position.set(.6, wide * 1.25, zt + (zb - zt) * .75); lamp.angle = Math.min(1.15, Math.atan((wide + .9) / (wide * 1.25))); lamp.intensity = (2.6 + deep * 1.6) * Math.pow(wide * 1.25, 1.4) * 1.55; lamp.target.position.set(0, 0, cz); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.camera.near = .5; lamp.shadow.camera.far = wide * 4; lamp.shadow.bias = -.002; lamp.shadow.normalBias = .03; lamp.shadow.radius = 5; scene.add(lamp, lamp.target);
    var ln = add(S.mv(S.lantern(), 0, 0, 0, 0, ks * 1.15), mat({ flatShading: false, emissive: '#5a3208', emissiveIntensity: .5 }), false); ln.position.copy(posL); var gs = add(S.mv(S.glass(), 0, 0, 0, 0, ks * 1.15), new T.MeshBasicMaterial({ vertexColors: true, fog: false })); gs.position.copy(posL); gs.receiveShadow = false;
    near = new T.PointLight('#ffb84d', 5 * ks, 0, 2); near.position.set(posL.x, posL.y + .75 * ks, posL.z + .35); scene.add(near); halo = glowS('#ffc766', 2.2 * ks, .42); halo.position.set(posL.x, posL.y + .5 * ks, posL.z);
    var cr = add(S.mv(S.crate(), 0, 0, 0, -.18, ks), mat({ emissive: '#4a2c14', emissiveIntensity: .7 }), true); cr.position.copy(posC); void cr;
    var rope = add(S.join([S.dye(S.tube([new V(posL.x, posL.y + 1.22 * ks, posL.z), new V(posL.x - .06, posL.y + 5, posL.z - 2), new V(posL.x + .2, posL.y + 12, posL.z - 7)], .016 * Math.max(1, ks), 24, 4), '#caa86a', '#e8fbf6')]), mat({ flatShading: false })); rope.receiveShadow = false;
    turn = new T.PointLight('#ffd27a', 0, 0, 2); turn.position.set(0, 1.1, 0); scene.add(turn); tHalo = glowS('#ffd27a', 3.1, 0); tHalo.material.depthTest = false; tHalo.renderOrder = 2;

    // ---------- light from above, drifting specks, creatures of this depth
    if (z.shaft > .01) for (i = 0; i < 5; i++) { var sm = new T.Mesh(new T.PlaneGeometry(1.2 + r() * 1.6, 15), new T.MeshBasicMaterial({ map: tex.shaft, color: '#dff8ea', transparent: true, opacity: z.shaft, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide })); sm.position.set((i - 2) * (hw * .62 + .5) + r(), 4.4, zt - 2.4 - r() * 2.6); sm.rotation.set(-.35, 0, .34); sm.userData.o = z.shaft * (.6 + r() * .5); sm.userData.p = r() * 6; sm.renderOrder = 3; scene.add(sm); swim.push({ o: sm, k: 'shaft' }); }
    var sn = 150, sp = new Float32Array(sn * 3); for (i = 0; i < sn; i++) sp.set([(r() - .5) * (hw * 2 + 6), r() * 5, zt - 6 + r() * (zb - zt + 8)], i * 3); var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); var snow = new T.Points(sg, new T.PointsMaterial({ map: tex.dot, color: '#d8efe8', size: U * .07 * ratio(), sizeAttenuation: false, transparent: true, opacity: .34, depthWrite: false })); snow.frustumCulled = false; snow.renderOrder = 3; scene.add(snow); swim.push({ o: snow, k: 'snow' });
    if (zone < 3) for (i = 0; i < (big ? 9 : 6); i++) { var fc = ['#f08a3c', '#ffd45e', '#e2708a', '#9cc8ee'][(i + zone) % 4], fm = add(S.mv(S.fish(fc), 0, 0, 0, 0, .75 + r() * .5), mat({ flatShading: false }), false); swim.push({ o: fm, k: 'fish', x: (hw + 3), y: .5 + r() * 1.2, z: zt - 1.1 - r() * 3.4 - (i % 3), v: (.16 + r() * .16) * (i % 2 ? 1 : -1), p: r() * 40 }); }
    if (zone > 1) for (i = 0; i < (big ? 4 : 3); i++) { var jc = zone === 4 ? ['#7fd8ff', '#9df0c0'][i % 2] : ['#e8a0c8', '#8fc8f0'][i % 2], jm = add(S.mv(S.jelly(jc), 0, 0, 0, 0, big ? 1 : .9), new T.MeshBasicMaterial({ vertexColors: true, color: '#7fa6c4', transparent: true, opacity: .34, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), false); var jx = big ? [hw + 1.6, -hw - 2, -hw * .3, hw + 3.4][i] : [hw * .72, -hw * .2, -hw * .8][i]; swim.push({ o: jm, k: 'jelly', x: jx, y: 1 + r() * .8, z: big ? [zt + 1, zt + .2, zt - 2.6, zt - 2][i] : zt - 2.2 - i * .9, p: r() * 6 }); }
    // bubbles: from the diver whose turn it is, and where something is found
    var bn = 48; bub = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ map: tex.bub, size: U * .17 * ratio(), sizeAttenuation: false, transparent: true, opacity: .8, depthWrite: false, fog: false })); bub.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(bn * 3).fill(-99), 3)); bub.frustumCulled = false; bub.renderOrder = 5; bub.b = []; for (i = 0; i < bn; i++) bub.b.push({ t: 9 }); scene.add(bub);
    pings = G.pings ? G.pings.length : 0; restock(); R.shadowMap.needsUpdate = true; still = calm(); K.zone = zone; K.deep = +deep.toFixed(2);
  }
  function blow(p, n, w) { if (still || !bub) return; for (var i = 0; i < n; i++) { var b = bub.b[bubN++ % bub.b.length]; b.t = -i * .11; b.x = p.x + (luck() - .5) * (w || .3); b.y = p.y; b.z = p.z + (luck() - .5) * .2; b.v = .75 + luck() * .5; } }
  function ring(p, c) { if (still) return; var m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex.ring, color: c, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .1, p.z); m.renderOrder = 4; scene.add(m); rings.push({ o: m, t: 0 }); }
  // ---------- the finds: in the crate (tricks) and at the lamp's foot (jobs)
  function home(job, i) { var k = posL.k, a; if (job) { a = .42 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .72; return new V(posL.x + Math.sin(a) * .62 * k, posL.y, posL.z + Math.cos(a) * .52 * k + .02); } var c = i % 6, l = i / 6 | 0; return new V(posC.x + ((c % 3) - 1) * .25 * k, posC.y + (.2 + l * .17) * k, posC.z + (c < 3 ? .12 : -.12) * k); }
  function find(job, i, from) { var L = job ? S.GOLD : S.FIND, g = L[i % L.length](), m = add(S.mv(g, 0, 0, 0, i * .9, posL.k * (job ? 1.35 : .95)), mat(job ? { color: '#ffffff', flatShading: false, emissive: '#7a4a08', emissiveIntensity: .75 } : { flatShading: false, color: '#b9b4ac' }), false), h = home(job, i); m.position.copy(from || h); var f = { o: m, job: job, i: i, a: from ? from.clone() : h, h: h, t: from && !still ? 0 : 9, go: !from || still }; if (still) m.position.copy(h); finds.push(f); return f; }
  function count() { var fz = UI.fz, n = G.tricks.length - (fz && !fz.win ? 1 : 0), d = []; G.tasks.forEach(function (t, i) { if (jobSt(i) > 0) d.push(i); }); return { n: G.phase === 'assign' ? 0 : Math.max(0, n), d: d }; }
  function restock() { finds.forEach(function (f) { scene.remove(f.o); f.o.geometry.dispose(); f.o.material.dispose(); }); finds = []; var c = count(); for (var i = 0; i < c.n; i++) find(false, i); c.d.forEach(function (j, i) { find(true, i).task = j; }); }
  function beside(s) { var from = Math.max(0, viewSeat()), rel = (s - from + G.np) % G.np, p = slotAt[rel]; if (!p) return new V(); var left = rel && p.x < -.4, d = left ? 1 : -1; return new V(p.x + d * .98, .06, p.z + (rel || !UI.geo.rows2 ? 1.3 : .35)); }   // on the free stone: before the row behind, beside my own place
  function news() {   // what has changed on the table since the last look
    var c = count(), have = finds.filter(function (f) { return !f.job; }).length, gold = finds.filter(function (f) { return f.job; }), w = UI.fz && UI.fz.win ? UI.fz.winner : -1;
    if (have > c.n || gold.some(function (f) { return c.d.indexOf(f.task) < 0; })) { restock(); dirty = true; return; }
    while (have < c.n) { var p = w >= 0 && have === c.n - 1 ? beside(w) : null; find(false, have++, p); if (p) blow(p, 5); dirty = true; }
    c.d.forEach(function (j) { if (gold.some(function (f) { return f.task === j; })) return; var p = w >= 0 ? beside(w).add(new V(-.5, 0, .1)) : null, f = find(true, gold.length, p); f.task = j; gold.push(f); if (p) { blow(p, 9, .5); ring(p, '#ffd873'); } dirty = true; });
    if (!(UI.fz)) finds.forEach(function (f) { if (!f.go) { f.go = true; f.t = 0; } });
    var pn = G.pings.length; if (pn > pings) for (var i = pings; i < pn; i++) { var q = seatSpot(G.pings[i].seat); if (q) { ring(q, '#aee9ff'); blow(q, 6); } } pings = pn;
  }
  function seatSpot(s) { var e = document.querySelector('[data-key="seat' + s + '"]'); if (!e || !cam) return null; var r = e.getBoundingClientRect(), b = cv.getBoundingClientRect(); return ground(r.left + r.width / 2 - b.left, r.top + r.height * .5 - b.top, .2); }

  function tick() {
    if (dead) return; requestAnimationFrame(tick); var now = performance.now(), ok = typeof G !== 'undefined' && G && UI.started && document.querySelector('#start').hidden;
    if (!ok) { if (on) { if (!gone) gone = now; if (now - gone > 1500) close(); } return; } gone = 0; if (document.hidden) return;
    var gap = now - last; still = calm(); if (gap < 31 && !dirty) return; var geo = UI.geo; if (!geo || !geo.mat || !document.querySelector('#table').clientWidth) return;
    try {
      if (!on) boot3(); var bd = cv.parentNode, t = document.querySelector('#table'), M = geo.mat, key = [bd.clientWidth, bd.clientHeight, t.offsetLeft, t.offsetTop, M.x, M.y, M.w, M.h, geo.cw, G.np, depthOf(), ratio()].map(function (v) { return Math.round(v * 100); }).join();
      if (key !== geoKey) { if (geoKey && now < wait) return; geoKey = key; wait = now + 160; build(geo); dirty = true; }
      var dt = Math.min(.25, gap / 1000); last = now; var hz1 = document.querySelector('#handz'); var h1 = (H - hz1.offsetTop) * R.getPixelRatio(); if (h1 !== uH.value) { uH.value = h1; dirty = true; } news(); var alive = live(now, dt);
      if (!alive && !dirty) return; dirty = false;
      R.render(scene, cam); K.calls = R.info.render.calls; K.tris = R.info.render.triangles; K.frames = (K.frames || 0) + 1; if (window.GXL3) GXL3.frame();
      if (!drawn) { drawn = 1; document.documentElement.classList.add('sea3'); } flat(false);
    } catch (e) { console.warn('3D sea off:', e); K.err = String(e && e.stack || e); dead = true; close(true); }
  }
  function flat(show) { try { if (PX.L.felt && PX.L.felt.visible !== show) { PX.L.felt.visible = show; pxDirty(); } } catch (e) { } }   // the painted mat of the flat table
  function live(now, dt) {   // true: something moves, so a picture is needed
    pace = Math.max(0, Math.min(1, (19500 - now + touched) / 1500));
    uT.value = still ? 0 : uT.value + dt * pace; var s = uT.value, i;
    if (!still) aim(Math.sin(s * .21) * .014, Math.sin(s * .17 + 1) * .008);   // the slow lift of the water; the slab is the middle, so the cards keep their place on it
    // whose turn: the light lies on that place; a won trick: on the winner
    var act = UI.fz ? (UI.fz.win ? UI.fz.winner : -1) : G.phase === 'play' && G.trick && !UI.now ? G.trick.turn : -1, from = Math.max(0, viewSeat()), p = act >= 0 ? slotAt[(act - from + G.np) % G.np] : null, e = still ? 1 : 1 - Math.exp(-dt * 6), was = turn.intensity;
    if (p) { turn.position.x += (p.x - turn.position.x) * e; turn.position.z += (p.z + .1 - turn.position.z) * e; } turn.intensity += ((p ? 2.5 : 0) - turn.intensity) * e; tHalo.position.set(turn.position.x, .05, turn.position.z); tHalo.material.opacity = turn.intensity / 2.5 * .34; if (Math.abs(was - turn.intensity) > .01 || p && Math.abs(p.x - turn.position.x) + Math.abs(p.z + .1 - turn.position.z) > .02) dirty = true; var ts = act + ':' + (UI.fz ? 1 : 0); if (ts !== K.act) { K.act = ts; dirty = true; }
    if (still) return finds.some(function (f) { return f.t < 1.2; }); near.intensity = 5 * posL.k * (1 + .05 * Math.sin(s * 5.1) + .04 * Math.sin(s * 7.7)); halo.material.opacity = .4 + .03 * Math.sin(s * 5.1);
    if (p && pace && now - lastBub > 1500) { lastBub = now; var q = seatSpot(act); if (q && !UI.fz) blow(q, 3, .5); }
    swim.forEach(function (a) { var o = a.o; if (a.k === 'shaft') o.material.opacity = o.userData.o * (.72 + .28 * Math.sin(s * .5 + o.userData.p)); else if (a.k === 'snow') { o.position.set(Math.sin(s * .13) * .4, Math.sin(s * .09) * .3, Math.cos(s * .11) * .3); } else if (a.k === 'fish') { var w = a.x * 2, u = (((a.p + s * a.v) % w) + w) % w - a.x; o.position.set(u, a.y + Math.sin(s * .8 + a.p) * .14, a.z); o.rotation.y = (a.v > 0 ? 0 : Math.PI) + Math.sin(s * 5 + a.p) * .16; } else if (a.k === 'jelly') { var b = Math.sin(s * 1.3 + a.p); o.position.set(a.x + Math.sin(s * .2 + a.p) * .3, a.y + Math.sin(s * .33 + a.p) * .35, a.z); o.scale.set(1 + b * .09, 1 - b * .08, 1 + b * .09); } });
    finds.forEach(function (f) { if (f.t >= 1.2) return; f.t += dt; var u; var bigS = f.job ? 1.7 : 2.1; if (!f.go) { u = Math.min(1, f.t / .55); f.o.scale.setScalar(bigS * (.4 + .6 * u)); f.o.position.set(f.a.x, f.a.y + Math.sin(u * Math.PI * .5) * .1 - (1 - u) * .4, f.a.z); f.o.rotation.y = u * 1.2; if (f.t > 1.1) f.t = 1.1; } else { u = Math.min(1, f.t / .7); var w = u * u * (3 - 2 * u); f.o.position.lerpVectors(f.a, f.h, w); f.o.scale.setScalar(bigS + (1 - bigS) * w); f.o.position.y += Math.sin(w * Math.PI) * .9; f.o.rotation.y = 1.2 * (1 - w); if (u >= 1) f.t = 9; } });
    var B = bub.geometry.attributes.position; for (i = 0; i < bub.b.length; i++) { var b = bub.b[i]; b.t += dt; if (b.t > 0 && b.t < 2.4) B.setXYZ(i, b.x + Math.sin(b.t * 4 + i) * .07, b.y + b.t * b.v * 1.3, b.z); else B.setY(i, -99); } B.needsUpdate = true;
    rings = rings.filter(function (g) { g.t += dt; var u = g.t / 1.1; if (u >= 1) { scene.remove(g.o); g.o.geometry.dispose(); g.o.material.dispose(); return false; } g.o.scale.setScalar(.4 + u * 3); g.o.material.opacity = .8 * (1 - u); return true; });
    return pace > 0 || rings.length > 0 || bub.b.some(function (b) { return b.t < 2.4; }) || finds.some(function (f) { return f.go ? f.t < 1.2 : f.t < 1.1; });
  }
  /* the table is left (or the picture is lost): everything goes back, today's table is there */
  function close(lost) { document.documentElement.classList.remove('sea3'); flat(true); wipe(); Object.keys(tex).forEach(function (k) { tex[k].dispose(); }); tex = {}; if (R) { R.dispose(); if (!lost) R.forceContextLoss(); } if (cv) cv.remove(); R = cv = null; on = false; geoKey = ''; drawn = 0; dirty = true; gone = 0; }
  requestAnimationFrame(tick);
  if (window.GXL3) GXL3.run(function () { dead = true; close(); }, function () { return !!(UI.busy || UI.fz || rings.length); });
  return { finds: function () { return finds.map(function (f) { return [f.job, f.i, f.go, +f.t.toFixed(2)].concat(f.o.position.toArray().map(function (v) { return +v.toFixed(2); })); }); }, info: function () { return Object.assign({ on: on, finds: finds.length, gold: finds.filter(function (f) { return f.job; }).length, ratio: R && R.getPixelRatio(), mem: R && R.info.memory }, K); }, lose: function () { R && R.forceContextLoss(); } };
})();
