/* Gloamwar tabletop (TABLETOP-CHECK.md): miniatures standing on a painted board on a wooden table. Presentation only; the rules,
   the pacing and the story are untouched. Loaded last, so it re-defines the map's piece drawing (tokenSvg, companySvg, charBadges,
   plateSvg) and wraps the camera (tilt) and the labels (ribbons).
   - Every army is a small group of standing figures on round bases (side colour; elites and leaders taller on gold bases): one
     figure per piece up to 6, then a '+N' tag. The total count is a tiny corner tag only when the army is selected, lit or held.
   - Strongholds, cities, forts and towns are little buildings with a banner in the holder's colour; walls crack and burn under siege.
   - The table: a tilted (CSS 3D) board on wood; 'Flat' turns the tilt off (saved). Names show only for the step's places, on ribbons.
   - Live: banners wave, torches flicker, the lantern glows, figures of the active armies breathe; moves walk, casualties fall,
     captures raise a flag with smoke. Nothing moves under the fake clock (?fast=1) or with reduced motion.
   - Art slots (ASSET-SLOTS.md): every figure, building and the table is a named slot; a file in games/gloamwar/media/<slot>.webp
     (listed by build.py in GWSLOTS) replaces the drawn fallback inside a fixed box, so any image size keeps the layout. */
