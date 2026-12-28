/* Dome Sweet Dome look, part 1: printed tin (global DS). One printed sheet (atlas), one material, one builder that bends sheet into things.
   Every vertex carries mr = metal, roughness, tint (tint: this part takes the colour of the single colonist). */
var DS = (function (T) { 'use strict';
  var N = 8, C = 256, cells = {}, count = 0, cv = document.createElement('canvas'), g, seed = 7;
  var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, INK = '#2a2433', CREAM = '#f7e9c8', RED = '#d8382c', TEAL = '#2a9d98', SUN = '#f3b32f', SKIN = '#f8c79b';
  function rect(c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function disc(c, x, y, r, ry) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry || r, 0, 0, 7); g.fill(); }
  function line(c, w, p) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke(); }
  function rivets(y, n, c) { for (var i = 0; i < n; i++) { var x = (i + .5) * C / n; disc('#0004', x + 2, y + 2, 6); disc(c || '#e9dfc6', x, y, 5.5); disc('#fff', x - 2, y - 2, 1.8); } }
  function smile(x, y, k, skin) {   // the one face everybody has, whatever happens
    disc(skin || SKIN, x, y, 46 * k); disc('#ee8d72', x - 29 * k, y + 9 * k, 9 * k); disc('#ee8d72', x + 29 * k, y + 9 * k, 9 * k);
    disc(INK, x - 15 * k, y - 9 * k, 6.5 * k, 9 * k); disc(INK, x + 15 * k, y - 9 * k, 6.5 * k, 9 * k); disc('#fff', x - 13 * k, y - 13 * k, 2.4 * k); disc('#fff', x + 17 * k, y - 13 * k, 2.4 * k);
    g.fillStyle = INK; g.beginPath(); g.arc(x, y + 8 * k, 23 * k, .08, Math.PI - .08); g.closePath(); g.fill(); rect('#fff', x - 17 * k, y + 10 * k, 34 * k, 6 * k);
  }
  function wear(n, metal) { for (var i = 0; i < n; i++) { var x = rnd() * C, y = rnd() * C, a = rnd() * 6.3, l = 6 + rnd() * 26; line(metal || '#6a615c55', 1 + rnd() * 1.4, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]]); } }
  function chips(n, edge) { for (var i = 0; i < n; i++) { var x = rnd() * C, y = edge ? (rnd() < .5 ? rnd() * 12 : C - rnd() * 12) : rnd() * C, r = 2 + rnd() * 5; disc('#8d8078', x, y, r, r * (.5 + rnd() * .6)); disc('#c9c2b8', x - 1, y - 1, r * .6, r * .4); } }
  function window_(x, y, r, face) { disc('#0005', x + 3, y + 5, r + 9); disc(CREAM, x, y, r + 9); disc(INK, x, y, r + 2); disc(face ? '#ffdf7e' : '#23305c', x, y, r); if (face) smile(x, y + r * .22, r / 56); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); line('#ffffff66', 9, [[x - r, y - 2], [x - 4, y - r]]); g.restore(); }
  function cell(name, bg, draw) {
    var i = count++, x = i % N, y = Math.floor(i / N); cells[name] = [x, y]; g.save(); g.beginPath(); g.rect(x * C, y * C, C, C); g.clip(); g.translate(x * C, y * C); rect(bg, 0, 0, C, C); draw(); g.restore();
  }
  function print() {
    cv.width = cv.height = N * C; g = cv.getContext('2d');
    cell('plain', '#fff', function () { wear(16, '#00000014'); chips(3, 1); });
    cell('clean', '#fff', function () {});
    cell('grain', '#f2f0ee', function () { for (var i = 0; i < 1500; i++) disc(rnd() < .5 ? '#0000000f' : '#ffffff66', rnd() * C, rnd() * C, 1 + rnd() * 2.6); });
    cell('dome', TEAL, function () { rect('#23847f', 0, 0, C, 26); line('#7fd0c4', 5, [[10, 0], [10, C]]); line('#176662', 5, [[3, 0], [3, C]]); line('#176662', 5, [[253, 0], [253, C]]); window_(128, 150, 54, 1); rect(CREAM, 0, 226, C, 30); rect(RED, 0, 234, C, 14); for (var i = 0; i < 5; i++) { disc('#176662', 24, 30 + i * 46, 6); disc('#d9f2e6', 23, 29 + i * 46, 4.4); } wear(10); chips(3); });
    cell('domeB', CREAM, function () { rect('#e3d1a4', 0, 0, C, 26); line('#fff8e0', 5, [[10, 0], [10, C]]); line('#bfa875', 5, [[3, 0], [3, C]]); window_(128, 150, 54, 0); rect(TEAL, 0, 226, C, 30); rect(RED, 0, 234, C, 14); for (var i = 0; i < 5; i++) { disc('#bfa875', 24, 30 + i * 46, 6); disc('#fff', 23, 29 + i * 46, 4.4); } wear(10); chips(4); });
    cell('band', RED, function () { rect('#a9231c', 0, 0, C, 40); rect('#a9231c', 0, 216, C, 40); rivets(128, 5); chips(6, 1); });
    cell('rocket', CREAM, function () {
      for (var j = 0; j < 3; j++) for (var i = 0; i < 6; i++) rect((i + j) % 2 ? '#2d63b5' : '#fff6df', i * C / 6, 196 + j * 20, 43, 20);
      rect('#2d63b5', 0, 60, C, 12); rect('#2d63b5', 0, 42, C, 6); line('#cbb78a', 4, [[3, 0], [3, C]]); wear(12); chips(4); });
    cell('rocketW', CREAM, function () {
      for (var j = 0; j < 3; j++) for (var i = 0; i < 6; i++) rect((i + j) % 2 ? '#2d63b5' : '#fff6df', i * C / 6, 196 + j * 20, 43, 20);
      rect('#2d63b5', 0, 60, C, 12); rect('#2d63b5', 0, 42, C, 6); g.save(); g.scale(1.5, 1); window_(85, 122, 36, 1); g.restore(); wear(8); });
    cell('soup', CREAM, function () {   // the canteen's front
      rect(SUN, 0, 180, C, 76); rect('#c98713', 0, 178, C, 7); for (var i = 0; i < 3; i++) { rect(INK, 14 + i * 80, 66, 68, 102); rect('#ffdf7e', 19 + i * 80, 71, 58, 92); smile(48 + i * 80, 126, .6, ['#f8c79b', '#a5683f', '#e7a676'][i]); } rect('#fff', 10, 166, 236, 12);
      g.fillStyle = INK; g.font = '900 66px litho'; g.textAlign = 'center'; g.fillText('SOUP', 128, 243); chips(3, 1); });
    cell('soupS', CREAM, function () { rect(SUN, 0, 180, C, 76); rect('#c98713', 0, 178, C, 7); rect(INK, 62, 74, 132, 84); rect('#ffdf7e', 68, 80, 120, 72); line(INK, 6, [[128, 80], [128, 152]]); rivets(214, 5); wear(8); chips(4, 1); });
    cell('stripe', CREAM, function () { for (var i = 0; i < 4; i++) rect(RED, i * 64, 0, 32, C); rect('#0002', 0, 232, C, 24); chips(3, 1); });
    cell('soupTop', '#e8862a', function () { for (var i = 0; i < 26; i++) disc(['#f7b558', '#4c9a4a', '#d8492c'][i % 3], rnd() * C, rnd() * C, 8 + rnd() * 9); });
    cell('panes', '#9ed8a0', function () {   // greenhouse: panes with cabbages behind them
      for (var i = 0; i < 2; i++) { var x = 64 + i * 128; disc('#3f8f49', x, 206, 50, 42); disc('#62b85c', x - 12, 196, 30, 28); disc('#8fd47e', x + 12, 192, 18, 17); line('#2f7239', 3, [[x, 240], [x + 4, 178]]); disc('#d6f2cf', x - 22, 60, 26, 9); }
      line('#ffffff88', 16, [[20, 90], [84, 18]]); line('#ffffff88', 16, [[150, 90], [214, 18]]); [0, 128, 256].forEach(function (x) { line(CREAM, 18, [[x, 0], [x, C]]); }); line(CREAM, 12, [[0, 110], [C, 110]]); rect('#4a8b4c', 0, 240, C, 16); });
    cell('chest', '#ef7f28', function () {   // the robot's front
      rect('#c95d12', 0, 0, C, 10); rect('#c95d12', 0, 246, C, 10); rect(CREAM, 26, 30, 204, 112); rect(INK, 33, 37, 190, 98); disc(CREAM, 84, 88, 40); disc(RED, 84, 88, 40); g.fillStyle = CREAM; g.beginPath(); g.arc(84, 88, 40, 2.4, 6.0); g.lineTo(84, 88); g.fill(); line(INK, 7, [[84, 88], [106, 60]]); disc(INK, 84, 88, 8);
      for (var i = 0; i < 4; i++) rect(['#5fc86b', '#5fc86b', SUN, RED][i], 142 + i * 19, 60 + (3 - i) * 12, 14, 60 - (3 - i) * 12); [58, 104, 150, 196].forEach(function (x, i) { disc('#8c3d0a', x + 3, 186, 17); disc([RED, SUN, TEAL, CREAM][i], x, 182, 16); disc('#fff9', x - 5, 176, 5); }); rivets(230, 7); wear(6); });
    cell('louvre', '#ef7f28', function () { rect('#c95d12', 0, 0, C, 10); rect('#c95d12', 0, 246, C, 10); for (var i = 0; i < 5; i++) { rect('#8c3d0a', 40, 60 + i * 28, 176, 14); rect('#ffb06a', 40, 74 + i * 28, 176, 4); } rivets(28, 6); wear(12); chips(5, 1); });
    cell('grin', '#aebfca', function () {   // the robot's face; the eyes are lamps of their own
      rect('#8197a5', 0, 0, C, 12); disc(INK, 72, 92, 46); disc(INK, 184, 92, 46); g.fillStyle = INK; g.beginPath(); g.moveTo(30, 158); g.quadraticCurveTo(128, 190, 226, 158); g.quadraticCurveTo(206, 246, 128, 246); g.quadraticCurveTo(50, 246, 30, 158); g.fill(); g.save(); g.clip(); for (var i = 0; i < 9; i++) rect(CREAM, 24 + i * 24, 150, 18, 44 + 12 * Math.sin(i / 8 * 3.14)); g.restore(); line(INK, 7, [[30, 158], [128, 175], [226, 158]]); });
    cell('steel', '#aebfca', function () { rect('#8197a5', 0, 0, C, 12); rivets(36, 6, '#dbe6ec'); rivets(222, 6, '#dbe6ec'); wear(18); chips(4, 1); });
    cell('face', CREAM, function () { rect('#dcc695', 0, 0, C, 20); g.save(); g.translate(128, 132); g.scale(.62, 1); disc(INK, 0, 6, 106); disc('#fff', 0, 6, 98); disc(SKIN, 0, 6, 86); g.restore();
      g.save(); g.translate(128, 0); g.scale(.62, 1); g.translate(-128, 0); disc('#ee8d72', 62, 152, 17); disc('#ee8d72', 194, 152, 17); disc(INK, 94, 110, 14, 21); disc(INK, 162, 110, 14, 21); disc('#fff', 99, 101, 5); disc('#fff', 167, 101, 5); g.fillStyle = INK; g.beginPath(); g.arc(128, 146, 54, .06, Math.PI - .06); g.closePath(); g.fill(); rect('#fff', 86, 149, 84, 15); disc('#d8483a', 128, 188, 24, 9); g.restore(); });
    cell('suit', '#fff', function () { rect('#0002', 0, 196, C, 60); rect('#fff', 0, 196, C, 0); rect(INK, 0, 150, C, 20); rect(SUN, 114, 144, 30, 32); disc(INK, 128, 60, 9); disc(INK, 128, 106, 9); disc('#fff', 128, 60, 6); disc('#fff', 128, 106, 6); });
    cell('brass', '#e3b04b', function () { wear(40, '#8a5d1430'); wear(24, '#fff0b455'); for (var i = 0; i < 5; i++) disc('#7d551c22', rnd() * C, rnd() * C, 12 + rnd() * 20); });
    cell('paper', '#f7f0df', function () { for (var i = 0; i < 9; i++) line('#5b78a455', 3, [[20, 50 + i * 22], [236 - (i % 3 === 2 ? 90 : rnd() * 20), 50 + i * 22]]); rect('#c9402f', 20, 16, 90, 14); });
    cell('card', '#c99a5f', function () { for (var i = 0; i < 16; i++) rect('#00000009', 0, i * 16, C, 7); line('#e8d5a0', 34, [[128, 0], [128, C]]); });
    cell('spare', '#c99a5f', function () { g.save(); g.translate(128, 128); g.rotate(-.05); rect(CREAM, -112, -58, 224, 116); rect(RED, -112, -58, 224, 12); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 52px litho'; g.fillText('SPARE', 0, 2); g.fillText('PEOPLE', 0, 46); g.restore(); });
    cell('post', '#8fc3dc', function () { rect('#fff', 0, 0, C, 12); rect('#fff', 0, 244, C, 12); rect('#fff', 0, 0, 12, C); rect('#fff', 244, 0, 12, C); disc(SUN, 196, 60, 26); g.fillStyle = '#4c9a5a'; g.beginPath(); g.moveTo(12, 200); g.lineTo(90, 96); g.lineTo(150, 170); g.lineTo(190, 130); g.lineTo(244, 200); g.fill(); rect('#e9d08a', 12, 196, 232, 48); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 9; g.textAlign = 'center'; g.font = '900 52px litho'; ['WISH YOU', 'WERE AIR'].forEach(function (w, i) { g.strokeText(w, 128, 148 + i * 54, 212); g.fillText(w, 128, 148 + i * 54, 212); }); });
    cell('flag', RED, function () { smile(128, 128, 1.8, CREAM); });
    cell('parasol', '#fbf4e2', function () { rect('#4f8fd0', 0, 0, 64, C); rect('#4f8fd0', 128, 0, 64, C); for (var i = 0; i < 9; i++) line('#0000000c', 2, [[rnd() * C, 0], [rnd() * C, C]]); });
    var t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  var mat;
  function material(env) {
    mat = new T.MeshStandardMaterial({ map: print(), vertexColors: true, envMap: env, envMapIntensity: .85, metalness: 1, roughness: 1 });
    mat.onBeforeCompile = function (s) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mr; varying vec2 vMR;').replace('#include <color_vertex>', 'vMR = mr.xy; vColor = color;\n#ifdef USE_INSTANCING_COLOR\n vColor *= mix(vec3(1.), instanceColor, mr.z);\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMR;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMR.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMR.x;');
    }; return mat;
  }

  /* the builder. Finishes: tin (printed, shiny), brass, matt (paper, dust, wood) */
  var FIN = { tin: [.28, .3], brass: [.95, .27], steel: [.8, .3], matt: [0, .92], satin: [.05, .5] }, COL = new T.Color(), V = new T.Vector3(), NM = new T.Matrix3();
  function Sheet() { this.p = []; this.n = []; this.t = []; this.c = []; this.m = []; this.i = []; this.M = new T.Matrix4(); this.fin = 'tin'; this.tint = 0; }
  Sheet.prototype = {
    at: function (x, y, z, rx, ry, rz, k) { this.M.compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), Array.isArray(k) ? new T.Vector3().fromArray(k) : new T.Vector3().setScalar(k || 1)); return this; },
    as: function (fin, tint) { this.fin = fin; this.tint = tint || 0; return this; },
    v: function (x, y, z, nx, ny, nz, u, v, cell, col) {
      V.set(x, y, z).applyMatrix4(this.M); this.p.push(V.x, V.y, V.z); V.set(nx, ny, nz).applyMatrix3(NM.getNormalMatrix(this.M)).normalize(); this.n.push(V.x, V.y, V.z);
      var c = cells[cell || 'plain'], e = 5 / C; u = e + u * (1 - 2 * e); v = e + v * (1 - 2 * e); this.t.push((c[0] + u) / N, 1 - (c[1] + 1 - v) / N); COL.set(col || '#fff'); this.c.push(COL.r, COL.g, COL.b); this.m.push(FIN[this.fin][0], FIN[this.fin][1], this.tint); return this.p.length / 3 - 1;
    },
    /* a turned shape: prof [[r, y], ...] from the bottom up; a doubled point makes a sharp fold. o: segs, rep, cell or [cells], col, wob */
    turn: function (prof, o) {
      o = o || {}; var S = o.segs || 16, rep = o.rep || 1, per = S / rep, len = [0], s = this, i, j, a; for (j = 1; j < prof.length; j++) len.push(len[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
      function nor(j) { var A = prof[j - 1], B = prof[j], D = prof[j + 1], x = 0, y = 0, q; [[A, B], [B, D]].forEach(function (e) { if (!e[0] || !e[1]) return; q = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]); if (q < 1e-5) return; x += (e[1][1] - e[0][1]) / q; y -= (e[1][0] - e[0][0]) / q; }); return [x, y]; }
      var ns = prof.map(function (p, j) { return nor(j); });
      for (i = 0; i < S; i++) { var cell = Array.isArray(o.cell) ? o.cell[Math.floor(i / per) % o.cell.length] : o.cell, row = [];
        for (j = 0; j < prof.length; j++) for (var k = 0; k < 2; k++) { a = ((i + k) / S - .5) * 6.28319; var x = Math.sin(a), z = Math.cos(a); row.push(s.v(x * prof[j][0], prof[j][1], z * prof[j][0], x * ns[j][0], ns[j][1], z * ns[j][0], (i % per + k) / per, len[j] / len[len.length - 1], cell, o.cols ? o.cols[j] : o.col)); }
        for (j = 0; j < prof.length - 1; j++) { if (len[j + 1] - len[j] < 1e-5) continue; a = row[j * 2]; var b = row[j * 2 + 1], c = row[j * 2 + 3], d = row[j * 2 + 2]; if (prof[j][0] > 1e-4) s.i.push(a, b, c); if (prof[j + 1][0] > 1e-4) s.i.push(a, c, d); } } return s;
    },
    ball: function (r, o) { o = o || {}; var p = [], n = o.rows || 6, a0 = o.from === undefined ? -1.5708 : o.from, a1 = o.to === undefined ? 1.5708 : o.to; for (var j = 0; j <= n; j++) { var a = a0 + (a1 - a0) * j / n; p.push([Math.max(0, r * Math.cos(a)), r * Math.sin(a)]); } if (a0 < -1.57) p[0][0] = 0; if (a1 > 1.57) p[n][0] = 0; return this.turn(p, o); },
    /* a folded box, standing on y = 0, bevel e: the light catches every fold */
    box: function (w, h, d, o) {
      o = o || {}; var e = o.e === undefined ? .03 : o.e, s = this, X = w / 2, Z = d / 2, f = [[0, 0, 1, o.front], [0, 0, -1, o.back], [1, 0, 0, o.side], [-1, 0, 0, o.side], [0, 1, 0, o.top], [0, -1, 0, o.under]];
      f.forEach(function (q) { if (q[1] < 0 && !o.under) return; var n = q, u = n[0] ? [0, 0, -n[0]] : [n[2] || 1, 0, 0], v = n[1] ? [0, 0, -n[1]] : [0, 1, 0], su = n[0] ? Z : X, sv = n[1] ? Z : h / 2, sn = n[0] ? X : n[1] ? h / 2 : Z, id = [];
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { var a = c[0] * (su - e), b = c[1] * (sv - e); id.push(s.v(u[0] * a + v[0] * b + n[0] * sn, u[1] * a + v[1] * b + n[1] * sn + h / 2, u[2] * a + v[2] * b + n[2] * sn, n[0], n[1], n[2], (c[0] + 1) / 2, (c[1] + 1) / 2, n[3] || o.cell, n[1] ? o.topCol || o.col : o.col)); }); s.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); });
      if (e) [[1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1]].forEach(function (n) {   // the folds
        var L = [], ax = n[0] ? 0 : 1, H = [X, h / 2, Z], free = n[0] === 0 ? 0 : n[1] === 0 ? 1 : 2, b = n[0] === 0 ? 1 : 0, c = free === 2 ? 1 : 2; [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(function (q) { var p = [0, 0, 0], m = [n[0], n[1], n[2]]; p[free] = q[0] * (H[free] - e); p[b] = n[b] * (H[b] - (q[1] ? e : 0)); p[c] = n[c] * (H[c] - (q[1] ? 0 : e)); L.push(s.v(p[0], p[1] + h / 2, p[2], m[0], m[1], m[2], .5, .5, 'clean', o.edge || o.col)); });
        var P = L.map(function (k) { return new T.Vector3(s.p[k * 3], s.p[k * 3 + 1], s.p[k * 3 + 2]); }), nn = P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])), want = new T.Vector3(s.n[L[0] * 3], s.n[L[0] * 3 + 1], s.n[L[0] * 3 + 2]); if (nn.dot(want) > 0) s.i.push(L[0], L[1], L[2], L[0], L[2], L[3]); else s.i.push(L[0], L[2], L[1], L[0], L[3], L[2]); });
      if (e) for (var k = 0; k < 8; k++) { var g3 = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], HH = [X, h / 2, Z], id3 = [0, 1, 2].map(function (ax) { var p = g3.map(function (q, i) { return q * (HH[i] - (i === ax ? 0 : e)); }); return s.v(p[0], p[1] + h / 2, p[2], g3[0], g3[1], g3[2], .5, .5, 'clean', o.edge || o.col); }); if (g3[0] * g3[1] * g3[2] > 0) s.i.push(id3[0], id3[1], id3[2]); else s.i.push(id3[0], id3[2], id3[1]); }
      return s;
    },
    /* a wire or pipe through points */
    pipe: function (pts, r, o) {
      o = o || {}; var S = o.segs || 6, s = this, P = pts.map(function (p) { return new T.Vector3().fromArray(p); }), up = new T.Vector3(.13, .31, .94).normalize(), rows = P.map(function (p, j) { var d = (P[Math.min(j + 1, P.length - 1)]).clone().sub(P[Math.max(0, j - 1)]).normalize(), a = up.clone().cross(d).normalize(), b = d.clone().cross(a), row = [], R = Array.isArray(r) ? r[j] : r; for (var i = 0; i <= S; i++) { var t = i / S * 6.28319, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); row.push(s.v(p.x + n.x * R, p.y + n.y * R, p.z + n.z * R, n.x, n.y, n.z, i / S, j / (P.length - 1), o.cell || 'clean', o.col)); } return row; });
      for (var j = 0; j < rows.length - 1; j++) for (var i = 0; i < S; i++) s.i.push(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j][i], rows[j + 1][i + 1], rows[j + 1][i]); return s;
    },
    quad: function (a, b, c, d, cell, col) { var A = new T.Vector3().fromArray(a), n = new T.Vector3().fromArray(b).sub(A).cross(new T.Vector3().fromArray(d).sub(A)).normalize(), s = this, q = [a, b, c, d].map(function (p, i) { return s.v(p[0], p[1], p[2], n.x, n.y, n.z, i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0, cell, col); }); s.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return s; },
    both: function (a, b, c, d, cell, col) { return this.quad(a, b, c, d, cell, col).quad(b, a, d, c, cell, col); },
    geo: function () { var G = new T.BufferGeometry(), s = this; [['position', s.p, 3], ['normal', s.n, 3], ['uv', s.t, 2], ['color', s.c, 3], ['mr', s.m, 3]].forEach(function (a) { G.setAttribute(a[0], new T.Float32BufferAttribute(a[1], a[2])); }); G.setIndex(s.i); return G; },
    mesh: function () { var m = new T.Mesh(this.geo(), mat); m.castShadow = m.receiveShadow = true; return m; }
  };
  return { T: T, Sheet: Sheet, sheet: function () { return new Sheet(); }, material: material, mat: function () { return mat; }, smile: smile, rnd: rnd, col: { INK: INK, CREAM: CREAM, RED: RED, TEAL: TEAL, SUN: SUN, SKIN: SKIN }, setG: function (x) { var o = g; g = x; return o; } };
})(THREE);
