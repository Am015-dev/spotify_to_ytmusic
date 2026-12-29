/* Dome Sweet Dome, the shelf at night: where everything sits (global DSDLayout). Same answer as src/layout.js; the numbers fit the baked shelf.
   In units (a third of the glass): foot of the rivals' shelf, height of a rival, lower edge of the brass plate. */
(function (root) { 'use strict';
  function DSDLayout(W, H, n) {
    n = n === undefined ? 3 : Math.max(0, Math.min(4, n | 0)); var tall = W < 900 && H > W * .9, i, rivals = [], R = function (x, y, w, h) { return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }; };
    if (tall) {
      var hi = n > 3 ? 1.85 : 2.05, ph = 168, low = 28, all = H - low - ph - 92, px = Math.min((W - 10) / 6.7, (all - 4) / (3.35 + hi + 4.84)), rest = all - 4 - px * (3.35 + hi + 4.84), cy = 4 + Math.max(0, rest * .5) + (3.35 + hi) * px, py = H - low - ph, room = W - 62;   // my glass in the middle, as big as it goes; the corner below left stays free
      for (i = 0; i < n; i++) rivals.push({ x: 6 + room * (i + .5) / n, foot: cy - 3.35 * px, hi: hi * px });
      return { tall: true, U: 1, rivals: rivals, globe: { cx: W / 2, cy: cy, px: px }, card: R(8, cy - 2.3 * px, 104, 142), goods: R(8, py - 92, W - 16, 44), line: R(54, py - 47, W - 108, 42), panel: R(8, py, W - 16, ph), menu: R(W - 50, 6, 44, 44) };
    }
    var U = Math.max(.6, Math.min(W / 1366, H / 768)), p = Math.min((H - 16 * U) / 8.02, .068 * W), cx = 4.98 * p + 28 * U, gy = H - 8 * U - 4.86 * p, x0 = cx + 3.5 * p, cw = W - 28 * U - x0, h2 = Math.min(1.93 * p, (cw - 44) / Math.max(1, n) * 1.55), top = gy - .98 * p + (H < 600 ? 16 : 0);
    if (H >= 600 && root.document && root.document.documentElement.classList.contains('real')) {   // (not on a phone on its side: no room) the shelf hangs lower, the globes on it are larger; coins, the line and what I choose lie on the sloped writing desk of the picture (lectern in film/trace/trace.cpp)
      h2 = Math.min(2.75 * p, (cw - 44) / Math.max(1, n) * 1.46, gy - .46 * p); var foot = gy - .44 * p, desk = gy + .86 * p; x0 = cx + 3.62 * p; cw = 5.45 * p; for (i = 0; i < n; i++) rivals.push({ x: x0 + (cw - 40 * U) * (i + .5) / n, foot: foot, hi: h2 });
      return { tall: false, U: U, rivals: rivals, globe: { cx: cx, cy: gy, px: p }, card: R(28 * U, gy - 1.05 * p, 178 * U, 246 * U), goods: R(x0, desk, cw, 56 * U), line: R(x0, desk + 60 * U, cw, 50 * U), panel: R(x0, desk + 116 * U, cw, 3.86 * p - 116 * U), menu: R(W - 52, 8, 44, 44) };
    }
    for (i = 0; i < n; i++) rivals.push({ x: x0 + (cw - 40 * U) * (i + .5) / n, foot: gy - 1.3 * p, hi: h2 });
    return { tall: false, U: U, rivals: rivals, globe: { cx: cx, cy: gy, px: p }, card: R(28 * U, gy - 1.05 * p, 178 * U, 246 * U), goods: R(x0, top, cw, 58 * U), line: R(x0, top + 66 * U, cw, 50 * U), panel: R(x0, top + 126 * U, cw, H - 14 * U - top - 126 * U), menu: R(W - 52, 8, 44, 44) };
  }
  root.DSDLayout = DSDLayout; if (typeof module !== 'undefined') module.exports = DSDLayout;
})(typeof window !== 'undefined' ? window : globalThis);
