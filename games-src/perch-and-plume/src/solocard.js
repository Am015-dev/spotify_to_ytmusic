// ===================== solocard.js: the solo rival's action card with the pair map or the garden (engine-solo.js): large over the table while it plays, small in its window. =====================
// o = {card: the sections, round, map, hum} of the engine's step 'auto'
function soloCardHTML(o, head) {
  var W = { P: ['play', 'Plays a bird'], D: ['cards', 'Draws a card'], F: ['food', 'Takes dice'], E: ['eggs', ''] }, m = o.map, u = o.hum, l = [];
  var rows = o.card.map(function (s, r) {
    var k = s[0], n = +s[1], t = k === 'E' ? 'Lays ' + n + (n > 1 ? ' eggs' : ' egg') : W[k][1], x = /\+/.test(s) ? 'plus' : /-/.test(s) ? 'minus' : '';
    return '<li class="' + (r === o.round ? 'now' : '') + '"><i>' + (r + 1) + '</i><span class="sci">' + actIcon(W[k][0]) + '</span><b>' + t + '</b>' + (x ? '<span class="scq ' + x + '">' + cube(1) + '<em>' + (x === 'plus' ? '+1' : '−1') + '</em></span>' : /K/.test(s) ? '<em>wakes your pink birds</em>' : '') + '</li>'; }).join('');
  if (m) l.push('<b>Map:</b> from the ' + m.corner + (m.hab ? ', ' + (m.type === 'food' ? 'a food' : m.type === 'nest' ? 'a nest' : 'wings or a look') + ' in the ' + HABN['FGW'.indexOf(m.hab)] : ', for its goal') + (m.i < 0 ? '. Nothing fits: no token.' : '. Token down.'));
  if (u) l.push('<b>Garden:</b> ' + (!u.line ? 'rain, nothing moves.' : u.id ? esc(B[u.id].n) + ' goes from space ' + u.line[0] + ' to ' + u.line[1] + '.' + (u.to == null ? '' : ' The ' + u.g + ' token is at ' + String(PP.TRKPTS[u.to]).replace('-', '−') + '.') : 'space ' + u.line[0] + ' is empty.'));
  return '<div class="scard"><h3>' + head + '</h3><ol>' + rows + '</ol>' + l.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div>';
}
function showSoloCard(o) {
  if (UI.fast) return;
  var d = document.createElement('div'); d.id = 'flockcard'; d.className = 'pwb'; d.setAttribute('data-volatile', ''); d.innerHTML = soloCardHTML(o, 'The Flock turns this card'); document.body.appendChild(d);
  var r = $('#rvl').getBoundingClientRect(), ph = isPhone();   // beside the rival's place (phone: under it), so that the line with what it did stays in sight
  d.style.left = Math.max(6, ph ? (innerWidth - d.offsetWidth) / 2 : r.left - d.offsetWidth - 10) + 'px'; d.style.top = Math.max(6, Math.min(innerHeight - d.offsetHeight - 6, ph ? r.bottom + 8 : r.top)) + 'px';   // .pwb: cleared with the other bubbles
}
