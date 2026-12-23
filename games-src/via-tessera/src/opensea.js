// opensea: the Open Sea maps on the table. Seas with their ships, the cart camp and the twelve prize spaces: drawn, tapped and told.
var PRIZE = { A: 'take 1 brick', B: 'pay 12 coins, nothing else, for 1 house a ship can build', C: 'take 4 coins', D: 'buy 1 good, get 1 more of it free', E: 'take 1 brick', F: 'buy 1 card at its full price', G: 'swap any good for 1 cloth', H: 'sell 1 good for 2 coins more', I: 'take 1 brick', J: 'take 1 grain or 1 tool', K: 'swap 1 brick for any good', L: '3 more steps for your ships' };
var SEABEND = { 'atlana-ibera': [20, 582] };   // round the cape, not over the land
var SEANAME = { britara: [88, 74], atlana: [172, 168], ibera: [283, 336], ligusa: [374, 315], tirena: [440, 384], adriana: [596, 294], ionara: [580, 414], egeana: [735, 438], egypta: [738, 490], euxina: [846, 302] };   // placed by hand beside their ships
function isPort(c) { return c.water || c.field; }
function prizeAt(b) { var i = 'ABCDEFGHIJKL'.indexOf(b), x = Math.floor(i / 4), q = i % 4; return { x: 122 + x * 113 + (q % 2) * 55 + 27, y: 466 + (q > 1 ? 61 : 0) + 30 }; }
// where a piece stands: a ship in its sea, a waiting ship and a cart in the camp, a cart on a prize
function openPos(col, pi) {
  if (col.at.s) { var c = VT.CITY[col.at.s], n = seats(); return { x: c.x + (n < 3 ? [-19, 19][pi] : [-32, 0, 32, -17, 17, 0][pi]), y: c.y + (n < 4 ? 0 : pi < 3 ? -15 : 16) }; }
  if (col.at.w || col.at.b === 'field') return { x: 22 + pi * 21, y: col.at.w ? 560 : 502 };
  var p = prizeAt(col.at.b); return { x: p.x - 16 + (pi % 3) * 16, y: p.y + (pi > 2 ? 3 : 17) };
}
function openLines() {   // each city hangs on its sea, neighbour seas are joined: one line, one step
  D.CITIES.forEach(function (c) { if (c.sea) { var s = VT.CITY[c.sea]; el('path', { 'class': 'moor', d: 'M' + c.x + ' ' + c.y + 'L' + s.x + ' ' + s.y }, L.routes); } });
  D.CITIES.forEach(function (c) { if (c.water) c.adj.forEach(function (o) { if (c.id > o) return; var q = VT.CITY[o], b = SEABEND[c.id + '-' + o]; el('path', { 'class': 'rt sea', d: 'M' + c.x + ' ' + c.y + (b ? 'Q' + b[0] + ' ' + b[1] + ' ' : 'L') + q.x + ' ' + q.y }, L.routes); }); });
}
function prizePic(b, x, y, g) {
  var w = D.BOXES[b].w, num = function (t, dx) { el('text', { x: x + (dx || 0), y: y + 1, 'class': 'num' }, g).textContent = t; };
  if (D.BOXES[b].g) goodSVG('brick', x, y, 25, g);
  else if (D.BOXES[b].c) { goodSVG('coins', x, y, 27, g); num(4); }
  else if (w === 'house') { goodSVG('coins', x - 12, y, 24, g); num(12, -12); el('use', { href: '#i-house', x: x + 2, y: y - 11, width: 22, height: 22, fill: '#4a3020' }, g); }
  else if (w === 'two') num('buy 1+1'); else if (w === 'card') num('card');
  else if (w === 'cloth') { num('?›', -11); goodSVG('cloth', x + 11, y, 23, g); }
  else if (w === 'sell') { num('sell', -11); goodSVG('coins', x + 14, y, 23, g); num('+2', 14); }
  else if (w === 'pick') { goodSVG('food', x - 12, y, 22, g); goodSVG('tool', x + 12, y, 22, g); }
  else if (w === 'swap') { goodSVG('brick', x - 12, y, 22, g); num('›?', 12); }
  else { num('+3', -12); el('use', { href: '#i-ship', x: x + 1, y: y - 11, width: 22, height: 22, fill: '#2f6f92' }, g); }
}
function openStrip(tg) {
  if (!D.M.SEAS) return; var g = el('g', { 'class': 'track' }, L.strip);
  el('rect', { x: 4, y: 461, width: 456, height: 131, rx: 8, fill: '#efdcb2', stroke: '#8a6a3e', 'stroke-width': 3 }, g);
  var camp = el('g', { 'class': 'cell' }, g); el('rect', { 'class': 'cellbg', x: 8, y: 466, width: 108, height: 120, rx: 6, fill: '#dcc48e' }, camp);
  [['Carts', 482], ['New ships', 540]].forEach(function (t) { if (t[1] < 500 || G.pl.some(function (p) { return p.cols.some(function (c) { return c.at && c.at.w; }); })) el('text', { 'class': 'tlab', x: 62, y: t[1] }, camp).textContent = t[0]; });
  Object.keys(D.BOXES).forEach(function (b, i) {
    var p = prizeAt(b), on = tg.prize && tg.prize[b], c = el('g', { 'class': 'cell' + (on ? ' glow' : ''), 'data-bx': b }, g);
    el('rect', { 'class': 'cellbg', x: p.x - 26, y: p.y - 29, width: 53, height: 58, rx: 5, fill: ['#f3e6c8', '#e3ecd6', '#dcebf2'][Math.floor(i / 4)] }, c);
    prizePic(b, p.x, p.y - 13, c); el('rect', { 'class': 'hit', x: p.x - 27, y: p.y - 30, width: 55, height: 60 }, c);
  });
}
function openTap(t, pi) {   // true = handled
  var c = t.closest && t.closest('[data-bx]'); if (!c) return false;
  var b = c.getAttribute('data-bx'), l = G.pend && G.pend.h === 'arch-move' ? VT.prizes(G, pi).filter(function (m) { return m.to === b && (UI.selCol == null || m.k === UI.selCol); }) : [];
  if (UI.selCol == null) l = l.filter(function (m) { return m.k === l[0].k; });
  if (!l.length) banner('A cart that moves here may ' + (b === 'L' ? 'give ' : '') + PRIZE[b], '#map [data-bx="' + b + '"] .cellbg');
  else if (l.length > 1) chooseMove({ B: 'Build where?', D: 'Buy which good?', H: 'Sell which good?', G: 'Swap which good?' }[b] || 'Take which good?', l); else move(l[0]);
  return true;
}
function openPhrase(m, v) {
  var g = m.g && gn(m.g, 1);
  if (m.t === 'mv') return v('move') + ' a ship to the ' + VT.CITY[m.r].n;
  return v('move') + ' a cart: ' + (m.c ? 'a house in ' + VT.CITY[m.c].n + ' for 12 coins' : { D: '2 ' + gn(m.g, 2) + ' for the price of 1', G: '1 ' + g + ' for 1 cloth', H: '1 ' + g + ' sold for 2 coins more', J: 'take 1 ' + g, K: '1 brick for 1 ' + g }[m.to] || PRIZE[m.to]);
}
function openTip(c) {
  if (c.field) return 'Camp: new carts and ships that wait. A cart goes to any prize box without a cart of yours';
  return c.n + ': ships here build in ' + D.CITIES.filter(function (x) { return x.sea === c.id; }).map(function (x) { return x.n; }).join(', ');
}
// the button that shows the prize spaces, or the seas again
function openLook() { var v = UI.view, bb = boardBox(); if (!v || v.w > 900) return []; var at = v.y + v.w * bb.h / bb.w / 2 > 400 && v.x < 120; return { t: at ? 'Seas' : 'Prizes', alt: true, f: function () { if (at) homeView(); else openZoom(); setTimeout(render, 450); } }; }
function openZoom() { fitPoints([{ x: 20, y: 470 }, { x: 445, y: 580 }]); }
