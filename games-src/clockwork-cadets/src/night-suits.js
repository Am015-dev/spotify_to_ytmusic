/* Clockwork Cadets by night: the four suits. Their pieces are modelled in Blender by tools/suits-blender.py (src/suits/); here they are put on the bones of N.PIV: one thigh, shin, boot, shoulder and forearm serve all, stretched and mirrored; trunk and head are each suit's own. */
(function (N) { 'use strict';
  var T3 = THREE, SECOND = { okko: '#2c1d66', dorrit: '#7d6c44', fenja: '#5d1533', wexley: '#2b2f35' }, FAT = { okko: .96, dorrit: 1.10, fenja: 1.0, wexley: 1.04 }, buf = null, done = {};
  Object.keys(N.PIV).forEach(function (k) { [4, 5, 7, 8, 9, 10].forEach(function (i) { N.PIV[k][i][0] *= 1.2; }); });   /* a wider stand */
  var KEY = { okko: [0, 1.055, .215], dorrit: [0, .90, .275], fenja: [-.02, .93, .245], wexley: [0, .915, .27] }; Object.keys(KEY).forEach(function (k) { N.PIV[k][6] = KEY[k]; }); N.STACK = { okko: [.062, 1.36, .262], dorrit: [-.19, 1.50, .28], fenja: [.185, 1.62, .20], wexley: [-.115, 1.70, .235] };
  /* the shapes come deflated (tools/suits_pack.py) */
  function inflate(a, size) {
    var o = new Uint8Array(size), n = 0, at = 0, bit = 0, have = 0, need = function (k) { while (have < k) { bit |= a[at++] << have; have += 8; } var v = bit & (1 << k) - 1; bit >>>= k; have -= k; return v; };
    var tree = function (L) { var c = new Uint16Array(16), f = new Uint16Array(16), s = new Uint16Array(L.length), i; for (i = 0; i < L.length; i++) if (L[i]) c[L[i]]++; for (i = 1; i < 16; i++) f[i] = f[i - 1] + c[i - 1]; for (i = 0; i < L.length; i++) if (L[i]) s[f[L[i]]++] = i; return [c, s]; };
    var read = function (t) { for (var code = 0, first = 0, at0 = 0, k = 1; k < 16; k++) { code |= need(1); var c = t[0][k]; if (code - c < first) return t[1][at0 + code - first]; at0 += c; first = first + c << 1; code <<= 1; } throw new Error('suits'); };
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    for (var last = 0; !last;) { last = need(1); var kind = need(2), i, L, T, U; if (!kind) { bit = have = 0; var m = a[at] | a[at + 1] << 8; at += 4; o.set(a.subarray(at, at + m), n); at += m; n += m; continue; }
      if (kind === 1) { L = new Uint8Array(318).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280, 288).fill(5, 288); T = tree(L.subarray(0, 288)); U = tree(L.subarray(288)); }
      else { var nl = need(5) + 257, nd = need(5) + 1, nc = need(4) + 4, C = new Uint8Array(19); for (i = 0; i < nc; i++) C[O[i]] = need(3); C = tree(C); L = new Uint8Array(nl + nd); for (i = 0; i < nl + nd;) { var s = read(C); if (s < 16) L[i++] = s; else { var v = s === 16 ? L[i - 1] : 0, r = s === 16 ? 3 + need(2) : s === 17 ? 3 + need(3) : 11 + need(7); while (r--) L[i++] = v; } } T = tree(L.subarray(0, nl)); U = tree(L.subarray(nl)); }
      for (var y; (y = read(T)) !== 256;) { if (y < 256) { o[n++] = y; continue; } y -= 257; var len = LB[y] + (y > 7 && y < 28 ? need((y >> 2) - 1) : 0), d = read(U); d = DB[d] + (d > 3 ? need((d >> 1) - 1) : 0); for (; len--; n++) o[n] = o[n - d]; } }
    return o;
  }
  N.unpack = function () {
    var s = atob(N.kitB), z = new Uint8Array(s.length), P = N.kit.pieces, all = 0, at = 0, out = new ArrayBuffer(N.kitN), k; N.kitB = null; for (k = 0; k < z.length; k++) z[k] = s.charCodeAt(k); for (k in P) all += P[k][1] * 20 + P[k][2] * 2; z = inflate(z, all);
    for (k in P) { var o = P[k][0], m = P[k][1]; [[Int16Array, 3, 0, 4], [Int8Array, 4, 6, 2], [Uint16Array, 1, 10, 1], [Uint16Array, 2, 12, 16]].forEach(function (q) { var A = new q[0](out, o + m * q[2], m * q[1]), w = q[1], n = m * w, top = q[0] === Uint16Array ? 65535 : q[0] === Int8Array ? 127 : 32767; for (var j = 0; j < w; j++) for (var i = 0, v = 0; i < m; i++, at++) { v = v + (z[at] | z[at + n] << 8) << 16 >> 16; A[i * w + j] = Math.min(top, (q[0] === Uint16Array ? v & 65535 : v) * q[3]); } at += n; });
      var I = new Uint16Array(out, o + m * 16, P[k][2]); for (var i = 0, up = 0; i < I.length; i++, at++) { var v = up - (z[at] | z[at + I.length] << 8); I[i] = v; if (v === up) up++; } at += I.length; }
    return out;
  };
  function piece(n) { if (!buf) buf = N.unpack(); var k = N.kit.pieces[n], m = k[1], t = k[0] + m * 16; return { m: m, p: new Int16Array(buf, k[0], m * 3), n: new Int8Array(buf, k[0] + m * 6, m * 4), c: new Uint16Array(buf, k[0] + m * 10, m), s: new Uint16Array(buf, k[0] + m * 12, m * 2), i: new Uint16Array(buf, t, k[2]), pal: k[3] }; }
  N.WING = [[-.10, 1.345, .235], [.10, 1.345, .235]];
  N.PIV.okko.push(N.WING[0], N.WING[1]);   /* 11, 12: Okko's wings */
  N.suit = function (id) {
    if (done[id]) return done[id]; var P = N.PIV[id], W = FAT[id], L = [[id + '0', 0], [id + '1', 1], ['key', 6, 1, P[6]]]; [-1, 1].forEach(function (s, j) { var hip = P[4 + j], kn = P[7 + j], an = P[9 + j]; L.push(['thigh', 4 + j, s, [hip[0], kn[1], 0], W, (hip[1] - kn[1]) / .30], ['shin', 7 + j, s, [kn[0], an[1], 0], W, (kn[1] - an[1]) / .30], ['boot', 9 + j, s, [an[0], 0, 0], W, 1], ['shoulder', 2 + j, s, P[2 + j], W, 1], [id === 'fenja' && s > 0 ? 'gun' : 'forearm', 2 + j, s, P[2 + j], W, 1]); });
    if (id === 'okko') L.push(['wing', 11, -1, P[11]], ['wing', 12, 1, P[12]]); return done[id] = join(L, N.PAINT[id], SECOND[id]); };
  ['cart', 'cage', 'core'].forEach(function (k) { N[k] = function () { return join([[k, 0]], '#fff', '#fff'); }; });
  function join(L, first, second) {
    var thing = 0, c = new T3.Color(), n = 0, t = 0; L.forEach(function (l) { l.q = piece(l[0]); n += l.q.m; t += l.q.i.length; }); var A = function (k) { return new Float32Array(n * k); }, pos = A(3), nor = A(3), col = A(3), mat = A(4), uv = A(2), sk = A(2), bone = A(1), ix = new (n > 65535 ? Uint32Array : Uint16Array)(t), v = 0, w = 0;
    L.forEach(function (l) { var q = l.q, s = l[2] || 1, o = l[3] || [0, 0, 0], wx = l[4] || 1, wy = l[5] || 1, C = q.pal.map(function (e) { c.set(e[0] === 'c' ? first : e[0] === 'd' ? second : e[0]).multiplyScalar(e[1]); return [c.r, c.g, c.b]; }), a = v;
      for (var i = 0; i < q.m; i++, v++) { var e = q.pal[q.c[i]], k = C[q.c[i]], nx = q.n[i * 4]; pos[v * 3] = q.p[i * 3] / 16000 * wx * s + o[0]; pos[v * 3 + 1] = q.p[i * 3 + 1] / 16000 * wy + o[1]; pos[v * 3 + 2] = q.p[i * 3 + 2] / 16000 * wx + o[2]; nor[v * 3] = nx / 127 * s; nor[v * 3 + 1] = q.n[i * 4 + 1] / 127; nor[v * 3 + 2] = q.n[i * 4 + 2] / 127; col.set(k, v * 3); mat[v * 4] = e[2]; mat[v * 4 + 1] = e[3]; mat[v * 4 + 2] = e[4]; mat[v * 4 + 3] = e[5]; uv[v * 2] = q.n[i * 4 + 3] / 127; uv[v * 2 + 1] = thing + q.c[i]; sk[v * 2] = q.s[i * 2] / 65535; sk[v * 2 + 1] = q.s[i * 2 + 1] / 65535; bone[v] = l[1]; }
      for (i = 0; i < q.i.length; i += 3, w += 3) { ix[w] = a + q.i[i]; ix[w + 1] = a + q.i[i + (s < 0 ? 2 : 1)]; ix[w + 2] = a + q.i[i + (s < 0 ? 1 : 2)]; } thing += q.pal.length; });
    var g = new T3.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['mat', mat, 4], ['uv', uv, 2], ['sk', sk, 2], ['bone', bone, 1]].forEach(function (a) { g.setAttribute(a[0], new T3.BufferAttribute(a[1], a[2])); }); g.setIndex(new T3.BufferAttribute(ix, 1)); g.computeBoundingSphere(); return N.corners(g); };
})(window.CCN);
