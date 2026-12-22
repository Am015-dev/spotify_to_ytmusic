/* Gloamwar map view: a woodcut-and-ink map on aged parchment (SVG). Static layer drawn once; tokens and highlights redrawn on render.
   Pan with one finger, pinch or wheel to zoom, tap a region or a token. MV.render(G, hl) ; MV.focus(rid) ; MV.onTap = fn(kind, rid). */
var MV = { k: 0.4, tx: 0, ty: 0, minK: 0.3, maxK: 2.6, onTap: null, hl: null, keep: {}, target: null };
var OWN = { D: '#4f6f9e', G: '#9a4034', N: '#b3a47c' }, OWNS = { D: '#22304e', G: '#3a120c' };   // side colours: Empire lapis edged purple, Night Court deep red edged black, neutral muted
var SVGNS = 'http://www.w3.org/2000/svg';
var KILN = [872, 958];
var ROAD_PTS = null;
/* The board lies the way the screen does: upright (as genmap.js drew it) on a phone, turned a quarter to the left on a wide screen, where the
   Empire is at the left, the Furnace at the right and the sea along my edge. layBoard(w): w = its width in map units, 0 = upright.
   Only coordinates change (always from the original drawing), never a region, a border or a rule. */
var BOARD0 = (function () {
  var c = function (a) { return a.map(function (q) { return q.slice(); }); };
  return { coast: c(COAST), lakes: LAKES.map(c), mts: MOUNTAINS.map(function (m) { return c(m.pts); }), rivers: RIVERS.map(function (r) { return c(r.pts); }), reg: REGIONS.map(function (r) { return [r.x, r.y, c(r.poly)]; }),
    road: [[788, 800], [812, 850], [836, 885], [858, 915], [866, 938]], kiln: KILN.slice() };
})();
var BOARD_H = 860, BOARD_TOP = 44;   // the wide board's height, with a strip of sea for the figures that stand at its far edge
function layBoard(w) {
  var f = w ? function (q) { return [Math.round(q[1] * w / 1400), Math.round(BOARD_TOP + (1000 - q[0]) * (BOARD_H - BOARD_TOP) / 1000)]; } : function (q) { return q.slice(); };
  MAPW = w || 1000; MAPH = w ? BOARD_H : 1400; MV.laid = w || 0;
  COAST = BOARD0.coast.map(f); LAKES = BOARD0.lakes.map(function (l) { return l.map(f); }); KILN = f(BOARD0.kiln); ROAD_PTS = roadPts();
  MOUNTAINS.forEach(function (m, i) { m.pts = BOARD0.mts[i].map(f); }); RIVERS.forEach(function (r, i) { r.pts = BOARD0.rivers[i].map(f); });
  REGIONS.forEach(function (r, i) { var b = BOARD0.reg[i], q = f(b); r.x = q[0]; r.y = q[1]; r.poly = b[2].map(f); });
}
function icoPath(name, x, y, size, fill, extra) { var s = size / 512; return '<path d="' + ICONS[name] + '" transform="translate(' + (x - size / 2).toFixed(1) + ',' + (y - size / 2).toFixed(1) + ') scale(' + s.toFixed(4) + ')" fill="' + (fill || '#1f1812') + '"' + (extra || '') + '/>'; }
function smoothPath(pts) { var d = 'M' + pts[0][0] + ',' + pts[0][1]; for (var i = 0; i < pts.length - 1; i++) { var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ',' + p2[1]; } return d; }
function polyD(p) { return 'M' + p.map(function (q) { return q[0] + ',' + q[1]; }).join('L') + 'Z'; }
/* Map language (owner will replace art; shapes and colours carry the meaning):
   region fill = nation colour (Dawn cool, Gloam warm), thick dark border between nations; settlement plate colour = who holds it now;
   army = round token with a big white number (blue Dawn, red Gloam); hero/minion = shield; Lantern = lantern disc. Every shape has a class ico-* listed in LEGEND. */
