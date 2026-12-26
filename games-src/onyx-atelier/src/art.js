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
  GEM.v = { c: ['#e6c8ff', '#9a55dd', '#5a2596'], rim: '#33105c', o: '20,2 29,9 38,33 27,37 13,37 2,33 11,9', t: '20,11 25,15 30,28 25,31 15,31 10,28 15,15' };   // Glass (The Glassworks): a cast drop, wide at the foot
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
  // The Glassworks: marks of the workshop cards, and the piece of glass on the large ones
  var gl = ' fill="#d9b8f7" stroke="#4a1f7d" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
  S += '<symbol id="wk-court" viewBox="0 0 24 24"><ellipse cx="12" cy="9.5" rx="7.5" ry="8"' + gl + '/><path d="M12 17.5 V22 M8 22 H16"' + gl + '/><circle cx="12" cy="7.6" r="2.6" fill="#4a1f7d"/><path d="M7.4 14.6 C8 10.8 16 10.8 16.6 14.6" fill="#4a1f7d"/></symbol>';
  S += '<symbol id="wk-night" viewBox="0 0 24 24"><use href="#ab-again"/></symbol><symbol id="wk-hook" viewBox="0 0 24 24"><use href="#ab-steal"/></symbol>';
  S += '<symbol id="wk-crate" viewBox="0 0 24 24"><path d="M8 11 L10 4 H14 L16 11 Z"' + gl + '/><path d="M2.5 10 H21.5 V21 H2.5 Z M2.5 15.5 H21.5" fill="#c98f55" stroke="#3a2410" stroke-width="1.8" stroke-linejoin="round"/></symbol>';
  S += '<symbol id="wk-seal" viewBox="0 0 24 24"><use href="#scroll" x="-4" width="20" height="20"/><use href="#scroll" x="6" y="4" width="20" height="20"/></symbol>';
  S += '<symbol id="wk-tiara" viewBox="0 0 24 24"><use href="#crown" x="-1" y="0" width="16" height="16"/><use href="#crown" x="9" y="8" width="16" height="16"/></symbol>';
  S += '<symbol id="wk-case" viewBox="0 0 24 24"><use href="#cardi" x="-4" y="1" width="18" height="18"/><use href="#cardi" x="2" y="3" width="18" height="18"/><use href="#cardi" x="8" y="5" width="18" height="18"/></symbol>';
  S += '<symbol id="wk-lens" viewBox="0 0 24 24"><path d="M15.5 15.5 L21.5 21.5" stroke="#3a2410" stroke-width="3.4" stroke-linecap="round"/><circle cx="10" cy="10" r="7.6"' + gl + '/><path d="M10 6.4 V13.6 M6.4 10 H13.6" stroke="#2a1c10" stroke-width="2.4" stroke-linecap="round"/></symbol>';
  S += '<symbol id="wk-spy" viewBox="0 0 24 24"><path d="M2 15 L15 6 L19 12 L5 19 Z" fill="#dca92f" stroke="#3a2410" stroke-width="1.7" stroke-linejoin="round"/><path d="M15 6 L18.5 3 L23 10 L19 12 Z"' + gl + '/><path d="M8 17.5 L6.5 22 M9 17 L12.5 21.5" stroke="#3a2410" stroke-width="1.7" stroke-linecap="round"/></symbol>';
  S += '<symbol id="wk-back" viewBox="0 0 24 24"><path d="M9 3 H15 M10 3 V9 L4.5 18.5 C3.6 20.4 4.6 21.5 6.4 21.5 H17.6 C19.4 21.5 20.4 20.4 19.5 18.5 L14 9 V3" fill="#d9b8f7" stroke="#fff3d2" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></symbol>';
  var gv = ' fill="currentColor" stroke="#33105c" stroke-width="1.8" stroke-linejoin="round"', sh = '<path d="M25 17 C22 22 20 27 21 31" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>';
  S += '<symbol id="gw0" viewBox="0 0 60 40"><path d="M26 3 H34 V13 C44 17 45 36 36 37 H24 C15 36 16 17 26 13 Z"' + gv + '/><rect x="24" y="1" width="12" height="4" rx="1.6" fill="#dca92f" stroke="#33105c" stroke-width="1.4"/>' + sh + '</symbol>';   // flask: for buying
  S += '<symbol id="gw1" viewBox="0 0 60 40"><path d="M17 4 H43 C43 17 38 23 32 24 V33 H40 V37 H20 V33 H28 V24 C22 23 17 17 17 4 Z"' + gv + '/><path d="M22 8 C22 14 24 17 26 19" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></symbol>';   // goblet: end of the turn
  S += '<symbol id="gw2" viewBox="0 0 60 40"><path d="M30 2 C42 8 46 20 40 30 H20 C14 20 18 8 30 2 Z"' + gv + '/><rect x="17" y="30" width="26" height="7" rx="2" fill="#8a5a30" stroke="#33105c" stroke-width="1.6"/>' + sh + '</symbol>';   // glass dome: always there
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
  // a second picture for each of the four patrons (Settings > Patron pictures): same person, dressed for a ball, on a rayed ground
  var ray = ''; for (var ri = 0; ri < 12; ri++) { var ra = ri * Math.PI / 6, rb = ra + Math.PI / 12; ray += 'M24 24 L' + (24 + Math.cos(ra) * 21).toFixed(1) + ' ' + (24 + Math.sin(ra) * 21).toFixed(1) + ' L' + (24 + Math.cos(rb) * 21).toFixed(1) + ' ' + (24 + Math.sin(rb) * 21).toFixed(1) + ' Z '; }
  [['#1f4a7a', '#e2bd8c', '<rect x="16" y="3" width="16" height="13" fill="#2a1c10"/><rect x="16" y="12" width="16" height="3" fill="#d4243f"/><rect x="11" y="15" width="26" height="3" rx="1.5" fill="#2a1c10"/>', '<path d="M18 27 Q24 31 30 27" fill="none" stroke="#2a1c10" stroke-width="2.4" stroke-linecap="round"/>'],
    ['#7c1d4a', '#f3cfae', '<path d="M14 26 C10 12 18 6 24 6 C30 6 38 12 34 26 L31 26 C33 17 28 15 24 15 C20 15 15 17 17 26 Z" fill="#f3eee6"/><path d="M17 11 L19 4 L24 8 L29 4 L31 11 Z" fill="#f2c14e"/>', '<path d="M18 33 Q24 38 30 33" fill="none" stroke="#dbe8f4" stroke-width="2.6"/>'],
    ['#1f5c3c', '#c98f63', '<path d="M15 17 A9 9 0 0 1 33 17 Z" fill="#6b4423"/><rect x="10" y="15.6" width="28" height="3" rx="1.5" fill="#6b4423"/>', '<circle cx="27.5" cy="22.5" r="3.4" fill="none" stroke="#f2c14e" stroke-width="1.6"/><path d="M27.5 26 V33" stroke="#f2c14e" stroke-width="1"/><path d="M17 27 C18 33 30 33 31 27 L28 28 H20 Z" fill="#8d8378"/>'],
    ['#8a3a10', '#8a5a3e', '<path d="M12 18 C16 10 32 8 37 15 Z" fill="#2f63d6"/><path d="M30 12 C30 3 38 0 42 5 C38 6 36 9 34 14 Z" fill="#fbf1dc"/>', '<path d="M17 20 H31 L30 25 Q27.5 26.5 25 23.6 H23 Q20.5 26.5 18 25 Z" fill="#33105c"/><circle cx="21" cy="22.6" r="1.2" fill="#fff"/><circle cx="27" cy="22.6" r="1.2" fill="#fff"/>']
  ].forEach(function (a, i) { S += '<symbol id="patronB' + i + '" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="' + a[0] + '"/><path d="' + ray + '" fill="#fff" opacity=".16"/><circle cx="24" cy="24" r="22" fill="none" stroke="#dca92f" stroke-width="3"/><path d="M10 39 C12 31 36 31 38 39 A21 21 0 0 1 10 39 Z" fill="' + (i === 1 ? '#d4243f' : '#2a1c10') + '"/><path d="M20 32 L24 40 L28 32 Z" fill="#fbf1dc"/><circle cx="24" cy="23" r="7.5" fill="' + a[1] + '"/>' + a[2] + a[3] + '</symbol>'; });
  // the eight patrons of The Glassworks: a violet rim, each with its own hat
  var HAT2 = ['<path d="M13 17 C14 7 34 7 35 17 Z" fill="#c23a2c"/><circle cx="24" cy="8" r="2.6" fill="#f2c14e"/><rect x="12" y="15.4" width="24" height="3.4" rx="1.7" fill="#f6e6c6"/>',   // fez-like cap
    '<path d="M12 19 C12 8 36 8 36 19 L32 25 V18 H16 V25 Z" fill="#8d8378"/>',   // hood
    '<ellipse cx="22" cy="14" rx="13" ry="5.4" fill="#2f63d6"/><circle cx="25" cy="8.4" r="1.8" fill="#2f63d6"/>',   // beret
    '<path d="M14 18 L13 7 L19 12 L24 4 L29 12 L35 7 L34 18 Z" fill="#f2c14e"/><circle cx="24" cy="13.6" r="2.2" fill="#9a55dd"/>',   // crown
    '<path d="M15 18 A9 9 0 0 1 33 18 Z" fill="#a8703e"/><rect x="14" y="19.6" width="20" height="5" rx="2.5" fill="#33105c"/><circle cx="20" cy="22" r="2" fill="#d9b8f7"/><circle cx="28" cy="22" r="2" fill="#d9b8f7"/>',   // goggles
    '<path d="M13 17 C12 9 18 5 24 9 C30 5 36 9 35 17 Z" fill="#fbf1dc"/><circle cx="24" cy="13" r="2.4" fill="#d4243f"/>',   // turban
    '<path d="M24 1 L33 18 H15 Z" fill="#33105c"/><rect x="11" y="16.4" width="26" height="3" rx="1.5" fill="#33105c"/><path d="M23 9 l1.2 2.6 2.8.2-2.1 1.9.7 2.8-2.6-1.5" fill="#f2c14e"/>',   // pointed hat
    '<path d="M10 17 C14 13 15 8 24 7 C33 8 34 13 38 17 Z" fill="#8a5a30"/><path d="M15 15 H33" stroke="#f2c14e" stroke-width="2"/>'];   // wide brim
  ['#6b4423', '#4a4a55', '#8f2f35', '#5a2596', '#1f6a72', '#a8611a', '#27406e', '#3f6a2c'].forEach(function (c, i) {
    S += '<symbol id="patron' + (i + 4) + '" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="' + c + '" stroke="#c79af0" stroke-width="3"/><path d="M10 39 C12 31 36 31 38 39 A21 21 0 0 1 10 39 Z" fill="#f6e6c6"/><circle cx="24" cy="23" r="7.5" fill="' + ['#e2bd8c', '#c98f63', '#f3cfae', '#8a5a3e'][i % 4] + '"/>' + HAT2[i] + '</symbol>';
  });
  S += '</svg>';
  function use(id, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 40 40" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  // painted expansion pictures (media/exp-*.webp, shell list gxExp): the picture when the file is there, else the drawing
  function pic(name, w, h, cls, fit) { var u = name && window.gxExp && gxExp(name); return u ? '<svg class="' + (cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><image href="' + u + '" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid ' + (fit || 'meet') + '"/></svg>' : ''; }
  var DYE = { g: 'green', r: 'red', u: 'blue', w: 'white', k: 'black' }, WORK = { mix: 'mixed-dye', deep: 'deep-dye', milk: 'milk-glass', court: 'court-mirror', night: 'night-lamp', hook: 'glass-hook', crate: 'straw-crate', seal: 'double-seal', tiara: 'glass-crown', 'case': 'show-case', lens: 'big-lens', spy: 'spyglass' };
  var PATS1 = ['hatter', 'coronet', 'bowler', 'feather'], PATS2 = ['collector', 'miser', 'painter', 'regent', 'glazier', 'merchant', 'conjurer', 'explorer'];
  function gm(c, cls) { return (c === 'v' && pic('token-glass', 40, 40, 'gm ' + (cls || ''))) || use('gm-' + c, 'gm ' + (cls || '')); }
  function work(s, n, col) { return pic(s.k === 'dye' ? 'dye-' + DYE[s.a] : WORK[s.k], 60, 40, 'art', 'slice') || ware(n, col); }
  function icon(id, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function patron(i, set) { var b = false; try { b = i < 4 && (set ? set === 2 : localStorage.getItem('oa_pats') === '2'); } catch (e) { } var own = pic('patron-' + (i >= 4 ? PATS2[i - 4] : b ? PATS1[i] : 'none'), 48, 48); if (own) return own; return '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#patron' + (b ? 'B' : '') + i + '"/></svg>'; }
  // four settings, so that neighbouring cards of one tier and colour are not the same drawing
  var SET = ['', '<circle cx="9" cy="28" r="4.5" fill="currentColor" stroke="#a5741a" stroke-width="1.6"/><circle cx="51" cy="28" r="4.5" fill="currentColor" stroke="#a5741a" stroke-width="1.6"/>',
    '<g stroke="#c99a2e" stroke-width="1.8" stroke-linecap="round"><path d="M6 8l7 5M54 8l-7 5M3 21h9M57 21h-9M7 34l7-4M53 34l-7-4"/></g>',
    '<g fill="currentColor" stroke="#a5741a" stroke-width="1.2"><path d="M8 6l4 6-4 6-4-6zM52 6l4 6-4 6-4-6z"/><circle cx="8" cy="31" r="2.6"/><circle cx="52" cy="31" r="2.6"/></g>'];
  function jewel(l, col, id) { return '<svg class="art" viewBox="0 0 60 40" aria-hidden="true" style="color:' + (GEM[col] ? GEM[col].c[1] : '#efe2d6') + '">' + SET[(id || 0) % 4] + '<use href="#jw' + l + '"/></svg>'; }
  function ware(n, col) { return '<svg class="art" viewBox="0 0 60 40" aria-hidden="true" style="color:' + (GEM[col] ? GEM[col].c[1] : '#b98be0') + '"><use href="#gw' + n + '"/></svg>'; }
  function mount() { if (document.getElementById('oa-sprite')) return; var d = document.createElement('div'); d.id = 'oa-sprite'; d.setAttribute('data-gx-skip', ''); d.innerHTML = S; document.body.insertBefore(d, document.body.firstChild); }
  return { mount: mount, gm: gm, icon: icon, use: use, patron: patron, jewel: jewel, ware: ware, work: work };
})();
