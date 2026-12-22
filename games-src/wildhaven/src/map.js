// Wildhaven zoo-map geometry: flat-top hex grid, 9 columns (odd columns sit half a space higher: 7 spaces, the others 6), neighbours, borders, building placements with rotation.
// Pure and DOM-free. Cell key = "row,col", row counted inside its column.
var WH_MAP = (function () {
  var D = (typeof module !== 'undefined' && typeof require === 'function') ? require('./data.js') : WH_DATA;
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  function toAx(r, c) { return [c, r - ((c + (c & 1)) >> 1)]; }
  function toOff(q, r) { return [r + ((q + (q & 1)) >> 1), q]; }
  var cache = {};
  function info(mapId) {
    if (cache[mapId]) return cache[mapId];
    var m = D.maps.concat(D.newMaps || []).filter(function (x) { return x.id === mapId; })[0];
    var cells = {}, keys = [];
    m.rows.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) { var ch = row[c]; if (ch === '-') continue; var k = r + ',' + c; cells[k] = { k: k, r: r, c: c, t: ch, bonus: m.bonus[k] || null }; keys.push(k); }
    });
    Object.keys(m.extra || {}).forEach(function (k) { var a = k.split(',').map(Number); cells[k] = { k: k, r: a[0], c: a[1], t: m.extra[k], bonus: null }; keys.push(k); });   // a place printed beside the grid (dock, study house)
    var nb = {};
    keys.forEach(function (k) {
      var a = toAx(cells[k].r, cells[k].c), l = [];
      DIRS.forEach(function (d) { var o = toOff(a[0] + d[0], a[1] + d[1]), kk = o[0] + ',' + o[1]; if (cells[kk]) l.push(kk); });
      nb[k] = l;
    });
    var buildable = function (k) { var t = cells[k].t; return t === '.' || t === '2'; };   // map features (T O K H I) are never building spaces
    var border = {};
    keys.forEach(function (k) { if (buildable(k) && nb[k].filter(function (n) { return !(m.extra || {})[n]; }).length < 6) border[k] = true; });
    var I = { id: mapId, m: m, cells: cells, keys: keys, nb: nb, border: border, buildable: buildable, place: {} };
    cache[mapId] = I; return I;
  }
  function rot(q, r, k) { for (var i = 0; i < k; i++) { var t = q; q = -r; r = t + r; } return [q, r]; }
  // every placement (sorted key list) of a shape on the map, ignoring occupancy; allowFeature lets it cover rock/water
  function placements(mapId, shapeId, allowFeature) {
    var I = info(mapId), ck = shapeId + (allowFeature ? '+f' : '');
    if (I.place[ck]) return I.place[ck];
    var shape = D.shapes[shapeId], seen = {}, out = [];
    I.keys.forEach(function (k) {
      var a = toAx(I.cells[k].r, I.cells[k].c);
      for (var ro = 0; ro < 6; ro++) {
        var cs = [], ok = true;
        for (var j = 0; j < shape.length && ok; j++) {
          var p = rot(shape[j][0], shape[j][1], ro), o = toOff(a[0] + p[0], a[1] + p[1]), kk = o[0] + ',' + o[1];
          var cell = I.cells[kk];
          if (!cell) ok = false; else if (!I.buildable(kk) && !(allowFeature && /[RWTOK]/.test(cell.t))) ok = false; else cs.push(kk);
        }
        if (!ok) continue;
        cs.sort(); var id = cs.join('|'); if (seen[id]) continue; seen[id] = 1; out.push({ cells: cs, rot: ro, at: k });
      }
    });
    I.place[ck] = out; return out;
  }
  function dist(a, b) {
    var A = a.split(',').map(Number), B = b.split(',').map(Number), p = toAx(A[0], A[1]), q = toAx(B[0], B[1]);
    var dq = p[0] - q[0], dr = p[1] - q[1]; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
  }
  function isT(ct, t) { return ct === t || (t === 'R' && (ct === 'T' || ct === 'K')) || (t === 'W' && ct === 'O'); }   // tower and kitchen are rock spaces, open areas are water
  // feature cells of type t (R/W/T/O/K/H/I) adjacent to a set of cells (distinct cells counted once)
  function adjOf(mapId, cells, t) {
    var I = info(mapId), s = {}, inSet = {};
    cells.forEach(function (k) { inSet[k] = 1; });
    cells.forEach(function (k) { I.nb[k].forEach(function (n) { if (!inSet[n] && isT(I.cells[n].t, t)) s[n] = 1; }); });
    return Object.keys(s);
  }
  // groups of connected cells of type t
  function groups(mapId, t) {
    var I = info(mapId), seen = {}, out = [];
    I.keys.forEach(function (k) {
      if (seen[k] || !isT(I.cells[k].t, t)) return;
      var g = [], st = [k]; seen[k] = 1;
      while (st.length) { var x = st.pop(); g.push(x); I.nb[x].forEach(function (n) { if (!seen[n] && isT(I.cells[n].t, t)) { seen[n] = 1; st.push(n); } }); }
      out.push(g);
    });
    return out;
  }
  return { info: info, placements: placements, dist: dist, isT: isT, adjOf: adjOf, groups: groups, toAx: toAx };
})();
if (typeof module !== 'undefined') module.exports = WH_MAP;