var TINT = { gr: '#86b86c', df: '#6fb8ab', au: '#a993cc', hl: '#c4d77c', va: '#ecc865', pt: '#c45a52', cv: '#a07cc4', sh: '#e8935a' };
var SIDECOL = { D: '#1f4f9a', G: '#8e1b1b' };
var LAND = '#cfc49a', SEA = '#2a5468';
function mapStatic() {
  var h = [];
  h.push('<defs>');
  h.push('<pattern id="tex" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1.1" fill="#000" opacity=".10"/><circle cx="10" cy="9" r="0.9" fill="#fff" opacity=".10"/><circle cx="6" cy="12" r="0.7" fill="#000" opacity=".08"/></pattern>');
  h.push('<pattern id="waves" width="40" height="18" patternUnits="userSpaceOnUse"><path d="M0,9 q5,-5 10,0 t10,0" fill="none" stroke="#9cc2dc" stroke-width="1.2" opacity=".22"/></pattern>');
  if (window.GWIMG) h.push('<pattern id="terr" width="400" height="400" patternUnits="userSpaceOnUse"><image href="' + GWIMG.terrain + '" width="400" height="400"/></pattern>');
  h.push('<radialGradient id="gD" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#5b84d6"/><stop offset=".6" stop-color="#1f4f9a"/><stop offset="1" stop-color="#2a0d38"/></radialGradient><radialGradient id="gG" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#d4473f"/><stop offset=".6" stop-color="#8e1b1b"/><stop offset="1" stop-color="#1a0406"/></radialGradient><radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0f05" stop-opacity=".55"/></radialGradient>');
  h.push('<clipPath id="land"><path d="' + polyD(COAST) + '"/></clipPath>');
  h.push('</defs>');
  h.push('<rect width="' + MAPW + '" height="' + MAPH + '" fill="' + SEA + '"/><rect width="' + MAPW + '" height="' + MAPH + '" fill="url(#waves)"/>');
  h.push('<path d="' + polyD(COAST) + '" fill="none" stroke="#9cc2dc" stroke-width="22" opacity=".18" stroke-linejoin="round"/>');
  h.push('<g clip-path="url(#land)" id="cells">');
  REGIONS.forEach(function (r) { h.push('<path class="rg" data-tap="r:' + r.id + '" id="rg-' + r.id + '" d="' + polyD(r.poly) + '" fill="' + (r.nat ? TINT[r.nat] : LAND) + '" stroke="#14100c" stroke-width="1.6" stroke-opacity=".55"/>'); });
  h.push('<rect width="' + MAPW + '" height="' + MAPH + '" fill="url(#tex)" pointer-events="none"/>');
  if (window.GWIMG) h.push('<rect class="terr" width="' + MAPW + '" height="' + MAPH + '" fill="url(#terr)" pointer-events="none" style="mix-blend-mode:multiply" opacity=".78"/>');
  h.push('</g>');
  var LKP = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Cfilter id='p' x='0' y='0' width='1' height='1'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .011' numOctaves='4' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .32 0 0 0 0 .17 0 0 0 1.1 -.35'/%3E%3C/filter%3E%3Crect width='600' height='600' filter='url(%23p)'/%3E%3C/svg%3E";   // painted-paper grain (look.css), one cached tile
  h.push('<pattern id="lkpaper" width="600" height="600" patternUnits="userSpaceOnUse"><image href="' + LKP + '" width="600" height="600"/></pattern>');
  h.push('<rect class="lkpaper" width="' + MAPW + '" height="' + MAPH + '" fill="url(#lkpaper)" pointer-events="none" style="mix-blend-mode:multiply" opacity=".6"/>');
  LAKES.forEach(function (l) { h.push('<path d="' + polyD(l) + '" fill="' + SEA + '" stroke="#0d0a07" stroke-width="3"/><path d="' + polyD(l) + '" fill="url(#waves)"/>'); });
  // nation borders: thick dark line where the nation changes
  var seen = {};
  REGIONS.forEach(function (r) {
    for (var i = 0; i < r.poly.length; i++) {
      var a = r.poly[i], b = r.poly[(i + 1) % r.poly.length], key = [a, b].map(String).sort().join('|'); if (seen[key]) { var o = seen[key]; if (o.nat !== r.nat) h.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#2a1a0c" stroke-width="3.4" stroke-opacity=".85" stroke-linecap="round" clip-path="url(#land)" pointer-events="none"/>'); continue; }
      seen[key] = r;
    }
  });
  h.push('<path d="' + polyD(COAST) + '" fill="none" stroke="#2a1a0c" stroke-width="4" stroke-linejoin="round" pointer-events="none"/>');
  h.push('<rect width="' + MAPW + '" height="' + MAPH + '" fill="url(#vig)" pointer-events="none"/>');
  RIVERS.forEach(function (rv) { var d = smoothPath(rv.pts); h.push('<path class="ico-river" d="' + d + '" fill="none" stroke="#0d0a07" stroke-width="8" stroke-linecap="round" clip-path="url(#land)" pointer-events="none"/><path d="' + d + '" fill="none" stroke="#6fb0dc" stroke-width="4.4" stroke-linecap="round" clip-path="url(#land)" pointer-events="none"/>'); });
  // mountain walls: impassable
  MOUNTAINS.forEach(function (m) { for (var i = 1; i < m.pts.length; i++) { var a = m.pts[i - 1], b = m.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 22)); for (var j = 0; j <= n; j++) { var t = j / n; h.push(peak(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 30)); } } });
  // the Ashen Road: 5 numbered steps to the Kiln
  ROAD_PTS = roadPts();
  h.push('<path d="' + smoothPath([[REG.blackgate.x, REG.blackgate.y]].concat(ROAD_PTS)) + '" fill="none" stroke="#ffcf5a" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round" pointer-events="none"/>');
  h.push('<path d="' + smoothPath([[REG.wraithpass.x, REG.wraithpass.y], ROAD_PTS[1], ROAD_PTS[2]]) + '" fill="none" stroke="#ffcf5a" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round" pointer-events="none"/>');
  ROAD_PTS.forEach(function (p, i) { if (i < ROAD_PTS.length - 1) h.push('<g class="ico-road" data-tap="k:road" pointer-events="all"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#1a1410" stroke="#ffcf5a" stroke-width="3"/><text x="' + p[0] + '" y="' + (p[1] + 6) + '" text-anchor="middle" font-size="17" font-weight="700" fill="#ffcf5a" font-family="Arial, sans-serif" pointer-events="none">' + (i + 1) + '</text></g>'); });
  h.push('<g class="ico-kiln" data-tap="k:kiln" pointer-events="all"><circle cx="' + KILN[0] + '" cy="' + KILN[1] + '" r="40" fill="#1a1410" stroke="#ff7a1a" stroke-width="5"/>' + icoPath('volcano', KILN[0], KILN[1], 56, '#ff7a1a', ' pointer-events="none"') + '</g>');
  // settlement plates (drawn in MV.render: their colour follows who holds them)
  REGIONS.forEach(function (r) { if (r.set) h.push('<g id="ban-' + r.id + '"></g>'); });
  // labels: small, high-contrast; minor ones only when zoomed in
  REGIONS.forEach(function (r) {
    var major = !!r.set || ['whisperwood', 'cinderplain'].indexOf(r.id) >= 0, c = setPos(r), fs = r.set === 'strong' ? 26 : r.set === 'city' ? 24 : major ? 22 : 18;
    var y = r.set ? c[1] + (r.set === 'strong' ? 50 : 44) : r.y + 34;
    h.push('<text class="mlbl' + (major ? '' : ' minor') + '" data-rid="' + r.id + '" data-set="' + (r.set || '') + '" style="--b:' + fs + '" data-x="' + (r.set ? c[0] : r.x) + '" x="' + (r.set ? c[0] : r.x) + '" y="' + y + '" font-size="' + fs + '" text-anchor="middle">' + r.n + '</text>');
  });
  return h.join('');
}
function roadPts() { return BOARD0.road.map(function (q) { return MV.laid ? [Math.round(q[1] * MV.laid / 1400), Math.round(BOARD_TOP + (1000 - q[0]) * (BOARD_H - BOARD_TOP) / 1000)] : q; }).concat([KILN]); }
function peak(x, y, s) {
  var l = x - s * 0.55, r = x + s * 0.55, t = y - s * 0.7, b = y + s * 0.3;
  return '<g class="ico-mountain" pointer-events="none"><path d="M' + l + ',' + b + ' L' + x + ',' + t + ' L' + r + ',' + b + 'Z" fill="#8d8a83" stroke="#0d0a07" stroke-width="2.6" stroke-linejoin="round"/><path d="M' + x + ',' + t + ' L' + r + ',' + b + ' L' + x + ',' + b + 'Z" fill="#5f5c57"/><path d="M' + (x - s * 0.16) + ',' + (t + s * 0.24) + ' L' + x + ',' + t + ' L' + (x + s * 0.16) + ',' + (t + s * 0.24) + 'Z" fill="#f4f1ea"/></g>';
}
var SETICO = { strong: 'strong', city: 'city', fort: 'fort', town: 'watch' };
function plateSvg(set, x, y, col) {
  var s = set === 'strong' ? 46 : set === 'city' ? 40 : set === 'fort' ? 36 : 30, h2 = s / 2, shape;
  if (set === 'strong') shape = '<rect x="' + (x - h2) + '" y="' + (y - h2) + '" width="' + s + '" height="' + s + '" rx="7"';
  else if (set === 'fort') shape = '<path d="M' + x + ',' + (y - h2 - 4) + ' L' + (x + h2 + 4) + ',' + y + ' L' + x + ',' + (y + h2 + 4) + ' L' + (x - h2 - 4) + ',' + y + 'Z"';
  else shape = '<circle cx="' + x + '" cy="' + y + '" r="' + h2 + '"';
  return shape + ' fill="' + col + '" stroke="#fff" stroke-width="3.5"/>' + icoPath(SETICO[set], x, y, s * 0.68, '#fff', ' pointer-events="none"');
}
function setPos(r) { return [r.x - 20, r.y - 8]; }   // building on the left of its region, the army on the right: neither hides the other
function tokPos(rid) { var r = REG[rid]; return r.set ? [r.x + 28, r.y - 6] : [r.x, r.y]; }
function shieldD(w) { var h = w * 1.15; return 'M' + (-w / 2) + ',' + (-h / 2) + ' H' + (w / 2) + ' V' + (h * 0.05) + ' Q' + (w / 2) + ',' + (h * 0.38) + ' 0,' + (h / 2) + ' Q' + (-w / 2) + ',' + (h * 0.38) + ' ' + (-w / 2) + ',' + (h * 0.05) + 'Z'; }
var NUMF = ' font-family="Arial, Helvetica, sans-serif" font-weight="700"';
// ---------------------------------------------------------------- dynamic layer
function tokenSvg(G, rid, side, a, garrison) {
  var p = tokPos(rid); if (garrison) p = [REG[rid].x + 2, REG[rid].y - 4];
  var u = units(a), l = leaders(a), riders = side === 'G' && a.pt ? a.pt[2] : 0, el = 0; for (var n in a) el += a[n][1];
  var fill = SIDECOL[side], r = 30;
  var s = '<g class="tok" data-tap="t:' + rid + (garrison ? ':in' : '') + '" id="tok-' + rid + (garrison ? '-in' : '') + '-' + side + '" transform="translate(' + p[0] + ',' + p[1] + ')"><circle class="hit" r="64"/><g class="ts">';
  if (u > 0) {
    if (garrison) s += '<g class="ico-garrison"><rect x="-30" y="-30" width="60" height="60" rx="5" fill="' + fill + '" stroke="#fff" stroke-width="4"/><path d="M-30,-30 h12 v-9 h12 v9 h12 v-9 h12 v9 h12" fill="none" stroke="#fff" stroke-width="3.5"/></g>';
    else s += '<g class="ico-army"><circle r="' + (r + 6) + '" cy="4" fill="#0d0a07" opacity=".45"/><circle r="' + (r + 5) + '" fill="#e8c36a" stroke="#3a2a10" stroke-width="2"/><circle r="' + r + '" fill="url(#g' + side + ')" stroke="#fff7df" stroke-width="2.5"/></g>';
    s += '<text y="12" pointer-events="none" text-anchor="middle" font-size="40" fill="#fff" stroke="#0d0a07" stroke-width="4" paint-order="stroke"' + NUMF + '>' + u + '</text>';
    if (el) s += '<g class="ico-knight" transform="translate(-28,-26)"><rect x="-13" y="-13" width="26" height="26" rx="4" fill="#f2c230" stroke="#0d0a07" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="18" fill="#0d0a07"' + NUMF + '>' + el + '</text></g>';
    if (l - riders > 0) s += '<g class="ico-captain" transform="translate(28,-26)"><path d="' + shieldD(26) + '" fill="#fff" stroke="#0d0a07" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="18" fill="' + fill + '"' + NUMF + '>' + (l - riders) + '</text></g>';
  }
  if (riders) s += '<g class="ico-rider" transform="translate(' + (u ? 30 : 0) + ',' + (u ? 24 : 0) + ')"><circle r="' + (u ? 16 : 24) + '" fill="#0d0a07" stroke="#ff4b4b" stroke-width="2.5"/>' + icoPath('wraith', 0, -1, u ? 22 : 34, '#fff') + (riders > 1 ? '<text x="' + (u ? 15 : 22) + '" y="' + (u ? 17 : 24) + '" font-size="17" fill="#fff" stroke="#0d0a07" stroke-width="3" paint-order="stroke"' + NUMF + '>' + riders + '</text>' : '') + '</g>';
  s += '<circle class="tokring" r="42" opacity="0"/></g></g>';
  return s;
}
function charBadges(G, rid, list) {
  var r0 = REG[rid], s = ''; list.forEach(function (c, i) { var d = CHARS[c], g = d.side === 'G', x = r0.x + 48 + (i % 3) * 34, y = (r0.set ? r0.y - 44 : r0.y - 26) - Math.floor(i / 3) * 38;
    s += '<g class="tok ch" data-rid="' + rid + '" data-tap="c:' + c + '" transform="translate(' + x + ',' + y + ')"><circle class="hit" r="30"/><g class="tc ' + (g ? 'ico-minion' : 'ico-hero') + '"><path d="' + shieldD(32) + '" fill="' + (g ? '#2a0d0d' : '#f4f1ea') + '" stroke="' + SIDECOL[g ? 'G' : 'D'] + '" stroke-width="3.5"/>' + icoPath(d.icon, 0, -1, 22, g ? '#ff6b6b' : '#1d4fae') + '</g></g>'; });
  return s;
}
function companySvg(G, viewer) {
  var F = G.F, p;
  if (F.road >= 0) p = ROAD_PTS[Math.min(F.road, ROAD_PTS.length - 1)]; else { var r = REG[F.loc]; p = r.set ? [r.x + 50, r.y + 6] : [r.x - 60, r.y - 18]; }
  var s = '<g class="tok co" id="company" data-tap="co:' + F.loc + '" transform="translate(' + p[0] + ',' + p[1] + ')"><circle class="hit" r="54"/><g class="ts ico-company">';
  s += '<circle r="29" fill="' + (F.hid ? '#14100c' : '#b3161c') + '" stroke="#ffcf5a" stroke-width="4"/>' + icoPath('lantern', 0, -1, 34, '#ffcf5a');
  if (F.prog > 0 && F.road < 0) s += '<g class="ico-progress" transform="translate(26,-24)"><circle r="14" fill="#ffcf5a" stroke="#0d0a07" stroke-width="2"/><text y="6" text-anchor="middle" font-size="16" fill="#0d0a07"' + NUMF + '>+' + F.prog + '</text></g>';
  s += '<circle class="tokring" r="40" opacity="0"/></g></g>';
  return s;
}
MV.paint = function (G) {   // ownership: controlled regions take their side colour, neutral regions stay muted
  REGIONS.forEach(function (r) {
    var el = document.getElementById('rg-' + r.id); if (!el) return;
    var c = r.nat ? controller(G, r.id) : null, k = c === 'D' || c === 'G' ? c : 'N';
    if (el.getAttribute('data-own') === k) return; el.setAttribute('data-own', k);
    el.style.fill = OWN[k]; el.style.stroke = k === 'N' ? '' : OWNS[k]; el.style.strokeWidth = k === 'N' ? '' : '3px';
  });
};
/* target: pulses on the map and every region not in rel (the step's target, the selected army, its legal destinations) is dimmed */
MV.setTarget = function (rid, rel, soft) {
  var map = document.getElementById('map'), pu = document.getElementById('pulse'); if (!map) return;
  var keep = {}; (rel || []).forEach(function (x) { if (REG[x]) keep[x] = 1; });
  MV.keep = keep; MV.target = rid && REG[rid] ? rid : null;
  Array.prototype.forEach.call(map.querySelectorAll('.rkeep'), function (e) { e.classList.remove('rkeep'); });
  Object.keys(keep).forEach(function (x) { var e = document.getElementById('rg-' + x); if (e) e.classList.add('rkeep'); });
  map.classList.toggle('dimmed', !!MV.target); map.classList.toggle('soft', !!soft);   // soft: the tap target is a die or button, the map only hints
  if (pu) { pu.setAttribute('d', MV.target ? polyD(REG[MV.target].poly) : ''); }
  MV.spread(); MV.labels();
};
MV.render = function (G, hl, viewer) {
  hl = hl || {}; MV.hl = hl; MV.paint(G);
  var dyn = document.getElementById('dyn'); if (!dyn) return;
  var s = [], pick = (hl.regions || []).length > 0;
  (hl.regions || []).forEach(function (rid) { s.push('<path class="rgglow" d="' + polyD(REG[rid].poly) + '"/>'); });
  if (hl.sel) s.push('<path class="rgsel" d="' + polyD(REG[hl.sel].poly) + '"/>');
  // settlement plates: colour = who holds it now (blue Dawn, red Gloam)
  REGIONS.forEach(function (r) {
    if (!r.set) return; var b = document.getElementById('ban-' + r.id); if (!b) return; var c = setPos(r), own = r.nat ? controller(G, r.id) : 'N', key = own;
    if (b.getAttribute('data-k') === key) return; b.setAttribute('data-k', key);
    b.setAttribute('class', 'ico-' + r.set); b.setAttribute('data-tap', 's:' + r.id); b.innerHTML = plateSvg(r.set, c[0], c[1], own === 'N' ? '#4b4b4b' : SIDECOL[own]);
  });
  Object.keys(G.A).forEach(function (rid) { var a = G.A[rid], sd = armySide(a); if (sd && units(a) + leaders(a) > 0) s.push(tokenSvg(G, rid, sd, a, false)); });
  Object.keys(G.IN).forEach(function (rid) { var a = G.IN[rid]; if (a && units(a)) s.push(tokenSvg(G, rid, armySide(a), a, true)); });
  var byR = {}; Object.keys(G.C).forEach(function (c) { var l = G.C[c]; if (REG[l] && c !== 'wretch') (byR[l] = byR[l] || []).push(c); });
  Object.keys(byR).forEach(function (rid) { s.push(charBadges(G, rid, byR[rid])); });
  if (viewer === 'D' || !G.F.hid || G.F.road >= 0 || hl.showCompany) s.push(companySvg(G, viewer)); else s.push(companySvg(G, viewer));
  dyn.innerHTML = s.join('');
  var m0 = document.getElementById('map'); if (m0) m0.classList.toggle('picking', pick || (hl.tokens || []).length > 0);
  if (pick || (hl.tokens || []).length) { var near = {}; (hl.regions || []).concat(hl.sel ? [hl.sel] : []).forEach(function (r) { near[r] = 1; }); dyn.querySelectorAll('.tok').forEach(function (g) { var t = (g.getAttribute('data-tap') || '').split(':'); if (near[t[1]] || g.id === 'company') g.classList.add('near'); }); }
  MV.spread();
  MV.labels();
  MV.edge();
  (hl.tokens || []).forEach(function (id) { var e = document.getElementById(id); if (e) { e.classList.add('legal'); var rg = e.querySelector('.tokring'); if (rg) rg.setAttribute('opacity', '1'); } });
  if (hl.selTok) { var e2 = document.getElementById(hl.selTok); if (e2) { e2.classList.add('sel'); var rg2 = e2.querySelector('.tokring'); if (rg2) rg2.setAttribute('opacity', '1'); } }
};
// readability layer (no CSS file edits): hit circles shrink to the token, the hidden ring leaves the box, density classes
MV.style = function () {
  if (document.getElementById('mvstyle')) return; var s = document.createElement('style'); s.id = 'mvstyle';
  s.textContent = '.tok .hit{r:var(--hr,36px)}.tok.ch .hit{r:var(--hrc,18px)}.tok.co .hit{r:var(--hro,33px)}.tok .tokring[opacity="0"]{display:none}' +
    '.tok.nbdg .ico-elite,.tok.nbdg .ico-leader{display:none}#dyn .tok.fade{opacity:.55}';
  document.head.appendChild(s);
};
// a coach/active region keeps full detail for itself and its neighbours; the rest fades and drops its small badges. No target: badges hide only when zoomed out
MV.density = function () {
  var dyn = document.getElementById('dyn'); if (!dyn) return;
  var act = null; if (MV.target && REG[MV.target]) { act = {}; act[MV.target] = 1; (REG[MV.target].adj || []).forEach(function (a) { act[a] = 1; }); }
  var small = !act && MV.k0 && MV.k < MV.k0 * 0.97;
  dyn.querySelectorAll('.tok').forEach(function (g) {
    var rid = g.getAttribute('data-rid') || (g.getAttribute('data-tap') || '').split(':')[1], inA = !act || g.id === 'company' || !!act[rid];
    g.classList.toggle('fade', !!act && !inA && !g.classList.contains('legal') && !g.classList.contains('sel')); g.classList.toggle('nbdg', act ? !inA : !!small);
  });
};
MV.vars = function (s) {
  var m = document.getElementById('map'); if (!m) return; var k = MV.k, ts = Math.min(2, Math.max(1, 15 / (31 * k))) * s, tc = Math.min(2.4, Math.max(1, 14 / (17 * k))) * s;
  m.style.setProperty('--ik', (1 / k).toFixed(3)); m.style.setProperty('--lf', (12.5 / k).toFixed(2)); m.style.setProperty('--ts', ts.toFixed(3)); m.style.setProperty('--tc', tc.toFixed(3));
  m.style.setProperty('--hr', (36 * ts).toFixed(1) + 'px'); m.style.setProperty('--hro', (33 * ts).toFixed(1) + 'px'); m.style.setProperty('--hrc', (17 * tc).toFixed(1) + 'px');
};
// declutter: visible tokens never overlap more than 25% of the smaller one (boxes measured from the DOM, pushed apart, scaled down <=12% if needed);
// they stay inside the map (so inside the board when fully zoomed out) and off the zoom buttons
MV.spread = function () {
  var dyn = document.getElementById('dyn'), m = document.getElementById('map'); if (!dyn || !m) return; MV.style(); if (MV.minfix()) { MV.apply(); return; } MV.density();
  var k = MV.k, it = [], fixed = [], zb = null, ZB = document.getElementById('zoomb');
  MV.shr = 1; MV.vars(1); var mr = m.getBoundingClientRect(), ts1 = parseFloat(m.style.getPropertyValue('--ts')) || 1;
  dyn.querySelectorAll('.tok').forEach(function (g) {
    var ox = g.getAttribute('data-ox'), oy; if (ox == null) { var mm = /translate\(\s*([-\d.]+)[\s,]+([-\d.]+)\)/.exec(g.getAttribute('transform') || ''); if (!mm) return; ox = +mm[1]; oy = +mm[2]; g.setAttribute('data-ox', ox); g.setAttribute('data-oy', oy); } else { ox = +ox; oy = +g.getAttribute('data-oy'); }
    var cm = /translate\(\s*([-\d.]+)[\s,]+([-\d.]+)\)/.exec(g.getAttribute('transform') || ''), q = g.getBoundingClientRect(); if (!cm || !q.width) return;
    it.push({ g: g, x: ox, y: oy, x0: ox, y0: oy, hx: q.width / k / 2, hy: q.height / k / 2, cx: (q.left + q.width / 2 - mr.left) / k - +cm[1], cy: (q.top + q.height / 2 - mr.top) / k - +cm[2] });
  });
  REGIONS.forEach(function (r) { if (r.set) fixed.push({ x: setPos(r)[0], y: setPos(r)[1] - 10, h: 15 }); });
  if (ZB && ZB.getClientRects().length && MV.minK && k <= MV.minK * 1.03) { var z = ZB.getBoundingClientRect(); zb = { l: (z.left - 4 - mr.left) / k, r: (z.right + 4 - mr.left) / k, t: (z.top - 4 - mr.top) / k, b: (z.bottom + 4 - mr.top) / k }; }
  function frac(a, b, s) { var px = (a.hx + b.hx) * s - Math.abs(b.x + b.cx * s - a.x - a.cx * s), py = (a.hy + b.hy) * s - Math.abs(b.y + b.cy * s - a.y - a.cy * s); return px > 0 && py > 0 ? px * py / (4 * Math.min(a.hx * a.hy, b.hx * b.hy) * s * s) : 0; }
  function sep(a, b, ax, pen, dir, s) {   // split the push between the two tokens by how much room each has before the map edge
    var X = ax === 'x', ca = X ? a.x + a.cx * s : a.y + a.cy * s, cb = X ? b.x + b.cx * s : b.y + b.cy * s, ea = (X ? a.hx : a.hy) * s + 3, eb = (X ? b.hx : b.hy) * s + 3, M = X ? MAPW : MAPH, need = pen * 0.85;
    var ra = Math.max(0, dir > 0 ? ca - ea : M - ea - ca), rb = Math.max(0, dir > 0 ? M - eb - cb : cb - eb), da = Math.min(need / 2, ra), db = Math.min(need - da, rb); da = Math.min(need - db, ra);
    return { da: da, db: db, dir: dir, ok: da + db >= need - 0.01 };
  }
  function run(s, noPl) {
    it.forEach(function (a) { a.x = a.x0; a.y = a.y0; });
    for (var n = 0; n < 140; n++) {
      var moved = false;
      for (var i = 0; i < it.length; i++) {
        var a = it[i];
        for (var j = i + 1; j < it.length; j++) {
          var b = it[j]; if (frac(a, b, s) <= 0.15) continue;
          var dx = b.x + b.cx * s - a.x - a.cx * s, dy = b.y + b.cy * s - a.y - a.cy * s, px = (a.hx + b.hx) * s - Math.abs(dx), py = (a.hy + b.hy) * s - Math.abs(dy);
          var mx = sep(a, b, 'x', px, dx >= 0 ? 1 : -1, s), my = sep(a, b, 'y', py, dy >= 0 ? 1 : -1, s), use = px < py ? (mx.ok || !my.ok ? mx : my) : (my.ok || !mx.ok ? my : mx);
          if (use === mx) { a.x -= use.da * use.dir; b.x += use.db * use.dir; } else { a.y -= use.da * use.dir; b.y += use.db * use.dir; }
          moved = true;
        }
        if (!noPl) fixed.forEach(function (f) { var cx = a.x + a.cx * s, cy = a.y + a.cy * s, px = a.hx * s + f.h - Math.abs(cx - f.x), py = a.hy * s + f.h - Math.abs(cy - f.y); if (px > 0 && py > 0) { if (px < py) a.x += (cx >= f.x ? 1 : -1) * px; else a.y += (cy >= f.y ? 1 : -1) * py; moved = true; } });
        if (zb) { var cx2 = a.x + a.cx * s, cy2 = a.y + a.cy * s, w = a.hx * s, h = a.hy * s; if (cx2 + w > zb.l && cx2 - w < zb.r && cy2 + h > zb.t && cy2 - h < zb.b) { var up = cy2 + h - zb.t, rt = zb.r - (cx2 - w); if (up < rt) a.y -= up; else a.x += rt; moved = true; } }
        var far = Math.hypot(a.x - a.x0, a.y - a.y0), lim = a.g.id === 'company' ? 30 : 34 * ts1; if (far > lim) { a.x = a.x0 + (a.x - a.x0) * lim / far; a.y = a.y0 + (a.y - a.y0) * lim / far; }
        var ex = a.hx * s + 3, ey = a.hy * s + 3; a.x = Math.min(MAPW - ex - a.cx * s, Math.max(ex - a.cx * s, a.x)); a.y = Math.min(MAPH - ey - a.cy * s, Math.max(ey - a.cy * s, a.y));
      }
      if (!moved) break;
    }
    for (var i2 = 0; i2 < it.length; i2++) for (var j2 = i2 + 1; j2 < it.length; j2++) if (frac(it[i2], it[j2], s) > 0.22) return false;
    return true;
  }
  var s = 1; while (!run(s) && s > 0.89) s -= 0.04;
  if (!run(s)) { s = 1; while (!run(s, true) && s > 0.89) s -= 0.04; }   // too crowded to also dodge the settlement plates: tokens may cover a plate before they cover each other
  MV.shr = s; MV.vars(s);
  it.forEach(function (a) { if (a.g.id === 'company') { var far = Math.hypot(a.x - a.x0, a.y - a.y0); if (far > 30) { a.x = a.x0 + (a.x - a.x0) * 30 / far; a.y = a.y0 + (a.y - a.y0) * 30 / far; } }   // the relic stays on its region, whatever else is pushed
    a.g.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ',' + a.y.toFixed(1) + ')'); });
};
MV.flash = function (rid) { var f = document.getElementById('flash'); if (!f || !REG[rid]) return; f.setAttribute('d', polyD(REG[rid].poly)); f.style.opacity = '1'; clearTimeout(MV.ft); MV.ft = setTimeout(function () { f.style.opacity = '0'; }, 700); };
// ---------------------------------------------------------------- camera
MV.minfix = function () {   // the board can change height after MV.fit (dock appears): keep the whole-map zoom exact so nothing is cut
  var b = document.getElementById('board'); if (!b || !b.clientWidth) return false; var ins = MV.inset(b.clientWidth), nm = Math.min((b.clientWidth - 8) / MAPW, (b.clientHeight - ins.t - ins.b - 8) / MAPH) * (MV.kf || 1);   /* kf: the tilted table's whole-board fit (tab2.js) */
  if (Math.abs(nm - MV.minK) < 1e-4) return false; MV.minK = nm; if (MV.k < nm) { MV.k = nm; MV.clamp(); return true; } return false; };
