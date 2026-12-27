// journey-looks.js: what was bought at the stall, seen on the real table, in the journey and in every other game. Uses the drawing hooks (FAB, CLOTH.patch, artUrl), never the rules.
// JYLOOK() reads the progress and changes the look at once; with nothing in use every wrapper hands straight on.
var JYLOOK = (function () {
  'use strict';
  var K = CLOTH, RT = document.documentElement, D = K.DPR, L = {}, on = {}, SETS = ['', 'sea', 'harvest', 'berry'], THREADS = ['', 'h-red', 'h-navy'], N = 33;
  var PAL = { sea: ['#4f739f', '#82b7ab', '#f1e3c4', '#2f7d86', '#e08d70', '#93b9d1', '#3a4f78', '#d6c19a', '#23706b', '#a9c6d6', '#c96f58'], harvest: ['#cf9a30', '#c9653f', '#7f9143', '#f3e6c4', '#8d6147', '#e5a83e', '#a5502f', '#b9c27e', '#d98a4a', '#5f7040', '#ead9a8'], berry: ['#7b4869', '#d6707f', '#a83a4a', '#efc0b2', '#3a4f78', '#b586a2', '#8e2f4a', '#f6e4e0', '#5a3a5e', '#c96a8a', '#e8a5a8'] };
  // every cloth again in each set and each thread colour: patch p of variant v is entry p + 33 * v
  function dye() { if (K.F.length > N) return;
    for (var t = 0; t < 3; t++) for (var s = 0; s < 4; s++) if (s || t) for (var p = 0; p < N; p++) {
      var f = K.F[p].slice(), th = t && item(THREADS[t]).c;
      if (s) { var c = PAL[SETS[s]][p % 11], dark = parseInt(c.substr(1, 2), 16) * .3 + parseInt(c.substr(3, 2), 16) * .59 + parseInt(c.substr(5, 2), 16) * .11 < 150; f[1] = c; if (f[2]) { f[3] = K.mix(c, dark ? '#fff6e4' : '#5a2a30', dark ? .62 : .5); f[4] = K.mix(c, dark ? '#fff6e4' : '#5a2a30', .3); } f[5] = dark ? '#fdf3de' : '#8a4a40'; }
      if (th) f[5] = th; K.F[p + N * (s + 4 * t)] = f;
    }
  }
  function item(id) { return JOURNEY.looks.filter(function (x) { return x.id === id; })[0] || {}; }
  function variant() { return Math.max(0, SETS.indexOf(L.cloth || '')) + 4 * Math.max(0, THREADS.indexOf(L.thread || '')); }
  var patch0 = K.patch;
  K.patch = function (cells, u, pid, turn, nob, own) {
    var v = variant(), bc = L.button && item(L.button).c; if (own || pid < 0 || pid >= N || !v && !bc) return patch0(cells, u, pid, turn, nob, own);
    var r = patch0(cells, u, pid + N * v, turn, true), inc = PATCHES[pid].inc; if (nob || !inc) return r;
    u = Math.max(4, Math.round(u)); var g = r.getContext('2d'); g.setTransform(u, 0, 0, u, K.PAD * u, K.PAD * u); K.patchBtns(cells, inc).forEach(function (k) { K.button(g, k[0] + .5, k[1] + .5, u < 30 ? .36 : .27, bc || '#e9b24a', 4, bc === '#f2ead8' ? '#8d6147' : '#fff6e0'); }); return r;
  };
  function slot(s) { if (s === 'icon-button' && L.button) return K.url('button:' + item(L.button).c.slice(1), 32); if (s === 'token-me' && L.token) return K.url(item(L.token).art, 48); return null; }
  var frames = {};
  function frame(cs) { // my binding in the colour that was bought: four mitred strips, as in the fabric look
    var b = UI.wide ? 15 : 9, W = 9 * cs + 2 * b, c = item(L.border).c, k = c + W; if (frames[k]) return frames[k]; var v = K.cv(W * D, W * D), g = v.getContext('2d'); g.scale(D, D);
    for (var i = 0; i < 4; i++) { g.save(); g.translate(W / 2, W / 2); g.rotate(i * Math.PI / 2); g.translate(-W / 2, -W / 2); K.piece(g, 'M0 3Q0 0 3 0H' + (W - 3) + 'Q' + W + ' 0 ' + W + ' 3L' + (W - b) + ' ' + b + 'H' + b + 'Z', { c: c, m: 'cotton', p: 'pin', c2: K.mix(c, '#ffffff', .3), pa: .5, h: 1, e: 1.6, u: b * 5 * D }); K.thread(g, 'M' + (b + 2) + ' ' + b * .72 + 'H' + (W - b - 2), '#fbeed2', 1.5, 6, 4.4); g.restore(); }
    return frames[k] = K.toUrl(v);
  }
  if (FAB) {
    var url0 = FAB.artUrl, bg0 = FAB.artBg; FAB.artUrl = function (s) { return slot(s) || url0(s); };
    FAB.artBg = function (el, s) { if (s === 'quilt-frame' && L.border && el && !el.classList.contains('theirs')) { el.style.backgroundImage = 'url(' + frame(UI.cs) + ')'; return true; } return bg0(el, s); };
    FAB.pcol = function (pid) { return K.cloth(pid + N * variant()).c; };
  }
  function apply() {
    var st = JY.progress(), k = JSON.stringify(st.look); if (k === on.k) return; on.k = k; L = st.look; if (variant()) dye();
    ['sea', 'harvest', 'berry'].forEach(function (s) { RT.classList.toggle('jl-' + s, !FAB && L.cloth === s); }); RT.classList.toggle('jl-border', !FAB && !!L.border); RT.classList.toggle('jl-thread', !FAB && !!L.thread);
    RT.style.setProperty('--jl-b', item(L.border).c || 'transparent'); RT.style.setProperty('--jl-t', item(L.thread).c || 'transparent');
    if (FAB) { RT.style.setProperty('--cl-coin', 'url(' + K.url(L.button ? 'button:' + item(L.button).c.slice(1) : 'button', 24) + ')'); RT.style.setProperty('--cl-tme', 'url(' + K.url(L.token ? item(L.token).art : 'spool', 30) + ')'); }
    if (G && UI.started && $('#start').hidden) render();
  }
  apply.slot = slot; apply.look = function () { return { v: variant(), button: L.button && item(L.button).c, border: L.border && item(L.border).c, token: L.token && item(L.token).art }; };   // for ?look=3d
  apply(); return apply;
})();
