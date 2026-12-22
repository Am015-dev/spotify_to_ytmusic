// Onyx Atelier code art: one token family (each gem has its own cut AND colour, used on the board, mats, card costs and help), crowns, favour scroll, patrons, power marks. One SVG sprite, all drawn in code. (FLAG: none)
var OART = (function () {
  // cut: outer outline; tb: the flat table facet inside it (same number of corners)
  var GEM = {
    w: { c: ['#ffffff', '#dbe8f4', '#93aecb'], rim: '#4c6580', o: '9,6 31,6 38,16 20,37 2,16', t: '14,11 26,11 30,16 20,28 10,16' },                                   // Diamond: pointed brilliant
    u: { c: ['#7fa8ff', '#2f63d6', '#163a8a'], rim: '#0c2462', o: '20,1 28,12 35,24 31,34 20,38 9,34 5,24 12,12', t: '20,12 24,18 28,25 26,30 20,32 14,30 12,25 16,18' },   // Sapphire: drop
    g: { c: ['#6fe3ae', '#14935c', '#0a5235'], rim: '#04301e', o: '12,2 28,2 33,7 33,33 28,38 12,38 7,33 7,7', t: '16,10 24,10 26,12 26,28 24,30 16,30 14,28 14,12' },      // Emerald: tall step cut
    r: { c: ['#ff8a9c', '#d4243f', '#7c0f22'], rim: '#4c0410', o: '11,4 29,4 38,20 29,36 11,36 2,20', t: '15,11 25,11 30,20 25,29 15,29 10,20' },                         // Ruby: hexagon
    k: { c: ['#8a8a99', '#33333d', '#0f0f14'], rim: '#050508', o: '5,5 20,3 35,5 37,20 35,35 20,37 5,35 3,20', t: '13,13 20,10 27,13 30,20 27,27 20,30 13,27 10,20' }       // Onyx: square cushion
  };
  function gem(id, d) {
    var O = d.o.split(' '), T = d.t.split(' '), n = O.length, f = '';
    for (var i = 0; i < n; i++) { var j = (i + 1) % n, a = O[i].split(','), b = O[j].split(','), my = (+a[1] + +b[1]) / 2; f += '<polygon points="' + O[i] + ' ' + O[j] + ' ' + T[j] + ' ' + T[i] + '" fill="' + (my < 18 ? '#fff' : '#000') + '" opacity="' + (my < 18 ? (i % 2 ? .16 : .36) : (i % 2 ? .28 : .1)) + '"/>'; }
    var h = T[0].split(',').map(Number);
    return '<symbol id="gm-' + id + '" viewBox="0 0 40 40"><defs><linearGradient id="gg-' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + d.c[0] + '"/><stop offset=".5" stop-color="' + d.c[1] + '"/><stop offset="1" stop-color="' + d.c[2] + '"/></linearGradient></defs>' +
      '<polygon points="' + d.o + '" fill="url(#gg-' + id + ')" stroke="' + d.rim + '" stroke-width="2" stroke-linejoin="round"/>' + f +
      '<polygon points="' + d.t + '" fill="' + d.c[1] + '" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/>' +
      '<path d="M' + (h[0] + 1.5) + ' ' + (h[1] + 2) + ' l5 0 l-5 6 z" fill="#fff" opacity=".7"/></symbol>';
  }
  var S = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>' +
    '<radialGradient id="pgr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f6e4e0"/><stop offset="1" stop-color="#b98f8a"/></radialGradient>' +
    '<radialGradient id="ogr" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#eab93a"/><stop offset="1" stop-color="#9a6b10"/></radialGradient>' +
    '<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8dc82"/><stop offset=".5" stop-color="#dca92f"/><stop offset="1" stop-color="#a5741a"/></linearGradient></defs>';
  Object.keys(GEM).forEach(function (k) { S += gem(k, GEM[k]); });
  S += '<symbol id="gm-p" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="url(#pgr)" stroke="#6e4a45" stroke-width="2"/><ellipse cx="14.5" cy="13" rx="4.5" ry="3" fill="#fff"/></symbol>';
  // gold: a milled coin with a star, so it never reads as a pearl
  var star = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 4 : 9; star += (20 + Math.cos(a) * rr).toFixed(1) + ',' + (20 + Math.sin(a) * rr).toFixed(1) + ' '; }
  S += '<symbol id="gm-o" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="#5a3c06" stroke-width="4" stroke-dasharray="3 1.45"/><circle cx="20" cy="20" r="16.4" fill="url(#ogr)" stroke="#5a3c06" stroke-width="1.6"/><circle cx="20" cy="20" r="12.4" fill="none" stroke="#7a5208" stroke-width="1.2"/><polygon points="' + star.trim() + '" fill="#7a5208"/></symbol>';
  // the matching jewel: all five colours in one stone
  var X = [['#dbe8f4', 0], ['#2f63d6', 1], ['#14935c', 2], ['#d4243f', 3], ['#33333d', 4]], wd = X.map(function (x) { var a0 = -Math.PI / 2 + x[1] * Math.PI * .4, a1 = a0 + Math.PI * .4; return '<path d="M20 20 L' + (20 + Math.cos(a0) * 17).toFixed(1) + ' ' + (20 + Math.sin(a0) * 17).toFixed(1) + ' A17 17 0 0 1 ' + (20 + Math.cos(a1) * 17).toFixed(1) + ' ' + (20 + Math.sin(a1) * 17).toFixed(1) + ' Z" fill="' + x[0] + '"/>'; }).join('');
  S += '<symbol id="gm-x" viewBox="0 0 40 40">' + wd + '<circle cx="20" cy="20" r="17" fill="none" stroke="#3a2410" stroke-width="2"/><circle cx="20" cy="20" r="6" fill="#fffaf0" stroke="#3a2410" stroke-width="1.4"/></symbol>';
  S += '<symbol id="crown" viewBox="0 0 24 24"><path d="M3 18 L3.5 7 L8.5 12 L12 4 L15.5 12 L20.5 7 L21 18 Z" fill="url(#gold)" stroke="#4a3006" stroke-width="1.5" stroke-linejoin="round"/><rect x="3" y="18" width="18" height="3.4" fill="#dca92f" stroke="#4a3006" stroke-width="1.2"/></symbol>';
  var roll = 'M6 4 H17 A3 3 0 0 1 17 10 V18 A2.5 2.5 0 0 1 14.5 20.5 H5 A2.5 2.5 0 0 1 5 15.5 H7 V5';
  S += '<symbol id="scroll" viewBox="0 0 24 24"><path d="' + roll + '" fill="#fffaf0" stroke="#4a3006" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 9 H15 M9 12 H15" stroke="#6b4c1a" stroke-width="1.3"/><circle cx="16.5" cy="18" r="3.4" fill="#b3263b" stroke="#5c0d1a" stroke-width="1"/></symbol>';
  S += '<symbol id="scroll0" viewBox="0 0 24 24"><path d="' + roll + '" fill="none" stroke="#7b6547" stroke-width="1.4" stroke-dasharray="2.4 2"/></symbol>';
  S += '<symbol id="cardi" viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2.4" fill="#fffaf0" stroke="#3a2410" stroke-width="1.7"/><path d="M12.5 2.8 h4 v8 l-2 -1.8 l-2 1.8 z" fill="#b3263b"/></symbol>';
  S += '<symbol id="bag" viewBox="0 0 24 24"><path d="M9 6 L7 2.5 H17 L15 6 C20 9 21.5 14 20.5 18 C20 21 17 21.5 12 21.5 C7 21.5 4 21 3.5 18 C2.5 14 4 9 9 6 Z" fill="#8c5a2b" stroke="#3a2410" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.4 6.6 H15.6" stroke="#f3dca0" stroke-width="2" stroke-linecap="round"/></symbol>';
  // power marks: one dark stroke weight
  var st = ' fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  S += '<symbol id="ab-again" viewBox="0 0 24 24"><path d="M19 12 A7 7 0 1 1 16 6.3"' + st + '/><path d="M16.5 2.5 V7 H12"' + st + '/></symbol>';
  S += '<symbol id="ab-token" viewBox="0 0 24 24"><path d="M12 5 V19 M5 12 H19"' + st + '/></symbol>';
  S += '<symbol id="ab-priv" viewBox="0 0 24 24"><use href="#scroll"/></symbol>';
  S += '<symbol id="ab-steal" viewBox="0 0 24 24"><path d="M20 12 H5"' + st + '/><path d="M11 6 L5 12 L11 18"' + st + '/></symbol>';
  // the finished jewel of each tier (large cards only)
  var gs = ' fill="none" stroke="#a5741a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  S += '<symbol id="jw1" viewBox="0 0 60 40"><circle cx="30" cy="25" r="12"' + gs + '/><path d="M24 12 L30 5 L36 12 L30 17 Z" fill="currentColor" stroke="#3a2410" stroke-width="1.5"/></symbol>';
  S += '<symbol id="jw2" viewBox="0 0 60 40"><ellipse cx="30" cy="20" rx="20" ry="14"' + gs + '/><ellipse cx="30" cy="20" rx="11" ry="7.5" fill="currentColor" stroke="#3a2410" stroke-width="1.5"/></symbol>';
  S += '<symbol id="jw3" viewBox="0 0 60 40"><path d="M6 33 C10 20 16 24 18 14 C22 24 26 18 30 6 C34 18 38 24 42 14 C44 24 50 20 54 33 C40 28 20 28 6 33 Z"' + gs + '/><circle cx="30" cy="20" r="4.5" fill="currentColor" stroke="#3a2410" stroke-width="1.5"/></symbol>';
  // four patrons, told apart by ground colour and hat
  var HAT = ['<rect x="16" y="6" width="16" height="11" fill="#f6e6c6"/><rect x="12" y="16" width="24" height="3" rx="1.5" fill="#f6e6c6"/>',   // top hat
    '<path d="M15 18 L14 8 L20 13 L24 6 L28 13 L34 8 L33 18 Z" fill="#f2c14e"/>',   // coronet
    '<path d="M15 17 A9 8 0 0 1 33 17 Z" fill="#f6e6c6"/><rect x="11" y="16" width="26" height="3" rx="1.5" fill="#f6e6c6"/>',   // bowler
    '<path d="M14 18 C14 10 30 9 34 17 Z" fill="#f6e6c6"/><path d="M29 13 C31 4 39 4 40 8 C36 8 34 11 32 15 Z" fill="#f2c14e"/>'];   // feathered hat
  ['#1f4a7a', '#7c1d4a', '#1f5c3c', '#8a3a10'].forEach(function (c, n) {
    S += '<symbol id="patron' + n + '" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="' + c + '" stroke="#dca92f" stroke-width="3"/><circle cx="24" cy="23" r="7.5" fill="#f6e6c6"/><path d="M10 39 C12 31 36 31 38 39 A21 21 0 0 1 10 39 Z" fill="#f6e6c6"/><circle cx="24" cy="23" r="7.5" fill="#e2bd8c"/>' + HAT[n] + '</symbol>';
  });
  S += '</svg>';
  function use(id, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 40 40" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function gm(c, cls) { return use('gm-' + c, 'gm ' + (cls || '')); }
  function icon(id, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function patron(i) { return '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#patron' + i + '"/></svg>'; }
  function jewel(l, col) { return '<svg class="art" viewBox="0 0 60 40" aria-hidden="true" style="color:' + (GEM[col] ? GEM[col].c[1] : '#efe2d6') + '"><use href="#jw' + l + '"/></svg>'; }
  function mount() { if (document.getElementById('oa-sprite')) return; var d = document.createElement('div'); d.id = 'oa-sprite'; d.setAttribute('data-gx-skip', ''); d.innerHTML = S; document.body.insertBefore(d, document.body.firstChild); }
  return { mount: mount, gm: gm, icon: icon, use: use, patron: patron, jewel: jewel };
})();