MV.apply = function () { var m = document.getElementById('map'); if (!m) return; MV.minfix(); m.style.transform = 'translate(' + MV.tx.toFixed(1) + 'px,' + MV.ty.toFixed(1) + 'px) scale(' + MV.k.toFixed(4) + ')'; var b = document.getElementById('board'); if (b) b.classList.toggle('zoomed-out', MV.k < 0.62);
  MV.vars(MV._lk === MV.k ? (MV.shr || 1) : 1);
  if (MV._lk !== MV.k) { MV._lk = MV.k; MV.spread(); MV.labels(); }
  if (!MV._ef) MV._ef = requestAnimationFrame(function () { MV._ef = 0; MV.labels(); MV.edge(); });
  if (window.closeRCard && !MV.keepCard) closeRCard(); };
MV.inset = function () { return { t: 0, b: 0 }; };   // HUD v4: no banner floats over the map any more
MV.clamp = function () { var b = document.getElementById('board'), W = b.clientWidth, H = b.clientHeight, ins = MV.inset(W); var mw = MAPW * MV.k, mh = MAPH * MV.k, Hi = H - ins.t - ins.b; MV.tx = mw <= W ? (W - mw) / 2 : Math.min(0, Math.max(W - mw, MV.tx)); MV.ty = mh <= Hi ? ins.t + (Hi - mh) / 2 : Math.min(ins.t, Math.max(H - ins.b - mh, MV.ty)); };
MV.edge = function () {   // a token wholly outside the board is not drawn
  var b = document.getElementById('board'); if (!b) return; var R = b.getBoundingClientRect(), L = Math.max(R.left, 0), T = Math.max(R.top, 0), Rr = Math.min(R.right, innerWidth), Bb = Math.min(R.bottom, innerHeight);
  document.querySelectorAll('#dyn .tok').forEach(function (g) { g.classList.remove('off'); var q = g.getBoundingClientRect(); if (q.width && (q.right <= L || q.left >= Rr || q.bottom <= T || q.top >= Bb)) g.classList.add('off'); });   // a token wholly outside the board is not drawn (its number would sit under the dock, cut by the screen edge)
};
MV.fit = function () { var b = document.getElementById('board'); if (!b || !b.clientWidth) return; var W = b.clientWidth, H = b.clientHeight, ins = MV.inset(W), Hi = H - ins.t - ins.b; MV.minK = Math.min((W - 8) / MAPW, (Hi - 8) / MAPH) * (MV.kf || 1); MV.k0 = Math.max(MV.minK, Math.min(W / MAPW, 1.2)); if (W < 700) MV.k0 = Math.max(MV.k0, 0.82); if (!MV.k || MV.k < MV.minK || MV.k > MV.maxK) MV.k = MV.k0; MV.clamp(); MV.apply(); MV.labels(); };
// place names: dark plate + light text, >=12px (phone) / 14px (PC) on screen at any zoom; laid out in screen space around the region centre
// (below, above, right, left, then shifted), only where they touch no token, plate, zoom button, other name or board edge. strongholds > cities > active region > others
MV.labels = function () {
  var svg = document.querySelector('#map svg'), b = document.getElementById('board'), m = document.getElementById('map'); if (!svg || !b || !m) return;
  var k = MV.k, mr = m.getBoundingClientRect(), B = b.getBoundingClientRect(), fpx = innerWidth < 900 ? 15.5 : 17.8, fs = fpx / k, out = b.classList.contains('zoomed-out');
  var Bi = { l: Math.max(B.left, mr.left) + 2, r: Math.min(B.right, mr.right) - 2, t: Math.max(B.top, mr.top) + 2, b: Math.min(B.bottom, mr.bottom) - 2 }, obs = [], placed = [];
  function inflate(q, d) { return { l: q.left - d, r: q.right + d, t: q.top - d, b: q.bottom + d }; }
  function hit(a, c) { return a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t; }
  document.querySelectorAll('#dyn .tok').forEach(function (g) { var q = g.getBoundingClientRect(); if (q.width && q.right > B.left && q.left < B.right && q.bottom > B.top && q.top < B.bottom) obs.push(inflate(q, 2)); });
  var plates = {}; REGIONS.forEach(function (r) { if (!r.set) return; var e = document.getElementById('ban-' + r.id), q = e && e.getBoundingClientRect(); if (q && q.width) { plates[r.id] = q; obs.push(inflate(q, 1)); } });
  var ZB = document.getElementById('zoomb'); if (ZB && ZB.getClientRects().length) obs.push(inflate(ZB.getBoundingClientRect(), 3));
  var list = []; svg.querySelectorAll('text.mlbl').forEach(function (t) {
    var rid = t.getAttribute('data-rid'), st = t.getAttribute('data-set'), minor = t.classList.contains('minor'), pr = st === 'strong' ? 0 : st === 'city' ? 1 : (MV.target === rid || MV.keep[rid]) ? 2 : (minor ? MV.k >= 1.6 && !out : MV.k >= 1) ? 3 : 9;   // minor names only when zoomed well in (the opening view stays calm)
    t.classList.remove('edge'); list.push({ t: t, rid: rid, pr: pr, i: list.length });
  });
  list.sort(function (a, c) { return a.pr - c.pr || a.i - c.i; });
  list.forEach(function (o) {
    var t = o.t, p = t._mp, r = REG[o.rid]; if (!p) { p = t._mp = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); p.setAttribute('fill', 'rgba(13,10,7,.72)'); p.setAttribute('pointer-events', 'none'); p.setAttribute('class', 'mlbp'); t.parentNode.insertBefore(p, t); }
    function off() { t.classList.add('hid'); p.style.display = 'none'; }
    if (o.pr > 3 || !r) return off();
    t.style.fontSize = fs + 'px'; t.style.fill = '#f3ead6'; t.style.stroke = 'none'; t.setAttribute('y', 0); t.classList.remove('hid'); var bb = t.getBBox(), asc = -bb.y;
    var w = bb.width * k + 12, h = bb.height * k + 4, q = plates[o.rid], ax, ay, hw, hh;
    if (q) { ax = (q.left + q.right) / 2; ay = (q.top + q.bottom) / 2; hw = q.width / 2; hh = q.height / 2; } else { ax = mr.left + r.x * k; ay = mr.top + r.y * k; hw = 6; hh = 6; }
    var g = 2, c = [[ax - w / 2, ay + hh + g], [ax - w / 2, ay - hh - g - h], [ax + hw + g, ay - h / 2], [ax - hw - g - w, ay - h / 2],
      [ax - w * 0.2, ay + hh + g], [ax - w * 0.8, ay + hh + g], [ax - w * 0.2, ay - hh - g - h], [ax - w * 0.8, ay - hh - g - h], [ax + hw + g, ay + hh * 0.3], [ax - hw - g - w, ay + hh * 0.3]], pick = null;
    for (var i = 0; i < c.length && !pick; i++) {
      var R = { l: c[i][0], r: c[i][0] + w, t: c[i][1], b: c[i][1] + h }, ok = R.l >= Bi.l && R.r <= Bi.r && R.t >= Bi.t && R.b <= Bi.b;
      for (var j = 0; ok && j < obs.length; j++) if (hit(R, obs[j])) ok = false;
      for (j = 0; ok && j < placed.length; j++) if (hit(R, placed[j])) ok = false;
      if (ok) pick = R;
    }
    if (!pick) return off();
    placed.push({ l: pick.l - 2, r: pick.r + 2, t: pick.t - 2, b: pick.b + 2 });
    t.setAttribute('x', ((pick.l + pick.r) / 2 - mr.left) / k); t.setAttribute('y', (pick.t + 2 - mr.top) / k + asc);
    p.setAttribute('x', (pick.l - mr.left) / k); p.setAttribute('y', (pick.t - mr.top) / k); p.setAttribute('width', w / k); p.setAttribute('height', h / k); p.setAttribute('rx', 4 / k); p.style.display = '';
  });
};
MV.setSel = function (rid) {
  var sp = document.getElementById('selp'), nb = document.getElementById('nbp'); if (!sp) return;
  if (!rid || !REG[rid]) { sp.setAttribute('d', ''); nb.innerHTML = ''; return; }
  sp.setAttribute('d', polyD(REG[rid].poly)); nb.innerHTML = REG[rid].adj.map(function (a) { return REG[a] ? '<path class="rgnb" d="' + polyD(REG[a].poly) + '"/>' : ''; }).join('');
};
MV.rectOf = function (rid) { var b = document.getElementById('board'), br = b.getBoundingClientRect(), r = REG[rid], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; r.poly.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  var L = br.left + MV.tx + x0 * MV.k, T = br.top + MV.ty + y0 * MV.k; return { left: L, top: T, right: br.left + MV.tx + x1 * MV.k, bottom: br.top + MV.ty + y1 * MV.k }; };
MV.focus = function (rid, k, smooth) {
  var b = document.getElementById('board'); if (!b || !REG[rid]) return; if (k) MV.k = Math.max(MV.minK, Math.min(MV.maxK, k));
  var p = REG[rid]; MV.tx = b.clientWidth / 2 - p.x * MV.k; MV.ty = b.clientHeight / 2 - p.y * MV.k; MV.clamp();
  var m = document.getElementById('map'); if (smooth !== false && m && !UI.fast) { m.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; setTimeout(function () { m.style.transition = ''; }, 480); }
  MV.apply();
};
MV.zoomBy = function (f) { var b = document.getElementById('board'), cx = b.clientWidth / 2, cy = b.clientHeight / 2, k = Math.max(MV.minK, Math.min(MV.maxK, MV.k * f)); MV.tx = cx - (cx - MV.tx) * k / MV.k; MV.ty = cy - (cy - MV.ty) * k / MV.k; MV.k = k; MV.clamp(); MV.apply(); };
MV.seen = function (rid) { var b = document.getElementById('board'); if (!b || !REG[rid]) return true; var p = REG[rid], x = p.x * MV.k + MV.tx, y = p.y * MV.k + MV.ty; return x > 30 && y > 30 && x < b.clientWidth - 30 && y < b.clientHeight - 30; };
MV.draw = function () {   // the printed board; called again when it is laid the other way round
  var m = document.getElementById('map'); m.innerHTML = '<svg xmlns="' + SVGNS + '" width="' + MAPW + '" height="' + MAPH + '" viewBox="0 0 ' + MAPW + ' ' + MAPH + '">' + mapStatic() + '<path id="flash" class="rgflash" d=""/><g id="nbp"></g><path id="selp" class="rgsel" d=""/><path id="pulse" class="rgpulse" d=""/><g id="dyn"></g></svg>';
  m.style.width = MAPW + 'px'; m.style.height = MAPH + 'px'; MV._lk = 0;
};
MV.init = function () {
  MV.draw();
  var b = document.getElementById('board'), P = {}, start = null, moved = false, pinch = null;
  b.addEventListener('scroll', function () { if (b.scrollTop || b.scrollLeft) { b.scrollTop = 0; b.scrollLeft = 0; } });
  b.addEventListener('pointerdown', function (e) { if (e.isPrimary) { P = {}; pinch = null; }   /* a finger that was lifted off the map is not still on it */ P[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(P); if (ids.length === 1) { start = { x: e.clientX, y: e.clientY, tx: MV.tx, ty: MV.ty }; moved = false; } else if (ids.length === 2) { var a = P[ids[0]], c = P[ids[1]]; pinch = { d: Math.hypot(a.x - c.x, a.y - c.y), k: MV.k, cx: (a.x + c.x) / 2, cy: (a.y + c.y) / 2, tx: MV.tx, ty: MV.ty }; moved = true; } });
  b.addEventListener('pointermove', function (e) {
    if (!P[e.pointerId]) return; P[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(P), r = b.getBoundingClientRect();
    if (ids.length >= 2 && pinch) { var a = P[ids[0]], c = P[ids[1]], d = Math.hypot(a.x - c.x, a.y - c.y), k = Math.max(MV.minK, Math.min(MV.maxK, pinch.k * d / pinch.d)); var px = pinch.cx - r.left, py = pinch.cy - r.top; MV.tx = px - (px - pinch.tx) * k / pinch.k; MV.ty = py - (py - pinch.ty) * k / pinch.k; MV.k = k; MV.clamp(); MV.apply(); return; }
    if (start && (Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 10)) moved = true;
    if (moved && start) { MV.tx = start.tx + e.clientX - start.x; MV.ty = start.ty + e.clientY - start.y; MV.clamp(); MV.apply(); }
  });
  var up = function (e) {
    var was = P[e.pointerId]; delete P[e.pointerId]; if (Object.keys(P).length < 2) pinch = null;
    if (!was || moved || Object.keys(P).length) { if (!Object.keys(P).length) start = null; return; }
    start = null; var t = document.elementFromPoint(e.clientX, e.clientY), el = t && t.closest ? t.closest('[data-tap]') : null; if (!el) return;
    var under = null; try { (document.elementsFromPoint(e.clientX, e.clientY) || []).some(function (x) { if (x.classList && x.classList.contains('rg')) { under = x.id.slice(3); return true; } return false; }); } catch (er) { }
    var alts = []; try { (document.elementsFromPoint(e.clientX, e.clientY) || []).forEach(function (x) { var d = x.closest && x.closest('[data-tap]'); if (d && d !== el && alts.indexOf(d) < 0) alts.push(d); }); } catch (er) { }
    MV.alts = alts.map(function (d) { return d.getAttribute('data-tap').split(':'); });   // tokens overlap: a tap that misses the top one may hit the one below
    var v = el.getAttribute('data-tap').split(':'); if (MV.onTap) MV.onTap(v[0], v[1], v[2], e, under);
  };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', function (e) { delete P[e.pointerId]; pinch = null; start = null; });
  b.addEventListener('wheel', function (e) { e.preventDefault(); var r = b.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, k = Math.max(MV.minK, Math.min(MV.maxK, MV.k * (e.deltaY < 0 ? 1.15 : 0.87))); MV.tx = px - (px - MV.tx) * k / MV.k; MV.ty = py - (py - MV.ty) * k / MV.k; MV.k = k; MV.clamp(); MV.apply(); }, { passive: false });
  b.addEventListener('dblclick', function (e) { if (window.T2 && T2.active()) return;   /* two quick 'go on' taps must not zoom the map */ var r = b.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, k = MV.k < 0.9 ? Math.min(MV.maxK, MV.k * 2) : MV.k0; MV.tx = px - (px - MV.tx) * k / MV.k; MV.ty = py - (py - MV.ty) * k / MV.k; MV.k = k; MV.clamp(); MV.apply(); });
  MV.fit();
};
