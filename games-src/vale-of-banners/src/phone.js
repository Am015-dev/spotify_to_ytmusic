/* PHONE LAYOUT (vale-of-banners): one big place at a time (my estate, or the market I walk to), auto-zoom on very small phones.
   Loaded before ui.js; uses its globals (G, UI, L, $, h, render...). */
function fitMarket() {   /* shrink the tiles until every stall and the back lane fit the place; a crowded market on a tiny phone scrolls */
  var mk = $('#mk'), ln = mk.querySelectorAll('.lane .tilebtn').length; if (mk.style.display === 'none') return;
  var hx = parseInt(mk.style.getPropertyValue('--hex'), 10) || 44, lane = $('#lane');
  function size() { mk.style.setProperty('--hex', hx + 'px'); lane.style.setProperty('--hex', Math.max(32, Math.min(hx * (L.tabs ? .8 : 1), 84, Math.floor((mk.clientWidth - 60) / Math.max(1, ln) - 8))) + 'px'); }
  size(); if (!L.tabs) return;
  mk.classList.remove('tight', 'scroll'); mk.style.height = ''; while (mk.scrollHeight > L.mkH && hx > (mk.classList.contains('two') ? 42 : 30)) { if (hx <= 44) mk.classList.add('tight'); hx -= 2; size(); }
  if (mk.scrollHeight > L.mkH + 2) { mk.classList.add('scroll'); mk.style.height = L.mkH + 'px'; mk.scrollTop = UI.mkTop || 0; }
}
function portraitPhone() { return innerWidth <= 640 && innerHeight > innerWidth; }
function phoneTabs() { var b = $('#bd'); return b.clientWidth <= 640 && (portraitPhone() || innerHeight <= 430 || b.clientWidth <= b.clientHeight * 1.15); }   /* a phone on its side has room for one place too */
function rivalSeat() { if (!G) return 1; var best = -1, bs = 1; for (var i = 0; i < G.n; i++) if (i !== UI.view && G.P[i].vp > best) { best = G.P[i].vp; bs = i; } return G.n === 1 ? 0 : bs; }
function autoZoom() {   /* small phones: when build spaces glow and would be under 44 px, zoom the estate onto them (Fit / pinch undo it) */
  if (UI.fast || !G || !L.tabs || UI.tab !== 'estate' || UI.busy) return;
  if (UI.autoZ === 'anim' && FEEL.cam.z > 1.02 && myTurn() && document.querySelector('#es .cell.glow') && !(FEEL.drag && FEEL.drag.on)) { UI.autoZ = null; camReset(false); }   /* a build zoom must not hide the next glowing spaces (Keep's free action) */
  var need = 46 / (L.s * 1.732); if (need <= 1.02) return;
  var gl = [].slice.call(document.querySelectorAll('#es .cell.glow')), drag = !!(FEEL.drag && FEEL.drag.on);
  if (!gl.length || !myTurn()) { if (UI.autoZ) { UI.autoZ = null; if (!drag) camReset(true); } return; }
  var key = gl.map(function (e) { return e.getAttribute('data-ci'); }).join(','); if (UI.autoZ === key) { var er = $('#es').getBoundingClientRect(); if (gl.every(function (e) { var r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; return x > er.left && x < er.right && y > er.top && y < er.bottom; })) return; }   /* same spaces, but re-centre if one drifted out of view */
  if (FEEL.cam.z > 1.02 && !UI.autoZ) return;   /* the player zoomed by hand: leave it */
  var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  gl.forEach(function (e) { var xy = cellXY(VB.CELLS[+e.getAttribute('data-ci')], L.s, L.ew, L.eh); x0 = Math.min(x0, xy.x); x1 = Math.max(x1, xy.x); y0 = Math.min(y0, xy.y); y1 = Math.max(y1, xy.y); });
  var zf = Math.min((L.ew - 56) / Math.max(1, x1 - x0), (L.eh - 56) / Math.max(1, y1 - y0)), zz = Math.max(1, Math.min(2.6, need, zf));   /* never zoom a glowing space out of view */
  if (zz <= 1.02) { if (UI.autoZ) { UI.autoZ = null; if (!drag) camReset(true); } UI.autoZ = key; return; }
  var c = FEEL.cam; c.z = zz; c.x = L.ew / 2 - (x0 + x1) / 2 * c.z; c.y = L.eh / 2 - (y0 + y1) / 2 * c.z; camClamp(); camApply(null, !drag); UI.autoZ = key;
}
