/* Dome Sweet Dome: where everything sits (global DSDLayout). Pure: W, H, and the number of rivals (default 3). Px rects. */
(function (root) { 'use strict';
  /* the brass plate's lower edge on the screen, in units under the centre of the glass: the nearer the camera (big px on a low screen), the lower it comes */
  function foot(px, H) { var d = Math.hypot(H / px * 2.352, 3); return 3.86 * d / (d - 2.12); }
  function DSDLayout(W, H, n) {
    n = n === undefined ? 3 : Math.max(0, Math.min(4, n | 0));
    var tall = W < 900, i, rivals = [], R = function (x, y, w, h) { return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }; };
    if (tall) {
      var xs = [[], [.39], [.22, .56], [.13, .39, .65], [.11, .31, .51, .71]][n];
      for (i = 0; i < n; i++) rivals.push({ x: W * xs[i], foot: 100, hi: n > 3 ? 84 : 92 });
      var wide = Math.min(52, Math.max(45.5, (W - 120) / 6.15)), px = Math.min(wide, (H - 8 - 178 - 38 - 40 - 108) / 7.1), top = 108;
      var grow = Math.max(0, Math.min(100, H - 8 - 178 - 38 - 40 - (top + 7.1 * px))), ph = 178 + grow, py = H - 8 - ph;
      return { tall: true, U: 1, rivals: rivals, globe: { cx: W - 3.15 * px - 4, cy: top + 3 * px, px: px },
        card: R(8, 126, 104, 140), goods: R(8, py - 78, W - 16, 40), line: R(8, py - 38, W - 16, 38), panel: R(8, py, W - 16, ph), menu: R(W - 52, 8, 44, 44) };
    }
    var U = Math.max(.75, Math.min(W / 1366, H / 768)), x0 = .625 * W, cw = W - 28 * U - x0, cx = .385 * W;
    var side = Math.min((x0 - cx - 8 * U) / 3.1, (cx - 232 * U) / 3), p = side, k, room = cw - 52 * U, hi = Math.min(170 * U, room / Math.max(1, n) / .76);
    for (i = 0; i < n; i++) rivals.push({ x: x0 + room * (i + .5) / n, foot: 185 * U, hi: hi });
    for (k = 0; k < 6; k++) p = Math.min(side, (H - 36 * U) / (3 + foot(p, H)));
    var gy = 214 * U, ly = gy + 70 * U, pyy = ly + 66 * U;
    return { tall: false, U: U, rivals: rivals, globe: { cx: cx, cy: H - 20 * U - foot(p, H) * p, px: p },
      card: R(28 * U, 190 * U, 200 * U, 280 * U), goods: R(x0, gy, cw, 56 * U), line: R(x0, ly, cw, 48 * U), panel: R(x0, pyy, cw, H - 16 * U - pyy), menu: R(W - 28 * U - Math.max(44, 44 * U), 8, Math.max(44, 44 * U), Math.max(44, 44 * U)) };
  }
  root.DSDLayout = DSDLayout; if (typeof module !== 'undefined') module.exports = DSDLayout;
})(typeof window !== 'undefined' ? window : globalThis);