var TB = { up: 1, q: [], snap: null, pos: {}, slots: window.GWSLOTS || {}, MAXF: 6 };
var TBK = '#1b130c';
TB.calm = function () { try { return UI.fast || document.documentElement.classList.contains('nofx') || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
TB.flat = function () { try { if (/[?&]flat=1/.test(location.search)) return true; if (/[?&]flat=0/.test(location.search)) return false; return localStorage.getItem('gw-flat') === '1'; } catch (e) { return false; } };
TB.on = function () { return document.body.classList.contains('tb3d'); };
// ---------------------------------------------------------------- figure art (drawn fallbacks; feet at 0,0, about 40 wide x 60 tall)
var FIGT = { gr: 'archer', df: 'dwarf', au: 'foot', hl: 'militia', va: 'rider', pt: 'ghoul', cv: 'brass', sh: 'raider' };
function tbS(w) { return ' stroke="' + TBK + '" stroke-width="' + (w || 1.5) + '" stroke-linejoin="round"'; }
var TBP = {
  legs: '<path d="M-5,-1 L-4.5,-15 L-1,-15 L-1,-1Z M1,-1 L1,-15 L4.5,-15 L5,-1Z" fill="#3b3129"' + tbS(1.2) + '/>',
  coat: '<path d="M-7,-13 L-6,-31 Q0,-34 6,-31 L7,-13Z" fill="currentColor"' + tbS() + '/><path d="M-6.6,-19 H6.6" stroke="' + TBK + '" stroke-width="1.6"/>',
  head: function (y) { return '<circle cy="' + (y || -37) + '" r="5" fill="#e2b58c"' + tbS(1.3) + '/>'; },
  shadow: '<ellipse cx="2" cy="1.2" rx="12.5" ry="4.6" fill="#000" opacity=".38"/>'
};
var FIGS = {
  foot: TBP.legs + '<path d="M9,0 V-52" stroke="#6b4a2a" stroke-width="2.2"/><path d="M9,-59 L11.4,-51 L6.6,-51Z" fill="#d6dde2"' + tbS(1) + '/>' + TBP.coat +
    '<path d="M5,-29 L9,-22" stroke="#d9d4c8" stroke-width="3.2" stroke-linecap="round"/>' + TBP.head() + '<path d="M-5.6,-37 Q-5.6,-44.5 0,-44.5 Q5.6,-44.5 5.6,-37Z" fill="#b9c2c9"' + tbS(1.3) + '/><path d="M0,-38 v4" stroke="' + TBK + '" stroke-width="1.2"/>' +
    '<path d="M-13,-31 h10 v8 q0,7 -5,10 q-5,-3 -5,-10z" fill="#eef0f2"' + tbS(1.5) + '/><path d="M-8,-30 v16" stroke="currentColor" stroke-width="2.6"/>',
  archer: TBP.legs + '<path d="M-7.5,-9 L-6,-31 Q0,-34 6,-31 L7.5,-9 L0,-12Z" fill="currentColor"' + tbS() + '/><path d="M-6,-20 H6" stroke="#5a3a1c" stroke-width="1.6"/>' + TBP.head(-37) +
    '<path d="M-6.4,-34 Q-7,-47 0,-48 Q7,-47 6.4,-34 L4,-36 Q0,-43 -4,-36Z" fill="currentColor"' + tbS(1.3) + '/><path d="M9,-51 Q18,-33 9,-14" fill="none" stroke="#6b4422" stroke-width="2.4"/><path d="M9,-51 L9,-14" stroke="#efe6cc" stroke-width=".9"/><path d="M-5,-31 L-10,-44" stroke="#7a5230" stroke-width="3" stroke-linecap="round"/><path d="M-11,-46 l2,-4 l2,4z M-9,-47 l2,-4 l2,4z" fill="#e9e2cf"/>',
  dwarf: '<path d="M-6,-1 L-5.5,-10 L-1,-10 L-1,-1Z M1,-1 L1,-10 L5.5,-10 L6,-1Z" fill="#3b3129"' + tbS(1.2) + '/><path d="M-10,-9 L-9,-25 Q0,-28.5 9,-25 L10,-9Z" fill="currentColor"' + tbS() + '/>' + TBP.head(-30) +
    '<path d="M-5,-29 Q0,-14 5,-29Z" fill="#c0702e"' + tbS(1.1) + '/><path d="M-6,-30 Q-6,-38 0,-38 Q6,-38 6,-30Z" fill="#9aa3aa"' + tbS(1.3) + '/><path d="M-6,-34 q-5,-2 -5,-8 q3,3 5,4z M6,-34 q5,-2 5,-8 q-3,3 -5,4z" fill="#efe6cc"' + tbS(1) + '/>' +
    '<path d="M11,0 V-34" stroke="#6b4a2a" stroke-width="2.6"/><path d="M11,-35 q9,1 9,9 q-7,-1 -9,2z M11,-35 q-7,1 -7,7 q5,-1 7,1z" fill="#d6dde2"' + tbS(1.1) + '/>',
  militia: TBP.legs + TBP.coat + TBP.head(-37) + '<ellipse cy="-41" rx="9.5" ry="2.6" fill="#d9b860"' + tbS(1.1) + '/><path d="M-4.6,-41 Q-4,-47.5 0,-47.5 Q4,-47.5 4.6,-41Z" fill="#d9b860"' + tbS(1.1) + '/>' +
    '<path d="M10,0 V-48" stroke="#7a5230" stroke-width="2.2"/><path d="M6,-56 V-48 H14 V-56 M10,-57 V-48" fill="none" stroke="#c8ccd0" stroke-width="1.6"/><path d="M5,-29 L10,-24" stroke="#e2b58c" stroke-width="3" stroke-linecap="round"/>',
  rider: '<path d="M-14,-1 L-13,-14 M-7,-1 L-7,-14 M8,-1 L8,-14 M14,-1 L13,-14" stroke="#4a2e18" stroke-width="2.6" stroke-linecap="round"/><path d="M-17,-13 Q-18,-25 -5,-25 L9,-25 Q15,-25 17,-31 L21,-38 L25,-35 L21,-24 Q18,-13 10,-13Z" fill="#8a5a32"' + tbS() + '/>' +
    '<path d="M-18,-22 q-4,6 -2,12" fill="none" stroke="#2e1d10" stroke-width="2.4"/><path d="M-6,-24 L-5,-37 Q0,-40 5,-37 L6,-24Z" fill="currentColor"' + tbS() + '/>' + TBP.head(-42) + '<path d="M-5.4,-42 Q-5.4,-49 0,-49 Q5.4,-49 5.4,-42Z" fill="#c9a54a"' + tbS(1.2) + '/>' +
    '<path d="M4,-30 L20,-58" stroke="#6b4a2a" stroke-width="2"/><path d="M20,-58 l-1,-6 l4,4z" fill="#d6dde2"/><path d="M-9,-25 h17" stroke="currentColor" stroke-width="3"/>',
  ghoul: '<path d="M-8,-1 L-6,-30 Q0,-34 6,-30 L8,-1 L4,-6 L0,-1 L-4,-6Z" fill="#2c2623"' + tbS() + '/><path d="M-6,-30 Q0,-34 6,-30 L5,-25 Q0,-27 -5,-25Z" fill="currentColor"' + tbS(1) + '/>' +
    '<circle cy="-36" r="5" fill="#cfc8b6"' + tbS(1.3) + '/><circle cx="-2" cy="-36.5" r="1.1" fill="#ff3b2f"/><circle cx="2" cy="-36.5" r="1.1" fill="#ff3b2f"/><path d="M-5,-40 l1.5,-5 l1.5,4 l2,-6 l2,6 l1.5,-4 l1.5,5Z" fill="#3a3330"' + tbS(1) + '/>' +
    '<path d="M8,-3 L11,-38 L13.5,-36 L10.5,-3Z" fill="#77706a"' + tbS(1) + '/>',
  brass: '<path d="M-7,-1 V-12 H-2 V-1Z M2,-1 V-12 H7 V-1Z" fill="#7d6326"' + tbS(1.2) + '/><rect x="-10" y="-31" width="20" height="20" rx="4" fill="#b8913c"' + tbS() + '/><path d="M-10,-22 H10" stroke="currentColor" stroke-width="3"/>' +
    '<circle cx="-6" cy="-28" r="1" fill="' + TBK + '"/><circle cx="6" cy="-28" r="1" fill="' + TBK + '"/><path d="M-10,-29 l-5,12 M10,-29 l5,12" stroke="#9a7a30" stroke-width="4.5" stroke-linecap="round"/><circle cy="-37" r="6" fill="#c9a54a"' + tbS(1.3) + '/><circle cy="-37.5" r="2.2" fill="#7ef0ff"/>',
  siege: '<circle cx="-11" cy="-5" r="5" fill="#6b4a2a"' + tbS(1.2) + '/><circle cx="11" cy="-5" r="5" fill="#6b4a2a"' + tbS(1.2) + '/><path d="M-17,-8 H17 L12,-13 H-12Z" fill="#8a6a3a"' + tbS(1.2) + '/><path d="M-9,-12 L0,-34 L9,-12" fill="none" stroke="#7a5a30" stroke-width="3"/>' +
    '<path d="M-14,-24 L16,-44" stroke="#5a3a1c" stroke-width="3" stroke-linecap="round"/><rect x="-18" y="-26" width="8" height="7" fill="#b8913c"' + tbS(1) + '/><path d="M16,-44 q4,6 1,12" fill="none" stroke="#3b3129" stroke-width="1.2"/><circle cx="17" cy="-31" r="2.6" fill="#555"' + tbS(.8) + '/><path d="M-12,-13 h24" stroke="currentColor" stroke-width="2.6"/>',
  raider: TBP.legs + '<path d="M-7,-13 L-6,-31 Q0,-34 6,-31 L7,-13Z" fill="currentColor"' + tbS() + '/><path d="M-7,-20 L7,-18" stroke="#e9d9a8" stroke-width="2.2"/>' + TBP.head(-37) +
    '<path d="M-5.6,-38 Q-6.2,-46.5 0,-46.5 Q6.2,-46.5 5.6,-38Z" fill="#efe2c2"' + tbS(1.2) + '/><path d="M-4.6,-36 H4.6 V-33 Q0,-31 -4.6,-33Z" fill="#efe2c2"' + tbS(.9) + '/><path d="M5,-42 q5,2 4,9" fill="none" stroke="#efe2c2" stroke-width="2.2"/>' +
    '<path d="M6,-28 L9,-20" stroke="#e2b58c" stroke-width="3" stroke-linecap="round"/><path d="M9,-19 Q18,-33 11,-47" fill="none" stroke="#dfe4e7" stroke-width="2.8" stroke-linecap="round"/>',
  captain: TBP.legs + '<path d="M-9,-6 L-7,-32 Q0,-35 7,-32 L9,-6 L0,-9Z" fill="currentColor"' + tbS() + '/><path d="M-5.6,-14 L-5,-30 Q0,-32 5,-30 L5.6,-14Z" fill="#c9ced3"' + tbS(1.2) + '/>' + TBP.head(-38) +
    '<path d="M-5.6,-39 l1.4,-6 l2.3,3 l1.9,-4 l1.9,4 l2.3,-3 l1.4,6Z" fill="#f2c230"' + tbS(1) + '/><path d="M11,0 V-62" stroke="#5a3a1c" stroke-width="2.2"/><path class="flag" d="M11,-62 Q18,-64 25,-60 Q19,-57 25,-52 Q18,-54 11,-52Z" fill="currentColor"' + tbS(1.2) + '/><path d="M-6,-28 L-12,-16" stroke="#c9ced3" stroke-width="3.2" stroke-linecap="round"/>',
  warlord: '<path d="M-9,-1 L-7,-31 Q0,-35 7,-31 L9,-1 L4,-6 L0,-1 L-4,-6Z" fill="#231e1b"' + tbS() + '/><path d="M-7,-31 Q0,-35 7,-31 L6,-24 Q0,-27 -6,-24Z" fill="currentColor"' + tbS(1) + '/><circle cy="-38" r="5.2" fill="#cfc8b6"' + tbS(1.3) + '/>' +
    '<circle cx="-2" cy="-38.5" r="1.1" fill="#ff3b2f"/><circle cx="2" cy="-38.5" r="1.1" fill="#ff3b2f"/><path d="M-5,-41 q-6,-3 -6,-10 q3,4 7,6z M5,-41 q6,-3 6,-10 q-3,4 -7,6z" fill="#e8e0cc"' + tbS(1) + '/>' +
    '<path d="M11,0 V-62" stroke="#2a201a" stroke-width="2.2"/><path class="flag" d="M11,-62 H24 L20,-57 L24,-52 H11Z" fill="currentColor"' + tbS(1.2) + '/>',
  shade: '<path d="M-14,-1 L-13,-14 M-7,-1 L-7,-14 M8,-1 L8,-14 M14,-1 L13,-14" stroke="#121010" stroke-width="2.6" stroke-linecap="round"/><path d="M-17,-13 Q-18,-25 -5,-25 L9,-25 Q15,-25 17,-31 L21,-38 L25,-35 L21,-24 Q18,-13 10,-13Z" fill="#1a1716"' + tbS() + '/>' +
    '<circle cx="21.5" cy="-33" r="1.1" fill="#ff3b2f"/><path d="M-7,-24 L-5,-42 Q0,-47 5,-42 L7,-24 L2,-27 L-2,-23Z" fill="#141111"' + tbS() + '/><circle cx="-1.5" cy="-40" r="1" fill="#ff5a4c"/><circle cx="1.5" cy="-40" r="1" fill="#ff5a4c"/>' +
    '<path d="M-18,-20 q-6,-2 -8,-8 M-16,-15 q-7,1 -10,-3" fill="none" stroke="#6d6a70" stroke-width="1.6" opacity=".7"/><path d="M5,-32 L18,-54" stroke="#3a3330" stroke-width="2.2"/>',
  hero: TBP.legs + '<path d="M-8.5,-5 L-6.5,-32 Q0,-35 6.5,-32 L8.5,-5 L0,-8Z" fill="currentColor"' + tbS() + '/>' + TBP.head(-38) + '<path d="M-6,-36 Q-6.5,-47 0,-47.5 Q6.5,-47 6,-36 L4,-38 Q0,-43 -4,-38Z" fill="currentColor"' + tbS(1.2) + '/><path d="M9,0 V-48" stroke="#6b4a2a" stroke-width="2.2"/><circle cx="9" cy="-50" r="2.6" fill="#ffd95a"' + tbS(.9) + '/>',
  minion: '<path d="M-9,-1 L-7,-32 Q0,-36 7,-32 L9,-1 L4,-6 L0,-1 L-4,-6Z" fill="#1c1716"' + tbS() + '/><path d="M-6.5,-36 Q-7,-48 0,-49 Q7,-48 6.5,-36 L4,-37 Q0,-42 -4,-37Z" fill="currentColor"' + tbS(1.2) + '/><circle cx="-2" cy="-38.5" r="1.1" fill="#ff3b2f"/><circle cx="2" cy="-38.5" r="1.1" fill="#ff3b2f"/><path d="M9,-2 L12,-40 L14,-38 L11,-2Z" fill="#77706a"' + tbS(1) + '/>',
  lantern: '<path d="M-6,-1 L-5.5,-13 L-1,-13 L-1,-1Z M1,-1 L1,-13 L5.5,-13 L6,-1Z" fill="#3b3129"' + tbS(1.2) + '/><path d="M-8,-10 L-6.5,-31 Q0,-34 6.5,-31 L8,-10 L0,-12Z" fill="#5b4a36"' + tbS() + '/>' + TBP.head(-36) +
    '<path d="M-6.4,-33 Q-7,-46 0,-47 Q7,-46 6.4,-33 L4,-35 Q0,-42 -4,-35Z" fill="#6e5a40"' + tbS(1.2) + '/><path d="M5,-27 L12,-24" stroke="#5b4a36" stroke-width="3" stroke-linecap="round"/><path d="M12,-24 v4" stroke="' + TBK + '" stroke-width="1"/>' +
    '<circle class="lglow" cx="13" cy="-15" r="13" fill="url(#tbglow)"/><path d="M9.5,-20 h7 l-1,9 h-5z" fill="#ffd95a"' + tbS(1.1) + '/><path d="M9,-20.5 h8" stroke="' + TBK + '" stroke-width="1.6"/>'
};
// box each slot fills (x, y, w, h relative to the feet) and how a replacement image is anchored inside it: images keep their aspect
var SLOTBOX = {"foot":[-13,-59,24,59],"archer":[-11,-51,25,50],"dwarf":[-11,-42,31,42],"militia":[-9,-57,24,57],"rider":[-21,-64,46,63],"ghoul":[-8,-47,22,46],"brass":[-15,-43,30,42],"siege":[-18,-44,38,44],"raider":[-7,-47,21,46],"captain":[-12,-63,37,63],"warlord":[-11,-62,35,62],"shade":[-26,-54,51,53],"hero":[-8,-53,20,53],"minion":[-9,-49,23,48],"lantern":[-8,-47,34,46]};   // = the drawn figure's box: a replacement image fills the same footprint
TB.slotUrl = function (slot) { var v = TB.slots[slot]; return v ? (/^(data:|https?:|blob:)/.test(v) ? v : 'media/' + v) : null; };
TB.defs = function () {   // one <g> per figure in the map's <defs>, used by every army (cheap: <use> instances)
  var svg = document.querySelector('#map svg'); if (!svg) return; var d = svg.querySelector('#tbdefs');
  if (!d) { d = document.createElementNS(SVGNS, 'defs'); d.id = 'tbdefs'; svg.insertBefore(d, svg.firstChild); }
  var h = '<radialGradient id="tbglow"><stop offset="0" stop-color="#ffe58a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb43a" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a1a" stop-opacity="0"/></radialGradient>' +
    '<filter id="lkdrop" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="1.4" flood-color="#140a04" flood-opacity=".6"/></filter>' +   // look.css: figures stand up off the paper
    '<radialGradient id="tbsmoke"><stop offset="0" stop-color="#3a3530" stop-opacity=".75"/><stop offset="1" stop-color="#3a3530" stop-opacity="0"/></radialGradient>';
  Object.keys(FIGS).forEach(function (k) {
    var u = TB.slotUrl('fig-' + k), b = SLOTBOX[k] || [-20, -60, 40, 60];
    h += '<g id="fg-' + k + '"><ellipse cx="' + (b[2] * .18).toFixed(1) + '" cy="1" rx="' + (b[2] * .5).toFixed(1) + '" ry="' + (b[2] * .17).toFixed(1) + '" fill="#140a04" opacity=".55"/>' + (u ? '<image href="' + u + '" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" preserveAspectRatio="xMidYMax meet"/>' : FIGS[k]) + '</g>';
  });
  d.innerHTML = h;
};
TB.probe = function () {   // a listed slot whose file fails to load falls back to the drawn figure
  Object.keys(TB.slots).forEach(function (s) { var im = new Image(); im.onerror = function () { delete TB.slots[s]; TB.defs(); if (window.G && window.render) try { render(); } catch (e) { } }; im.src = TB.slotUrl(s); });
};
// ---------------------------------------------------------------- armies as formations
var FORM = { 1: [[0, 4]], 2: [[-14, 1], [13, 8]], 3: [[-19, -1], [17, -2], [-1, 11]], 4: [[-20, -4], [8, -6], [-8, 11], [20, 10]], 5: [[-24, -5], [0, -8], [23, -4], [-12, 11], [13, 12]], 6: [[-24, -6], [0, -9], [24, -6], [-24, 11], [0, 12], [24, 11]] };
function tbHash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
TB.pieces = function (side, a) {   // the figures one army shows, most important first: leaders, shade riders, elites, regulars
  var L = [], R = [], E = [], U = [];
  for (var n in a) {
    var v = a[n], col = NATIONS[n] ? NATIONS[n].col : '#777', t = FIGT[n] || 'foot';
    for (var i = 0; i < v[2]; i++) (side === 'G' && n === 'pt' ? R : L).push({ t: side === 'G' && n === 'pt' ? 'shade' : side === 'G' ? 'warlord' : 'captain', c: side === 'G' && n === 'pt' ? '#7a1e1e' : col, k: 'lead' });
    for (i = 0; i < v[1]; i++) E.push({ t: n === 'cv' ? 'siege' : t, c: col, k: 'elite' });
    for (i = 0; i < v[0]; i++) U.push({ t: t, c: col, k: 'reg' });
  }
  var all = L.concat(R, E, U), show = all.slice(0, TB.MAXF);
  if (U.length && show.indexOf(U[0]) < 0 && show.length) show[show.length - 1] = U[0];   // a regular always shows when the army has any
  return { all: all, show: show, n: all.length, u: units(a), l: leaders(a) };
};
TB.formation = function (side, P, seed, garrison) {
  var n = P.show.length, pos = FORM[Math.max(1, n)] || FORM[6], s = '', items = [];
  P.show.forEach(function (f, i) {
    var p = pos[i] || [0, 0], j = ((seed * (i + 3)) % 7) - 3, j2 = ((seed * (i + 5)) % 5) - 2, sc = f.k === 'lead' ? 0.98 : f.k === 'elite' ? 0.88 : 0.76;
    if (garrison) sc *= 0.86;
    items.push({ f: f, x: p[0] + j * 0.7, y: p[1] + j2 * 0.6, sc: sc, flip: (seed + i) % 3 === 0 });
  });
  items.sort(function (a, b) { return a.y - b.y; });   // depth: back row first
  items.forEach(function (it) {
    var f = it.f, base = f.k === 'reg' ? SIDECOL[side] : '#e3b341', rim = f.k === 'reg' ? '#f4ead2' : '#7a5a10';
    s += '<g class="fig f-' + f.k + '" data-t="' + f.t + '" transform="translate(' + it.x.toFixed(1) + ',' + it.y.toFixed(1) + ') scale(' + it.sc + ')">' + TBP.shadow +
      '<ellipse rx="11.5" ry="4.6" cy="1" fill="' + TBK + '"/><ellipse rx="11" ry="4.2" fill="' + base + '" stroke="' + rim + '" stroke-width="1.4"/>' +
      '<g class="up"><g class="br"' + (it.flip ? ' transform="scale(-1,1)"' : '') + '><use href="#fg-' + f.t + '" style="color:' + f.c + '"/></g></g></g>';
  });
  return s;
};
tokenSvg = function (G, rid, side, a, garrison) {
  var p = tokPos(rid); if (garrison) p = [REG[rid].x + 2, REG[rid].y - 2];
  var P = TB.pieces(side, a), seed = tbHash(rid + side), more = P.n - P.show.length;
  var s = '<g class="tok tbf' + (garrison ? ' gar' : '') + '" data-tap="t:' + rid + (garrison ? ':in' : '') + '" data-rid="' + rid + '" data-n="' + P.n + '" data-u="' + P.u + '" data-l="' + P.l + '" data-side="' + side + '" id="tok-' + rid + (garrison ? '-in' : '') + '-' + side + '" transform="translate(' + p[0] + ',' + p[1] + ')">' +
    '<circle class="hit" cy="-18" r="64"/><g class="ts"><ellipse class="tokring" cy="5" rx="42" ry="17" opacity="0"/><g class="figs">' + TB.formation(side, P, seed, garrison) + '</g>';
  if (garrison) s += '<path class="gwall" d="M-24,6 v-8 h5 v3 h5 v-3 h5 v3 h5 v-3 h5 v3 h5 v-3 h5 v3 h5 v-3 h3 v8z" fill="#cfc2a4"' + tbS(1.4) + '/>';
  if (more > 0) {   // CAMERA-CHECK: a bigger army reads as more figures (a back rank of smaller ones), never a "+N" number badge
    var f0 = P.show[P.show.length - 1] || P.show[0], k = Math.min(6, more), bk = '';
    for (var mi = 0; mi < k; mi++) bk += '<g class="fig f-reg" transform="translate(' + (-25 + mi * 10 + (mi % 2) * 2) + ',' + (-16 - (mi % 2) * 4) + ') scale(.58)"><ellipse rx="11" ry="4.2" fill="' + SIDECOL[side] + '" stroke="' + TBK + '" stroke-width="1.2"/><g class="up"><use href="#fg-' + (f0 ? f0.t : 'foot') + '" style="color:' + (f0 ? f0.c : SIDECOL[side]) + '"/></g></g>';
    s = s.replace('<g class="figs">', '<g class="figs"><g class="back" aria-hidden="true">' + bk + '</g>');
  }
  s += '<g class="cnt" transform="translate(-34,-48)"><g class="tg"><rect x="-14" y="-13" width="28" height="24" rx="6" fill="#f2c230" stroke="' + TBK + '" stroke-width="2"/><text y="5" text-anchor="middle" font-size="18" fill="' + TBK + '"' + NUMF + '>' + P.n + '</text></g></g>';
  return s + '</g></g>';
};
charBadges = function (G, rid, list) {   // heroes and minions: single taller figures with their emblem on a small disc
  var r0 = REG[rid], s = '';
  list.forEach(function (c, i) {
    var d = CHARS[c], g = d.side === 'G', x = r0.x + 52 + (i % 3) * 26, y = (r0.set ? r0.y - 30 : r0.y - 12) - Math.floor(i / 3) * 30;
    s += '<g class="tok ch tbf" data-rid="' + rid + '" data-tap="c:' + c + '" transform="translate(' + x + ',' + y + ')"><circle class="hit" cy="-14" r="30"/><g class="tc ' + (g ? 'ico-minion' : 'ico-hero') + '"><g class="figs"><g class="fig f-lead" transform="scale(.9)">' + TBP.shadow +
      '<ellipse rx="11" ry="4.2" fill="#e3b341" stroke="#7a5a10" stroke-width="1.4"/><g class="up"><g class="br"><use href="#fg-' + (g ? 'minion' : 'hero') + '" style="color:' + (g ? '#8a1c1c' : '#e9e4d6') + '"/></g></g></g></g>' +
      '<g transform="translate(0,-60)"><circle r="10" fill="' + (g ? '#2a0d0d' : '#f4f1ea') + '" stroke="' + SIDECOL[g ? 'G' : 'D'] + '" stroke-width="2"/>' + icoPath(d.icon, 0, 0, 13, g ? '#ff6b6b' : '#1d4fae') + '</g></g></g>';
  });
  return s;
};
TB.coPos = function (G, loc) {   // where the lantern-bearer stands: on the road step, or inside its region (beside the building), never on a border
  var F = G.F; if (F.road >= 0 && loc == null) return ROAD_PTS[Math.min(F.road, ROAD_PTS.length - 1)];
  var r = REG[loc == null ? F.loc : loc]; return r.set ? [r.x + 46, r.y + 8] : [r.x - 26, r.y + 14];
};
companySvg = function (G, viewer) {   // the Lantern: a lantern-bearer figure; while hidden a hooded '?' figure on the last known region (its trail: TB.trail)
  var F = G.F, p = TB.coPos(G), hid = F.hid && F.road < 0;
  var s = '<g class="tok co tbf' + (hid ? ' hid' : '') + '" id="company" data-tap="co:' + F.loc + '" transform="translate(' + p[0] + ',' + p[1] + ')"><circle class="hit" cy="-14" r="54"/><g class="ts ico-company"><ellipse class="tokring" cy="3" rx="22" ry="9" opacity="0"/>' +
    '<g class="figs"><g class="fig f-lead" transform="scale(1.05)">' + TBP.shadow + '<ellipse rx="11" ry="4.2" fill="' + (F.hid ? '#2a2018' : '#b3161c') + '" stroke="#ffcf5a" stroke-width="2"/><g class="up"><use href="#fg-lantern"/>' +
    (hid ? '<g class="coq" transform="translate(0,-62)"><circle r="11" fill="' + TBK + '" stroke="#ffcf5a" stroke-width="2"/><path d="M-4,-3.5 Q-4,-8 0,-8 Q4.5,-8 4.5,-4 Q4.5,-1 0.5,0.5 V3" fill="none" stroke="#ffcf5a" stroke-width="2.6" stroke-linecap="round"/><circle cy="6.6" r="1.7" fill="#ffcf5a"/></g>' : '') + '</g></g></g>';
  if (F.prog > 0 && F.road < 0) s += '<g class="ico-progress" transform="translate(22,-40)"><circle r="12" fill="#ffcf5a" stroke="' + TBK + '" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14" fill="' + TBK + '"' + NUMF + '>+' + F.prog + '</text></g>';
  return s + '</g></g>';
};
// ---------------------------------------------------------------- buildings
plateSvg = function (set, x, y, col) {
  var u = TB.slotUrl('bld-' + set), BX = { strong: [58, 49, 0, -50], city: [50, 41, 4, -41], fort: [40, 40, 0, -40], town: [34, 22, -8, -22] }[set] || [34, 22, -8, -22], W = BX[0], H = BX[1], s = '<g class="bld b-' + set + '" transform="translate(' + x + ',' + (y + 10) + ')">';
  s += '<ellipse cx="2" cy="2" rx="' + (W * 0.55) + '" ry="' + (W * 0.17) + '" fill="#000" opacity=".32"/>';
  if (u) return s + '<image href="' + u + '" x="' + (-W / 2) + '" y="' + (-H) + '" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMax meet"/>' + tbFlag(BX[2], BX[3], col) + '</g>';
  var st = '#d8ccb0', st2 = '#b9ab8c';
  function tower(tx, w, h, roof) { return '<rect x="' + (tx - w / 2) + '" y="' + (-h) + '" width="' + w + '" height="' + h + '" fill="' + st + '"' + tbS(1.4) + '/><path d="M' + (tx - w / 2 - 2) + ',' + (-h) + ' L' + tx + ',' + (-h - w * 0.9) + ' L' + (tx + w / 2 + 2) + ',' + (-h) + 'Z" fill="' + roof + '"' + tbS(1.3) + '/><rect x="' + (tx - 1.5) + '" y="' + (-h + 5) + '" width="3" height="5" fill="' + TBK + '"/>'; }
  function house(hx, w, h) { return '<rect x="' + (hx - w / 2) + '" y="' + (-h) + '" width="' + w + '" height="' + h + '" fill="#e6d7b4"' + tbS(1.3) + '/><path d="M' + (hx - w / 2 - 2) + ',' + (-h) + ' L' + hx + ',' + (-h - w * 0.6) + ' L' + (hx + w / 2 + 2) + ',' + (-h) + 'Z" fill="#9a4a2a"' + tbS(1.2) + '/><rect x="' + (hx - 2) + '" y="' + (-h * 0.55) + '" width="4" height="' + (h * 0.55) + '" fill="#5a3a1c"/>'; }
  if (set === 'strong') {
    s += '<path d="M-26,0 V-14 h4 v-4 h5 v4 h5 v-4 h5 v4 h5 v-4 h5 v4 h5 v-4 h5 v4 h5 v-4 h4 V0Z" fill="' + st2 + '"' + tbS(1.4) + '/>' + tower(-24, 11, 28, col) + tower(24, 11, 28, col) + tower(0, 15, 36, col) +
      '<path d="M-5,0 v-9 q5,-6 10,0 v9z" fill="' + TBK + '"/><circle class="torch" cx="-10" cy="-11" r="2.4" fill="#ffb43a"/><circle class="torch" cx="10" cy="-11" r="2.4" fill="#ffb43a"/>' + tbFlag(0, -50, col);
  } else if (set === 'city') {
    s += '<path d="M-24,0 V-10 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 V0Z" fill="' + st2 + '"' + tbS(1.3) + '/>' + house(-13, 12, 16) + tower(4, 12, 30, col) + house(17, 11, 14) + '<circle class="torch" cx="-2" cy="-8" r="2.2" fill="#ffb43a"/>' + tbFlag(4, -41, col);
  } else if (set === 'fort') {
    s += '<path d="M-19,0 V-11 l2,-3 l2,3 l2,-3 l2,3 l2,-3 l2,3 l2,-3 l2,3 l2,-3 l2,3 l2,-3 l2,3 l2,-3 l2,3 l2,-3 l2,3 l2,-3 l1,3 V0Z" fill="#8a6a3a"' + tbS(1.2) + '/>' + tower(0, 13, 28, col) + tbFlag(0, -40, col);
  } else {
    s += house(-8, 13, 14) + house(9, 11, 11) + tbFlag(-8, -22, col);
  }
  s += '<g class="crack"><path d="M-14,-4 l3,-6 l-2,-4 l4,-6 M8,-3 l-2,-5 l3,-4 l-1,-5" fill="none" stroke="' + TBK + '" stroke-width="1.6"/></g>' +
    '<g class="fire"><path d="M-12,-12 q-4,-8 1,-14 q0,6 4,7 q1,-5 -1,-9 q8,6 3,16z" fill="#ff8a1a"/><path d="M9,-10 q-3,-6 1,-11 q0,4 3,5 q1,-4 -1,-7 q6,5 2,13z" fill="#ffc23a"/></g>';
  return s + '</g>';
};
function tbFlag(x, y, col) { return '<path d="M' + x + ',' + y + ' v-14" stroke="#4a3018" stroke-width="1.8"/><path class="flag" d="M' + x + ',' + (y - 14) + ' Q' + (x + 6) + ',' + (y - 16) + ' ' + (x + 13) + ',' + (y - 12) + ' Q' + (x + 7) + ',' + (y - 9) + ' ' + (x + 13) + ',' + (y - 5) + ' Q' + (x + 6) + ',' + (y - 7) + ' ' + x + ',' + (y - 6) + 'Z" fill="' + col + '"' + tbS(1) + '/>'; }
// ---------------------------------------------------------------- render hook: sieges, live motion, walking, casualties, captures
TB.snapNow = function (G) { var m = {}; Object.keys(G.A).forEach(function (r) { var a = G.A[r], s = armySide(a); if (s) m[r] = { s: s, n: units(a) + leaders(a) }; }); return m; };
TB.tpos = function (id) { var e = document.getElementById(id), m = e && /translate\(\s*([-\d.]+)[\s,]+([-\d.]+)\)/.exec(e.getAttribute('transform') || ''); return m ? [+m[1], +m[2]] : null; };
var _tbRender = MV.render;
MV.render = function (G, hl, viewer) {
  _tbRender.apply(this, arguments);
  try { TB.after(G); } catch (e) { if (window.console) console.warn('tabletop', e); }
};
TB.after = function (G) {
  if (!document.getElementById('tbdefs')) TB.defs();
  REGIONS.forEach(function (r) {   // a stronghold with a garrison inside and an enemy army outside is under siege: cracked, burning walls
    if (!r.set) return; var b = document.getElementById('ban-' + r.id); if (!b) return;
    var gin = G.IN[r.id] && units(G.IN[r.id]) > 0, out = G.A[r.id], sg = gin && out && armySide(out) && armySide(out) !== armySide(G.IN[r.id]);
    b.classList.toggle('besieged', !!sg);
  });
  var now = TB.snapNow(G), was = TB.snap, ev = TB.q; TB.snap = now; TB.q = [];
  var pos = {}; document.querySelectorAll('#dyn .tok.tbf[data-side]').forEach(function (g) { var t = TB.tpos(g.id); if (t) pos[g.id] = t; });
  var oldPos = TB.pos; TB.pos = pos;
  if (!was || TB.calm() || document.hidden || !ev.length) return;
  var fx = document.getElementById('tbfx'); if (!fx) return;
  var big = 0; Object.keys(now).forEach(function (r) { big += Math.abs(now[r].n - (was[r] ? was[r].n : 0)); }); if (big > 30) return;   // a jump (new game, loaded state): no motion
  ev.forEach(function (e, i) {
    if (e.k === 'move' && REG[e.from] && REG[e.to]) TB.walk(e, oldPos, pos, now, was, i * 120);
    else if (e.k === 'capture' && REG[e.rid]) TB.capture(e.rid, i * 120);
    else if (e.k === 'battle' && REG[e.to]) TB.clash(e, was, now, oldPos, i * 120);
  });
};
TB.walk = function (e, oldPos, pos, now, was, delay) {   // the moved figures walk in a line from region to region (600-900 ms, staggered)
  var s = e.s, from = oldPos['tok-' + e.from + '-' + s] || tokPos(e.from), toId = 'tok-' + e.to + '-' + s, to = pos[toId] || tokPos(e.to);
  var moved = Math.max(1, Math.min(4, (now[e.to] ? now[e.to].n : 1) - (was[e.to] && was[e.to].s === s ? was[e.to].n : 0)));
  var a = {}; a[e.from] = 1; var P = TB.pieces(s, G.A[e.to] || a), fx = document.getElementById('tbfx'), dest = document.getElementById(toId);
  if (dest) dest.style.opacity = '0';
  var dur = 600 + Math.min(300, Math.hypot(to[0] - from[0], to[1] - from[1]));
  for (var i = 0; i < moved; i++) {
    var f = P.show[i] || P.show[0]; if (!f) break;
    var g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'walker');
    g.innerHTML = '<g class="fig f-' + f.k + '" transform="scale(.76)">' + TBP.shadow + '<ellipse rx="11" ry="4.2" fill="' + (f.k === 'reg' ? SIDECOL[s] : '#e3b341') + '"/><g class="up"><g class="br"><use href="#fg-' + f.t + '" style="color:' + f.c + '"/></g></g></g>';
    fx.appendChild(g);
    var dx = (i - (moved - 1) / 2) * 9, an = g.animate([{ transform: 'translate(' + (from[0] + dx) + 'px,' + from[1] + 'px)' }, { transform: 'translate(' + (to[0] + dx) + 'px,' + to[1] + 'px)' }],
      { duration: dur, delay: delay + i * 90, easing: 'cubic-bezier(.4,.1,.4,1)', fill: 'both' });
    g.firstChild.animate([{ translate: '0 0' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 220, iterations: Math.ceil(dur / 220), delay: delay + i * 90 });
    (function (g, last) { an.onfinish = function () { g.remove(); if (last) { var d2 = document.getElementById(toId); if (d2) d2.style.opacity = ''; } }; })(g, i === moved - 1);
  }
  if (!moved && dest) dest.style.opacity = '';
  setTimeout(function () { var d3 = document.getElementById(toId); if (d3) d3.style.opacity = ''; }, delay + dur + moved * 90 + 400);   // never leave an army hidden
};
TB.clash = function (e, was, now, oldPos, delay) {   // both formations lurch toward each other; lost pieces topple one by one
  [e.to, e.from].forEach(function (r) {
    if (!REG[r]) return; var a = was[r], b = now[r], lost = a ? a.n - (b && b.s === a.s ? b.n : 0) : 0;
    var id = a ? 'tok-' + r + '-' + a.s : null, el = id && document.getElementById(id); if (el) { var fg = el.querySelector('.figs'); if (fg) fg.animate([{ translate: '0 0' }, { translate: '4px -2px' }, { translate: '-3px 0' }, { translate: '0 0' }], { duration: 420, delay: delay }); }
    if (lost > 0 && a) TB.fall(r, a.s, Math.min(4, lost), oldPos[id] || tokPos(r), delay + 300);
  });
};
TB.fall = function (rid, side, n, p, delay) {
  var fx = document.getElementById('tbfx'), col = SIDECOL[side];
  for (var i = 0; i < n; i++) {
    var g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'fallen'); g.setAttribute('transform', 'translate(' + (p[0] - 16 + i * 11) + ',' + (p[1] + 6) + ')');
    g.innerHTML = '<g class="fall" style="transform-box:fill-box;transform-origin:50% 100%"><g transform="scale(.76)"><ellipse rx="11" ry="4.2" fill="' + col + '"/><use href="#fg-' + (side === 'G' ? 'ghoul' : 'foot') + '" style="color:' + col + '"/></g></g>';
    fx.appendChild(g);
    var an = g.firstChild.animate([{ transform: 'rotate(0deg)', opacity: 1 }, { transform: 'rotate(' + (i % 2 ? -84 : 84) + 'deg)', opacity: 1, offset: 0.45 }, { transform: 'rotate(' + (i % 2 ? -84 : 84) + 'deg)', opacity: 0 }],
      { duration: 1100, delay: delay + i * 260, easing: 'ease-in', fill: 'both' });
    (function (g) { an.onfinish = function () { g.remove(); }; })(g);
    if (window.sfx) setTimeout(function () { try { sfx('hit'); } catch (x) { } }, delay + i * 260 + 400);
  }
};
TB.capture = function (rid, delay) {   // a new flag goes up, smoke rises from the taken place
  setTimeout(function () {
    var b = document.getElementById('ban-' + rid); if (b) { b.classList.remove('raise'); void b.getBBox(); b.classList.add('raise'); setTimeout(function () { b.classList.remove('raise'); }, 1400); }
    var fx = document.getElementById('tbfx'), r = REG[rid]; if (!fx || !r) return;
    for (var i = 0; i < 4; i++) {
      var c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('r', 10 + i * 3); c.setAttribute('fill', 'url(#tbsmoke)'); fx.appendChild(c);
      var an = c.animate([{ transform: 'translate(' + (r.x - 6 + i * 5) + 'px,' + (r.y - 10) + 'px) scale(.6)', opacity: 0.9 }, { transform: 'translate(' + (r.x + 4 + i * 7) + 'px,' + (r.y - 70) + 'px) scale(1.8)', opacity: 0 }], { duration: 2200, delay: i * 300, easing: 'ease-out', fill: 'both' });
      (function (c) { an.onfinish = function () { c.remove(); }; })(c);
    }
  }, delay);
};
// every event list the game plays is queued; the next map render turns it into motion (the state is already applied by then)
if (window.playEvents) { var _tbPE = playEvents; playEvents = function (evs) { try { if (evs && evs.length) TB.q = TB.q.concat(evs.filter(function (e) { return e.k === 'move' || e.k === 'capture' || e.k === 'battle'; })).slice(-12); } catch (e) { } return _tbPE.apply(this, arguments); }; }
// ---------------------------------------------------------------- the table: tilt, ribbons, long-press counts, Flat toggle
TB.ANG = function () { return innerWidth < 900 ? 34 : 38; };
TB.setTilt = function () {
  var on = !TB.flat(), b = document.getElementById('board'); document.body.classList.toggle('tb3d', on);
  var a = on ? TB.ANG() : 0; TB.up = on ? 1 / Math.cos(a * Math.PI / 180) : 1;
  document.documentElement.style.setProperty('--tbang', a + 'deg'); document.documentElement.style.setProperty('--tbup', TB.up.toFixed(3));
  var fb = document.getElementById('tbflat'); if (fb) { fb.textContent = on ? 'Flat' : '3D'; fb.setAttribute('aria-pressed', on ? 'false' : 'true'); fb.setAttribute('aria-label', on ? 'Show the board flat' : 'Tilt the board like a table'); }
  if (b && window.MV) { MV.fit(); MV.apply(); MV.labels(); }
};
var _tbInit = MV.init;
MV.init = function () {
  _tbInit.apply(this, arguments);
  var m = document.getElementById('map'), b = document.getElementById('board');
  if (m && b && !document.getElementById('tilt')) { var t = document.createElement('div'); t.id = 'tilt'; b.insertBefore(t, m); t.appendChild(m); }
  var svg = m && m.querySelector('svg'); if (svg && !document.getElementById('tbfx')) { var g = document.createElementNS(SVGNS, 'g'); g.id = 'tbfx'; g.setAttribute('pointer-events', 'none'); svg.appendChild(g); }
  TB.defs(); TB.probe();
  if (b && !document.getElementById('ribbons')) { var rb = document.createElement('div'); rb.id = 'ribbons'; rb.setAttribute('aria-hidden', 'true'); b.appendChild(rb); }
  if (b) {   // long-press an army: its count tag shows while held
    var lpT = null, lpEl = null;
    b.addEventListener('pointerdown', function (e) { var el = e.target.closest && e.target.closest('.tok.tbf'); clearTimeout(lpT); if (!el) return; lpT = setTimeout(function () { lpEl = el; el.classList.add('lp'); }, 420); }, true);
    var end = function () { clearTimeout(lpT); if (lpEl) { var x = lpEl; setTimeout(function () { x.classList.remove('lp'); }, 900); lpEl = null; } };
    b.addEventListener('pointerup', end, true); b.addEventListener('pointercancel', end, true); b.addEventListener('pointermove', function (e) { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6) clearTimeout(lpT); }, true);
  }
  TB.setTilt();
};
// the tilted board is smaller than the flat one at the same zoom (the near edge widens): fit to the projected size
// the camera under the tilt: the far (top) edge is pulled toward the middle, so the map may pan further up than the flat rule allows
TB.P = 1300; TB.SC = 0.92;
TB.flatY = function (sy, H) {   // flat board y that the tilted board shows at screen y (bisection on the CSS projection)
  var a = TB.ANG() * Math.PI / 180, cy = H / 2, py = H * 0.3, lo = -4 * H, hi = 5 * H;
  function proj(Y) { var dy = (Y - cy) * TB.SC, z = dy * Math.sin(a); return py + (cy + dy * Math.cos(a) - py) * TB.P / (TB.P - z); }
  for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (proj(m) < sy) lo = m; else hi = m; } return (lo + hi) / 2;
};
var _tbClamp = MV.clamp;
MV.clamp = function () {
  _tbClamp.apply(this, arguments); if (!TB.on()) return;
  var b = document.getElementById('board'); if (!b || !b.clientHeight) return; var H = b.clientHeight, mh = MAPH * MV.k, top = TB.flatY(2, H), bot = TB.flatY(H - 2, H);
  if (mh <= bot - top) MV.ty = top + (bot - top - mh) / 2; else MV.ty = Math.min(top, Math.max(bot - mh, MV.ty));
};
var _tbFocus = MV.focus;
MV.focus = function (rid, k, smooth) { if (!TB.on()) return _tbFocus.apply(this, arguments); _tbFocus.apply(this, arguments); };
// screen geometry under the tilt comes from the drawn region, not from the flat formula
var _tbRect = MV.rectOf;
MV.rectOf = function (rid) { if (!TB.on()) return _tbRect(rid); var e = document.getElementById('rg-' + rid); if (!e) return _tbRect(rid); var q = e.getBoundingClientRect(); return { left: q.left, top: q.top, right: q.right, bottom: q.bottom }; };
var _tbSeen = MV.seen;
MV.seen = function (rid) { if (!TB.on()) return _tbSeen(rid); var b = document.getElementById('board'), e = document.getElementById('rg-' + rid); if (!b || !e) return true; var B = b.getBoundingClientRect(), q = e.getBoundingClientRect(), x = (q.left + q.right) / 2, y = (q.top + q.bottom) / 2; return x > B.left + 30 && y > B.top + 30 && x < B.right - 30 && y < B.bottom - 30; };
// names: in the tilted view the map's own labels are hidden; the step's places get a ribbon (screen space, never tilted, >=14 px)
var _tbLabels = MV.labels;
MV.labels = function () {
  if (!TB.on()) { _tbLabels.apply(this, arguments); var rb0 = document.getElementById('ribbons'); if (rb0) rb0.innerHTML = ''; return; }
  document.querySelectorAll('#map text.mlbl').forEach(function (t) { t.classList.add('hid'); if (t._mp) t._mp.style.display = 'none'; });
  TB.ribbons();
};
TB.ribbons = function () {   // ribbons live in board space (an SVG layer at each region's centre-low point), so they pan and tilt with their region
  var lay = TB.layer('tbrib', null), rb = document.getElementById('ribbons'); if (rb && rb.innerHTML) rb.innerHTML = ''; if (!lay) return;
  if (!TB.on()) { if (lay.innerHTML) lay.innerHTML = ''; TB._rk = ''; return; }
  var list = [], simple = document.body.classList.contains('gws'), all = document.body.classList.contains('gws-all');
  if (simple && !all && window.SIMPLE && SIMPLE.fx) Object.keys(SIMPLE.fx).forEach(function (r) { if (SIMPLE.fx[r] === 1) list.push(r); });
  else { if (MV.target) list.push(MV.target); Object.keys(MV.keep || {}).forEach(function (r) { if (list.indexOf(r) < 0) list.push(r); }); if (!list.length || all) REGIONS.forEach(function (r) { if (r.set === 'strong' && list.indexOf(r.id) < 0) list.push(r.id); }); }
  var px = innerWidth < 900 ? 16 : 18, fs = px / (MV.k * TB.SC), key = list.slice(0, 12).join() + '|' + fs.toFixed(2); if (key === TB._rk) return; TB._rk = key;
  var placed = [], h = '';
  list.slice(0, 12).forEach(function (rid) {
    var r = REG[rid]; if (!r) return; var bot = -1e9; r.poly.forEach(function (q) { bot = Math.max(bot, q[1]); });
    var nm = (window.rn ? rn(rid) : r.n), w = nm.length * fs * 0.56 + fs * 1.8, hh = fs * 1.6, x = r.x, y0 = r.y + Math.max(fs * 1.6, (bot - r.y) * 0.55), y = null;
    [0, hh * 1.1, -hh * 1.1].some(function (d) { var R = { l: x - w / 2, r: x + w / 2, t: y0 + d - hh / 2, b: y0 + d + hh / 2 }; if (placed.some(function (p) { return R.l < p.r && R.r > p.l && R.t < p.b && R.b > p.t; })) return false; placed.push(R); y = y0 + d; return true; });
    if (y == null) return; var W = w / 2, H = hh / 2, n = w * 0.04;
    h += '<g class="rib" data-rid="' + rid + '" transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')"><g class="rup"><path d="M' + (-W) + ',' + (-H) + 'H' + W + 'L' + (W - n) + ',0L' + W + ',' + H + 'H' + (-W) + 'L' + (-W + n) + ',0Z" fill="url(#tbribg)" stroke="#6b4a1e" stroke-width="' + (fs * 0.1).toFixed(2) + '"/>' +
      '<text y="' + (fs * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + fs.toFixed(1) + '" font-weight="700" fill="#2a1a08" font-family="Alegreya Sans, Arial, sans-serif">' + nm + '</text></g></g>';
  });
  lay.innerHTML = '<defs><linearGradient id="tbribg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3e3b8"/><stop offset="1" stop-color="#d9c08a"/></linearGradient></defs>' + h;
};
var _tbApply = MV.apply;
MV.apply = function () { _tbApply.apply(this, arguments); if (TB.on() && !TB._rq) TB._rq = requestAnimationFrame(function () { TB._rq = 0; TB.ribbons(); }); };
addEventListener('resize', function () { if (document.getElementById('tilt')) TB.setTilt(); });
// Menu > Sound & speed: Board = Tilted table | Flat (accessibility; saved)
if (window.GX && GX.settings) { var _tbGS = GX.settings; GX.settings = function (o) { if (o && o.id === 'setd' && o.sound && !(window.PH && PH.want())) { var s0 = o.sound; o.sound = function (S) { s0(S); S.appendChild(GX.row('Board', GX.seg([['3d', 'Tilted table'], ['flat', 'Flat']], TB.flat() ? 'flat' : '3d', function (v) { try { localStorage.setItem('gw-flat', v === 'flat' ? '1' : '0'); } catch (x) { } TB.setTilt(); }, 'Board view'))); }; } return _tbGS.apply(this, arguments); }; }
// ---------------------------------------------------------------- the hero strip: the Danger track as a dark vial filling up
if (window.SIMPLE && SIMPLE.hero) {
  var _tbHero = SIMPLE.hero;
  SIMPLE.hero = function () {
    var h = _tbHero.apply(this, arguments), tn = G.F.taint, f = Math.min(1, tn / TAINT_MAX);
    var vial = '<div class="smet tbvial" role="img" aria-label="Corruption ' + tn + ' of ' + TAINT_MAX + '"><svg viewBox="0 0 120 26" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="tbliq" x1="0" x2="1"><stop offset="0" stop-color="#3b0f3f"/><stop offset="1" stop-color="#8a1c3c"/></linearGradient></defs>' +
      '<rect x="4" y="5" width="112" height="16" rx="8" fill="#120d0b" stroke="#c9b48a" stroke-width="2"/><rect x="6" y="7" width="' + (108 * f).toFixed(1) + '" height="12" rx="6" fill="url(#tbliq)"/>' +
      (function () { var t = ''; for (var i = 1; i < TAINT_MAX; i++) t += '<path d="M' + (6 + 108 * i / TAINT_MAX).toFixed(1) + ',8 v' + (i % 4 ? 3 : 6) + '" stroke="#c9b48a" stroke-width="1" opacity=".55"/>'; return t; })() +
      '<rect x="10" y="8" width="96" height="3" rx="1.5" fill="#fff" opacity=".18"/></svg></div>';
    return h.replace(/<div class="smet">[\s\S]*?<\/div>/, vial);
  };
}
// ---------------------------------------------------------------- the battle scene: two formations of the same miniatures face off; lost ones topple
if (window.SIMPLE && SIMPLE.scene) {
  var _tbScene = SIMPLE.scene;
  SIMPLE.scene = function () {
    var B = window.G && G.pend && G.pend.h === 'battle' ? G.pend.d : null;
    if (B) try { var ar = bArmies(G, B); TB.bat = { a: JSON.parse(JSON.stringify(ar.att)), d: JSON.parse(JSON.stringify(ar.def)), as: B.as, ds: B.ds }; } catch (e) { }
    var r = _tbScene.apply(this, arguments); try { TB.sceneFigs(); } catch (e) { } return r;
  };
}
function tbArmy(side, u, e, l) { var o = {}; o[side === 'D' ? 'au' : 'sh'] = [Math.max(0, u - e), e, l || 0]; return o; }
TB.sceneFigs = function () {
  var el = document.getElementById('sscene'); if (!el || !el.classList.contains('on') || !SIMPLE.sb) return; var sb = SIMPLE.sb;
  if (!TB.bat || TB.bat.as !== sb.as) TB.bat = { as: sb.as, ds: sb.ds, syn: 1 };   // a scene opened without the battle question (a jump): build the armies from its counts
  var meA = SIMPLE.sb.as === UI.side;
  el.querySelectorAll('.sarmy').forEach(function (box, i) {
    var att = i === 0 ? meA : !meA, army = att ? TB.bat.a : TB.bat.d, side = att ? TB.bat.as : TB.bat.ds, sun = box.querySelector('.sun'); if (!sun || (!army && !TB.bat.syn)) return;
    var lost = sun.querySelectorAll('.plost').length; if (TB.bat.syn) army = att ? tbArmy(sb.as, sb.ua + lost, sb.ea, sb.la) : tbArmy(sb.ds, sb.ud + lost, sb.ed, sb.ld);
    var P = TB.pieces(side, army), show = P.all.slice(0, 8), X = [-45, -15, 15, 45], s = '';
    var it = show.map(function (f, j) { var row = j < 4 ? Math.min(4, show.length) : show.length - 4, c = j < 4 ? j : j - 4; return { f: f, x: (c - (row - 1) / 2) * 30, y: j < 4 ? 14 : -6, j: j }; }).sort(function (a, b) { return a.y - b.y; });
    it.forEach(function (o) {
      var f = o.f, down = o.j >= show.length - lost, d = 700 + (show.length - 1 - o.j) * 220;
      s += '<g transform="translate(' + o.x + ',' + o.y + ') scale(' + (f.k === 'lead' ? 1.12 : f.k === 'elite' ? 1.02 : 0.92) + ')"><g class="' + (down ? 'tbl' : '') + '"' + (down ? ' style="animation-delay:' + d + 'ms"' : '') + '>' + TBP.shadow +
        '<ellipse rx="11" ry="4.2" fill="' + (f.k === 'reg' ? SIDECOL[side] : '#e3b341') + '" stroke="' + TBK + '" stroke-width="1.2"/><use href="#fg-' + f.t + '" style="color:' + f.c + '"/></g></g>';
    });
    var more = P.n - show.length;
    var keep = Array.prototype.slice.call(sun.querySelectorAll('.uic.plost'));   // roll.js reveals losses one by one through these: keep them (hidden), figures follow
    sun.classList.add('tbsun');
    sun.innerHTML = '<svg viewBox="-66 -66 132 90" aria-label="' + P.n + ' pieces" role="img"><g' + (i === 1 ? ' transform="scale(-1,1)"' : '') + '>' + s + '</g>' + (more > 0 ? '<text x="58" y="20" text-anchor="end" font-size="15" fill="#fff" stroke="' + TBK + '" stroke-width="3" paint-order="stroke"' + NUMF + '>+' + more + '</text>' : '') + '</svg>';
    if (keep.length) {
      var hid = document.createElement('span'); hid.className = 'tbkeep'; keep.forEach(function (u) { hid.appendChild(u); }); sun.appendChild(hid);
      var figs = Array.prototype.slice.call(sun.querySelectorAll('.tbl'));
      figs.sort(function (a, b) { return parseFloat(a.style.animationDelay) - parseFloat(b.style.animationDelay); });
      keep.forEach(function (u, k) {
        var f = figs[k]; if (!f) return; var sync = function () { if (u.classList.contains('rpend')) { f.classList.add('hold'); f.classList.remove('go'); } else if (f.classList.contains('hold')) { f.classList.remove('hold'); f.classList.add('go'); } };
        sync(); new MutationObserver(sync).observe(u, { attributes: true, attributeFilter: ['class'] });
      });
    }
  });
};
// ---------------------------------------------------------------- R1: the chapter goal on the board, big moments, the lantern's trail, clean outlines
// Public hook for the pacing (pace.js / ui.js): TB.moment(kind, arg) -> ms plays a 1.5-2 s board moment ('war' nation id, 'win', 'reveal')
// and returns its length (0 under ?fast=1 / nofx / reduced motion / skip). TB.busy() -> ms left of the running moment. The rival's next
// move (aiStep), the auto Continue (PACE.go) and the end card (showResult) wait for TB.busy() through the small wrappers at the end of this file.
TB.layer = function (id, before) {   // a <g> of ours inside the map svg (no taps), before the element with id `before` or on top
  var svg = document.querySelector('#map svg'); if (!svg) return null; var g = document.getElementById(id); if (g) return g;
  g = document.createElementNS(SVGNS, 'g'); g.id = id; g.setAttribute('pointer-events', 'none'); var b = before && document.getElementById(before);
  if (b && b.parentNode === svg) svg.insertBefore(g, b); else svg.appendChild(g); if (id === 'tbrib') TB._rk = ''; return g;
};
TB.cap = function (n) { var s = null, c = null; REGIONS.forEach(function (r) { if (r.nat !== n) return; if (r.set === 'strong' && !s) s = r.id; if (r.set === 'city' && !c) c = r.id; }); return s || c; };
TB.p0 = {};   // the steps each goal nation needed (the most seen this chapter): progress = needed - left
TB.goalInfo = function (G) {
  var g = G && G.scn && G.scn.goal; if (!g) return null;
  var me = G.scn.side, out = { k: g.k, marks: [], parts: [] }, i;
  if (TB.p0.id !== G.scn.id) TB.p0 = { id: G.scn.id };
  switch (g.k) {
    case 'war': (g.nats || [g.nat]).forEach(function (n) { var s = G.pol[n].s, t = TB.p0[n] = Math.max(TB.p0[n] || 0, s, 1), c = TB.cap(n); out.parts.push(NATIONS[n].short + ' ' + (t - s) + '/' + t); if (c) out.marks.push({ rid: c, nat: n, done: t - s, tot: t, ok: s === 0 }); }); break;
    case 'take': case 'hold': i = 0; g.rids.forEach(function (r) { var ok = controller(G, r) === me; if (ok) i++; out.marks.push({ rid: r, ok: ok }); }); out.parts.push((g.k === 'take' ? 'Taken ' : 'Held ') + i + '/' + (g.n || g.rids.length)); break;
    case 'clear': i = !armyAt(G, g.rid, other(me)); out.marks.push({ rid: g.rid, ok: i }); out.parts.push(i ? 'Army gone' : 'Army still there'); break;
    case 'walk': out.parts.push('Steps ' + Math.min(g.n, window.CAMPX ? CAMPX.walked(G) : (G.scn.walk || 0) + (G.F.moved || 0)) + '/' + g.n); break;   // same count as the win test (campaign.js X.walked)
    case 'road': out.parts.push(G.F.road < 0 ? 'Not on the road yet' : g.n > 0 ? 'Road step ' + G.F.road + '/' + g.n : 'On the road'); break;
    case 'taint': out.parts.push((g.own ? 'Your hunts ' : 'Corruption ') + CAMPX.tv(G, g) + '/' + g.n); break;
    case 'safe': out.parts.push('Corruption ' + G.F.taint + ', lose at ' + g.n); break;
    case 'vp': out.parts.push('Points ' + vpOf(G, me) + '/' + g.n); break;
    case 'kill': out.parts.push('Struck down ' + CAMPX.kv(G, g) + '/' + g.n); break;
    case 'catch': out.parts.push('Caught ' + ((G.scn && G.scn.cg) || 0) + '/' + g.n + ' turns'); break;
  }
  return out;
};
TB.goalDraw = function (G) {   // a glowing outline on each goal region (inner stroke), a war-track pip plaque on a goal nation's capital, a goal banner on a place
  var lay = TB.layer('tbgoal', 'dyn'); if (!lay) return; var gi = TB.goalInfo(G), h = '';
  if (gi) gi.marks.forEach(function (m) {
    var r = REG[m.rid]; if (!r) return; var d = polyD(r.poly), col = m.nat ? NATIONS[m.nat].col : '#ffd95a';
    h += '<clipPath id="tbgc-' + m.rid + '"><path d="' + d + '"/></clipPath><path class="tbgr' + (m.ok ? ' ok' : '') + '" d="' + d + '" clip-path="url(#tbgc-' + m.rid + ')"/>';
    var x = r.x, y = r.y + (r.set ? 38 : 26), s = '';
    if (m.nat) {   // the war track: one pip per step, filled = done
      var w = m.tot * 21 + 36; s = '<rect x="' + (-w / 2) + '" y="-32" width="' + w + '" height="32" rx="16" fill="' + TBK + '" stroke="' + (m.ok ? '#9be27a' : '#ffd95a') + '" stroke-width="2.5"/>' +
        '<path d="M' + (-w / 2 + 12) + ',-7 v-19 l12,4.5 l-12,4.5" fill="' + col + '" stroke="#f4ead2" stroke-width="1.2"/>';
      for (var i = 0; i < m.tot; i++) s += '<circle cx="' + (-w / 2 + 38 + i * 21) + '" cy="-16" r="7" fill="' + (i < m.done ? '#ffd95a' : 'none') + '" stroke="#ffd95a" stroke-width="2.2"/>';
    } else {   // a goal banner: pole, gold pennant, star
      x = r.x + (r.set ? -34 : 0); y = r.y + (r.set ? 10 : 18);
      s = '<path d="M0,0 V-44" stroke="#4a3018" stroke-width="2.4"/><path class="flag" d="M0,-44 H22 L17,-36 L22,-28 H0Z" fill="' + (m.ok ? '#9be27a' : '#ffd95a') + '" stroke="' + TBK + '" stroke-width="1.4"/>' +
        '<path d="M8,-40 l1.6,3.4 3.6,.4 -2.7,2.4 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.7,-2.4 3.6,-.4z" fill="' + TBK + '"/><ellipse rx="6" ry="2.4" fill="' + TBK + '"/>';
    }
    h += '<g class="tbgm" data-rid="' + m.rid + '" transform="translate(' + x + ',' + y + ')"><g class="tbps">' + s + '</g></g>';
  });
  if (lay._h !== h) { lay._h = h; lay.innerHTML = h; }
};
TB.path = function (from, to, n) {   // up to n regions from `from`: the shortest way to `to`, else the way toward the gates (where the lantern goes)
  var out = [], cur = from, seen = {}; seen[from] = 1;
  if (to && to !== from && REG[to]) { var prev = {}, q = [from], f = {}; f[from] = 1; while (q.length && !f[to]) { var x = q.shift(); (REG[x].adj || []).forEach(function (y) { if (!f[y] && REG[y]) { f[y] = 1; prev[y] = x; q.push(y); } }); }
    if (f[to]) { var p = [to]; while (p[0] !== from) p.unshift(prev[p[0]]); return p.slice(1, n + 1); } }
  for (var i = 0; i < n; i++) { var best = null; (REG[cur].adj || []).forEach(function (y) { if (!REG[y] || seen[y] || !window.DIST || !DIST[y]) return; if (!best || gateDist(y) < gateDist(best)) best = y; }); if (!best) break; seen[best] = 1; out.push(best); cur = best; }
  return out;
};
TB.trail = function (G) {   // hidden lantern: one ghost-footprint token per step walked, along its way; a rest/heal highlight shows the figure where it would rest
  var lay = TB.layer('tbtrail', 'dyn'); if (!lay) return; var F = G.F, h = '';
  if (F.hid && F.road < 0 && REG[F.loc]) {
    var hl = (MV.hl && MV.hl.regions) || [], rest = G.phase === 'company' ? hl.filter(function (r) { return r !== F.loc && REG[r]; }) : [];
    if (F.prog > 0) {
      var path = TB.path(F.loc, rest[0], F.prog), pts = [TB.coPos(G)].concat(path.map(function (r) { return [REG[r].x, REG[r].y + 16]; }));
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90;
        h += '<path d="M' + a[0] + ',' + a[1] + 'L' + b[0] + ',' + b[1] + '" stroke="#2a1a08" stroke-width="3.5" stroke-dasharray="2 10" stroke-linecap="round" opacity=".6" fill="none"/>' +
          '<g class="tbfoot' + (i === pts.length - 1 ? ' new' : '') + '" transform="translate(' + b[0] + ',' + b[1] + ') rotate(' + ang.toFixed(0) + ') scale(1.5)"><ellipse cx="-5" cy="3" rx="3.8" ry="6.8" fill="#2a1a08" stroke="#ffe7a8" stroke-width="1.6"/><ellipse cx="5" cy="-6" rx="3.8" ry="6.8" fill="#2a1a08" stroke="#ffe7a8" stroke-width="1.6"/></g>';
      }
    }
    rest.slice(0, 2).forEach(function (r) { var p = TB.coPos(G, r); h += '<g class="tbghost" transform="translate(' + p[0] + ',' + p[1] + ')"><g class="fig"><ellipse rx="11" ry="4.2" fill="#2a2018" stroke="#ffcf5a" stroke-width="2"/><g class="up"><use href="#fg-lantern"/></g></g></g>'; });
  }
  if (lay._h !== h) { lay._h = h; lay.innerHTML = h; }
};
TB.clips = function () {   // highlighted regions draw their outline inside their own shape, so two outlines never overlap on one border
  var defs = TB.layer('tbclips', null); if (!defs) return; var rs = ((MV.hl && MV.hl.regions) || []).filter(function (r) { return REG[r]; }), t = MV.target, key = rs.join() + '|' + t;
  var gl = document.querySelectorAll('#dyn path.rgglow'), pu = document.getElementById('pulse');
  if (defs._k !== key) { defs._k = key; var h = ''; rs.concat(t ? [t] : []).forEach(function (r) { h += '<clipPath id="tbcl-' + r + '"><path d="' + polyD(REG[r].poly) + '"/></clipPath>'; }); defs.innerHTML = h; }
  Array.prototype.forEach.call(gl, function (p, i) { if (rs[i]) { p.setAttribute('clip-path', 'url(#tbcl-' + rs[i] + ')'); p.classList.add('tbin'); } });
  if (pu) { if (t && REG[t]) { pu.setAttribute('clip-path', 'url(#tbcl-' + t + ')'); pu.classList.add('tbin'); } else pu.removeAttribute('clip-path'); }
};
// ---- big moments
TB.until = 0;
TB.busy = function () { return Math.max(0, TB.until - Date.now()); };
TB.hold = function (ms) { TB.until = Math.max(TB.until, Date.now() + ms); return ms; };
TB.moment = function (kind, a) {
  if (TB.calm() || document.hidden || (window.SIMPLE && SIMPLE.skip) || !document.getElementById('tbfx')) return 0;
  try { var ms = kind === 'war' ? TB.mWar(a) : kind === 'win' ? TB.mWin() : kind === 'reveal' ? TB.mWalk(a.from, a.to, a.hop) : 0; return ms ? TB.hold(ms) : 0; } catch (e) { return 0; }
};
TB.mWar = function (n) {   // a nation goes to war: its regions flash its colour, its figures rise, a horn, its banner goes up
  var N = NATIONS[n]; if (!N) return 0; var fx = document.getElementById('tbfx'), regs = REGIONS.filter(function (r) { return r.nat === n; }), cap = TB.cap(n);
  if (cap && !MV.seen(cap)) MV.focus(cap, 0, true);
  regs.forEach(function (r) {
    var p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', polyD(r.poly)); p.setAttribute('fill', N.col); p.setAttribute('stroke', '#ffe7a8'); p.setAttribute('stroke-width', '4'); fx.appendChild(p);
    var an = p.animate([{ opacity: 0 }, { opacity: 0.75 }, { opacity: 0.2 }, { opacity: 0.7 }, { opacity: 0 }], { duration: 1700, easing: 'ease-in-out', fill: 'both' }); an.onfinish = function () { p.remove(); };
    ['tok-' + r.id + '-D', 'tok-' + r.id + '-in-D'].forEach(function (id, j) { var e = document.getElementById(id), f = e && e.querySelector('.figs'); if (f) f.animate([{ translate: '0 30px', opacity: 0 }, { translate: '0 -8px', opacity: 1, offset: 0.7 }, { translate: '0 0', opacity: 1 }], { duration: 800, delay: 150 + j * 120, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); });
  });
  if (cap) { var b = document.getElementById('ban-' + cap); if (b) { b.classList.remove('raise'); void b.getBBox(); b.classList.add('raise'); setTimeout(function () { b.classList.remove('raise'); }, 1400); } TB.burst(REG[cap].x, REG[cap].y - 20, N.col, 0); }
  try { sfx('horn'); } catch (e) { }
  return 1700;
};
TB.burst = function (x, y, col, delay) {   // rings and sparks fly out from a point
  var fx = document.getElementById('tbfx'); if (!fx) return;
  for (var i = 0; i < 3; i++) { var c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 20); c.setAttribute('fill', 'none'); c.setAttribute('stroke', i ? '#ffd95a' : col); c.setAttribute('stroke-width', 6); fx.appendChild(c);
    var an = c.animate([{ r: '10px', opacity: 1 }, { r: (90 + i * 40) + 'px', opacity: 0 }], { duration: 1100, delay: delay + i * 220, easing: 'ease-out', fill: 'both' }); (function (c) { an.onfinish = function () { c.remove(); }; })(c); }
  for (var k = 0; k < 10; k++) { var s = document.createElementNS(SVGNS, 'path'), a = k * Math.PI / 5; s.setAttribute('d', 'M0,-7 L2,-2 7,0 2,2 0,7 -2,2 -7,0 -2,-2Z'); s.setAttribute('fill', k % 2 ? '#fff4c2' : '#ffd95a'); fx.appendChild(s);
    var an2 = s.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.4)', opacity: 1 }, { transform: 'translate(' + (x + Math.cos(a) * 110) + 'px,' + (y + Math.sin(a) * 80 - 30) + 'px) scale(1.3) rotate(90deg)', opacity: 0 }], { duration: 1200, delay: delay + 120, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }); (function (s) { an2.onfinish = function () { s.remove(); }; })(s); }
};
TB.mWalk = function (from, to, hop) {   // the lantern-bearer walks from one spot to another (reveal, rest, the road), hopping
  var e = document.getElementById('company'); if (!e || !from || !to) return 0; var d = Math.hypot(to[0] - from[0], to[1] - from[1]); if (d < 4 && !hop) return 0;
  var dur = 700 + Math.min(500, d * 1.2);
  e.animate([{ transform: 'translate(' + from[0] + 'px,' + from[1] + 'px)' }, { transform: 'translate(' + to[0] + 'px,' + to[1] + 'px)' }], { duration: dur, easing: 'cubic-bezier(.4,.1,.4,1)' });
  var f = e.querySelector('.figs'); if (f) f.animate([{ translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 0' }], { duration: 260, iterations: Math.ceil(dur / 260) });
  return dur + 150;
};
TB.mWin = function () {   // a chapter win: the lantern takes its last step (or the goal places light up), then a gold flourish, before the end card
  var G = window.G, gi = TB.goalInfo(G), pts = [], e = document.getElementById('company'), co = TB.tpos('company');
  if (gi && gi.marks.length) gi.marks.forEach(function (m) { if (REG[m.rid]) pts.push([REG[m.rid].x, REG[m.rid].y - 20]); });
  if (!pts.length && co) pts.push([co[0], co[1] - 30]);
  if (!pts.length) return 0;
  if (!MV.seen(gi && gi.marks[0] ? gi.marks[0].rid : G.F.loc)) MV.focus(gi && gi.marks[0] ? gi.marks[0].rid : G.F.loc, 0, true);
  var w = 0; if (e && co && (!gi || !gi.marks.length)) { w = TB.mWalk([co[0] - 34, co[1] + 8], co, 1); }
  pts.slice(0, 3).forEach(function (p, i) { TB.burst(p[0], p[1], '#fff4c2', w * 0.6 + i * 180); });
  return Math.max(1800, w + 1300);
};
// ---- watching the state: a nation reaching war, the chapter won, the lantern moving
TB.watch = function (G) {
  var F = G.F, pol = {}; NAT_ORDER.forEach(function (n) { pol[n] = G.pol[n].s; });
  var now = { g: G, pol: pol, loc: F.loc, hid: F.hid, road: F.road, p: TB.tpos('company'), win: !!G.win }, was = TB.st; TB.st = now;
  if (!was || was.g !== G) return;
  NAT_ORDER.forEach(function (n) { if (was.pol[n] > 0 && pol[n] === 0) TB.moment('war', n); });
  if ((was.loc !== now.loc || was.road !== now.road) && was.p && now.p) TB.moment('reveal', { from: was.p, to: now.p });
  if (!was.win && G.win && G.scn && G.win.side === G.scn.side) TB.moment('win');
};
var _tbAfter = TB.after;
TB.after = function (G) {
  if (!document.getElementById('tbdefs')) TB.defs();
  try { TB.goalDraw(G); TB.trail(G); TB.clips(); TB.watch(G); } catch (e) { if (window.console) console.warn('tabletop goal', e); }
  if (window.showResult && !showResult._tb) { var sr = showResult; showResult = function () { var w = TB.busy(); if (w > 0) { later(showResult, w + 100); return; } return sr.apply(this, arguments); }; showResult._tb = 1; }
  return _tbAfter.apply(this, arguments);
};
var _tbSetT = MV.setTarget;
MV.setTarget = function () { _tbSetT.apply(this, arguments); try { TB.clips(); } catch (e) { } };
// the pace waits for a running moment: the rival's next move, and the auto Continue of a rival beat
if (window.aiStep) { var _tbAi = aiStep; aiStep = function () { var w = TB.busy(); if (w > 0 && !UI.fast) { later(aiStep, w); return; } return _tbAi.apply(this, arguments); }; }
if (window.PACE && PACE.go) { var _tbGo = PACE.go; PACE.go = function (skip) { var w = TB.busy(); if (w > 0 && !skip && window.SIMPLE && SIMPLE.pending === 'beat') { clearTimeout(PACE.gt); PACE.gt = setTimeout(PACE.go, w); return; } return _tbGo.apply(this, arguments); }; }
// the goal chip: the chapter goal with its progress ('To war: Anatol 1/3 · Chaldon Smiths 0/3')
if (window.SIMPLE && SIMPLE.hero) {
  var _tbHero2 = SIMPLE.hero;
  SIMPLE.hero = function () {
    var h = _tbHero2.apply(this, arguments), gi = null; try { gi = TB.goalInfo(G); } catch (e) { }
    if (!gi || !gi.parts.length) return h;
    return h.replace(/<p class="sgoal">([\s\S]*?)<\/p>/, function (m, inner) { if (gi.k === 'war') inner = inner.replace(/·\s*Bring [\s\S]*$/, '· To war:'); else inner = inner.replace(/ (by|until) the end of turn \d+\.?\s*$/, '') + ' ·';
      return '<p class="sgoal">' + inner + ' ' + gi.parts.map(function (t) { return '<span class="tbprog">' + t + '</span>'; }).join(' · ') + '</p>'; });
  };
}
