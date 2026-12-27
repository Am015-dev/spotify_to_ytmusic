// ===================== Final Approach: control panel geometry =====================
// One pure function describes where everything on the cockpit panel sits, for the painted background generator (paint/), the DOM hit layer and the Pixi scene.
//   FA.layout(boardW, boardH, {mods, track}) -> {mode:'L'|'P', k (px per logical unit), ox, oy, lw, lh, r:{name:{x,y,w,h}}, die (die size in px)}
// All rectangles are in board pixels. The logical panel is 1120 to 1400 wide (landscape, by the board's shape) or 800 wide (portrait).
(function (g) {
'use strict';
const FA = g.FA = g.FA || {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R = (cx, cy, w, h) => ({ x: cx - w / 2, y: cy - h / 2, w, h });
// lad = 0 (real game) or 1..6 (learning chapters): fewer slots, bigger in chapters 1-2; sceneH = height of the plane / approach window
function buildLad(LW, lad, me, wh) {   // portrait, chapters 1 and 2: a few big slots and two stacked trays (the partner's hand above yours)
  const r = {}, S = lad === 1 ? 148 : lad === 2 ? 132 : 118, R = (cx, cy, w, h) => ({ x: cx - w / 2, y: cy - h / 2, w, h });
  r.appr = { x: 14, y: 8, w: LW - 28, h: wh }; r.alt = { x: 14, y: wh + 14, w: LW - 28, h: 58 };
  let y = wh + 14 + 58 + 22; const rowH = S + 22;
  const A = y + S / 2; r.ax0 = R(190, A, S, S); r.ax1 = R(610, A, S, S); r.dial = R(400, A, lad === 1 ? 150 : 124, lad === 1 ? 150 : 124);
  let end = y + S;
  if (lad >= 2) { const B = A + rowH; r.en0 = R(190, B, S, S); r.en1 = R(610, B, S, S); r.gauge = R(400, B + 4, 230, 96); end = B + S / 2; }
  if (lad >= 3) { const C = A + 2 * rowH; r.ra0 = R(190, C, S, S); r.ra1 = R(545, C, S, S); r.ra2 = R(675, C, S, S); end = C + S / 2; }
  const oT = end + 40, oH = 92, mT = oT + oH + 34, mH = 150, other = { x: 8, y: oT, w: LW - 16, h: oH }, mine = { x: 8, y: mT, w: LW - 16, h: mH };
  if (me === 1) { r.trayC = mine; r.trayP = other; } else { r.trayP = mine; r.trayC = other; }
  r.ch = mT + mH + 14; r.lw = LW; r.lh = r.ch;
  return r;
}
// slip = the order and its buttons stand on the panel, right beside my own dice (r.line, r.acts), and my dice lie in the middle of my own spaces
function build(mode, LW, LH, mods, me, lad, sceneH, gap, slip) {
  const r = {}, S = mode === 'L' ? 88 : 96;   // slot size
  mods = mods || {}; lad = lad || 0;
  if (mode === 'P' && lad >= 1 && lad <= 3) return buildLad(LW, lad, me, Math.max(sceneH || 0, lad === 1 ? 250 : 200));
  const slot = (k, cx, cy) => { r[k] = R(cx, cy, S, S); };
  // Titled groups of controls, one card each (r.g*; render() draws them). The card "Fill both every round" holds the four spaces that decide every round, on larger slots.
  const full = !lad || lad >= 6, ice = !!mods.ice, fuel = mods.kero || mods.leak, T = 32, P = 10, G = 8, L = mode === 'L', x0 = 8, x1 = LW - 8, inn = 6 + (gap || 0);
  const wh = sceneH || (L ? 100 : 116);
  r.appr = { x: L ? 10 : 14, y: 8, w: LW - (L ? 20 : 28), h: wh }; r.alt = { x: r.appr.x, y: wh + (L ? 14 : 10), w: r.appr.w, h: L ? 62 : 58 };
  let y = r.alt.y + r.alt.h + 8;
  const card = (k, x, y, w, h) => { r[k] = { x, y, w, h }; };
  const line = (keys, x, w, cy, step) => { const st = Math.min(step || 116, (w - 12 - S) / Math.max(1, keys.length - 1)), c0 = x + w / 2 - st * (keys.length - 1) / 2; keys.forEach((k, i) => slot(k, c0 + st * i, cy)); };
  const H1 = T + inn + S + P + (gap || 0), cy1 = T + inn + S / 2;   // a card with one row of slots, and the row's middle
  const brakes = (x, y, w, h) => { card('gBrakes', x, y, w, h); if (ice) { for (let i = 0; i < 4; i++) { const cx = x + w / 2 + (i - 1.5) * 98; slot('it' + i, cx, y + cy1); slot('ib' + i, cx, y + cy1 + S + 6); } } else line(['br0', 'br1', 'br2'], x, w, y + cy1); r.brk = { x: x + w / 2 - 20, y, w: w / 2 + 12, h: T }; };
  const extras = (x, y, w) => {   // the controls of the optional modules
    const n = (mods.intern ? 3.4 : 0) + (fuel ? 1.7 : 0) + (mods.wind ? 1 : 0); let cx = x; const cw = q => (w - G * ((mods.intern ? 1 : 0) + (fuel ? 1 : 0) + (mods.wind ? 1 : 0) - 1)) * q / n;
    if (mods.intern) { const c = cw(3.4); card('gIntern', cx, y, c, H1); slot('in0', cx + 14 + S / 2, y + cy1); slot('in1', cx + c - 14 - S / 2, y + cy1); r.tokens = { x: cx + S + 20, y: y + cy1 - 22, w: c - 2 * S - 40, h: 44 }; cx += c + G; }
    if (fuel) { const c = cw(1.7); card('gFuel', cx, y, c, H1); if (mods.kero) { slot('ke', cx + 12 + S / 2, y + cy1); r.fuel = { x: cx + S + 24, y: y + cy1 - 6, w: c - S - 36, h: 26 }; } else r.fuel = { x: cx + 12, y: y + cy1 - 6, w: c - 24, h: 26 }; cx += c + G; }
    if (mods.wind) { const c = cw(1); card('gWind', cx, y, c, H1); r.wind = R(cx + c / 2, y + cy1 - 6, 84, 84); }
  };
  // the alarm board (box x3): one place per token, in the order they opened (ui2.js)
  const nAl = !mods.alarm ? 0 : mods.belly ? 3 : 6, alarms = (x, y, w, hh) => { card('gAlarm', x, y, w, hh); const top = T + (L ? inn : 14), st = (w - 20) / nAl, tw = Math.min(L ? 112 : 118, st - 6), th = hh - top - P; for (let i = 0; i < nAl; i++) r['alp' + i] = R(x + 10 + st * (i + .5), y + top + th / 2, tw, th); };
  const anyX = full && (mods.intern || fuel || mods.wind);
  if (L) {
    const e = Math.max(0, (LW - 1120 - (ice ? 62 : 0)) / 3), M = Math.min(112, 100 + e / 6), cl = (ice ? 400 : 338) + e, cr = 398 + e, xm = x0 + cl + G, cm = x1 - cr - G - xm, cx = xm + cm / 2, d = Math.min(cm / 2 - M / 2 - 10, 160), h2 = H1 + (ice ? S + 6 : 0), hm = H1 + G + h2, big = (k, bx, by) => { const m = Math.min(M, (hm - T - 8) / 2 - 4); r[k] = R(bx, by, m, m); };   // axis above engines: never touching
    card('gMain', xm, y, cm, hm); const ya = y + T + 4 + (hm - T - 8) * .25, yb = y + T + 4 + (hm - T - 8) * .75;
    big('ax0', cx - d, ya); big('ax1', cx + d, ya); r.dial = R(cx, ya, 104, 104); big('en0', cx - d, yb); big('en1', cx + d, yb); r.gauge = R(cx, yb, Math.min(162, 2 * d - M - 6), 92);
    card('gGear', x0, y, cl, H1); line(['lg0', 'lg1', 'lg2'], x0, cl, y + cy1); brakes(x0, y + H1 + G, cl, h2);
    card('gFlaps', x1 - cr, y, cr, H1); line(['fl0', 'fl1', 'fl2', 'fl3'], x1 - cr, cr, y + cy1); card('gRadio', x1 - cr, y + H1 + G, cr, h2); line(['ra0', 'ra1', 'ra2'], x1 - cr, cr, y + H1 + G + cy1);
    y += hm + G; if (anyX || nAl) { const wa = nAl ? (anyX ? (mods.intern ? 430 : 560) - (nAl < 6 ? 180 : 0) : LW - 16) : 0; if (nAl) alarms(x0, y, wa, H1); if (anyX) extras(x0 + (nAl ? wa + G : 0), y, LW - 16 - (nAl ? wa + G : 0)); y += H1 + G; }
    if (slip) {   // my dice between Gear, Brakes, Axis and Radio; the order above them, its buttons beside them, Coffee on the other side
      const cw = full ? 330 : 0, mine = { x: 246, y: y + T, w: 300, h: H1 - T }, xc = 554, other = { x: xc + cw + (full ? G : 0), y: y + T, w: LW - 8 - xc - cw - (full ? G : 0), h: H1 - T }, my = me === 1 ? 'trayC' : 'trayP', ot = me === 1 ? 'trayP' : 'trayC';
      if (!full) { other.x += 160; other.w = 340; }
      r[my] = mine; r[ot] = other; r.line = { x: 130, y: y - 2, w: 420, h: T }; r.acts = { x: 8, y: y + T, w: 230, h: H1 - T };
      if (full) { card('gCoffee', xc, y, cw, H1); line(['co0', 'co1', 'co2'], xc, cw, y + cy1, 98); r.coffee = { x: xc + 92, y: y + 5, w: 110, h: 24 }; r.rerolls = { x: xc + cw - 118, y: y + 3, w: 110, h: 28 }; }
      if (me === 1) for (const n of ['trayP', 'trayC', 'line', 'acts', 'gCoffee', 'co0', 'co1', 'co2', 'coffee', 'rerolls']) if (r[n]) { const q = r[n]; if (/^co\d/.test(n)) q.x = LW - 8 - (xc + cw) + (q.x - xc); else if (n === 'coffee' || n === 'rerolls') q.x = LW - (xc + cw) + (q.x - xc); else q.x = LW - q.x - q.w; }
      r.ch = y + H1 + 8; r.lw = LW; r.lh = r.ch; return r;
    }
    const cc = full ? 400 : 0, tw = full ? (LW - 16 - cc - 2 * G) / 2 : Math.min(460, LW / 2 - 12);
    if (full) { const xc = x0 + tw + G; card('gCoffee', xc, y, cc, H1); line(['co0', 'co1', 'co2'], xc, 292, y + cy1, 94); r.coffee = { x: xc + 100, y: y + 5, w: 120, h: 24 }; r.rerolls = R(xc + 344, y + cy1, 96, 60); }
    r.trayP = { x: x0, y: y + T, w: tw, h: H1 - T }; r.trayC = { x: x1 - tw, y: y + T, w: tw, h: H1 - T };
    r.ch = y + H1 + 8;
  } else {
    const M = 112, hm = H1 + M - S, cm = y + T + inn + M / 2, big = (k, bx) => { r[k] = R(bx, cm, M, M); };
    card('gMain', x0, y, LW - 16, hm); big('ax0', 74); r.dial = R(203, cm, 118, 118); big('ax1', 332); big('en0', 468); r.gauge = R(597, cm, 142, 88); big('en1', 726); y += hm + G;
    const wl = 330; card('gGear', x0, y, wl, H1); line(['lg0', 'lg1', 'lg2'], x0, wl, y + cy1, 104); const xr = x0 + wl + G; card('gFlaps', xr, y, x1 - xr, H1); line(['fl0', 'fl1', 'fl2', 'fl3'], xr, x1 - xr, y + cy1, 108); y += H1 + G;
    const h2 = H1 + (ice ? S + 6 : 0), wb = ice ? 420 : wl + 60, xq = x0 + wb + G; brakes(x0, y, wb, h2); card('gRadio', xq, y, x1 - xq, h2); line(['ra0', 'ra1', 'ra2'], xq, x1 - xq, y + cy1, 108); y += h2 + G;
    const trays = ty => { const wm = 490, wo = 288, th = 124; if (me === 0) { r.trayP = { x: x0, y: ty, w: wm, h: th }; r.trayC = { x: x1 - wo, y: ty, w: wo, h: th }; } else if (me === 1) { r.trayP = { x: x0, y: ty, w: wo, h: th }; r.trayC = { x: x1 - wm, y: ty, w: wm, h: th }; } else { r.trayP = { x: x0, y: ty, w: 388, h: th }; r.trayC = { x: 404, y: ty, w: 388, h: th }; } return ty + th + 8; };
    if (slip) { r.line = { x: x0, y: y - 4, w: LW - 16, h: 72 }; y = trays(y + 70); r.acts = { x: x0, y: y - 2, w: LW - 16, h: 104 }; y += 106; }
    if (full) { const side = (fuel || mods.wind) && !mods.intern, wc = side ? 420 : LW - 16; card('gCoffee', x0, y, wc, H1); line(['co0', 'co1', 'co2'], x0, side ? 312 : 480, y + cy1, 124); r.coffee = side ? { x: 130, y: y + 6, w: 180, h: 24 } : { x: 470, y: y + cy1 - 14, w: 160, h: 28 }; r.rerolls = side ? R(370, y + cy1, 100, 60) : R(710, y + cy1, 150, 60); if (side) extras(x0 + wc + G, y, LW - 16 - wc - G); y += H1 + G; }
    if (full && mods.intern) { extras(x0, y, LW - 16); y += H1 + G; }
    if (nAl) { const ha = T + 14 + 66 + P; alarms(x0, y, LW - 16, ha); y += ha + G; }
    r.ch = slip ? y : trays(y + 28);
  }
  if (lad === 4) { r.gBrakes = null; r.brk = null; }
  r.lw = LW; r.lh = r.ch;
  return r;
}
// ?look=3d: the same cards under one big cockpit window that runs up behind the top bar (head px); the strip lies on the dash, the altitude at the window's edge
function layoutWin(W, H, opt) {
  const head = opt.look3, mode = W / H >= 1.08 ? 'L' : 'P', L = mode === 'L', mods = opt.mods || {}, min = L ? (mods.ice ? 1180 : 1120) : 800;
  const make = lw => { const q = build(mode, lw, 3000, mods, opt.me, opt.lad || 0, 1, L ? 0 : -6, !!opt.slip); q.top = q.alt.y + q.alt.h + (q.gMain ? 6 : 22); return q; };
  let q = make(min); const k = Math.min((L ? W : W * .95) / min, (H - Math.max(L ? 150 : 104, (H + head) * (L ? .46 : .27) - head)) / (q.lh - q.top)), lw = L ? clamp(W / k, min, 1400) : min;
  if (lw !== min) q = make(lw); const win = H - (q.lh - q.top) * k, ox = (W - lw * k) / 2, r = {};
  for (const n of Object.keys(q)) { const b = q[n]; if (b && typeof b === 'object') r[n] = { x: ox + b.x * k, y: win + (b.y - q.top) * k, w: b.w * k, h: b.h * k }; }
  const sw = L ? Math.min(W - 24, 1100) : W - 8; r.appr = { x: (W - sw) / 2, y: win - (L ? 50 : 42), w: sw, h: L ? 46 : 40 };
  r.alt = L ? { x: 10, y: 6, w: 168, h: win - 64 } : { x: 200, y: 2 - head, w: W - 204, h: head - 4 };
  return { mode, k, ox, oy: win - q.top * k, lw, lh: q.lh, r, die: 72 * k, logical: q, W, H, win };
}
function layout(W, H, opt) {
  opt = opt || {}; W = Math.max(60, W); H = Math.max(60, H); if (opt.look3) return layoutWin(W, H, opt);
  const mode = opt.mode || (W / H >= 1.08 ? 'L' : 'P');
  let LW, minH, maxH; const slip = !!opt.slip, W0 = W; if (slip && mode === 'L') W = Math.min(W, 1400);   // wider than this the eye has to travel: the panel stays together in the middle
  if (mode === 'L') { LW = Math.round(clamp(650 * W / H, opt.mods && opt.mods.ice ? 1180 : 1120, 1400)); minH = 300; maxH = 3000; } else { LW = 800; minH = 300; maxH = 3000; }
  // widest scale that fits: width-limited first, then height-limited
  let k = W / LW, LH = H / k;
  if (LH < minH) { k = H / minH; LH = minH; }
  if (LH > maxH) LH = maxH;
  const lw = LW;
  const lad = opt.lad || 0; let rl = build(mode, lw, LH, opt.mods || {}, opt.me, lad, 0, 0, slip); const r = {};
  if (rl.gMain && rl.ch > LH + .5) rl = build(mode, lw, LH, opt.mods || {}, opt.me, lad, 0, Math.max(-6, (LH - rl.ch) / 8), slip);   // a low board: the cards close up before anything shrinks
  if (rl.ch > LH + .5) { LH = rl.ch; k = Math.min(k, H / LH); if (!rl.gMain) rl = build(mode, lw, LH, opt.mods || {}, opt.me, lad, 0, 0, slip); }
  // spare height goes first to the plane / approach window (the picture of where the flight stands), then the rows below open up
  { const base = mode === 'P' ? 116 : 100, maxX = mode === 'P' ? (lad === 1 ? 420 : lad === 2 ? 340 : lad === 3 ? 300 : lad ? 240 : 200) : 110;
    if (rl.ch && LH > rl.ch + 24) { const ex = Math.min(maxX, (LH - rl.ch - 10) * (lad ? .95 : .55)); if (ex > 8) { rl = build(mode, lw, LH, opt.mods || {}, opt.me, lad, base + ex, 0, slip); opt.sceneExtra = ex; } } }
  // portrait with spare height: open the rows up (the windows stay on top, everything below spreads) so the panel fills the screen instead of floating in it
  if (rl.gMain && LH > rl.ch + 12) { const rows = mode === 'L' ? 6 : 8, g = Math.min(mode === 'L' ? 16 : 12, (LH - rl.ch - 4) / rows); rl = build(mode, lw, LH, opt.mods || {}, opt.me, lad, rl.appr.h, g, slip); }
  else if (mode === 'P' && rl.ch && LH > rl.ch + 20) {
    const A0 = rl.alt.y + rl.alt.h + 6, f = Math.min(1.34, (LH - A0) / (rl.ch - A0)); if (f > 1.02) { for (const n of Object.keys(rl)) { const q = rl[n]; if (q && typeof q === 'object' && n !== 'appr' && n !== 'alt') { const cy = q.y + q.h / 2; q.y = A0 + (cy - A0) * f - q.h / 2; } } rl.ch = A0 + (rl.ch - A0) * f; rl.lh = rl.ch; }
  }
  if (rl.ch) LH = Math.min(LH, rl.ch); const oy = (H - LH * k) / 2, ox = (W0 - lw * k) / 2;
  for (const n of Object.keys(rl)) { const q = rl[n]; if (q && typeof q === 'object') r[n] = { x: ox + q.x * k, y: oy + q.y * k, w: q.w * k, h: q.h * k }; }
  return { mode, k, ox, oy, lw, lh: LH, r, die: 72 * k, logical: rl, W: W0, H };
}
FA.layout = layout; FA.layoutLogical = (mode, LH, mods, me, lad, sceneH) => build(mode, mode === 'L' ? (mods && mods.ice ? 1180 : 1120) : 800, LH, mods || {}, me, lad, sceneH);
if (typeof module === 'object' && module.exports) module.exports = FA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
